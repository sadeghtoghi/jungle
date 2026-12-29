import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createAncientHeroTree,
  createForestBackdrop,
  createHangingLantern,
  createRuneMedallion,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

export function createStage4(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('forest');

  const backdrop = createForestBackdrop(materials, {
    mood: 'ancient_gate',
    treeCount: 44,
    clearRadius: 4.5,
    withPath: true,
    withFlowers: true,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0xfef08a,
  });
  stageGroup.add(backdrop.group);

  // Framing giant ancient trees
  const lOak = createAncientHeroTree(materials, 1.08, false);
  lOak.group.position.set(-2.9, 0, -2.55);
  stageGroup.add(lOak.group);

  const rOak = createAncientHeroTree(materials, 1.08, false);
  rOak.group.position.set(2.9, 0, -2.55);
  rOak.group.rotation.y = Math.PI * 0.7;
  stageGroup.add(rOak.group);

  // Massive carved stone gateway frame
  const gateFrame = new THREE.Group();
  gateFrame.position.set(0, 0, -1.9);
  stageGroup.add(gateFrame);

  for (const sx of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.2, 0.72), materials.carvedGateStone);
    col.position.set(sx * 1.45, 1.6, 0);
    col.castShadow = true;
    gateFrame.add(col);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.58, 0.85), materials.carvedGateStone);
  lintel.position.set(0, 3.2, 0);
  gateFrame.add(lintel);

  // Double swinging carved stone/wood doors
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-1.12, 0, 0);
  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(1.12, 0, 0);
  gateFrame.add(leftDoorPivot, rightDoorPivot);

  const buildDoorLeaf = (side: -1 | 1) => {
    const leaf = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.86, 0.16), materials.woodWeathered);
    panel.position.set(-side * 0.56, 1.43, 0);
    panel.castShadow = true;
    leaf.add(panel);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.82, 0.2), materials.brushedBrass);
    trim.position.set(-side * 1.04, 1.43, 0);
    leaf.add(trim);

    for (const y of [0.65, 1.45, 2.25]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.2), materials.darkIron);
      band.position.set(-side * 0.56, y, 0);
      leaf.add(band);
    }
    return leaf;
  };
  leftDoorPivot.add(buildDoorLeaf(-1));
  rightDoorPivot.add(buildDoorLeaf(1));

  // Hanging warm lanterns flanking the stone gate
  const lampL = createHangingLantern(0xfbbf24, materials);
  lampL.group.position.set(-1.26, 2.1, -1.35);
  lampL.coreMat.emissiveIntensity = 1.6;
  stageGroup.add(lampL.group);

  const lampR = createHangingLantern(0xfbbf24, materials);
  lampR.group.position.set(1.26, 2.1, -1.35);
  lampR.coreMat.emissiveIntensity = 1.6;
  stageGroup.add(lampR.group);

  // Wooden sign explaining diagonal reach & 3 runes
  const sign = createWoodSignPlaque(
    renderer,
    'رمز سه نماد دروازه سنگی',
    ['ترتیب روشن شدن نمادها را به خاطر بسپارید', 'دایره (راست-بالا) · مثلث (چپ) · مربع (مرکز)'],
    materials,
    '#fde047',
    1.2,
    0.42
  );
  sign.group.position.set(0, 2.66, -1.98);
  stageGroup.add(sign.group);

  // 3 Ergonomic floating stone rune medallions within reach
  const runeDefs: Array<{ id: number; label: string; symbol: 'circle' | 'triangle' | 'square'; colorHex: number; pos: THREE.Vector3 }> = [
    { id: 0, label: 'دایره', symbol: 'circle', colorHex: 0x38bdf8, pos: new THREE.Vector3(0.46, 1.48, -0.78) },
    { id: 1, label: 'مثلث', symbol: 'triangle', colorHex: 0xfde047, pos: new THREE.Vector3(-0.46, 1.38, -0.78) },
    { id: 2, label: 'مربع', symbol: 'square', colorHex: 0x4ade80, pos: new THREE.Vector3(0.0, 1.08, -0.76) },
  ];

  const runes = runeDefs.map((def) => {
    const built = createRuneMedallion(def.symbol, def.colorHex, materials);
    built.group.position.copy(def.pos);
    built.group.lookAt(0, 1.25, 0);
    stageGroup.add(built.group);
    return { ...def, ...built, cooldown: 0 };
  });

  const beacon = createTargetGuideBeacon(stageGroup);

  // 4 complete sequences (final sequence flashes first 2 runes together!)
  const sequences: number[][] = [
    [0, 1, 2], // دایره ← مثلث ← مربع
    [1, 2, 0], // مثلث ← مربع ← دایره
    [2, 0, 1], // مربع ← دایره ← مثلث
    [0, 2, 1], // دایره ← مربع ← مثلث
  ];
  let roundIdx = 0;
  let stepIdx = 0;
  let mode: 'showing' | 'input' | 'opening' = 'showing';
  let timer = 0.85;
  let flashIndex = -1;
  let completed = false;
  let failed = false;

  const updateObjectives = () => {
    const seq = sequences[roundIdx];
    const seqText = seq.map((id) => runes[id].label).join(' ← ');
    if (mode === 'showing') {
      telemetry.objectiveText = `توالی ${roundIdx + 1}/${sequences.length}: به ترتیب نمادها دقت کنید`;
      telemetry.subHintText = seqText;
    } else if (mode === 'input') {
      const target = runes[seq[stepIdx]];
      telemetry.objectiveText = `نماد ${target.label} را فعال کنید (${stepIdx + 1}/۳)`;
      telemetry.subHintText = `دسترسی مورب و چرخش آرام تنه به سمت ${target.label}`;
    } else {
      telemetry.objectiveText = 'دروازه سنگی گشوده شد!';
      telemetry.subHintText = 'صدای رودخانه خروشان از پشت دروازه به گوش می‌رسد...';
    }
    telemetry.progress = (roundIdx * 3 + (mode === 'input' ? stepIdx : 0)) / (sequences.length * 3);
  };
  updateObjectives();

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      if (completed || failed) {
        if (completed) {
          leftDoorPivot.rotation.y = THREE.MathUtils.damp(leftDoorPivot.rotation.y, 1.35, 1.8, dt);
          rightDoorPivot.rotation.y = THREE.MathUtils.damp(rightDoorPivot.rotation.y, -1.35, 1.8, dt);
        }
        return;
      }

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان گشودن دروازه سنگی به پایان رسید.');
          return;
        }
      }

      if (mode === 'opening') {
        timer += dt;
        leftDoorPivot.rotation.y = THREE.MathUtils.damp(leftDoorPivot.rotation.y, 1.35, 2.0, dt);
        rightDoorPivot.rotation.y = THREE.MathUtils.damp(rightDoorPivot.rotation.y, -1.35, 2.0, dt);
        beacon.setTarget(null);
        if (timer >= 1.55) {
          completed = true;
          soundEngine.playSuccess();
          onComplete(350 + Math.round(telemetry.timeLeft));
        }
        return;
      }

      if (mode === 'showing') {
        timer -= dt;
        const seq = sequences[roundIdx];
        if (timer <= 0) {
          flashIndex++;
          if (flashIndex >= seq.length) {
            mode = 'input';
            stepIdx = 0;
            flashIndex = -1;
            runes.forEach((r) => r.setLit(false));
            updateObjectives();
          } else {
            const activeId = seq[flashIndex];
            soundEngine.playSensorChime(activeId + 3);
            runes.forEach((r) => r.setLit(r.id === activeId, 2.6));
            beacon.setTarget(runes[activeId].pos, runes[activeId].colorHex);
            timer = roundIdx === sequences.length - 1 ? 0.8 : 1.0;
          }
        }
      } else if (mode === 'input') {
        vrRig.leftHand.root.getWorldPosition(_handL);
        vrRig.rightHand.root.getWorldPosition(_handR);
        const expectedId = sequences[roundIdx][stepIdx];
        beacon.setTarget(runes[expectedId].pos, runes[expectedId].colorHex);

        for (const r of runes) {
          r.cooldown = Math.max(0, r.cooldown - dt);
          const hitL = vrRig.checkHandInteraction('left', r.pos, 0.27, 0.22, true);
          const hitR = vrRig.checkHandInteraction('right', r.pos, 0.27, 0.22, true);
          const touched = hitL.hit || hitR.hit;
          const useLeft = hitL.hit && (!hitR.hit || hitL.dist < hitR.dist);
          r.group.scale.setScalar(
            THREE.MathUtils.damp(r.group.scale.x, r.id === expectedId ? 1.08 + Math.sin(elapsed * 5) * 0.05 : 1.0, 10, dt)
          );

          if (touched && r.cooldown <= 0 && telemetry.status === 'playing') {
            r.cooldown = 0.78;
            if (r.id === expectedId) {
              soundEngine.playSensorChime(r.id + 4);
              r.setLit(true, 2.4);
              vrRig.triggerHaptic(useLeft ? 'left' : 'right', 0.65, 85);
              stepIdx++;
              if (stepIdx >= sequences[roundIdx].length) {
                roundIdx++;
                if (roundIdx >= sequences.length) {
                  mode = 'opening';
                  timer = 0;
                  runes.forEach((item) => item.setLit(true, 2.8));
                  beacon.setTarget(null);
                  telemetry.progress = 1;
                } else {
                  mode = 'showing';
                  flashIndex = -1;
                  timer = 0.85;
                }
              }
              updateObjectives();
            } else {
              telemetry.errors++;
              soundEngine.playError();
              telemetry.subHintText = `اشتباه! ابتدا نماد ${runes[expectedId].label} را لمس کنید.`;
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
