import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createAncientHeroTree,
  createForestBackdrop,
  createForestInsect,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

type InsectType = 'red' | 'blue' | 'yellow';

interface ActiveInsect {
  type: InsectType;
  mesh: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  t: number;
  speed: number;
  bobSeed: number;
  colorHex: number;
}

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

const TYPE_META: Record<InsectType, { color: number; label: string; rule: string }> = {
  red: { color: 0xef4444, label: 'قرمز', rule: 'دست راست' },
  blue: { color: 0x38bdf8, label: 'آبی', rule: 'دست چپ' },
  yellow: { color: 0xfde047, label: 'زرد', rule: 'هر دو دست بالا' },
};

export function createStage3(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('twilight');

  const backdrop = createForestBackdrop(materials, {
    mood: 'twilight',
    treeCount: 48,
    clearRadius: 4.8,
    withPath: true,
    withFlowers: true,
    withSunbeams: false,
    withBirds: false,
    fireflyColor: 0xfde047,
  });
  stageGroup.add(backdrop.group);

  // Gnarled ancient trees flanking the twilight clearing
  for (const [tx, tz, sc] of [
    [-3.6, -2.8, 0.95],
    [3.8, -3.2, 1.0],
    [-4.8, 2.2, 0.85],
  ] as Array<[number, number, number]>) {
    const oak = createAncientHeroTree(materials, sc, false);
    oak.group.position.set(tx, 0, tz);
    oak.group.rotation.y = tx * 0.4;
    stageGroup.add(oak.group);
  }

  // Diegetic wooden rule plaque right in front
  const sign = createWoodSignPlaque(
    renderer,
    'قانون دفاع در برابر حشرات',
    ['قرمز: دست راست  |  آبی: دست چپ', 'زرد: بالا بردن هر دو دست'],
    materials,
    '#fbbf24',
    1.22,
    0.42
  );
  sign.group.position.set(0, 2.58, -2.42);
  stageGroup.add(sign.group);

  // 3 luminous wooden shield totems positioned at clearing edge
  const totemColors = [0xef4444, 0xfde047, 0x38bdf8];
  const totemMats: THREE.MeshStandardMaterial[] = [];
  [-1.15, 0, 1.15].forEach((tx, idx) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.95, 10), materials.carvedGateStone);
    base.position.set(tx, 0.48, -2.1);
    stageGroup.add(base);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: totemColors[idx],
      emissive: totemColors[idx],
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    totemMats.push(crystalMat);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), crystalMat);
    crystal.position.set(tx, 1.16, -2.1);
    stageGroup.add(crystal);
  });

  // Burst particle pool for insect deflection sparks
  const sparkGeo = new THREE.SphereGeometry(0.024, 6, 6);
  const sparks: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
  const spawnBurst = (pos: THREE.Vector3, colorHex: number) => {
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.copy(pos);
      stageGroup.add(m);
      sparks.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 2.4,
          0.4 + Math.random() * 1.8,
          (Math.random() - 0.5) * 1.6
        ),
        life: 0.55,
      });
    }
  };

  const beacon = createTargetGuideBeacon(stageGroup);

  // 10 curated waves (first straight sides, later gentle cross-body spawns!)
  const waves: Array<{ type: InsectType; startX: number; endX: number; endY: number }> = [
    { type: 'red', startX: 1.5, endX: 0.48, endY: 1.25 },
    { type: 'blue', startX: -1.5, endX: -0.48, endY: 1.25 },
    { type: 'yellow', startX: 0.0, endX: 0.0, endY: 1.52 },
    { type: 'red', startX: 1.2, endX: 0.42, endY: 1.38 },
    { type: 'blue', startX: -1.2, endX: -0.42, endY: 1.18 },
    { type: 'yellow', startX: 0.3, endX: 0.0, endY: 1.55 },
    // Gentle cross-body challenge (per PDF p.10!)
    { type: 'red', startX: -1.1, endX: -0.25, endY: 1.32 },
    { type: 'blue', startX: 1.1, endX: 0.25, endY: 1.32 },
    { type: 'yellow', startX: -0.2, endX: 0.0, endY: 1.58 },
    { type: 'red', startX: 1.3, endX: 0.38, endY: 1.26 },
  ];

  let waveIdx = 0;
  let active: ActiveInsect | null = null;
  let spawnDelay = 0.65;
  let completed = false;
  let failed = false;

  const spawnNext = () => {
    if (waveIdx >= waves.length) return;
    const w = waves[waveIdx];
    const meta = TYPE_META[w.type];
    const built = createForestInsect(meta.color, materials);
    const startPos = new THREE.Vector3(w.startX, 1.5 + Math.random() * 0.4, -3.4);
    const endPos = new THREE.Vector3(w.endX, w.endY, -0.58);
    built.group.position.copy(startPos);
    built.group.scale.setScalar(1.25);
    stageGroup.add(built.group);

    soundEngine.playInsectBuzz();
    active = {
      type: w.type,
      mesh: built.group,
      leftWing: built.leftWing,
      rightWing: built.rightWing,
      startPos,
      endPos,
      t: 0,
      speed: 0.145 + waveIdx * 0.006,
      bobSeed: Math.random() * Math.PI * 2,
      colorHex: meta.color,
    };

    telemetry.objectiveText = `حشره ${meta.label} نزدیک می‌شود! (${waveIdx + 1}/${waves.length})`;
    telemetry.subHintText = `پاسخ درست: ${meta.rule}`;
    telemetry.progress = waveIdx / waves.length;
  };

  telemetry.objectiveText = 'آماده دفع حشرات جنگل باشید';
  telemetry.subHintText = 'قرمز: دست راست | آبی: دست چپ | زرد: هر دو دست بالا';

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      // Update deflection sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        s.mesh.position.addScaledVector(s.vel, dt);
        s.vel.y -= 2.8 * dt;
        (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, s.life * 1.8);
        if (s.life <= 0) {
          stageGroup.remove(s.mesh);
          (s.mesh.material as THREE.MeshBasicMaterial).dispose();
          sparks.splice(i, 1);
        }
      }

      if (completed || failed) return;

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان پاک‌سازی حشرات تمام شد.');
          return;
        }
      }

      // Totem charge glow matches progress
      const frac = waveIdx / waves.length;
      totemMats.forEach((m, idx) => {
        m.emissiveIntensity = frac > (idx + 0.5) / 3 ? 2.0 : 0.25 + Math.sin(elapsed * 3 + idx) * 0.1;
      });

      if (!active) {
        beacon.setTarget(null);
        if (telemetry.status === 'playing') {
          spawnDelay -= dt;
          if (spawnDelay <= 0) spawnNext();
        }
        return;
      }

      // Flap insect wings fast and bob gracefully along approach arc
      const flap = Math.sin(elapsed * 48) * 0.65;
      active.leftWing.rotation.z = flap;
      active.rightWing.rotation.z = -flap;

      active.t += dt * active.speed;
      const curPos = active.mesh.position.copy(active.startPos).lerp(active.endPos, Math.min(1, active.t));
      curPos.y += Math.sin(elapsed * 4.5 + active.bobSeed) * 0.08;
      curPos.x += Math.cos(elapsed * 2.4 + active.bobSeed) * 0.09;
      active.mesh.lookAt(0, 1.25, 0);
      beacon.setTarget(curPos, active.colorHex);

      // Check player hand touch, shield, OR Quest controller laser+trigger deflection
      vrRig.leftHand.root.getWorldPosition(_handL);
      vrRig.rightHand.root.getWorldPosition(_handR);
      const hitL = vrRig.checkHandInteraction('left', curPos, 0.38, 0.34, true);
      const hitR = vrRig.checkHandInteraction('right', curPos, 0.38, 0.34, true);
      const bothUp = _handL.y > 1.24 && _handR.y > 1.24;

      let deflected = false;
      if (telemetry.status === 'playing') {
        if (active.type === 'red' && (hitR.hit || hitL.hit)) deflected = true;
        if (active.type === 'blue' && (hitL.hit || hitR.hit)) deflected = true;
        if (active.type === 'yellow' && (bothUp || hitL.hit || hitR.hit)) deflected = true;
      }

      if (deflected) {
        soundEngine.playShieldDeflect();
        vrRig.triggerHaptic('left', 0.45, 65);
        vrRig.triggerHaptic('right', 0.45, 65);
        spawnBurst(curPos, active.colorHex);
        stageGroup.remove(active.mesh);
        active = null;
        waveIdx++;
        telemetry.progress = waveIdx / waves.length;
        spawnDelay = 0.6;

        if (waveIdx >= waves.length) {
          completed = true;
          beacon.setTarget(null);
          soundEngine.playSuccess();
          onComplete(320 + Math.round(telemetry.timeLeft));
        }
        return;
      }

      // If insect reaches player gently, deduct slight composure & respawn next wave
      if (active.t >= 1.15) {
        telemetry.hullIntegrity = Math.max(0, telemetry.hullIntegrity - 20);
        telemetry.errors++;
        soundEngine.playError();
        stageGroup.remove(active.mesh);
        active = null;
        spawnDelay = 0.65;
        if (telemetry.hullIntegrity <= 0) {
          failed = true;
          onFail('حشرات بیش از حد به شما نزدیک شدند.');
        }
      }
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
      sparkGeo.dispose();
    },
  };
}
