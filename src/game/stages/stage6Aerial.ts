import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createForestBackdrop,
  createGoldenKey,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

type WindDir = 'right' | 'left' | 'front' | 'asymmetric';

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();

export function createStage6(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('wind');

  const backdrop = createForestBackdrop(materials, {
    mood: 'mountain',
    treeCount: 28,
    clearRadius: 7.5,
    withPath: true,
    withFlowers: false,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0xfef3c7,
  });
  stageGroup.add(backdrop.group);

  // Rocky alpine lookout ridge platform
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 6.2, 2.2, 16), materials.mossyStone);
  ridge.position.set(0, -1.1, 0);
  ridge.receiveShadow = true;
  stageGroup.add(ridge);

  // Layered distant sunset mountain peaks around horizon
  const peakMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.92 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const dist = 34 + (i % 3) * 8;
    const h = 14 + (i % 4) * 5;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(9 + (i % 3) * 3, h, 7), peakMat);
    peak.position.set(Math.cos(a) * dist, h * 0.42 - 3, Math.sin(a) * dist - 4);
    stageGroup.add(peak);
  }

  // Distant ancient stone watchtower holding the Golden Key
  const tower = new THREE.Group();
  tower.position.set(0, 0, -11.5);
  stageGroup.add(tower);

  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 6.8, 10), materials.carvedGateStone);
  tBase.position.y = 3.4;
  tower.add(tBase);

  const tRoof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.3, 10), materials.darkIron);
  tRoof.position.y = 7.9;
  tower.add(tRoof);

  const towerBeamMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const towerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.72, 12, 12, 1, true), towerBeamMat);
  towerBeam.position.set(0, 5.8, -11.5);
  stageGroup.add(towerBeam);

  // Diegetic wooden wind rule plaque
  const sign = createWoodSignPlaque(
    renderer,
    'قانون بادهای کوهستان',
    ['باد از راست ← پرچم آبی (دست راست)', 'باد از چپ ← پرچم قرمز (دست چپ) | روبه‌رو ← هر دو دست'],
    materials,
    '#fde047',
    1.34,
    0.42
  );
  sign.group.position.set(0, 2.62, -2.35);
  stageGroup.add(sign.group);

  // Two carved wooden flagpole stands with fluttering animated cloth banners
  const buildFlag = (x: number, colorHex: number) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, -0.82);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 1.75, 10), materials.woodWeathered);
    pole.position.y = 0.875;
    grp.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), materials.brushedBrass);
    finial.position.y = 1.77;
    grp.add(finial);

    const clothGeo = new THREE.PlaneGeometry(0.46, 0.28, 10, 4);
    clothGeo.translate(0.23, 0, 0);
    const clothMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.y = 1.48;
    grp.add(cloth);

    const targetPos = new THREE.Vector3(x, 1.44, -0.78);
    stageGroup.add(grp);
    return { grp, cloth, clothGeo, clothMat, targetPos };
  };

  const blueFlag = buildFlag(0.56, 0x38bdf8); // right = blue
  const redFlag = buildFlag(-0.56, 0xef4444); // left = red

  // Swirling animated wind stream ribbons
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const rGeo = new THREE.PlaneGeometry(1.4, 0.06, 12, 1);
    const rm = new THREE.Mesh(rGeo, ribbonMat);
    rm.position.set(-2 + i * 0.8, 1.1 + (i % 3) * 0.45, -1.8 - (i % 2) * 1.4);
    stageGroup.add(rm);
    ribbons.push(rm);
  }

  // Reward Golden Key revealed upon completing all wind patterns
  const keyMesh = createGoldenKey(materials);
  keyMesh.position.set(0, 1.38, -1.05);
  keyMesh.scale.setScalar(1.4);
  keyMesh.visible = false;
  stageGroup.add(keyMesh);

  const beacon = createTargetGuideBeacon(stageGroup);

  const patterns: Array<{ dir: WindDir; label: string; hint: string }> = [
    { dir: 'right', label: 'باد از راست می‌وزد', hint: 'دست راست را به پرچم آبی برسانید' },
    { dir: 'left', label: 'باد از چپ می‌وزد', hint: 'دست چپ را به پرچم قرمز برسانید' },
    { dir: 'front', label: 'باد از روبه‌رو می‌وزد', hint: 'هر دو دست را هم‌زمان به سمت پرچم‌ها بالا ببرید' },
    { dir: 'right', label: 'تندباد از راست!', hint: 'پرچم آبی (دست راست)' },
    { dir: 'left', label: 'تندباد از چپ!', hint: 'پرچم قرمز (دست چپ)' },
    { dir: 'asymmetric', label: 'باد متقاطع کوهستان', hint: 'یک دست بالا و دست دیگر به سمت مخالف' },
  ];

  let pIdx = 0;
  let holdTimer = 0;
  let revealTimer = 0;
  let mode: 'playing' | 'reveal_key' = 'playing';
  let completed = false;
  let failed = false;

  const updateObjectives = () => {
    const pat = patterns[pIdx];
    telemetry.objectiveText = `الگو ${pIdx + 1}/${patterns.length}: ${pat.label}`;
    telemetry.subHintText = pat.hint;
    telemetry.progress = pIdx / patterns.length;
  };
  updateObjectives();

  const animateCloth = (geo: THREE.PlaneGeometry, elapsed: number, dirSign: number, amp: number) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      pos.setZ(i, Math.sin(lx * 10 - elapsed * 12) * amp * (lx + 0.08));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return dirSign;
  };

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      if (completed || failed) {
        if (completed) keyMesh.rotation.y = elapsed * 1.4;
        return;
      }

      if (mode === 'reveal_key') {
        revealTimer += dt;
        keyMesh.visible = true;
        keyMesh.rotation.y = elapsed * 1.8;
        keyMesh.position.y = 1.38 + Math.sin(elapsed * 3) * 0.06;
        towerBeamMat.opacity = 0.25 + Math.sin(elapsed * 4) * 0.08;
        if (revealTimer >= 1.6) {
          completed = true;
          soundEngine.playSuccess();
          onComplete(420 + Math.round(telemetry.timeLeft));
        }
        return;
      }

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان عبور از گذرگاه بادها تمام شد.');
          return;
        }
      }

      const pat = patterns[pIdx];
      const windSign = pat.dir === 'right' ? -1 : pat.dir === 'left' ? 1 : 0;

      // Drive wind ribbons & fluttering banners dynamically
      ribbons.forEach((rm, i) => {
        const speed = 2.6 + (i % 3) * 0.7;
        if (windSign !== 0) {
          rm.position.x += windSign * speed * dt;
          if (Math.abs(rm.position.x) > 3.5) rm.position.x = -windSign * 3.5;
          rm.rotation.y = 0;
        } else {
          rm.position.z += speed * dt;
          if (rm.position.z > 0.5) rm.position.z = -3.8;
          rm.rotation.y = Math.PI / 2;
        }
      });

      animateCloth(blueFlag.clothGeo, elapsed, windSign, pat.dir === 'right' ? 0.26 : 0.12);
      animateCloth(redFlag.clothGeo, elapsed, windSign, pat.dir === 'left' ? 0.26 : 0.12);
      blueFlag.cloth.rotation.y = windSign === -1 ? Math.PI : 0.15;
      redFlag.cloth.rotation.y = windSign === 1 ? 0 : Math.PI - 0.15;

      blueFlag.clothMat.emissiveIntensity = pat.dir === 'right' || pat.dir === 'front' ? 1.15 : 0.25;
      redFlag.clothMat.emissiveIntensity = pat.dir === 'left' || pat.dir === 'front' ? 1.15 : 0.25;

      if (pat.dir === 'right') beacon.setTarget(blueFlag.targetPos, 0x38bdf8);
      else if (pat.dir === 'left') beacon.setTarget(redFlag.targetPos, 0xef4444);
      else beacon.setTarget(new THREE.Vector3(0, 1.56, -0.78), 0xfde047);

      vrRig.leftHand.root.getWorldPosition(_handL);
      vrRig.rightHand.root.getWorldPosition(_handR);

      let matched = false;
      if (pat.dir === 'right') {
        const hitR = vrRig.checkHandInteraction('right', blueFlag.targetPos, 0.36, 0.28, true);
        matched = hitR.hit || _handR.x > 0.28;
      } else if (pat.dir === 'left') {
        const hitL = vrRig.checkHandInteraction('left', redFlag.targetPos, 0.36, 0.28, true);
        matched = hitL.hit || _handL.x < -0.28;
      } else if (pat.dir === 'front') {
        matched = (_handL.y > 1.2 && _handR.y > 1.2) || (vrRig.isHandActionPressed('left') && vrRig.isHandActionPressed('right'));
      } else {
        matched = Math.abs(_handL.y - _handR.y) > 0.2 && Math.max(_handL.y, _handR.y) > 1.24;
      }

      if (telemetry.status === 'playing' && matched) {
        holdTimer += dt;
        if (holdTimer >= 0.72) {
          holdTimer = 0;
          soundEngine.playSensorChime(pIdx + 1);
          vrRig.triggerHaptic('left', 0.45, 70);
          vrRig.triggerHaptic('right', 0.45, 70);
          pIdx++;
          if (pIdx >= patterns.length) {
            mode = 'reveal_key';
            beacon.setTarget(keyMesh.position, 0xfde047);
            telemetry.objectiveText = 'در برج باز شد! کلید طلایی چشمه زندگی ظاهر گردید';
            telemetry.subHintText = 'آماده ورود به چشمه زندگی...';
            telemetry.progress = 1;
          } else {
            updateObjectives();
          }
        }
      } else {
        holdTimer = Math.max(0, holdTimer - dt * 0.6);
      }
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
      ribbons.forEach((r) => r.geometry.dispose());
    },
  };
}
