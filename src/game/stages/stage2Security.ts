import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createForestBackdrop,
  createHangingLantern,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

export function createStage2(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('forest');

  // Misty ravine backdrop surrounding the cliffs
  const backdrop = createForestBackdrop(materials, {
    mood: 'misty',
    treeCount: 38,
    clearRadius: 9.5,
    withPath: false,
    withFlowers: false,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0xcbe8f6,
  });
  backdrop.group.position.y = -3.8;
  stageGroup.add(backdrop.group);

  // Near & far rocky ravine cliff ledges
  const cliffGeo = new THREE.BoxGeometry(11, 6, 8);
  const nearCliff = new THREE.Mesh(cliffGeo, materials.mossyStone);
  nearCliff.position.set(0, -3.1, 4.1);
  nearCliff.receiveShadow = true;
  stageGroup.add(nearCliff);

  const farCliff = new THREE.Mesh(cliffGeo, materials.mossyStone);
  farCliff.position.set(0, -3.1, -13.2);
  farCliff.receiveShadow = true;
  stageGroup.add(farCliff);

  // Swaying wooden suspension bridge group pivoting around player deck center
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, 0.08, 0);
  stageGroup.add(bridgeGroup);

  const plankCount = 26;
  const plankGeo = new THREE.BoxGeometry(1.75, 0.09, 0.36);
  for (let i = 0; i < plankCount; i++) {
    const z = 1.4 - i * 0.44;
    const t = i / (plankCount - 1);
    const sag = -Math.sin(t * Math.PI) * 0.48;
    const plank = new THREE.Mesh(plankGeo, i % 2 === 0 ? materials.woodPlank : materials.woodWeathered);
    plank.position.set((Math.random() - 0.5) * 0.03, sag, z);
    plank.rotation.z = (Math.random() - 0.5) * 0.025;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  // Timber towers & side guide ropes along both sides of the bridge
  for (const sx of [-1, 1]) {
    const ropePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const z = 1.4 - t * 11.4;
      const sag = -Math.sin(t * Math.PI) * 0.48;
      ropePts.push(new THREE.Vector3(sx * 0.72, 1.05 + sag, z));

      if (i % 3 === 0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.25, 8), materials.barkDark);
        post.position.set(sx * 0.74, 0.52 + sag, z);
        bridgeGroup.add(post);
      }
    }
    const handrail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts), 28, 0.032, 8, false),
      materials.hempRope
    );
    bridgeGroup.add(handrail);

    // Lower deck cable
    const deckPts = ropePts.map((p) => new THREE.Vector3(p.x, p.y - 1.02, p.z));
    const deckRope = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(deckPts), 28, 0.036, 8, false),
      materials.hempRope
    );
    bridgeGroup.add(deckRope);
  }

  // Far arch gate posts framing the lanterns
  for (const sx of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.2, 10), materials.barkAncient);
    pillar.position.set(sx * 1.15, 1.45, -1.65);
    bridgeGroup.add(pillar);
  }
  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.7, 10), materials.barkAncient);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 2.38, -1.65);
  bridgeGroup.add(crossBar);

  // Wooden sign plaque explaining gentle seated counter-lean + lantern order
  const sign = createWoodSignPlaque(
    renderer,
    'تعادل روی پل معلق',
    ['هنگام تمایل پل، تنه را آرام به سمت مخالف ببرید', 'ترتیب چراغ‌ها: آبی · زرد · سبز'],
    materials,
    '#38bdf8',
    1.18,
    0.42
  );
  sign.group.position.set(0, 2.62, -2.28);
  stageGroup.add(sign.group);

  // 3 hanging lanterns within comfortable seated reach
  const lanternDefs = [
    { id: 0, label: 'آبی', colorHex: 0x38bdf8, x: -0.52, y: 1.32, z: -0.82 },
    { id: 1, label: 'زرد', colorHex: 0xfde047, x: 0.0, y: 1.48, z: -0.85 },
    { id: 2, label: 'سبز', colorHex: 0x4ade80, x: 0.52, y: 1.32, z: -0.82 },
  ];

  const lanterns = lanternDefs.map((def) => {
    const built = createHangingLantern(def.colorHex, materials);
    built.group.position.set(def.x, def.y, def.z);
    stageGroup.add(built.group);

    // Subtle timber stand connecting lantern to bridge edge for grounded silhouette
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6), materials.hempRope);
    cord.position.set(def.x, def.y + 0.65, def.z);
    stageGroup.add(cord);

    return { ...def, ...built, cooldown: 0 };
  });

  const beacon = createTargetGuideBeacon(stageGroup);

  const sequences: number[][] = [
    [0, 1, 2], // آبی ← زرد ← سبز
    [2, 0, 1], // سبز ← آبی ← زرد
  ];
  let roundIdx = 0;
  let stepIdx = 0;
  let balanceHolds = 0;
  const requiredBalanceHolds = 6;
  let mode: 'showing' | 'balance' | 'lanterns' = 'showing';
  let timer = 0.85;
  let flashIndex = -1;
  let holdTimer = 0;
  let completed = false;
  let failed = false;

  const updateObjectives = () => {
    const seq = sequences[roundIdx];
    const seqStr = seq.map((id) => lanterns[id].label).join(' ← ');
    if (mode === 'showing') {
      telemetry.objectiveText = `دور ${roundIdx + 1}: ترتیب روشن شدن چراغ‌ها`;
      telemetry.subHintText = seqStr;
    } else if (mode === 'balance') {
      telemetry.objectiveText = `حفظ تعادل آرام روی پل (${balanceHolds}/${requiredBalanceHolds})`;
      telemetry.subHintText = 'با تمایل پل، تنه را به سمت مخالف یا طناب‌ها متعادل کنید';
    } else {
      const target = lanterns[seq[stepIdx]];
      telemetry.objectiveText = `چراغ ${target.label} را لمس کنید (${stepIdx + 1}/۳)`;
      telemetry.subHintText = `یادآوری توالی: ${seqStr}`;
    }
    const totalUnits = requiredBalanceHolds + sequences.length * 3;
    const doneUnits = balanceHolds + roundIdx * 3 + (mode === 'lanterns' ? stepIdx : 0);
    telemetry.progress = Math.min(1, doneUnits / totalUnits);
  };
  updateObjectives();

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      // Gentle calm bridge sway (±6.5° max — prevents dizziness!)
      const swayPhase = elapsed * 0.62;
      const swayAngle = Math.sin(swayPhase) * 0.115; // ~6.6 degrees
      bridgeGroup.rotation.z = swayAngle;
      bridgeGroup.position.x = Math.sin(swayPhase) * 0.18;

      if (completed || failed) return;

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان عبور از پل معلق به پایان رسید.');
          return;
        }
      }

      if (mode === 'showing') {
        timer -= dt;
        const seq = sequences[roundIdx];
        if (timer <= 0) {
          flashIndex++;
          if (flashIndex >= seq.length) {
            mode = balanceHolds < requiredBalanceHolds ? 'balance' : 'lanterns';
            flashIndex = -1;
            lanterns.forEach((l) => {
              l.coreMat.emissiveIntensity = 0.25;
              l.light.intensity = 0.2;
            });
            updateObjectives();
          } else {
            const activeId = seq[flashIndex];
            soundEngine.playSensorChime(activeId + 1);
            lanterns.forEach((l) => {
              const on = l.id === activeId;
              l.coreMat.emissiveIntensity = on ? 2.6 : 0.18;
              l.light.intensity = on ? 2.2 : 0.12;
            });
            beacon.setTarget(lanterns[activeId].group.position, lanterns[activeId].colorHex);
            timer = 1.0;
          }
        }
      } else if (mode === 'balance') {
        beacon.setTarget(null);
        // Either counter-leaning slightly against bridge tilt OR holding arms wide near side ropes
        const leaningRight = swayAngle < -0.025;
        const leaningLeft = swayAngle > 0.025;
        const playerCounter =
          (leaningRight && vrRig.kinematics.trunkLeanX > 0.03) ||
          (leaningLeft && vrRig.kinematics.trunkLeanX < -0.03) ||
          vrRig.kinematics.bilateralSpread > 0.85;

        telemetry.postureHint = leaningLeft
          ? 'پل به چپ خم شده — کمی به راست متمایل شوید'
          : leaningRight
          ? 'پل به راست خم شده — کمی به چپ متمایل شوید'
          : 'تنه را در مرکز و صاف نگه دارید';

        if (telemetry.status === 'playing' && playerCounter) {
          holdTimer += dt;
          if (holdTimer >= 0.85) {
            holdTimer = 0;
            balanceHolds++;
            soundEngine.playSensorChime(balanceHolds);
            vrRig.triggerHaptic('left', 0.35, 50);
            vrRig.triggerHaptic('right', 0.35, 50);
            if (balanceHolds >= requiredBalanceHolds || balanceHolds === (roundIdx + 1) * 3) {
              mode = 'lanterns';
              stepIdx = 0;
            }
            updateObjectives();
          }
        } else {
          holdTimer = Math.max(0, holdTimer - dt * 0.4);
        }
      } else if (mode === 'lanterns') {
        telemetry.postureHint = 'چراغ‌های انتهای پل را به ترتیب لمس کنید';
        vrRig.leftHand.root.getWorldPosition(_handL);
        vrRig.rightHand.root.getWorldPosition(_handR);
        const expectedId = sequences[roundIdx][stepIdx];
        beacon.setTarget(lanterns[expectedId].group.position, lanterns[expectedId].colorHex);

        for (const l of lanterns) {
          l.cooldown = Math.max(0, l.cooldown - dt);
          const hitL = vrRig.checkHandInteraction('left', l.group.position, 0.3, 0.24, true);
          const hitR = vrRig.checkHandInteraction('right', l.group.position, 0.3, 0.24, true);
          const touched = hitL.hit || hitR.hit;
          const useLeft = hitL.hit && (!hitR.hit || hitL.dist < hitR.dist);
          l.coreMat.emissiveIntensity = THREE.MathUtils.damp(
            l.coreMat.emissiveIntensity,
            l.id === expectedId ? 1.45 + Math.sin(elapsed * 5) * 0.35 : 0.25,
            10,
            dt
          );
          l.light.intensity = l.id === expectedId ? 1.3 : 0.25;

          if (touched && l.cooldown <= 0 && telemetry.status === 'playing') {
            l.cooldown = 0.8;
            if (l.id === expectedId) {
              soundEngine.playSensorChime(l.id + 2);
              vrRig.triggerHaptic(useLeft ? 'left' : 'right', 0.6, 80);
              stepIdx++;
              if (stepIdx >= sequences[roundIdx].length) {
                roundIdx++;
                if (roundIdx >= sequences.length) {
                  completed = true;
                  beacon.setTarget(null);
                  soundEngine.playSuccess();
                  onComplete(300 + Math.round(telemetry.timeLeft));
                  return;
                } else {
                  mode = 'showing';
                  flashIndex = -1;
                  timer = 0.9;
                }
              }
              updateObjectives();
            } else {
              telemetry.errors++;
              soundEngine.playError();
              telemetry.subHintText = `اشتباه! چراغ ${lanterns[expectedId].label} را بزنید.`;
            }
          }
        }
      }
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
    },
  };
}
