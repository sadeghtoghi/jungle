import * as THREE from 'three';
import { soundEngine } from '../audio';
import {
  createAncientHeroTree,
  createForestBackdrop,
  createTargetGuideBeacon,
  createWoodSignPlaque,
} from './forestWorld';
import { StageContext, StageController } from './stageTypes';

interface RopeUnit {
  id: number; // 0=red(right), 1=blue(left), 2=green(center-top)
  label: string;
  colorHex: number;
  side: 'left' | 'right' | 'any';
  anchorPos: THREE.Vector3;
  restHandlePos: THREE.Vector3;
  currentHandlePos: THREE.Vector3;
  ropeMesh: THREE.Mesh;
  handleGroup: THREE.Group;
  markerMat: THREE.MeshStandardMaterial;
  pullProgress: number;
  cooldown: number;
}

const _handL = new THREE.Vector3();
const _handR = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();

export function createStage1(ctx: StageContext): StageController {
  const { stageGroup, materials, renderer, vrRig, telemetry, onComplete, onFail } = ctx;
  soundEngine.setAmbience('forest');

  const backdrop = createForestBackdrop(materials, {
    mood: 'sunlit',
    treeCount: 44,
    clearRadius: 4.5,
    withPath: true,
    withFlowers: true,
    withSunbeams: true,
    withBirds: true,
    fireflyColor: 0xfff3b0,
  });
  stageGroup.add(backdrop.group);

  // Flanking ancient hero oak trees framing the entrance arch
  const leftOak = createAncientHeroTree(materials, 0.92, false);
  leftOak.group.position.set(-3.4, 0, -3.8);
  leftOak.group.rotation.y = 0.6;
  stageGroup.add(leftOak.group);

  const rightOak = createAncientHeroTree(materials, 0.96, false);
  rightOak.group.position.set(3.5, 0, -3.9);
  rightOak.group.rotation.y = -0.8;
  stageGroup.add(rightOak.group);

  // Mossy stone & timber arched forest gateway
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -3.2);
  stageGroup.add(archGroup);

  for (const sx of [-1, 1]) {
    const pillarBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), materials.mossyStone);
    pillarBase.position.set(sx * 1.95, 0.22, 0);
    pillarBase.castShadow = true;
    pillarBase.receiveShadow = true;
    archGroup.add(pillarBase);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.75, 10), materials.barkAncient);
    pillar.position.set(sx * 1.95, 1.65, 0);
    pillar.castShadow = true;
    archGroup.add(pillar);

    const capital = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.26, 0.74), materials.carvedGateStone);
    capital.position.set(sx * 1.95, 3.05, 0);
    archGroup.add(capital);
  }

  // Curved mossy arch beam spanning overhead
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.1, 2.9, 0),
    new THREE.Vector3(-1.2, 3.65, 0),
    new THREE.Vector3(0, 3.9, 0),
    new THREE.Vector3(1.2, 3.65, 0),
    new THREE.Vector3(2.1, 2.9, 0),
  ]);
  const archBeam = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 24, 0.28, 10, false), materials.barkAncient);
  archBeam.castShadow = true;
  archGroup.add(archBeam);

  // Arch moss trim
  const mossCap = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 20, 0.16, 8, false), materials.foliageLush);
  mossCap.position.y = 0.22;
  archGroup.add(mossCap);

  // Overhead horizontal oak branch closer to the seated player holding the 3 ropes
  const ropeBeamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.8, 2.22, -0.82),
    new THREE.Vector3(-0.6, 2.38, -0.78),
    new THREE.Vector3(0.55, 2.32, -0.8),
    new THREE.Vector3(1.8, 2.18, -0.82),
  ]);
  const ropeBeam = new THREE.Mesh(new THREE.TubeGeometry(ropeBeamCurve, 20, 0.095, 10, false), materials.barkDark);
  ropeBeam.castShadow = true;
  stageGroup.add(ropeBeam);

  // Movable tangled branches & vine curtain blocking the arch opening (part open on completion!)
  const leftBarrier = new THREE.Group();
  const rightBarrier = new THREE.Group();
  leftBarrier.position.set(0, 0, -3.0);
  rightBarrier.position.set(0, 0, -3.0);
  stageGroup.add(leftBarrier, rightBarrier);

  const buildBranch = (dir: -1 | 1, yBase: number, slope: number) => {
    const grp = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 1.95, yBase, 0.08),
      new THREE.Vector3(dir * 0.9, yBase + slope * 0.5, 0.18),
      new THREE.Vector3(dir * -0.18, yBase + slope, -0.05),
    ]);
    const limb = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.075, 8, false), materials.barkDark);
    grp.add(limb);

    for (const t of [0.25, 0.55, 0.85]) {
      const p = curve.getPoint(t);
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), t > 0.5 ? materials.foliageLush : materials.foliageDeep);
      leaf.position.set(p.x, p.y + 0.08, p.z + 0.08);
      leaf.scale.set(1.4, 0.72, 0.85);
      grp.add(leaf);
    }
    return grp;
  };

  leftBarrier.add(buildBranch(-1, 0.85, 0.65), buildBranch(-1, 1.85, -0.2), buildBranch(-1, 2.5, -0.45));
  rightBarrier.add(buildBranch(1, 0.95, 0.5), buildBranch(1, 1.9, -0.35), buildBranch(1, 2.65, -0.3));

  // Diegetic wooden sign plaque above the arch showing the rope pull rule
  const sign = createWoodSignPlaque(
    renderer,
    'طناب‌های رنگی راهنما',
    ['ترتیب روشن شدن رنگ‌ها را حفظ کنید', 'قرمز (راست) · آبی (چپ) · سبز (مرکز)'],
    materials,
    '#fde047',
    1.15,
    0.42
  );
  sign.group.position.set(0, 2.66, -2.18);
  stageGroup.add(sign.group);

  // Build 3 hanging twisted hemp ropes with carved colored brass-rimmed wooden handles
  const ropeSpecs = [
    { id: 0, label: 'قرمز', colorHex: 0xef4444, side: 'right' as const, x: 0.44, anchorY: 2.31, handleY: 1.15, z: -0.78 },
    { id: 1, label: 'آبی', colorHex: 0x38bdf8, side: 'left' as const, x: -0.44, anchorY: 2.35, handleY: 1.15, z: -0.78 },
    { id: 2, label: 'سبز', colorHex: 0x4ade80, side: 'any' as const, x: 0.0, anchorY: 2.36, handleY: 1.38, z: -0.82 },
  ];

  const ropes: RopeUnit[] = ropeSpecs.map((spec) => {
    const anchorPos = new THREE.Vector3(spec.x, spec.anchorY, spec.z);
    const restHandlePos = new THREE.Vector3(spec.x, spec.handleY, spec.z + 0.08);
    const currentHandlePos = restHandlePos.clone();

    // Brass collar lashed around oak branch
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 18), materials.brushedBrass);
    lash.position.copy(anchorPos);
    lash.rotation.y = Math.PI / 2;
    stageGroup.add(lash);

    // Dynamic rope cylinder connecting anchor -> handle
    const ropeGeo = new THREE.CylinderGeometry(0.022, 0.025, 1, 10);
    const ropeMesh = new THREE.Mesh(ropeGeo, materials.hempRope);
    ropeMesh.castShadow = true;
    stageGroup.add(ropeMesh);

    // Handle grip assembly
    const handleGroup = new THREE.Group();
    const markerMat = new THREE.MeshStandardMaterial({
      color: spec.colorHex,
      emissive: spec.colorHex,
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.2,
    });

    const gripRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.018, 10, 24), markerMat);
    gripRing.rotation.x = Math.PI / 2;
    handleGroup.add(gripRing);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), markerMat);
    orb.position.y = 0.065;
    handleGroup.add(orb);

    const woodBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 10), materials.woodPlank);
    woodBar.rotation.z = Math.PI / 2;
    handleGroup.add(woodBar);

    handleGroup.position.copy(currentHandlePos);
    stageGroup.add(handleGroup);

    return {
      ...spec,
      anchorPos,
      restHandlePos,
      currentHandlePos,
      ropeMesh,
      handleGroup,
      markerMat,
      pullProgress: 0,
      cooldown: 0,
    };
  });

  const syncRopeMesh = (r: RopeUnit) => {
    const dist = r.anchorPos.distanceTo(r.currentHandlePos);
    r.ropeMesh.position.copy(r.anchorPos).lerp(r.currentHandlePos, 0.5);
    r.ropeMesh.scale.set(1, Math.max(0.1, dist), 1);
    _tmpDir.subVectors(r.currentHandlePos, r.anchorPos).normalize();
    r.ropeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), _tmpDir);
    r.handleGroup.position.copy(r.currentHandlePos);
  };
  ropes.forEach(syncRopeMesh);

  const beacon = createTargetGuideBeacon(stageGroup);

  // 2 rounds of 3 color-ordered rope pulls (total 6 pulls)
  const sequences: number[][] = [
    [0, 1, 2], // قرمز ← آبی ← سبز
    [2, 0, 1], // سبز ← قرمز ← آبی
  ];
  let roundIdx = 0;
  let stepIdx = 0;
  let mode: 'showing' | 'input' | 'opening' = 'showing';
  let timer = 0.8;
  let flashIndex = -1;
  let completed = false;
  let failed = false;

  const totalPulls = sequences.length * 3;
  let pullsDone = 0;

  const updateObjectives = () => {
    const seq = sequences[roundIdx];
    const seqNames = seq.map((id) => ropes[id].label).join(' ← ');
    if (mode === 'showing') {
      telemetry.objectiveText = `دور ${roundIdx + 1}: به ترتیب رنگ‌ها دقت کنید`;
      telemetry.subHintText = seqNames;
    } else if (mode === 'input') {
      const target = ropes[seq[stepIdx]];
      telemetry.objectiveText = `طناب ${target.label} را به سمت بدن بکشید (${stepIdx + 1}/۳)`;
      telemetry.subHintText = `دست خود را به جلو برده و حلقه ${target.label} را بکشید`;
    } else {
      telemetry.objectiveText = 'مسیر جنگل باز شد!';
      telemetry.subHintText = 'شاخه‌ها کنار می‌روند...';
    }
    telemetry.progress = pullsDone / totalPulls;
  };
  updateObjectives();

  return {
    update: (dt: number, elapsed: number) => {
      backdrop.update(elapsed, dt);
      beacon.update(elapsed);

      if (completed || failed) {
        if (completed) {
          leftBarrier.position.x = THREE.MathUtils.damp(leftBarrier.position.x, -2.6, 2.2, dt);
          rightBarrier.position.x = THREE.MathUtils.damp(rightBarrier.position.x, 2.6, 2.2, dt);
        }
        return;
      }

      if (telemetry.status === 'playing') {
        telemetry.timeLeft = Math.max(0, telemetry.timeLeft - dt);
        if (telemetry.timeLeft <= 0) {
          failed = true;
          onFail('زمان جمع کردن طناب‌ها به پایان رسید.');
          return;
        }
      }

      // Opening animation before stage_clear callback
      if (mode === 'opening') {
        timer += dt;
        leftBarrier.position.x = THREE.MathUtils.damp(leftBarrier.position.x, -2.6, 2.5, dt);
        rightBarrier.position.x = THREE.MathUtils.damp(rightBarrier.position.x, 2.6, 2.5, dt);
        beacon.setTarget(null);
        if (timer >= 1.4) {
          completed = true;
          soundEngine.playSuccess();
          onComplete(250 + Math.round(telemetry.timeLeft));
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
            ropes.forEach((r) => {
              r.markerMat.emissiveIntensity = 0.25;
            });
            updateObjectives();
          } else {
            const activeId = seq[flashIndex];
            soundEngine.playSensorChime(activeId);
            ropes.forEach((r) => {
              r.markerMat.emissiveIntensity = r.id === activeId ? 2.4 : 0.16;
            });
            beacon.setTarget(ropes[activeId].restHandlePos, ropes[activeId].colorHex);
            timer = 1.05;
          }
        }
      } else if (mode === 'input') {
        vrRig.leftHand.root.getWorldPosition(_handL);
        vrRig.rightHand.root.getWorldPosition(_handR);
        const expectedId = sequences[roundIdx][stepIdx];
        beacon.setTarget(ropes[expectedId].restHandlePos, ropes[expectedId].colorHex);

        for (const r of ropes) {
          r.cooldown = Math.max(0, r.cooldown - dt);
          const hitL = vrRig.checkHandInteraction('left', r.currentHandlePos, 0.28, 0.24, true);
          const hitR = vrRig.checkHandInteraction('right', r.currentHandlePos, 0.28, 0.24, true);
          const nearHand = hitL.hit || hitR.hit;
          const byRay = hitL.byRay || hitR.byRay;
          const useLeft = hitL.hit && (!hitR.hit || hitL.dist < hitR.dist);
          const isTarget = r.id === expectedId;

          r.markerMat.emissiveIntensity = THREE.MathUtils.damp(
            r.markerMat.emissiveIntensity,
            isTarget ? 1.25 + Math.sin(elapsed * 5) * 0.35 : 0.22,
            10,
            dt
          );

          if (nearHand && r.cooldown <= 0 && telemetry.status === 'playing') {
            if (byRay) {
              // Ray + Trigger pulls smoothly straight toward the player
              r.currentHandlePos.z = THREE.MathUtils.damp(r.currentHandlePos.z, r.restHandlePos.z + 0.34, 14, dt);
              r.pullProgress = Math.min(1, r.pullProgress + dt * 3.0);
            } else {
              const handZ = useLeft ? _handL.z : _handR.z;
              const pullTargetZ = Math.min(handZ, r.restHandlePos.z + 0.35);
              r.currentHandlePos.z = THREE.MathUtils.damp(r.currentHandlePos.z, Math.max(r.restHandlePos.z, pullTargetZ + 0.12), 14, dt);
              r.pullProgress = Math.min(1, r.pullProgress + dt * 1.65);
            }

            if (r.pullProgress >= 1.0) {
              r.cooldown = 0.85;
              r.pullProgress = 0;
              if (r.id === expectedId) {
                soundEngine.playRopePull();
                vrRig.triggerHaptic(useLeft ? 'left' : 'right', 0.65, 90);
                pullsDone++;
                stepIdx++;
                // Slowly part branches incrementally as progress grows
                const frac = pullsDone / totalPulls;
                leftBarrier.position.x = -frac * 1.1;
                rightBarrier.position.x = frac * 1.1;

                if (stepIdx >= sequences[roundIdx].length) {
                  roundIdx++;
                  if (roundIdx >= sequences.length) {
                    mode = 'opening';
                    timer = 0;
                    beacon.setTarget(null);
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
                telemetry.subHintText = `اشتباه بود! الان نوبت طناب ${ropes[expectedId].label} است.`;
                vrRig.triggerHaptic(useLeft ? 'left' : 'right', 0.8, 120);
              }
            }
          } else {
            r.pullProgress = Math.max(0, r.pullProgress - dt * 1.5);
            r.currentHandlePos.lerp(r.restHandlePos, 1 - Math.exp(-8 * dt));
          }
        }
      }

      ropes.forEach(syncRopeMesh);
    },
    dispose: () => {
      backdrop.dispose();
      sign.tex.dispose();
    },
  };
}
