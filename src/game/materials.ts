import * as THREE from 'three';

export interface AtlantisMaterials {
  // Forest-native PBR materials
  barkDark: THREE.MeshStandardMaterial;
  barkAncient: THREE.MeshStandardMaterial;
  woodPlank: THREE.MeshStandardMaterial;
  woodWeathered: THREE.MeshStandardMaterial;
  mossyStone: THREE.MeshStandardMaterial;
  carvedGateStone: THREE.MeshStandardMaterial;
  grassGround: THREE.MeshStandardMaterial;
  forestDirt: THREE.MeshStandardMaterial;
  foliageDeep: THREE.MeshStandardMaterial;
  foliageLush: THREE.MeshStandardMaterial;
  foliageDry: THREE.MeshStandardMaterial;
  hempRope: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshPhysicalMaterial;
  darkIron: THREE.MeshPhysicalMaterial;
  darkTitanium: THREE.MeshPhysicalMaterial; // alias for compatibility with VRRig gauntlets
  opticalGlass: THREE.MeshPhysicalMaterial;
  // Luminous interactive colors
  cyanGlow: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  crimsonGlow: THREE.MeshStandardMaterial;
  emeraldGlow: THREE.MeshStandardMaterial;
  // Shaders
  sunbeamMaterial: THREE.ShaderMaterial;
  hologramShield: THREE.ShaderMaterial;
  waterFlow: THREE.MeshStandardMaterial;
  updateUniforms: (elapsed: number) => void;
  dispose: () => void;
}

function makeBarkTexture(baseHex: string, grooveHex: string, mossTint: string): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const albedo = document.createElement('canvas');
  albedo.width = 512;
  albedo.height = 512;
  const ctx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = 512;
  bump.height = 512;
  const bctx = bump.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Vertical fibrous bark ridges
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512;
    const w = 3 + Math.random() * 14;
    const dark = Math.random() > 0.4;
    ctx.fillStyle = dark ? grooveHex : '#5a432d';
    ctx.globalAlpha = 0.22 + Math.random() * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (Math.random() - 0.5) * 20, 170, x + (Math.random() - 0.5) * 20, 340, x + (Math.random() - 0.5) * 14, 512);
    ctx.lineTo(x + w, 512);
    ctx.lineTo(x + w, 0);
    ctx.closePath();
    ctx.fill();

    bctx.fillStyle = dark ? '#323232' : '#cfcfcf';
    bctx.globalAlpha = 0.35;
    bctx.fillRect(x, 0, w, 512);
  }

  // Soft mossy patches clinging to bark
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 55; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 34;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, mossTint);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const mapTex = new THREE.CanvasTexture(albedo);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.wrapS = THREE.RepeatWrapping;
  mapTex.wrapT = THREE.RepeatWrapping;
  mapTex.repeat.set(2, 3);

  const bumpTex = new THREE.CanvasTexture(bump);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(2, 3);

  return { map: mapTex, bump: bumpTex };
}

function makeWoodPlankTexture(baseHex: string, grainHex: string): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 256;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 180; i++) {
    const y = Math.random() * 256;
    ctx.strokeStyle = i % 3 === 0 ? grainHex : '#3f2918';
    ctx.globalAlpha = 0.14 + Math.random() * 0.22;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
    ctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? '#555555' : '#aaaaaa';
    bctx.globalAlpha = 0.25;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(512, y);
    bctx.stroke();
  }

  // Plank seam & knots
  ctx.globalAlpha = 0.4;
  for (let k = 0; k < 4; k++) {
    const kx = 60 + k * 120 + Math.random() * 40;
    const ky = 40 + Math.random() * 170;
    ctx.fillStyle = '#2d1c10';
    ctx.beginPath();
    ctx.ellipse(kx, ky, 14, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function makeMossyStoneTexture(withRunes = false): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 512;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = withRunes ? '#3a4244' : '#4a524c';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Granite mineral speckles
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 8;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(130, 140, 128, 0.16)' : 'rgba(26, 30, 28, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = Math.random() > 0.5 ? 'rgba(210,210,210,0.12)' : 'rgba(40,40,40,0.14)';
    bctx.fillRect(x, y, r, r);
  }

  // Moss veins
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 38;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(65, 110, 52, 0.42)');
    grad.addColorStop(1, 'rgba(65, 110, 52, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (withRunes) {
    ctx.strokeStyle = 'rgba(195, 165, 92, 0.55)';
    ctx.lineWidth = 3;
    bctx.strokeStyle = '#181818';
    bctx.lineWidth = 6;
    for (let g = 64; g < 512; g += 128) {
      ctx.strokeRect(g - 50, 18, 100, 476);
      bctx.strokeRect(g - 50, 18, 100, 476);
      ctx.beginPath();
      ctx.arc(g, 256, 30, 0, Math.PI * 2);
      ctx.stroke();
      bctx.beginPath();
      bctx.arc(g, 256, 30, 0, Math.PI * 2);
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function makeGrassGroundTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d4b26';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 480; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 34;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(85, 128, 48, 0.22)'
        : i % 4 === 1
        ? 'rgba(28, 52, 24, 0.24)'
        : i % 4 === 2
        ? 'rgba(92, 74, 42, 0.16)'
        : 'rgba(54, 92, 38, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine grass blades
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.strokeStyle = Math.random() > 0.45 ? 'rgba(116, 168, 66, 0.35)' : 'rgba(28, 56, 22, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 4 - Math.random() * 8);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function makeDirtPathTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5a432d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 700; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 2 + Math.random() * 14;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(128, 100, 66, 0.2)' : 'rgba(48, 34, 20, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 12);
  return tex;
}

function makeRopeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9c7844';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#5c411d';
  ctx.lineWidth = 8;
  for (let y = -256; y < 512; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + 128);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d4b37a';
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.5;
  for (let y = -256; y < 512; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y + 10);
    ctx.lineTo(256, y + 138);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 10);
  return tex;
}

function makeBrushedMetalTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    ctx.strokeStyle = streakHex;
    ctx.globalAlpha = 0.05 + Math.random() * 0.09;
    ctx.beginPath();
    const y = Math.random() * 256;
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createAtlantisMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): AtlantisMaterials {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const barkA = makeBarkTexture('#3d2c1e', '#1f150e', 'rgba(66, 118, 48, 0.7)');
  const barkB = makeBarkTexture('#493829', '#251a11', 'rgba(72, 130, 56, 0.85)');
  const woodA = makeWoodPlankTexture('#6e4c2e', '#946b45');
  const woodB = makeWoodPlankTexture('#544332', '#7a6550');
  const stoneMoss = makeMossyStoneTexture(false);
  const stoneCarved = makeMossyStoneTexture(true);
  const grassTex = makeGrassGroundTexture();
  const dirtTex = makeDirtPathTexture();
  const ropeTex = makeRopeTexture();
  const brassTex = makeBrushedMetalTexture('#b5893e', '#f2d38a');
  const ironTex = makeBrushedMetalTexture('#282f35', '#586670');

  [
    barkA.map, barkA.bump, barkB.map, barkB.bump,
    woodA.map, woodA.bump, woodB.map, woodB.bump,
    stoneMoss.map, stoneMoss.bump, stoneCarved.map, stoneCarved.bump,
    grassTex, dirtTex, ropeTex, brassTex, ironTex,
  ].forEach((t) => {
    t.anisotropy = maxAniso;
    textures.push(t);
  });

  const barkDark = new THREE.MeshStandardMaterial({
    map: barkA.map,
    bumpMap: barkA.bump,
    bumpScale: 0.055,
    roughness: 0.92,
    metalness: 0.02,
  });

  const barkAncient = new THREE.MeshStandardMaterial({
    map: barkB.map,
    bumpMap: barkB.bump,
    bumpScale: 0.065,
    roughness: 0.88,
    metalness: 0.04,
  });

  const woodPlank = new THREE.MeshStandardMaterial({
    map: woodA.map,
    bumpMap: woodA.bump,
    bumpScale: 0.028,
    roughness: 0.78,
    metalness: 0.05,
  });

  const woodWeathered = new THREE.MeshStandardMaterial({
    map: woodB.map,
    bumpMap: woodB.bump,
    bumpScale: 0.032,
    roughness: 0.86,
    metalness: 0.04,
  });

  const mossyStone = new THREE.MeshStandardMaterial({
    map: stoneMoss.map,
    bumpMap: stoneMoss.bump,
    bumpScale: 0.045,
    roughness: 0.86,
    metalness: 0.06,
  });

  const carvedGateStone = new THREE.MeshStandardMaterial({
    map: stoneCarved.map,
    bumpMap: stoneCarved.bump,
    bumpScale: 0.05,
    roughness: 0.74,
    metalness: 0.14,
  });

  const grassGround = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.95,
    metalness: 0.01,
  });

  const forestDirt = new THREE.MeshStandardMaterial({
    map: dirtTex,
    roughness: 0.93,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const foliageDeep = new THREE.MeshStandardMaterial({
    color: 0x244f21,
    roughness: 0.82,
    metalness: 0.02,
  });

  const foliageLush = new THREE.MeshStandardMaterial({
    color: 0x3b7a2c,
    roughness: 0.74,
    metalness: 0.02,
  });

  const foliageDry = new THREE.MeshStandardMaterial({
    color: 0x6b5c3e,
    roughness: 0.88,
    metalness: 0.01,
  });

  const hempRope = new THREE.MeshStandardMaterial({
    map: ropeTex,
    roughness: 0.9,
    metalness: 0.03,
  });

  const brushedBrass = new THREE.MeshPhysicalMaterial({
    map: brassTex,
    metalness: 0.9,
    roughness: 0.24,
    anisotropy: 0.7,
    clearcoat: 0.25,
  });

  const darkIron = new THREE.MeshPhysicalMaterial({
    map: ironTex,
    metalness: 0.82,
    roughness: 0.42,
  });

  const darkTitanium = darkIron;

  const opticalGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdff7ff,
    metalness: 0.02,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.82,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 1,
    ior: 1.45,
    thickness: 0.25,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.25,
    roughness: 0.22,
    metalness: 0.15,
  });

  const amberGlow = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 1.25,
    roughness: 0.24,
    metalness: 0.15,
  });

  const crimsonGlow = new THREE.MeshStandardMaterial({
    color: 0xf87171,
    emissive: 0xdc2626,
    emissiveIntensity: 1.3,
    roughness: 0.24,
    metalness: 0.15,
  });

  const emeraldGlow = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x16a34a,
    emissiveIntensity: 1.25,
    roughness: 0.24,
    metalness: 0.15,
  });

  const waterUniforms = { uTime: { value: 0 }, uSpeed: { value: 1.0 } };
  const waterFlow = new THREE.MeshStandardMaterial({
    color: 0x1a7f9c,
    roughness: 0.14,
    metalness: 0.3,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  waterFlow.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.uniforms.uSpeed = waterUniforms.uSpeed;
    shader.vertexShader = 'uniform float uTime;\nuniform float uSpeed;\nvarying vec2 vWaterUv;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vWaterUv = uv;
      float w1 = sin(position.x * 2.4 + uTime * 3.2 * uSpeed) * 0.04;
      float w2 = cos(position.y * 3.1 - uTime * 2.6 * uSpeed) * 0.03;
      transformed.z += w1 + w2;
      `
    );
    shader.fragmentShader = 'uniform float uTime;\nuniform float uSpeed;\nvarying vec2 vWaterUv;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      float s1 = sin(vWaterUv.x * 28.0 + uTime * 2.4 * uSpeed) * cos(vWaterUv.y * 20.0 - uTime * 5.2 * uSpeed);
      float s2 = sin((vWaterUv.x * 16.0 - vWaterUv.y * 36.0) + uTime * 6.0 * uSpeed);
      float foam = smoothstep(0.58, 0.96, 0.5 + 0.5 * (s1 + s2) * 0.55);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.96, 1.0), foam * 0.62);
      `
    );
  };

  const sunbeamMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xfff1bf) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float verticalFade = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
        float shimmer = 0.7 + 0.3 * sin(vUv.x * 14.0 + uTime * 0.65);
        float edge = pow(abs(dot(normalize(vViewPos), normalize(vNormal))), 1.35);
        float alpha = verticalFade * shimmer * edge * 0.14;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const hologramShield = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uActive: { value: 0 },
      uColor: { value: new THREE.Color(0x4ade80) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uActive;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float rim = 1.0 - abs(dot(normalize(vViewPos), normalize(vNormal)));
        float ripple = 0.5 + 0.5 * sin(length(vUv - 0.5) * 28.0 - uTime * 6.0);
        float alpha = (0.16 + rim * 0.62 + ripple * 0.12) * uActive;
        gl_FragColor = vec4(uColor * (1.0 + rim * 0.45), clamp(alpha, 0.0, 0.85));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  materials.push(
    barkDark, barkAncient, woodPlank, woodWeathered,
    mossyStone, carvedGateStone, grassGround, forestDirt,
    foliageDeep, foliageLush, foliageDry, hempRope,
    brushedBrass, darkIron, opticalGlass,
    cyanGlow, amberGlow, crimsonGlow, emeraldGlow,
    sunbeamMaterial, hologramShield, waterFlow
  );

  return {
    barkDark,
    barkAncient,
    woodPlank,
    woodWeathered,
    mossyStone,
    carvedGateStone,
    grassGround,
    forestDirt,
    foliageDeep,
    foliageLush,
    foliageDry,
    hempRope,
    brushedBrass,
    darkIron,
    darkTitanium,
    opticalGlass,
    cyanGlow,
    amberGlow,
    crimsonGlow,
    emeraldGlow,
    sunbeamMaterial,
    hologramShield,
    waterFlow,
    updateUniforms: (elapsed: number) => {
      waterUniforms.uTime.value = elapsed;
      sunbeamMaterial.uniforms.uTime.value = elapsed;
      hologramShield.uniforms.uTime.value = elapsed;
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
