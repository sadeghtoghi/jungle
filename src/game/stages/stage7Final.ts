import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createAncientHeroTree,
  createForestBackdrop,
  createGoldenKey,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

function createSpiritDeer(materials: StageContext['materials']): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xcffafe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.78), mat);
  body.position.y = 0.78;
  g.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.48, 8), mat);
  neck.position.set(0, 1.08, 0.32);
  neck.rotation.x = 0.35;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.28), mat);
  head.position.set(0, 1.28, 0.44);
  g.add(head);

  // Delicate antlers
  for (const sx of [-1, 1]) {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.32, 6), materials.brushedBrass);
    antler.position.set(sx * 0.09, 1.48, 0.36);
    antler.rotation.z = sx * -0.4;
    g.add(antler);
  }

  for (const [lx, lz] of [
    [-0.1, 0.28],
    [0.1, 0.28],
    [-0.1, -0.28],
    [0.1, -0.28],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.65, 8), mat);
    leg.position.set(lx, 0.32, lz);
    g.add(leg);
  }

  return g;
}

export function createStage7(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete } = ctx;
  soundEngine.setAmbience('spring');

  // Initially muted dry forest that blooms vividly emerald green as each stone lights up!
  const backdrop = createForestBackdrop(materials, {
    mood: 'spring',
    treeCount: 48,
    clearRadius: 5.5,
    withPath: true,
    withFlowers: true,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0x7dd3fc,
    dryFoliage: true,
  });
  backdrop.setAliveFactor?.(0);
  stageGroup.add(backdrop.group);

  // Colossal sacred hollow tree arching behind the Spring of Life
  const sacredTree = createAncientHeroTree(materials, 1.55, true);
  sacredTree.group.position.set(0, 0, -5.8);
  stageGroup.add(sacredTree.group);

  // Shimmering turquoise waterfall pouring from sacred tree (hidden until revival begins!)
  const fallMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sacredFall = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 4.8), fallMat);
  sacredFall.position.set(0, 2.3, -4.4);
  stageGroup.add(sacredFall);

  // Circular mossy stone Spring Basin in front of the player
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.22, 12, 32), materials.mossyStone);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.set(0, 0.24, -1.9);
  stageGroup.add(basinRim);

  const springWaterMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.15,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.2,
  });
  const springWater = new THREE.Mesh(new THREE.CircleGeometry(1.38, 32), springWaterMat);
  springWater.rotation.x = -Math.PI / 2;
  springWater.position.set(0, 0.18, -1.9);
  stageGroup.add(springWater);

  // Central carved pedestal holding the Golden Key slot
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.96, 12), materials.carvedGateStone);
  pedestal.position.set(0, 0.48, -0.82);
  stageGroup.add(pedestal);

  const keyMesh = createGoldenKey(materials);
  keyMesh.position.set(0, 1.24, -0.58);
  keyMesh.scale.setScalar(1.3);
  stageGroup.add(keyMesh);

  // 7 Standing Rune Stones encircling the Spring of Life
  const stoneMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + ((i + 0.5) / 7) * Math.PI * 1.15 - 0.25;
    const x = Math.cos(a) * 1.9;
    const z = -1.9 + Math.sin(a) * 1.65;

    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.18), materials.carvedGateStone);
    stone.position.set(x, 0.48, z);
    stone.lookAt(0, 0.48, -1.9);
    stageGroup.add(stone);

    const rMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.12,
      roughness: 0.25,
    });
    stoneMats.push(rMat);
    const glyph = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), rMat);
    glyph.position.set(x, 1.08, z);
    stageGroup.add(glyph);
  }

  // Luminous twin spirit deer beside the spring (emerge gradually as forest comes alive!)
  const deerL = createSpiritDeer(materials);
  deerL.position.set(-2.35, 0, -3.4);
  deerL.rotation.y = 0.7;
  deerL.visible = false;
  stageGroup.add(deerL);

  const deerR = createSpiritDeer(materials);
  deerR.position.set(2.35, 0, -3.2);
  deerR.rotation.y = -0.7;
  deerR.visible = false;
  stageGroup.add(deerR);

  const sign = createWoodSignPlaque(
    renderer,
    'چشمه زندگی — بدون محدودیت زمانی',
    ['با آرامش کلید طلایی را در مرکز بگذارید', 'و با انجام ۶ حرکت نهایی، جنگل را احیا کنید'],
    materials,
    '#4ade80',
    1.28,
    0.42
  );
  sign.group.position.set(0, 2.62, -2.35);
  stageGroup.add(sign.group);

  const beacon = createTargetGuideBeacon(stageGroup);

  const steps = [
    { label: 'کلید طلایی را روی پایه مرکزی بگذارید', hint: 'گام ۱ از ۷ · دست خود را روی کلید ببرید' },
    { label: 'دسترسی کنترل‌شده به جلو (یادآوری طناب‌های مرحله ۱)', hint: 'گام ۲ از ۷ · دست‌ها را آرام به سمت جلو دراز کنید' },
    { label: 'انتقال ملایم تنه به راست و چپ (یادآوری پل معلق)', hint: 'گام ۳ از ۷ · تعادل آرام تنه یا باز کردن دست‌ها' },
    { label: 'دسترسی متناوب / متقاطع (یادآوری حشرات)', hint: 'گام ۴ از ۷ · یک دست را آرام به سمت مخالف بدن ببرید' },
    { label: 'حرکت مورب دست‌ها (یادآوری دروازه سنگی)', hint: 'گام ۵ از ۷ · دست راست را کمی بالا و دست چپ را متقارن بگیرید' },
    { label: 'جابه‌جایی طرفین دست‌ها (یادآوری پل رودخانه)', hint: 'گام ۶ از ۷ · هر دو دست را آرام به چپ و راست باز کنید' },
    { label: 'بالا بردن هر دو دست به سوی آسمان (یادآوری باد کوهستان)', hint: 'گام ۷ از ۷ · هر دو دست را به سمت بالا ببرید تا چشمه بجوشد!' },
  ];

  let stepIdx = 0;
  let holdTimer = 0;
  let completed = false;
  let finaleTimer = 0;

  // Stage 7 is explicitly untimed per PDF page 16
  telemetry.timeLeft = 0;

  const updateObjectives = () => {
    const s = steps[Math.min(stepIdx, steps.length - 1)];
    telemetry.objectiveText = s.label;
    telemetry.subHintText = s.hint;
    telemetry.progress = stepIdx / steps.length;
  };
  updateObjectives();

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      // Animate gradual revival of dry forest -> vibrant emerald spring
      const alive = THREE.MathUtils.clamp(stepIdx / steps.length, 0, 1);
      backdrop.setAliveFactor?.(alive);
      fallMat.opacity = alive * 0.72;
      springWaterMat.opacity = 0.2 + alive * 0.72;
      springWaterMat.emissiveIntensity = 0.15 + alive * 0.95;

      // Gradually turn sacred giant tree canopy green too
      const dryC = new THREE.Color(0x6e5c3b);
      const lushC = new THREE.Color(0x2fa84f);
      const treeCol = dryC.lerp(lushC, alive);
      sacredTree.canopyMeshes.forEach((m) => {
        (m.material as THREE.MeshStandardMaterial).color.copy(treeCol);
      });

      // Ignite standing stones one by one
      stoneMats.forEach((mat, i) => {
        mat.emissiveIntensity = i < stepIdx ? 2.1 + Math.sin(elapsed * 3 + i) * 0.3 : 0.12;
      });

      // Reveal spirit deer after step 4
      if (stepIdx >= 4) {
        deerL.visible = true;
        deerR.visible = true;
        deerL.position.y = Math.sin(elapsed * 1.4) * 0.04;
        deerR.position.y = Math.cos(elapsed * 1.4) * 0.04;
      }

      if (stepIdx === 0) {
        keyMesh.rotation.y = elapsed * 1.4;
        beacon.setTarget(keyMesh.position, 0xfde047);
      } else {
        keyMesh.position.lerp(new THREE.Vector3(0, 1.04, -0.82), 1 - Math.exp(-6 * dt));
        beacon.setTarget(null);
      }

      if (completed) {
        finaleTimer += dt;
        return;
      }

      if (telemetry.status !== 'playing') return;

      vrRig.leftHand.root.getWorldPosition(_handL);
      vrRig.rightHand.root.getWorldPosition(_handR);
      const k = vrRig.kinematics;

      let ok = false;
      if (stepIdx === 0) {
        const hitL = vrRig.checkHandInteraction('left', keyMesh.position, 0.3, 0.26, true);
        const hitR = vrRig.checkHandInteraction('right', keyMesh.position, 0.3, 0.26, true);
        ok = hitL.hit || hitR.hit;
      } else if (stepIdx === 1) {
        ok = _handL.z < -0.46 || _handR.z < -0.46;
      } else if (stepIdx === 2) {
        ok = Math.abs(k.trunkLeanX) > 0.03 || k.bilateralSpread > 0.82;
      } else if (stepIdx === 3) {
        ok = k.crossBodyDetected !== 'none' || Math.abs(_handL.x - _handR.x) < 0.25;
      } else if (stepIdx === 4) {
        ok = Math.abs(_handL.y - _handR.y) > 0.16 && Math.max(_handL.y, _handR.y) > 1.18;
      } else if (stepIdx === 5) {
        ok = k.bilateralSpread > 0.7;
      } else if (stepIdx === 6) {
        ok = (_handL.y > 1.24 && _handR.y > 1.24) || k.overheadDetected;
      }

      if (ok) {
        holdTimer += dt;
        if (holdTimer >= 0.72) {
          holdTimer = 0;
          soundEngine.playSensorChime(stepIdx);
          vrRig.triggerHaptic('left', 0.5, 80);
          vrRig.triggerHaptic('right', 0.5, 80);
          stepIdx++;
          if (stepIdx >= steps.length) {
            completed = true;
            telemetry.progress = 1;
            telemetry.objectiveText = 'چشمه زندگی دوباره جوشید و جنگل زنده شد!';
            telemetry.subHintText = 'تبریک! شما جنگل اسرارآمیز را نجات دادید.';
            soundEngine.playSuccess();
            onComplete(600);
          } else {
            updateObjectives();
          }
        }
      } else {
        holdTimer = Math.max(0, holdTimer - dt * 0.4);
      }

      void finaleTimer;
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
    },
  };
}
