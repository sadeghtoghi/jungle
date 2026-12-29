import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createForestBackdrop,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

type SlotId = 'left' | 'center' | 'right';
type PlankKind = 'small' | 'long' | 'short';

interface PlankUnit {
  kind: PlankKind;
  label: string;
  colorHex: number;
  width: number;
  mesh: THREE.Group;
  homePos: THREE.Vector3;
  placedSlot: SlotId | null;
}

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

const PLANK_META: Record<PlankKind, { label: string; colorHex: number; width: number }> = {
  small: { label: 'کوچک', colorHex: 0xfbbf24, width: 0.24 },
  long: { label: 'بلند', colorHex: 0x38bdf8, width: 0.52 },
  short: { label: 'کوتاه', colorHex: 0x4ade80, width: 0.36 },
};

export function createStage5(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('river');

  const backdrop = createForestBackdrop(materials, {
    mood: 'river',
    treeCount: 40,
    clearRadius: 6.5,
    withPath: false,
    withFlowers: true,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0xe0f2fe,
  });
  stageGroup.add(backdrop.group);

  // Rushing animated river cutting across the front of the player
  const riverGeo = new THREE.PlaneGeometry(42, 6.2, 24, 10);
  riverGeo.rotateX(-Math.PI / 2);
  const riverMesh = new THREE.Mesh(riverGeo, materials.waterFlow);
  riverMesh.position.set(0, 0.04, -4.6);
  stageGroup.add(riverMesh);

  // Rocky riverbank ledges on both sides of the stream
  for (const [bx, bz, w, d] of [
    [0, -0.65, 16, 2.2],
    [0, -8.5, 16, 2.8],
  ] as Array<[number, number, number, number]>) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, d), materials.mossyStone);
    bank.position.set(bx, -0.15, bz);
    bank.receiveShadow = true;
    stageGroup.add(bank);
  }

  // Mountain cliff & plunging waterfall in background
  const cliff = new THREE.Mesh(new THREE.BoxGeometry(14, 9.5, 4.5), materials.mossyStone);
  cliff.position.set(-1.2, 3.8, -14.2);
  stageGroup.add(cliff);

  const fallGeo = new THREE.PlaneGeometry(3.2, 8.6, 8, 16);
  const waterfall = new THREE.Mesh(fallGeo, materials.waterFlow);
  waterfall.position.set(0.2, 4.0, -11.8);
  stageGroup.add(waterfall);

  // Mist cloud at base of waterfall
  const mist = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3, depthWrite: false })
  );
  mist.position.set(0.2, 0.5, -10.8);
  mist.scale.set(1.8, 0.55, 1.0);
  stageGroup.add(mist);

  // Distant scenic stone arch bridge silhouette
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0.3, -9.8),
    new THREE.Vector3(-1.8, 1.9, -9.8),
    new THREE.Vector3(0.4, 2.2, -9.8),
    new THREE.Vector3(2.8, 1.8, -9.8),
    new THREE.Vector3(4.8, 0.3, -9.8),
  ]);
  const distBridge = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 24, 0.28, 8, false), materials.carvedGateStone);
  stageGroup.add(distBridge);

  // Ergonomic wooden workbench table in front of seated player holding the planks & slots
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.68), materials.woodWeathered);
  tableTop.position.set(0, 0.82, -0.78);
  tableTop.receiveShadow = true;
  stageGroup.add(tableTop);

  for (const lx of [-0.65, 0.65]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 8), materials.barkDark);
    leg.position.set(lx, 0.41, -0.78);
    stageGroup.add(leg);
  }

  // Diegetic wooden sign plaque showing placement legend
  const sign = createWoodSignPlaque(
    renderer,
    'راهنمای چیدن الوارهای پل',
    ['دور ۱: کوچک ← چپ | بلند ← مرکز | کوتاه ← راست', 'دور ۲: کوتاه ← چپ | بلند ← مرکز | کوچک ← راست'],
    materials,
    '#38bdf8',
    1.28,
    0.42
  );
  sign.group.position.set(0, 2.58, -2.28);
  stageGroup.add(sign.group);

  // 3 Target Bridge Slots along far edge of table
  const slotPositions: Record<SlotId, THREE.Vector3> = {
    left: new THREE.Vector3(-0.48, 0.89, -0.92),
    center: new THREE.Vector3(0.0, 0.89, -0.92),
    right: new THREE.Vector3(0.48, 0.89, -0.92),
  };

  const slotMeshes: Record<SlotId, THREE.Mesh> = {} as Record<SlotId, THREE.Mesh>;
  (['left', 'center', 'right'] as SlotId[]).forEach((slot) => {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.025, 0.19),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
    );
    frame.position.copy(slotPositions[slot]);
    stageGroup.add(frame);
    slotMeshes[slot] = frame;
  });

  // Build 3 distinct sized wooden plank logs with brass end bands & color markers
  const buildPlank = (kind: PlankKind, homePos: THREE.Vector3): PlankUnit => {
    const meta = PLANK_META[kind];
    const grp = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(meta.width, 0.075, 0.15), materials.woodPlank);
    body.castShadow = true;
    grp.add(body);

    const bandGeo = new THREE.BoxGeometry(0.022, 0.082, 0.16);
    for (const bx of [-meta.width * 0.42, meta.width * 0.42]) {
      const band = new THREE.Mesh(bandGeo, materials.brushedBrass);
      band.position.x = bx;
      grp.add(band);
    }

    const gem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.025, 12),
      new THREE.MeshStandardMaterial({ color: meta.colorHex, emissive: meta.colorHex, emissiveIntensity: 1.4 })
    );
    gem.position.y = 0.046;
    grp.add(gem);

    grp.position.copy(homePos);
    stageGroup.add(grp);

    return { kind, label: meta.label, colorHex: meta.colorHex, width: meta.width, mesh: grp, homePos: homePos.clone(), placedSlot: null };
  };

  const planks: PlankUnit[] = [
    buildPlank('long', new THREE.Vector3(-0.36, 0.91, -0.58)),
    buildPlank('short', new THREE.Vector3(0.08, 0.91, -0.58)),
    buildPlank('small', new THREE.Vector3(0.45, 0.91, -0.58)),
  ];

  // Visual river planks spanning the actual river as player finishes each placement
  const bigBridgePlanks: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const bm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.72), materials.woodPlank);
    bm.position.set(0, 0.15, -2.0 - i * 1.0);
    bm.visible = false;
    stageGroup.add(bm);
    bigBridgePlanks.push(bm);
  }

  const beacon = createTargetGuideBeacon(stageGroup);

  const rounds: Array<Array<{ kind: PlankKind; slot: SlotId; slotLabel: string }>> = [
    [
      { kind: 'small', slot: 'left', slotLabel: 'چپ' },
      { kind: 'long', slot: 'center', slotLabel: 'مرکز' },
      { kind: 'short', slot: 'right', slotLabel: 'راست' },
    ],
    [
      { kind: 'short', slot: 'left', slotLabel: 'چپ' },
      { kind: 'long', slot: 'center', slotLabel: 'مرکز' },
      { kind: 'small', slot: 'right', slotLabel: 'راست' },
    ],
  ];

  let roundIdx = 0;
  let stepIdx = 0;
  let totalPlaced = 0;
  let carrying: PlankUnit | null = null;
  let completed = false;
  let failed = false;

  const updateObjectives = () => {
    const task = rounds[roundIdx][stepIdx];
    const pMeta = PLANK_META[task.kind];
    if (!carrying) {
      telemetry.objectiveText = `دور ${roundIdx + 1}: قطعه ${pMeta.label} را بردارید`;
      telemetry.subHintText = `سپس آن را در جایگاه ${task.slotLabel} قرار دهید`;
    } else {
      telemetry.objectiveText = `قطعه ${carrying.label} را به جایگاه ${task.slotLabel} ببرید`;
      telemetry.subHintText = 'دست خود را روی جایگاه روشن شده نگه دارید';
    }
    telemetry.progress = totalPlaced / 6;
  };
  updateObjectives();

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      if (completed || failed) return;

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان ساختن مسیر چوبی روی رودخانه تمام شد.');
          return;
        }
      }

      const task = rounds[roundIdx][stepIdx];
      const targetPlank = planks.find((p) => p.kind === task.kind)!;
      const targetSlotPos = slotPositions[task.slot];

      // Highlight current target slot
      (['left', 'center', 'right'] as SlotId[]).forEach((s) => {
        const mat = slotMeshes[s].material as THREE.MeshBasicMaterial;
        const isT = s === task.slot;
        mat.color.setHex(isT ? PLANK_META[task.kind].colorHex : 0x64748b);
        mat.opacity = isT ? 0.55 + Math.sin(elapsed * 5) * 0.2 : 0.2;
      });

      vrRig.leftHand.root.getWorldPosition(_handL);
      vrRig.rightHand.root.getWorldPosition(_handR);

      if (!carrying) {
        beacon.setTarget(targetPlank.mesh.position, targetPlank.colorHex);
        if (telemetry.status === 'playing') {
          const hitL = vrRig.checkHandInteraction('left', targetPlank.mesh.position, 0.26, 0.24, true);
          const hitR = vrRig.checkHandInteraction('right', targetPlank.mesh.position, 0.26, 0.24, true);
          if (hitL.hit || hitR.hit) {
            carrying = targetPlank;
            soundEngine.playMechanicalClunk(210);
            vrRig.triggerHaptic(hitL.hit && (!hitR.hit || hitL.dist < hitR.dist) ? 'left' : 'right', 0.45, 60);
            updateObjectives();
          }
        }
      } else {
        // Move carried plank smoothly with hand OR snap via laser pointing + trigger at the target slot!
        const dL = _handL.distanceTo(carrying.mesh.position);
        const dR = _handR.distanceTo(carrying.mesh.position);
        const holdPos = dL < dR ? _handL : _handR;
        const slotRayL = vrRig.checkHandInteraction('left', targetSlotPos, 0.28, 0.28, true);
        const slotRayR = vrRig.checkHandInteraction('right', targetSlotPos, 0.28, 0.28, true);
        if (slotRayL.byRay || slotRayR.byRay) {
          carrying.mesh.position.lerp(targetSlotPos, 1 - Math.exp(-16 * dt));
        } else {
          carrying.mesh.position.lerp(holdPos, 1 - Math.exp(-12 * dt));
        }
        beacon.setTarget(targetSlotPos, carrying.colorHex);

        if (carrying.mesh.position.distanceTo(targetSlotPos) < 0.28 || slotRayL.hit || slotRayR.hit) {
          carrying.mesh.position.copy(targetSlotPos);
          carrying.placedSlot = task.slot;
          carrying = null;
          totalPlaced++;
          if (totalPlaced <= bigBridgePlanks.length) {
            bigBridgePlanks[totalPlaced - 1].visible = true;
          }
          soundEngine.playMechanicalClunk(150);
          soundEngine.playSensorChime(totalPlaced);
          vrRig.triggerHaptic('left', 0.5, 70);
          vrRig.triggerHaptic('right', 0.5, 70);

          stepIdx++;
          if (stepIdx >= 3) {
            roundIdx++;
            if (roundIdx >= rounds.length) {
              completed = true;
              beacon.setTarget(null);
              soundEngine.playSuccess();
              onComplete(380 + Math.round(telemetry.timeLeft));
              return;
            }
            stepIdx = 0;
            // Reset planks smoothly to work bench for Round 2
            planks.forEach((p) => {
              p.mesh.position.copy(p.homePos);
              p.placedSlot = null;
            });
          }
          updateObjectives();
        }
      }
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
      riverGeo.dispose();
      fallGeo.dispose();
    },
  };
}
