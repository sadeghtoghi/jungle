import * as THREE from 'three';
import { AtlantisMaterials } from '../materials';

export type ForestMood = 'sunlit' | 'misty' | 'twilight' | 'ancient_gate' | 'river' | 'mountain' | 'spring';

export interface ForestBackdropOptions {
  mood: ForestMood;
  treeCount?: number;
  clearRadius?: number;
  withPath?: boolean;
  withFlowers?: boolean;
  withSunbeams?: boolean;
  withBirds?: boolean;
  fireflyColor?: number;
  dryFoliage?: boolean;
}

export interface ForestBackdrop {
  group: THREE.Group;
  fireflies: THREE.Points;
  foliageMesh?: THREE.InstancedMesh;
  update: (elapsed: number, dt?: number) => void;
  setAliveFactor?: (factor: number) => void; // 0 = dry autumn, 1 = lush emerald spring (Stage 7!)
  dispose: () => void;
}

export function createTargetGuideBeacon(stageGroup: THREE.Group) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.115, 0.142, 32), mat);
  group.add(ring);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.085, 0.095, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })
  );
  group.add(innerRing);

  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.075, 10), mat);
  arrow.rotation.x = Math.PI;
  arrow.position.y = 0.21;
  group.add(arrow);

  group.visible = false;
  stageGroup.add(group);

  let targetPos: THREE.Vector3 | null = null;

  return {
    group,
    setTarget: (pos: THREE.Vector3 | null, colorHex = 0xfde047) => {
      targetPos = pos ? pos.clone() : null;
      mat.color.setHex(colorHex);
      group.visible = Boolean(targetPos);
      if (targetPos) group.position.copy(targetPos);
    },
    update: (elapsed: number) => {
      if (!targetPos) return;
      ring.lookAt(0, 1.25, 0);
      innerRing.lookAt(0, 1.25, 0);
      const scale = 1.0 + Math.sin(elapsed * 4.2) * 0.11;
      ring.scale.setScalar(scale);
      arrow.position.y = 0.22 + Math.sin(elapsed * 4.5) * 0.025;
      arrow.rotation.y = elapsed * 2.0;
    },
  };
}

export function makeSignTexture(
  title: string,
  lines: string[],
  accentHex = '#4ade80',
  bgHex = 'rgba(20, 30, 22, 0.92)'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 360;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(10, 10, c.width - 20, c.height - 20, 24);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner carved wood border
  ctx.strokeStyle = 'rgba(214, 180, 110, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(22, 22, c.width - 44, c.height - 44, 18);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 38px Vazirmatn, sans-serif';
  ctx.fillText(title, c.width / 2, 86);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 30px Vazirmatn, sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, c.width / 2, 160 + idx * 54);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodSignPlaque(
  renderer: THREE.WebGLRenderer,
  title: string,
  lines: string[],
  materials: AtlantisMaterials,
  accentHex = '#fde047',
  width = 1.05,
  height = 0.48
): { group: THREE.Group; tex: THREE.CanvasTexture } {
  const group = new THREE.Group();
  const tex = makeSignTexture(title, lines, accentHex);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.045),
    materials.woodWeathered
  );
  frame.castShadow = true;
  group.add(frame);

  const brassTrim = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, 0.028, 0.056),
    materials.brushedBrass
  );
  brassTrim.position.y = height / 2 + 0.038;
  group.add(brassTrim);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
  face.position.z = 0.026;
  group.add(face);

  return { group, tex };
}

/**
 * Composite Ancient Hero Oak Tree (7+ distinct parts: flared roots, gnarled trunk, limbs, canopy tiers)
 */
export function createAncientHeroTree(
  materials: AtlantisMaterials,
  scale = 1.0,
  dryMode = false
): { group: THREE.Group; canopyMeshes: THREE.Mesh[] } {
  const group = new THREE.Group();
  const canopyMeshes: THREE.Mesh[] = [];
  const barkMat = materials.barkAncient;
  const leafMat = dryMode ? materials.foliageDry.clone() : materials.foliageLush.clone();

  // Flared buttress roots sitting flush at y = 0
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.random() * 0.35;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3),
      new THREE.Vector3(Math.cos(a) * 0.85, 0.25, Math.sin(a) * 0.85),
      new THREE.Vector3(Math.cos(a) * 1.45, -0.05, Math.sin(a) * 1.45),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 10, 0.19, 8, false), barkMat);
    root.castShadow = true;
    root.receiveShadow = true;
    group.add(root);
  }

  // Tapered slightly curved trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 4.6, 12), barkMat);
  trunk.position.y = 2.25;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Mossy collar ring at base
  const mossBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.96, 0.22, 12), materials.foliageDeep);
  mossBase.position.y = 0.08;
  group.add(mossBase);

  // Thick primary limbs curving outwards
  const limbAngles = [0.2, 1.8, 3.3, 4.9];
  limbAngles.forEach((ang, idx) => {
    const endX = Math.cos(ang) * (2.1 + (idx % 2) * 0.45);
    const endZ = Math.sin(ang) * (2.1 + (idx % 2) * 0.45);
    const limbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.25, 3.6 + idx * 0.18, Math.sin(ang) * 0.25),
      new THREE.Vector3(endX * 0.6, 4.6 + idx * 0.2, endZ * 0.6),
      new THREE.Vector3(endX, 5.2 + idx * 0.15, endZ),
    ]);
    const limb = new THREE.Mesh(new THREE.TubeGeometry(limbCurve, 10, 0.17, 8, false), barkMat);
    limb.castShadow = true;
    group.add(limb);

    const cluster = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45 + (idx % 2) * 0.35, 1), leafMat);
    cluster.position.set(endX, 5.55 + idx * 0.15, endZ);
    cluster.scale.set(1.25, 0.78, 1.15);
    cluster.castShadow = true;
    group.add(cluster);
    canopyMeshes.push(cluster);
  });

  // Main crown dome
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), leafMat);
  crown.position.set(0, 6.25, 0);
  crown.scale.set(1.25, 0.78, 1.25);
  crown.castShadow = true;
  group.add(crown);
  canopyMeshes.push(crown);

  group.scale.setScalar(scale);
  return { group, canopyMeshes };
}

/**
 * Multi-part Wrought-Iron Hanging Forest Lantern
 */
export function createHangingLantern(
  colorHex: number,
  materials: AtlantisMaterials
): { group: THREE.Group; core: THREE.Mesh; coreMat: THREE.MeshStandardMaterial; light: THREE.PointLight } {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.05,
  });

  // Chain link / hook at top
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 16), materials.darkIron);
  hook.position.y = 0.2;
  group.add(hook);

  // Turned metal cap (Lathe)
  const capPts = [
    new THREE.Vector2(0, 0.18),
    new THREE.Vector2(0.04, 0.16),
    new THREE.Vector2(0.11, 0.11),
    new THREE.Vector2(0.125, 0.09),
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 10), materials.darkIron);
  group.add(cap);

  // Glowing glass core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.15, 10), coreMat);
  core.position.y = 0.015;
  group.add(core);

  // 4 forged vertical iron cage bars
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.17, 6), materials.darkIron);
    bar.position.set(Math.cos(a) * 0.088, 0.015, Math.sin(a) * 0.088);
    group.add(bar);
  }

  // Bottom saucer & finial
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.06, 0.045, 10), materials.darkIron);
  base.position.y = -0.08;
  group.add(base);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.06, 8), materials.brushedBrass);
  finial.rotation.x = Math.PI;
  finial.position.y = -0.13;
  group.add(finial);

  const light = new THREE.PointLight(colorHex, 0.35, 3.2, 2);
  light.position.y = 0.015;
  group.add(light);

  return { group, core, coreMat, light };
}

/**
 * Detailed 3D Glowing Forest Insect (for Stage 3)
 * Segmented striped body, thorax, head, antennae, flapping translucent wings, luminous tail core!
 */
export function createForestInsect(
  colorHex: number,
  materials: AtlantisMaterials
): { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh } {
  const group = new THREE.Group();

  const glowMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.1,
  });

  const chitinMat = new THREE.MeshStandardMaterial({
    color: 0x1e1916,
    roughness: 0.4,
    metalness: 0.35,
  });

  // Glowing striped abdomen
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), glowMat);
  abdomen.scale.set(0.88, 0.85, 1.38);
  abdomen.position.set(0, 0, -0.08);
  group.add(abdomen);

  for (const rz of [-0.04, -0.085, -0.13]) {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.01, 6, 16), chitinMat);
    stripe.position.set(0, 0, rz);
    group.add(stripe);
  }

  // Thorax
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), chitinMat);
  thorax.position.set(0, 0.008, 0.025);
  group.add(thorax);

  // Head & glowing eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), chitinMat);
  head.position.set(0, 0.016, 0.088);
  group.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.012, 8, 8);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, glowMat);
    eye.position.set(side * 0.026, 0.024, 0.114);
    group.add(eye);

    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.055, 6), materials.brushedBrass);
    ant.position.set(side * 0.018, 0.055, 0.112);
    ant.rotation.set(0.55, 0, side * -0.35);
    group.add(ant);
  }

  // Iridescent translucent wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(0.09, 0.065, 0.21, 0.02);
  wingShape.quadraticCurveTo(0.18, -0.04, 0.06, -0.03);
  wingShape.closePath();

  const wingGeo = new THREE.ShapeGeometry(wingShape);
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: colorHex,
    emissiveIntensity: 0.3,
    transparent: true,
    opacity: 0.55,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(0.03, 0.045, 0.025);
  rightWing.rotation.x = -Math.PI / 2;
  group.add(rightWing);

  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.scale.x = -1;
  leftWing.position.set(-0.03, 0.045, 0.025);
  leftWing.rotation.x = -Math.PI / 2;
  group.add(leftWing);

  // Subtle ambient halo light
  const pt = new THREE.PointLight(colorHex, 0.6, 2.2, 2);
  pt.position.set(0, 0, -0.06);
  group.add(pt);

  return { group, leftWing, rightWing };
}

/**
 * Carved Stone Rune Medallion (Circle, Triangle, Square) for Stage 4 & Stage 7
 */
export function createRuneMedallion(
  symbol: 'circle' | 'triangle' | 'square',
  colorHex: number,
  materials: AtlantisMaterials
): { group: THREE.Group; glowMat: THREE.MeshStandardMaterial; setLit: (on: boolean, boost?: number) => void } {
  const group = new THREE.Group();

  const glowMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.2,
  });

  // Stone disc backing
  const backing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.055, 24), materials.carvedGateStone);
  backing.rotation.x = Math.PI / 2;
  group.add(backing);

  // Brushed brass outer bezel
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 10, 28), materials.brushedBrass);
  bezel.position.z = 0.026;
  group.add(bezel);

  // Recessed dark tablet face
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.132, 24), new THREE.MeshStandardMaterial({ color: 0x161f1e, roughness: 0.85 }));
  face.position.z = 0.029;
  group.add(face);

  // Distinct geometric rune symbol
  let rune: THREE.Mesh;
  if (symbol === 'circle') {
    rune = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 10, 28), glowMat);
  } else if (symbol === 'triangle') {
    rune = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 8, 3), glowMat);
    rune.rotation.z = Math.PI / 2;
    rune.position.y = -0.012;
  } else {
    const sqShape = new THREE.Shape();
    sqShape.moveTo(-0.065, -0.065);
    sqShape.lineTo(0.065, -0.065);
    sqShape.lineTo(0.065, 0.065);
    sqShape.lineTo(-0.065, 0.065);
    sqShape.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-0.042, -0.042);
    hole.lineTo(0.042, -0.042);
    hole.lineTo(0.042, 0.042);
    hole.lineTo(-0.042, 0.042);
    hole.closePath();
    sqShape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sqShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 });
    geo.center();
    rune = new THREE.Mesh(geo, glowMat);
  }
  rune.position.z = 0.042;
  group.add(rune);

  return {
    group,
    glowMat,
    setLit: (on: boolean, boost = 1.9) => {
      glowMat.emissiveIntensity = on ? boost : 0.22;
      glowMat.color.setHex(on ? colorHex : 0x64748b);
    },
  };
}

/**
 * Ornate Golden Key of the Spring of Life (Stage 6 Reward & Stage 7 Centerpiece)
 */
export function createGoldenKey(materials: AtlantisMaterials): THREE.Group {
  const group = new THREE.Group();
  const gold = materials.brushedBrass;

  // Bow ring
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 10, 24), gold);
  bow.position.y = 0.14;
  group.add(bow);

  // Inner turquoise gem in bow
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), materials.cyanGlow);
  gem.position.y = 0.14;
  group.add(gem);

  // Fluted shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.24, 12), gold);
  shaft.position.y = -0.03;
  group.add(shaft);

  // Collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 8, 16), gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.07;
  group.add(collar);

  // Key teeth
  for (const [ty, len] of [
    [-0.1, 0.048],
    [-0.135, 0.034],
  ]) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(len, 0.022, 0.016), gold);
    tooth.position.set(len / 2 + 0.006, ty, 0);
    group.add(tooth);
  }

  return group;
}

/**
 * Full 360° Natural Outdoor Forest Backdrop (Zero artificial walls!)
 */
export function createForestBackdrop(
  materials: AtlantisMaterials,
  opts: ForestBackdropOptions
): ForestBackdrop {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const clearR = opts.clearRadius ?? 4.6;
  const treeCount = opts.treeCount ?? 46;

  // 1. Expansive Rolling Mossy Forest Ground
  const groundGeo = new THREE.PlaneGeometry(110, 110, 56, 56);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const z = gPos.getZ(i);
    const dist = Math.hypot(x, z);
    const hill =
      dist > clearR + 1.8
        ? Math.sin(x * 0.09) * 0.9 + Math.cos(z * 0.085) * 0.9 + Math.min(7.5, (dist - (clearR + 1.8)) * 0.14)
        : 0;
    gPos.setY(i, hill - 0.02);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, materials.grassGround);
  ground.receiveShadow = true;
  group.add(ground);
  disposables.push(groundGeo);

  // 2. Winding Dirt Trail leading forward into the forest
  if (opts.withPath !== false) {
    const pathGeo = new THREE.PlaneGeometry(2.6, 46, 8, 28);
    pathGeo.rotateX(-Math.PI / 2);
    const pPos = pathGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const z = pPos.getZ(i);
      const curveX = Math.sin(z * 0.11) * 0.65;
      pPos.setX(i, pPos.getX(i) + curveX);
    }
    pathGeo.computeVertexNormals();
    const pathMesh = new THREE.Mesh(pathGeo, materials.forestDirt);
    pathMesh.position.set(0, 0.025, -14);
    pathMesh.receiveShadow = true;
    group.add(pathMesh);
    disposables.push(pathGeo);
  }

  // 3. Instanced 360° Ring of Forest Trees (trunks + multi-layered canopies)
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.48, 6.2, 9);
  trunkGeo.translate(0, 3.1, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, materials.barkDark, treeCount);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const crownGeo = new THREE.IcosahedronGeometry(1.95, 1);
  const crownMat = (opts.dryFoliage ? materials.foliageDry : materials.foliageLush).clone();
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount * 2);

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const lushPalette = [0x245520, 0x306b26, 0x3d7d2e, 0x4c8c32, 0x1d4620];
  const dryPalette = [0x6e5c3b, 0x7d653e, 0x5d4f37, 0x876c42, 0x544a38];

  for (let i = 0; i < treeCount; i++) {
    let angle = (i / treeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    // Keep narrow forward view corridor open slightly if there is a path
    if (opts.withPath !== false && Math.abs(Math.sin(angle)) < 0.22 && Math.cos(angle) < 0) {
      angle += angle > Math.PI ? 0.26 : -0.26;
    }
    const radius = clearR + 3.2 + (i % 4) * 3.8 + Math.random() * 2.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const scaleY = 0.85 + Math.random() * 0.95;
    const scaleR = 0.85 + Math.random() * 0.45;
    const groundY = Math.max(0, (radius - (clearR + 1.8)) * 0.08);

    dummy.position.set(x, groundY - 0.25, z);
    dummy.rotation.set((Math.random() - 0.5) * 0.06, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.06);
    dummy.scale.set(scaleR, scaleY, scaleR);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    // Lower canopy lobe
    dummy.position.set(x, groundY + 4.4 * scaleY, z);
    dummy.scale.set(scaleR * 1.15, scaleY * 0.72, scaleR * 1.1);
    dummy.updateMatrix();
    crowns.setMatrixAt(i * 2, dummy.matrix);
    col.setHex((opts.dryFoliage ? dryPalette : lushPalette)[i % 5]);
    crowns.setColorAt(i * 2, col);

    // Upper canopy lobe
    dummy.position.set(x + (Math.random() - 0.5) * 0.9, groundY + 6.0 * scaleY, z + (Math.random() - 0.5) * 0.9);
    dummy.scale.set(scaleR * 0.88, scaleY * 0.65, scaleR * 0.92);
    dummy.updateMatrix();
    crowns.setMatrixAt(i * 2 + 1, dummy.matrix);
    col.setHex((opts.dryFoliage ? dryPalette : lushPalette)[(i + 2) % 5]);
    crowns.setColorAt(i * 2 + 1, col);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);
  disposables.push(trunkGeo, crownGeo, crownMat);

  // 4. Mossy Boulders around outer ring
  const rockGeo = new THREE.DodecahedronGeometry(0.55, 1);
  const rockCount = 30;
  const rocks = new THREE.InstancedMesh(rockGeo, materials.mossyStone, rockCount);
  for (let i = 0; i < rockCount; i++) {
    const a = (i / rockCount) * Math.PI * 2 + Math.random() * 0.25;
    const r = clearR + 1.2 + Math.random() * 8.5;
    const s = 0.65 + Math.random() * 1.1;
    dummy.position.set(Math.cos(a) * r, s * 0.22 - 0.1, Math.sin(a) * r);
    dummy.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.4);
    dummy.scale.set(s * 1.3, s * 0.68, s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  rocks.computeBoundingSphere();
  group.add(rocks);
  disposables.push(rockGeo);

  // 5. Wildflowers / glowing forest blossoms
  const flowerGroups: THREE.InstancedMesh[] = [];
  if (opts.withFlowers !== false) {
    const fCount = 48;
    const fGeo = new THREE.DodecahedronGeometry(0.085, 0);
    const fMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: opts.mood === 'twilight' ? 0x6b21a8 : 0x222200,
      emissiveIntensity: opts.mood === 'twilight' ? 0.5 : 0.15,
      roughness: 0.6,
    });
    const flowers = new THREE.InstancedMesh(fGeo, fMat, fCount);
    const palette =
      opts.mood === 'twilight'
        ? [0xe879f9, 0x38bdf8, 0xfbbf24, 0xf472b6, 0x4ade80]
        : [0xfde047, 0xf472b6, 0xf8fafc, 0xc084fc, 0xfb923c];

    for (let i = 0; i < fCount; i++) {
      const a = (i / fCount) * Math.PI * 2 + Math.random() * 0.2;
      const r = 2.0 + Math.random() * (clearR + 3.2);
      dummy.position.set(Math.cos(a) * r, 0.12 + Math.random() * 0.08, Math.sin(a) * r);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.scale.setScalar(0.75 + Math.random() * 0.65);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
      col.setHex(palette[i % palette.length]);
      flowers.setColorAt(i, col);
    }
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    flowers.computeBoundingSphere();
    group.add(flowers);
    flowerGroups.push(flowers);
    disposables.push(fGeo, fMat);
  }

  // 6. Volumetric Golden Sunbeams filtering through canopy
  if (opts.withSunbeams !== false) {
    const beamGeo = new THREE.CylinderGeometry(0.45, 2.1, 13, 14, 1, true);
    disposables.push(beamGeo);
    const positions = [
      [-3.5, 5.2, -5.8, -0.24],
      [3.2, 5.6, -7.2, -0.2],
      [0.4, 5.8, -11.5, -0.22],
      [-6.5, 5.4, 3.8, 0.18],
      [6.8, 5.2, 4.4, -0.18],
    ];
    for (const [bx, by, bz, rz] of positions) {
      const beam = new THREE.Mesh(beamGeo, materials.sunbeamMaterial);
      beam.position.set(bx, by, bz);
      beam.rotation.z = rz;
      beam.rotation.x = 0.08;
      group.add(beam);
    }
  }

  // 7. Drifting Fireflies / Golden Pollen Motes
  const pCount = 120;
  const positions = new Float32Array(pCount * 3);
  const phases = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.6 + Math.random() * 14;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = 0.5 + Math.random() * 5.2;
    positions[i * 3 + 2] = Math.sin(a) * r;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: opts.fireflyColor ?? (opts.mood === 'twilight' ? 0xfde047 : 0xfff3b0),
    size: 0.085,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fireflies = new THREE.Points(pGeo, pMat);
  group.add(fireflies);
  disposables.push(pGeo, pMat);

  // 8. Distant Circling Forest Birds
  const birds: Array<{ grp: THREE.Group; lw: THREE.Mesh; rw: THREE.Mesh; r: number; y: number; speed: number; offset: number }> = [];
  if (opts.withBirds !== false) {
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x1f2937, side: THREE.DoubleSide });
    const wGeo = new THREE.PlaneGeometry(0.32, 0.09);
    wGeo.translate(0.16, 0, 0);
    disposables.push(birdMat, wGeo);
    for (let i = 0; i < 6; i++) {
      const grp = new THREE.Group();
      const lw = new THREE.Mesh(wGeo, birdMat);
      lw.scale.x = -1;
      const rw = new THREE.Mesh(wGeo, birdMat);
      lw.rotation.x = -Math.PI / 2;
      rw.rotation.x = -Math.PI / 2;
      grp.add(lw, rw);
      group.add(grp);
      birds.push({
        grp,
        lw,
        rw,
        r: 9 + i * 2.1,
        y: 7.2 + (i % 3) * 1.4,
        speed: 0.22 + (i % 3) * 0.05,
        offset: (i / 6) * Math.PI * 2,
      });
    }
  }

  return {
    group,
    fireflies,
    foliageMesh: crowns,
    setAliveFactor: (factor: number) => {
      const f = THREE.MathUtils.clamp(factor, 0, 1);
      const dryC = new THREE.Color(0x6e5c3b);
      const lushC = new THREE.Color(0x328a35);
      const mixed = dryC.lerp(lushC, f);
      crownMat.color.copy(mixed);
      for (const fg of flowerGroups) {
        fg.scale.setScalar(0.15 + f * 0.95);
      }
    },
    update: (elapsed: number) => {
      const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        const baseY = posAttr.getY(i);
        posAttr.setY(i, baseY + Math.sin(elapsed * 0.8 + phases[i]) * 0.0022);
      }
      posAttr.needsUpdate = true;
      fireflies.rotation.y = elapsed * 0.02;

      for (const b of birds) {
        const a = b.offset + elapsed * b.speed;
        b.grp.position.set(Math.cos(a) * b.r, b.y + Math.sin(elapsed * 0.9 + b.offset) * 0.4, Math.sin(a) * b.r - 4);
        b.grp.rotation.y = -a;
        const flap = Math.sin(elapsed * 7 + b.offset) * 0.45;
        b.lw.rotation.z = flap;
        b.rw.rotation.z = -flap;
      }
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
