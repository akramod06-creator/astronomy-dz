import * as THREE from 'three';

/**
 * SurfaceDetailsEngine
 * Geological planetary surface renderer using:
 * - Planet-locked 3D ridged multifractal terrain blended with global MOLA/DEM height sampler
 * - Slope- & elevation-driven vertex shading (basalt cliffs vs iron-oxide dust basins)
 * - World-locked rock/gravel normal-mapped micro-textures (zero UV swimming while walking)
 * - Deformed craggy volcanic boulders and stratified sedimentary outcrops
 */
const WORLD_GROUND_STYLES = {
  mars: { base: [158, 82, 50], accent: [208, 126, 78], dark: [74, 34, 20], bColor: 0x8d4830, sColor: 0x6c3522, rough: 0.93, bump: 0.0042, cliffDark: 0.58, terrainType: 'desert' },
  moon: { base: [112, 116, 124], accent: [164, 170, 180], dark: [52, 56, 62], bColor: 0x9aa0aa, sColor: 0x656a73, rough: 0.96, bump: 0.0052, cliffDark: 0.65, terrainType: 'cratered' },
  mercury: { base: [86, 82, 78], accent: [130, 124, 118], dark: [38, 35, 32], bColor: 0x76716c, sColor: 0x4d4945, rough: 0.96, bump: 0.0054, cliffDark: 0.62, terrainType: 'cratered' },
  venus: { base: [154, 110, 52], accent: [194, 148, 76], dark: [82, 56, 22], bColor: 0x966c34, sColor: 0x6e4d22, rough: 0.90, bump: 0.0045, cliffDark: 0.60, terrainType: 'volcanic' },
  earth: { base: [68, 98, 60], accent: [112, 138, 88], dark: [40, 58, 38], bColor: 0x767e72, sColor: 0x525a52, rough: 0.87, bump: 0.0040, cliffDark: 0.68, terrainType: 'desert' },
  ceres: { base: [88, 86, 84], accent: [176, 178, 182], dark: [42, 40, 38], bColor: 0x767472, sColor: 0x4c4a48, rough: 0.94, bump: 0.0056, cliffDark: 0.58, terrainType: 'cratered' },
  vesta: { base: [108, 102, 96], accent: [154, 146, 138], dark: [48, 44, 42], bColor: 0x867e76, sColor: 0x5a524c, rough: 0.95, bump: 0.0062, cliffDark: 0.56, terrainType: 'cratered' },
  pluto: { base: [182, 158, 140], accent: [232, 220, 208], dark: [108, 70, 54], bColor: 0xd8ccc0, sColor: 0x965e4a, rough: 0.78, bump: 0.0042, cliffDark: 0.70, terrainType: 'fractured_ice' },
  phobos: { base: [78, 72, 66], accent: [118, 110, 102], dark: [34, 30, 28], bColor: 0x6e665e, sColor: 0x4b4540, rough: 0.97, bump: 0.0068, cliffDark: 0.56, terrainType: 'cratered' },
  deimos: { base: [86, 80, 74], accent: [128, 120, 110], dark: [40, 36, 34], bColor: 0x787066, sColor: 0x544e46, rough: 0.97, bump: 0.0064, cliffDark: 0.58, terrainType: 'cratered' },
  io: { base: [178, 154, 52], accent: [224, 198, 74], dark: [72, 50, 20], bColor: 0xc2aa3e, sColor: 0x69451e, rough: 0.88, bump: 0.0052, cliffDark: 0.54, terrainType: 'volcanic' },
  europa: { base: [182, 206, 232], accent: [236, 246, 255], dark: [98, 130, 162], bColor: 0xd8e8fa, sColor: 0x92b2d2, rough: 0.28, bump: 0.0036, cliffDark: 0.76, terrainType: 'fractured_ice' },
  ganymede: { base: [118, 124, 134], accent: [164, 170, 180], dark: [66, 72, 80], bColor: 0x868c96, sColor: 0x5d636c, rough: 0.84, bump: 0.0046, cliffDark: 0.66, terrainType: 'cratered' },
  callisto: { base: [92, 96, 102], accent: [140, 146, 154], dark: [48, 52, 56], bColor: 0x70757c, sColor: 0x4b4e54, rough: 0.92, bump: 0.0050, cliffDark: 0.64, terrainType: 'cratered' },
  enceladus: { base: [212, 230, 248], accent: [248, 252, 255], dark: [132, 168, 202], bColor: 0xe6f3ff, sColor: 0xb6d6f2, rough: 0.24, bump: 0.0038, cliffDark: 0.82, terrainType: 'fractured_ice' },
  dione: { base: [168, 178, 190], accent: [216, 226, 236], dark: [96, 106, 118], bColor: 0xbac6d4, sColor: 0x8290a0, rough: 0.54, bump: 0.0045, cliffDark: 0.70, terrainType: 'fractured_ice' },
  rhea: { base: [152, 158, 168], accent: [198, 204, 214], dark: [82, 88, 96], bColor: 0xa6aeb8, sColor: 0x727a84, rough: 0.68, bump: 0.0048, cliffDark: 0.66, terrainType: 'cratered' },
  titan: { base: [156, 94, 38], accent: [202, 134, 58], dark: [84, 46, 16], bColor: 0xb06e2c, sColor: 0x784618, rough: 0.88, bump: 0.0038, cliffDark: 0.64, terrainType: 'desert' },
  iapetus: { base: [134, 122, 112], accent: [196, 192, 186], dark: [44, 38, 34], bColor: 0x9c8e82, sColor: 0x483f3a, rough: 0.86, bump: 0.0054, cliffDark: 0.58, terrainType: 'cratered' },
  miranda: { base: [148, 158, 170], accent: [202, 212, 224], dark: [78, 88, 102], bColor: 0xa4b0be, sColor: 0x6a7686, rough: 0.66, bump: 0.0070, cliffDark: 0.62, terrainType: 'fractured_ice' },
  ariel: { base: [164, 176, 188], accent: [218, 228, 238], dark: [92, 104, 118], bColor: 0xb6c4d2, sColor: 0x7c8a98, rough: 0.56, bump: 0.0046, cliffDark: 0.70, terrainType: 'fractured_ice' },
  umbriel: { base: [76, 80, 88], accent: [116, 122, 132], dark: [36, 40, 46], bColor: 0x5c626c, sColor: 0x3b4048, rough: 0.92, bump: 0.0050, cliffDark: 0.60, terrainType: 'cratered' },
  titania: { base: [142, 148, 158], accent: [192, 198, 208], dark: [78, 82, 90], bColor: 0x9aa2ae, sColor: 0x68707c, rough: 0.74, bump: 0.0048, cliffDark: 0.64, terrainType: 'cratered' },
  oberon: { base: [134, 128, 126], accent: [182, 176, 172], dark: [72, 66, 64], bColor: 0x948c8a, sColor: 0x625c5a, rough: 0.78, bump: 0.0050, cliffDark: 0.62, terrainType: 'cratered' },
  triton: { base: [164, 158, 168], accent: [220, 212, 224], dark: [90, 82, 96], bColor: 0xc8c0cd, sColor: 0x887e8e, rough: 0.48, bump: 0.0042, cliffDark: 0.72, terrainType: 'fractured_ice' },
  charon: { base: [134, 128, 130], accent: [184, 178, 180], dark: [74, 54, 48], bColor: 0x989094, sColor: 0x64504a, rough: 0.84, bump: 0.0054, cliffDark: 0.62, terrainType: 'cratered' }
};

function hash3(ix, iy, iz) {
  let n = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise3D(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function ridgedTerrain3D(nx, ny, nz, terrainType = 'desert') {
  // Multi-octave non-periodic geological relief adapted to world class
  const f1 = valueNoise3D(nx * 28.0, ny * 28.0, nz * 28.0);
  const r1 = 1.0 - Math.abs(f1 * 2.0 - 1.0);
  const f2 = valueNoise3D(nx * 68.0 + 13.7, ny * 68.0 - 7.3, nz * 68.0 + 5.1);
  const r2 = 1.0 - Math.abs(f2 * 2.0 - 1.0);
  const f3 = valueNoise3D(nx * 165.0 - 4.2, ny * 165.0 + 19.4, nz * 165.0 - 11.8);
  const f4 = valueNoise3D(nx * 360.0 + 21.3, ny * 360.0 - 14.7, nz * 360.0 + 9.4);
  if (terrainType === 'fractured_ice') {
    const faultA = Math.pow(r1, 3.2) * 0.72;
    const faultB = Math.pow(r2, 2.5) * 0.46;
    const frostPlate = Math.floor(f3 * 5.0) * 0.032;
    return faultA - faultB * 0.62 + frostPlate + (f4 - 0.5) * 0.14;
  }
  if (terrainType === 'cratered') {
    const d1 = valueNoise3D(nx * 36.0 + 9.1, ny * 36.0 + 3.4, nz * 36.0 - 8.2);
    const craterA = Math.max(0, 0.34 - d1) * 2.8 - Math.exp(-Math.pow((d1 - 0.34) * 14.0, 2.0)) * 0.24;
    const d2 = valueNoise3D(nx * 96.0 - 5.1, ny * 96.0 + 11.4, nz * 96.0 + 2.8);
    const craterB = Math.max(0, 0.27 - d2) * 2.1 - Math.exp(-Math.pow((d2 - 0.27) * 16.0, 2.0)) * 0.14;
    return (r1 * 0.28 + r2 * 0.24 + (f3 - 0.5) * 0.20 + (f4 - 0.5) * 0.10 - craterA - craterB);
  }
  if (terrainType === 'volcanic') {
    const caldera = Math.max(0, 0.30 - f1) * 2.6 - Math.exp(-Math.pow((f1 - 0.30) * 12.0, 2.0)) * 0.28;
    const flowRidges = Math.pow(r2, 1.8) * 0.44;
    return (r1 * r1 * 0.65 + flowRidges + (f3 - 0.5) * 0.24 + (f4 - 0.5) * 0.10 - caldera);
  }
  const dBowl = valueNoise3D(nx * 46.0 + 9.1, ny * 46.0 + 3.4, nz * 46.0 - 8.2);
  const craterBowl = Math.max(0, 0.28 - dBowl) * 2.2 - Math.exp(-Math.pow((dBowl - 0.28) * 14.0, 2.0)) * 0.18;
  const strata = Math.floor((r1 * r1 * 0.55 + r2 * 0.32) * 8.0) / 8.0 * 0.22;
  return (r1 * r1 * 0.48 + r2 * 0.32 + strata + (f3 - 0.5) * 0.22 + (f4 - 0.5) * 0.10 - craterBowl);
}

function makeGroundTextures(style, size = 384) {
  const hMap = new Float32Array(size * size);
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d');
  const colImg = cctx.createImageData(size, size);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nctx = normCanvas.getContext('2d');
  const normImg = nctx.createImageData(size, size);

  const tType = style?.terrainType || 'desert';
  for (let py = 0; py < size; py += 1) {
    const ay = (py / size) * Math.PI * 2;
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    for (let px = 0; px < size; px += 1) {
      const ax = (px / size) * Math.PI * 2;
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      // 4D->3D torus projection makes noise 100% seamless across wrap boundaries!
      const coarse = valueNoise3D(cx * 3.8 + cy * 1.2, sx * 3.8 + sy * 1.2, cy * 3.8 - sy * 2.1);
      const medium = valueNoise3D(cx * 11.5 - sy * 2.6 + 17, sx * 11.5 + cy * 2.6, sy * 11.5 + 8);
      const fine = valueNoise3D(cx * 26.0 + sx * 4.1, cy * 26.0 - sy * 3.2, sx * 19.0 + sy * 7.0);
      const pebble = hash3(px, py, 19);
      let detail = 0;
      if (tType === 'desert') {
        // Subtle wind-carved sand ripples
        detail = Math.sin(ax * 14.0 + coarse * 5.0) * 0.06;
      } else if (tType === 'fractured_ice') {
        // Crisp crystalline ice fracture striations
        detail = (1.0 - Math.abs(fine * 2.0 - 1.0)) * 0.14;
      } else if (tType === 'volcanic') {
        // Scoria crust pitting
        detail = (fine < 0.32 ? -0.10 : 0.06);
      }
      const h = THREE.MathUtils.clamp(coarse * 0.44 + medium * 0.28 + fine * 0.16 + pebble * 0.12 + detail, 0, 1);
      hMap[py * size + px] = h;

      const idx = (py * size + px) * 4;
      const grainLum = h > 0.5
        ? THREE.MathUtils.lerp(232, 255, (h - 0.5) * 1.9)
        : THREE.MathUtils.lerp(194, 232, h * 2.0);
      // 12% subtle regional mineral hint while letting sampled planetary albedo + vertexColors supply true hues
      const rCol = THREE.MathUtils.lerp(grainLum, h > 0.5 ? style.accent[0] : style.dark[0], 0.12);
      const gCol = THREE.MathUtils.lerp(grainLum, h > 0.5 ? style.accent[1] : style.dark[1], 0.12);
      const bCol = THREE.MathUtils.lerp(grainLum, h > 0.5 ? style.accent[2] : style.dark[2], 0.12);

      colImg.data[idx] = THREE.MathUtils.clamp(Math.round(rCol), 0, 255);
      colImg.data[idx + 1] = THREE.MathUtils.clamp(Math.round(gCol), 0, 255);
      colImg.data[idx + 2] = THREE.MathUtils.clamp(Math.round(bCol), 0, 255);
      colImg.data[idx + 3] = 255;
    }
  }
  cctx.putImageData(colImg, 0, 0);

  const strength = 4.2;
  for (let py = 0; py < size; py += 1) {
    const pyUp = (py - 1 + size) % size;
    const pyDn = (py + 1) % size;
    for (let px = 0; px < size; px += 1) {
      const pxL = (px - 1 + size) % size;
      const pxR = (px + 1) % size;
      const dX = (hMap[py * size + pxR] - hMap[py * size + pxL]) * strength;
      const dY = (hMap[pyDn * size + px] - hMap[pyUp * size + px]) * strength;
      const len = Math.hypot(-dX, -dY, 1.0);
      const idx = (py * size + px) * 4;
      normImg.data[idx] = Math.round(((-dX / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = Math.round(((-dY / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;
    }
  }
  nctx.putImageData(normImg, 0, 0);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;

  const normalTex = new THREE.CanvasTexture(normCanvas);
  normalTex.wrapS = THREE.RepeatWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;

  return { colorTex, normalTex };
}

function deformRockGeometry(geo, seedOffset, amp = 0.28) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = valueNoise3D(x * 2.4 + seedOffset, y * 2.4 + seedOffset * 0.7, z * 2.4 - seedOffset);
    const facet = 0.8 + n * amp * 1.45;
    // Slightly flatten bottom & angle ridges for realistic weathered Martian basalt rocks
    const yMul = y < 0 ? 0.65 : facet;
    pos.setXYZ(i, x * facet, y * yMul, z * facet);
  }
  geo.computeVertexNormals();
  return geo;
}

export class SurfaceDetailsEngine {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.mobileLiteMode = !!options.mobileLiteMode;
    this.lowEndMobile = !!options.lowEndMobile;
    this.ultraLowEndMobile = !!options.ultraLowEndMobile;
    this.texSize = this.lowEndMobile ? 192 : (this.mobileLiteMode ? 256 : 384);
    this.isActive = false;
    this.currentTargetId = null;
    this.instancesCount = this.lowEndMobile ? 72 : (this.mobileLiteMode ? 120 : 240);
    this.lastRelPos = new THREE.Vector3(99999, 99999, 99999);
    this.lastQuat = new THREE.Quaternion();
    this.lastBlend = -1;
    this.container = new THREE.Group();
    this.container.visible = false;
    this.scene.add(this.container);
    this._relCam = new THREE.Vector3();
    this._camLocal = new THREE.Vector3();
    this._up = new THREE.Vector3();
    this._north = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._forward = new THREE.Vector3();
    this._localOffset = new THREE.Vector3();
    this._surfacePoint = new THREE.Vector3();
    this._localPoint = new THREE.Vector3();
    this._cellDir = new THREE.Vector3();
    this._cellWorldDir = new THREE.Vector3();
    this._bodyQuatCopy = new THREE.Quaternion();
    this._invQuat = new THREE.Quaternion();
    this._qAlign = new THREE.Quaternion();
    this._yAxis = new THREE.Vector3(0, 1, 0);
    this._vNormal = new THREE.Vector3();

    // Adaptive radial terrain grid: 44x76 desktop vs 24x40 budget mobile (saves ~71% CPU/GPU vertex work)
    const rings = this.lowEndMobile ? 24 : (this.mobileLiteMode ? 32 : 44);
    const segs = this.lowEndMobile ? 40 : (this.mobileLiteMode ? 56 : 76);
    const vertCount = (rings + 1) * segs;
    this.groundRings = rings;
    this.groundSegs = segs;
    this.groundPositions = new Float32Array(vertCount * 3);
    this.groundColors = new Float32Array(vertCount * 3);
    this.groundGlows = new Float32Array(vertCount * 3);
    this.groundEdgeAlphas = new Float32Array(vertCount);
    this.groundUvs = new Float32Array(vertCount * 2);
    this.groundRawHeights = new Float32Array(vertCount);
    this.groundMapRgb = new Float32Array(vertCount * 3);
    this._centerSampledColor = new THREE.Color(0xffffff);
    this._rockTargetColor = new THREE.Color(0xffffff);
    this._slabTargetColor = new THREE.Color(0xffffff);
    this._tmpColorA = new THREE.Color();
    this._smoothFrost = 0;
    this._smoothHeat = 0;
    const indices = [];
    for (let r = 0; r <= rings; r += 1) {
      const rFrac = r / rings;
      const edgeAlpha = 1.0 - THREE.MathUtils.smoothstep(rFrac, 0.58, 1.0);
      for (let s = 0; s < segs; s += 1) {
        const idx = r * segs + s;
        this.groundColors[idx * 3] = 1;
        this.groundColors[idx * 3 + 1] = 1;
        this.groundColors[idx * 3 + 2] = 1;
        this.groundEdgeAlphas[idx] = edgeAlpha;
        if (r < rings) {
          const nextS = (s + 1) % segs;
          const a = r * segs + s;
          const b = r * segs + nextS;
          const c = (r + 1) * segs + s;
          const d = (r + 1) * segs + nextS;
          indices.push(a, c, b, b, c, d);
        }
      }
    }
    this.groundGeo = new THREE.BufferGeometry();
    this.groundGeo.setAttribute('position', new THREE.BufferAttribute(this.groundPositions, 3));
    this.groundGeo.setAttribute('color', new THREE.BufferAttribute(this.groundColors, 3));
    this.groundGeo.setAttribute('aTerrainGlow', new THREE.BufferAttribute(this.groundGlows, 3));
    this.groundGeo.setAttribute('aEdgeAlpha', new THREE.BufferAttribute(this.groundEdgeAlphas, 1));
    this.groundGeo.setAttribute('uv', new THREE.BufferAttribute(this.groundUvs, 2));
    this.groundGeo.setIndex(indices);

    const initTex = makeGroundTextures(WORLD_GROUND_STYLES.moon, this.texSize);
    this.groundMaterial = new THREE.MeshStandardMaterial({
      map: initTex.colorTex,
      normalMap: initTex.normalTex,
      normalScale: new THREE.Vector2(1.55, 1.55),
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02,
      transparent: true,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    this.groundMaterial.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aTerrainGlow;\nattribute float aEdgeAlpha;\nvarying vec3 vTerrainGlow;\nvarying float vEdgeAlpha;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTerrainGlow = aTerrainGlow;\nvEdgeAlpha = aEdgeAlpha;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTerrainGlow;\nvarying float vEdgeAlpha;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vTerrainGlow;')
        .replace('#include <dithering_fragment>', 'gl_FragColor.a *= vEdgeAlpha;\nif (gl_FragColor.a < 0.015) discard;\n#include <dithering_fragment>');
    };
    this.groundMesh = new THREE.Mesh(this.groundGeo, this.groundMaterial);
    this.groundMesh.visible = false;
    this.groundMesh.frustumCulled = false;
    if (!this.mobileLiteMode) this.groundMesh.receiveShadow = true;
    this.groundMesh.renderOrder = 2;
    this.container.add(this.groundMesh);

    // Craggy eroded basalt boulders & stratified sedimentary outcrops (adaptive detail for Mali-G52 phones)
    this.boulderGeo = deformRockGeometry(new THREE.DodecahedronGeometry(1, this.lowEndMobile ? 1 : 2), 3.7, 0.36);
    this.slabGeo = deformRockGeometry(
      this.lowEndMobile
        ? new THREE.BoxGeometry(1.75, 0.36, 1.28, 2, 1, 2)
        : new THREE.BoxGeometry(1.75, 0.36, 1.28, 4, 2, 4),
      11.3,
      0.24
    );

    this.boulderMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888,
      roughness: 0.93,
      metalness: 0.03,
      normalMap: initTex.normalTex,
      normalScale: new THREE.Vector2(0.95, 0.95)
    });

    this.slabMaterial = new THREE.MeshStandardMaterial({
      color: 0x777777,
      roughness: 0.90,
      metalness: 0.04,
      normalMap: initTex.normalTex,
      normalScale: new THREE.Vector2(0.8, 0.8)
    });

    this.boulderMesh = new THREE.InstancedMesh(this.boulderGeo, this.boulderMaterial, this.instancesCount);
    this.boulderMesh.visible = false;
    this.boulderMesh.frustumCulled = false;
    if (!this.mobileLiteMode) {
      this.boulderMesh.castShadow = true;
      this.boulderMesh.receiveShadow = true;
    }
    this.boulderMesh.renderOrder = 3;

    this.slabMesh = new THREE.InstancedMesh(this.slabGeo, this.slabMaterial, Math.floor(this.instancesCount * 0.45));
    this.slabMesh.visible = false;
    this.slabMesh.frustumCulled = false;
    if (!this.mobileLiteMode) {
      this.slabMesh.castShadow = true;
      this.slabMesh.receiveShadow = true;
    }
    this.slabMesh.renderOrder = 3;

    this.container.add(this.boulderMesh);
    this.container.add(this.slabMesh);

    // Close-range surface plumes / cryovolcanic geysers / volcanic embers (Io, Enceladus, Triton)
    this.plumeCount = this.lowEndMobile ? 28 : 72;
    this.plumeGeo = new THREE.BufferGeometry();
    this.plumePositions = new Float32Array(this.plumeCount * 3);
    this.plumeSeeds = [];
    for (let i = 0; i < this.plumeCount; i += 1) {
      this.plumeSeeds.push({
        phase: Math.random(),
        ventIdx: i % 3,
        spreadX: (Math.random() - 0.5) * 0.55,
        spreadZ: (Math.random() - 0.5) * 0.55,
        speed: 0.28 + Math.random() * 0.35
      });
    }
    this.plumeGeo.setAttribute('position', new THREE.BufferAttribute(this.plumePositions, 3));
    this.plumeMat = new THREE.PointsMaterial({
      color: 0xbfe8ff,
      size: 0.008,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.plumeMesh = new THREE.Points(this.plumeGeo, this.plumeMat);
    this.plumeMesh.visible = false;
    this.plumeMesh.frustumCulled = false;
    this.container.add(this.plumeMesh);
    this.plumeActiveWorld = false;
    this.plumeOrigins = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this.plumeUp = new THREE.Vector3(0, 1, 0);
    this.plumeTangent = new THREE.Vector3(1, 0, 0);
    this.plumeBinormal = new THREE.Vector3(0, 0, 1);
    this.plumeRadiusScale = 0.02;

    this.dummy = new THREE.Object3D();
    this.currentStyle = WORLD_GROUND_STYLES.moon;
    this.currentBiome = 'default';
    this.detailBlend = 1.0;

    this.randomSeeds = [];
    for (let i = 0; i < this.instancesCount; i++) {
      const isOutcrop = i % 11 === 0;
      const tierScale = isOutcrop ? (1.9 + Math.random() * 1.5) : (0.32 + Math.random() * 0.88);
      this.randomSeeds.push({
        r: isOutcrop ? (0.22 + Math.random() * 0.72) : (0.04 + Math.pow(Math.random(), 0.72) * 0.94),
        theta: Math.random() * Math.PI * 2,
        scaleY: (Math.random() * 0.62 + 0.34) * tierScale,
        scaleXZ: (Math.random() * 0.68 + 0.48) * tierScale,
        rotX: (Math.random() - 0.5) * 0.45,
        rotY: Math.random() * Math.PI * 2,
        rotZ: (Math.random() - 0.5) * 0.45
      });
    }
  }

  _groundBump(localNormX, localNormY, localNormZ, bumpAmp) {
    return ridgedTerrain3D(localNormX, localNormY, localNormZ, this.currentStyle?.terrainType || 'desert') * bumpAmp;
  }

  sampleLocalHeight(normDir, planetRadius, bodyQuat = null) {
    if (!this.isActive || !normDir) return 0;
    const bumpAmp = planetRadius * (this.currentStyle?.bump || 0.0042) * this.detailBlend;
    this._localPoint.copy(normDir);
    if (bodyQuat) {
      this._invQuat.copy(bodyQuat).invert();
      this._localPoint.applyQuaternion(this._invQuat);
    }
    this._localPoint.normalize();
    return this._groundBump(this._localPoint.x, this._localPoint.y, this._localPoint.z, bumpAmp);
  }

  resetPatch() {
    this.lastRelPos.set(99999, 99999, 99999);
    this.lastBlend = -1;
  }

  setDetailBlend(t = 1.0) {
    this.detailBlend = THREE.MathUtils.clamp(Number(t) || 0, 0.05, 1.0);
  }

  activate(targetId) {
    this.isActive = true;
    this.currentTargetId = targetId;
    this.resetPatch();

    const style = WORLD_GROUND_STYLES[targetId] || WORLD_GROUND_STYLES.moon;
    this.currentStyle = style;

    const tex = makeGroundTextures(style, this.texSize);
    this.groundMaterial.map?.dispose?.();
    this.groundMaterial.normalMap?.dispose?.();
    this.groundMaterial.map = tex.colorTex;
    this.groundMaterial.normalMap = tex.normalTex;
    this.groundMaterial.roughness = style.rough;
    this.groundMaterial.needsUpdate = true;

    this.boulderMaterial.color.setHex(style.bColor);
    this.boulderMaterial.roughness = style.rough;
    this.boulderMaterial.normalMap = tex.normalTex;
    this.boulderMaterial.needsUpdate = true;

    this.slabMaterial.color.setHex(style.sColor);
    this.slabMaterial.roughness = style.rough;
    this.slabMaterial.normalMap = tex.normalTex;
    this.slabMaterial.needsUpdate = true;

    // Seed natural mineral diversity across boulders and slabs (sulfur/basalt on Io, icy silica on Enceladus, hematite on Mars)
    const tmpCol = new THREE.Color();
    const baseRockCol = new THREE.Color(0xffffff);
    const tintAltCol = new THREE.Color(style.terrainType === 'volcanic' ? 0x3b2c26 : (style.terrainType === 'fractured_ice' ? 0xa5d8ff : 0xd6d9e0));
    for (let i = 0; i < this.instancesCount; i += 1) {
      const n = hash3(i, 17, targetId.length);
      tmpCol.copy(baseRockCol).lerp(tintAltCol, n * 0.45);
      tmpCol.offsetHSL(0, (n - 0.5) * 0.08, (n - 0.5) * 0.24);
      this.boulderMesh.setColorAt(i, tmpCol);
    }
    if (this.boulderMesh.instanceColor) this.boulderMesh.instanceColor.needsUpdate = true;

    const slabCount = Math.floor(this.instancesCount * 0.45);
    for (let i = 0; i < slabCount; i += 1) {
      const n = hash3(i, 53, targetId.length);
      tmpCol.copy(baseRockCol).lerp(tintAltCol, n * 0.35);
      tmpCol.offsetHSL(0, 0, (n - 0.5) * 0.20);
      this.slabMesh.setColorAt(i, tmpCol);
    }
    if (this.slabMesh.instanceColor) this.slabMesh.instanceColor.needsUpdate = true;

    this.container.visible = true;
    this.groundMesh.visible = true;
    this.boulderMesh.visible = true;
    this.slabMesh.visible = true;
    this.plumeActiveWorld = (targetId === 'io' || targetId === 'enceladus' || targetId === 'triton');
    if (this.plumeMesh) {
      this.plumeMesh.visible = this.plumeActiveWorld;
      if (targetId === 'io') this.plumeMat.color.setHex(0xff9238);
      else if (targetId === 'enceladus') this.plumeMat.color.setHex(0xd6f3ff);
      else if (targetId === 'triton') this.plumeMat.color.setHex(0xcbd5e1);
    }
    this.setBiome('default');
  }

  setBiome(biome = 'default') {
    if (!this.isActive || this.currentBiome === biome) return;
    this.currentBiome = biome;
    // Continuous frost/volcanic/albedo blending is driven per-vertex in update();
    // setBiome now only acts as a gentle roughness hint instead of snapping disc color.
    const style = this.currentStyle || WORLD_GROUND_STYLES.moon;
    if (biome === 'polar_ice') {
      this.groundMaterial.roughness = THREE.MathUtils.lerp(style.rough, 0.48, 0.65);
    } else if (biome === 'volcano') {
      this.groundMaterial.roughness = THREE.MathUtils.lerp(style.rough, 0.96, 0.6);
    } else {
      this.groundMaterial.roughness = style.rough;
    }
  }

  deactivate() {
    this.isActive = false;
    this.currentTargetId = null;
    this.resetPatch();
    this.container.visible = false;
    this.groundMesh.visible = false;
    this.boulderMesh.visible = false;
    this.slabMesh.visible = false;
    if (this.plumeMesh) this.plumeMesh.visible = false;
    this.plumeActiveWorld = false;
  }

  update(cameraPosition, planetCenter, planetRadius, terrainOffsetFn = null, bodyQuat = null, colorSampler = null, envWeights = null) {
    if (!this.isActive) return;

    this.container.position.copy(planetCenter);
    this._relCam.subVectors(cameraPosition, planetCenter);

    const spread = Math.max(0.006, planetRadius * 0.125);
    const quatChanged = bodyQuat ? this.lastQuat.angleTo(bodyQuat) > 0.00025 : false;
    const blendChanged = Math.abs(this.detailBlend - this.lastBlend) > 0.015;
    const nextFrost = THREE.MathUtils.clamp(envWeights?.polarFrostFrac ?? 0, 0, 1);
    const nextHeat = THREE.MathUtils.clamp(envWeights?.volcanicHeatFrac ?? 0, 0, 1);
    const envChanged = Math.abs(nextFrost - this._smoothFrost) > 0.025 || Math.abs(nextHeat - this._smoothHeat) > 0.025;
    const minStepUnit = Math.min(planetRadius * (this.lowEndMobile ? 0.0009 : 0.00042), spread * (this.lowEndMobile ? 0.008 : 0.0035));
    if (!quatChanged && !blendChanged && !envChanged && this.lastRelPos.distanceTo(this._relCam) < minStepUnit) return;
    const firstFrame = this.lastBlend < 0;
    this.lastRelPos.copy(this._relCam);
    if (bodyQuat) {
      this.lastQuat.copy(bodyQuat);
      this._bodyQuatCopy.copy(bodyQuat);
      this._invQuat.copy(bodyQuat).invert();
    } else {
      this._bodyQuatCopy.identity();
      this._invQuat.identity();
    }
    this.lastBlend = this.detailBlend;
    const smoothK = firstFrame ? 1.0 : 0.35;
    this._smoothFrost += (nextFrost - this._smoothFrost) * smoothK;
    this._smoothHeat += (nextHeat - this._smoothHeat) * smoothK;

    const up = this._up.copy(this._relCam).normalize();
    const north = this._north.set(0, 1, 0);
    if (Math.abs(up.y) > 0.99) north.set(1, 0, 0);

    const right = this._right.crossVectors(north, up).normalize();
    const forward = this._forward.crossVectors(up, right).normalize();
    const bumpAmp = planetRadius * (this.currentStyle?.bump || 0.0042);

    const hasColorSampler = !!(colorSampler?.data && colorSampler.width > 1 && colorSampler.height > 1);
    const cW = colorSampler?.width || 0;
    const cH = colorSampler?.height || 0;
    const cData = colorSampler?.data || null;
    const styleBase = this.currentStyle?.base || [180, 180, 180];
    const fbR = Math.pow(styleBase[0] / 255, 2.2);
    const fbG = Math.pow(styleBase[1] / 255, 2.2);
    const fbB = Math.pow(styleBase[2] / 255, 2.2);

    const posAttr = this.groundGeo.attributes.position;
    const uvAttr = this.groundGeo.attributes.uv;
    let vIdx = 0;
    for (let r = 0; r <= this.groundRings; r += 1) {
      const rNorm = r / this.groundRings;
      const radialFrac = Math.pow(rNorm, 1.85);
      const dist = radialFrac * spread * 1.48;
      const edgeTaper = 1 - Math.pow(rNorm, 3.2);
      for (let s = 0; s < this.groundSegs; s += 1) {
        const ang = (s / this.groundSegs) * Math.PI * 2;
        const ox = Math.cos(ang) * dist;
        const oz = Math.sin(ang) * dist;

        this._localOffset.set(0, 0, 0)
          .addScaledVector(right, ox)
          .addScaledVector(forward, oz);

        this._surfacePoint
          .copy(up)
          .multiplyScalar(planetRadius)
          .add(this._localOffset)
          .normalize();

        this._localPoint.copy(this._surfacePoint);
        if (bodyQuat) this._localPoint.applyQuaternion(this._invQuat);
        this._localPoint.normalize();

        // Sample true global MOLA/landmark/texture heightfield + planet-locked ridged fractal terrain!
        const macroOffset = typeof terrainOffsetFn === 'function'
          ? terrainOffsetFn(this._surfacePoint)
          : 0;
        const rawMicro = this._groundBump(this._localPoint.x, this._localPoint.y, this._localPoint.z, bumpAmp * this.detailBlend);
        this.groundRawHeights[vIdx] = rawMicro / Math.max(1e-7, bumpAmp);
        const microHill = rawMicro * edgeTaper;
        // Seamless radial taper right down to sphere datum at perimeter so disc seam disappears
        const finalR = planetRadius + macroOffset + microHill + planetRadius * 0.00010 * (1 - rNorm) * edgeTaper;
        this._surfacePoint.multiplyScalar(finalR);

        posAttr.setXYZ(vIdx, this._surfacePoint.x, this._surfacePoint.y, this._surfacePoint.z);

        // Sample exact underlying equirectangular planet RGB at vertex (in linear color space)
        let mr = fbR;
        let mg = fbG;
        let mb = fbB;
        if (hasColorSampler) {
          let mu = 0.5 + Math.atan2(-this._localPoint.z, this._localPoint.x) / (Math.PI * 2);
          mu = ((mu % 1) + 1) % 1;
          const clampedY = THREE.MathUtils.clamp(this._localPoint.y, -1, 1);
          const mv = THREE.MathUtils.clamp(0.5 - Math.asin(clampedY) / Math.PI, 0, 1);
          const fx = mu * (cW - 1);
          const fy = mv * (cH - 1);
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const x1 = (x0 + 1) % cW;
          const y1 = Math.min(cH - 1, y0 + 1);
          const tx = fx - x0;
          const ty = fy - y0;
          const p00 = (y0 * cW + x0) * 4;
          const p10 = (y0 * cW + x1) * 4;
          const p01 = (y1 * cW + x0) * 4;
          const p11 = (y1 * cW + x1) * 4;
          const sr = ((cData[p00] * (1 - tx) + cData[p10] * tx) * (1 - ty) + (cData[p01] * (1 - tx) + cData[p11] * tx) * ty) / 255;
          const sg = ((cData[p00 + 1] * (1 - tx) + cData[p10 + 1] * tx) * (1 - ty) + (cData[p01 + 1] * (1 - tx) + cData[p11 + 1] * tx) * ty) / 255;
          const sb = ((cData[p00 + 2] * (1 - tx) + cData[p10 + 2] * tx) * (1 - ty) + (cData[p01 + 2] * (1 - tx) + cData[p11 + 2] * tx) * ty) / 255;
          mr = Math.pow(sr, 2.2);
          mg = Math.pow(sg, 2.2);
          mb = Math.pow(sb, 2.2);
        }
        this.groundMapRgb[vIdx * 3] = mr;
        this.groundMapRgb[vIdx * 3 + 1] = mg;
        this.groundMapRgb[vIdx * 3 + 2] = mb;

        // World-locked equirectangular-tangent UVs so pebbles never slide under your feet while walking
        const texU = Math.atan2(-this._localPoint.z, this._localPoint.x) * 65.0;
        const texV = Math.asin(THREE.MathUtils.clamp(this._localPoint.y, -1, 1)) * 65.0;
        uvAttr.setXY(vIdx, texU, texV);
        vIdx += 1;
      }
    }
    posAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    this.groundGeo.computeVertexNormals();
    this.groundGeo.computeBoundingSphere();

    // Geological slope-based cliff/valley shading + continuous albedo/frost/volcanic gradient (no patchwork seams)
    const normAttr = this.groundGeo.attributes.normal;
    const colAttr = this.groundGeo.attributes.color;
    const glowAttr = this.groundGeo.attributes.aTerrainGlow;
    const cliffTone = this.currentStyle?.cliffDark || 0.6;
    const wId = this.currentTargetId;
    const frostWeight = this._smoothFrost;
    const heatWeight = this._smoothHeat;
    const styleRef = this.currentStyle || WORLD_GROUND_STYLES.moon;
    this.groundMaterial.roughness = THREE.MathUtils.lerp(styleRef.rough, 0.48, frostWeight * 0.65);

    this._centerSampledColor.setRGB(
      this.groundMapRgb[0] ?? fbR,
      this.groundMapRgb[1] ?? fbG,
      this.groundMapRgb[2] ?? fbB
    );

    for (let i = 0; i < normAttr.count; i += 1) {
      this._vNormal.fromBufferAttribute(normAttr, i);
      const flatDot = THREE.MathUtils.clamp(this._vNormal.dot(up), 0, 1);
      const hNorm = this.groundRawHeights[i] || 0;
      const slopeShade = THREE.MathUtils.lerp(cliffTone, 1.08, Math.pow(flatDot, 1.65));
      const mIdx = i * 3;
      let r = this.groundMapRgb[mIdx] * slopeShade;
      let g = this.groundMapRgb[mIdx + 1] * slopeShade;
      let b = this.groundMapRgb[mIdx + 2] * slopeShade;
      let gr = 0; let gg = 0; let gb = 0;

      if (frostWeight > 0.01) {
        // Frost preferentially settles inside sheltered hollows & sunlit gentle plains
        const localFrost = THREE.MathUtils.clamp(frostWeight * (0.72 + Math.max(-0.2, 0.15 - hNorm) * 0.55), 0, 0.88);
        r = THREE.MathUtils.lerp(r, 0.72, localFrost);
        g = THREE.MathUtils.lerp(g, 0.78, localFrost);
        b = THREE.MathUtils.lerp(b, 0.86, localFrost);
      }

      if (wId === 'io') {
        const fissureFloor = -0.22 + heatWeight * 0.16;
        if (heatWeight > 0.05) {
          // Basalt/scoria darkens smoothly near active caldera rims
          const scoriaT = THREE.MathUtils.clamp(heatWeight * 0.55, 0, 0.55);
          r = THREE.MathUtils.lerp(r, r * 0.45, scoriaT);
          g = THREE.MathUtils.lerp(g, g * 0.42, scoriaT);
          b = THREE.MathUtils.lerp(b, b * 0.40, scoriaT);
        }
        if (hNorm < fissureFloor) {
          const lavaT = THREE.MathUtils.clamp((fissureFloor - hNorm) * (1.8 + heatWeight * 1.4), 0, 1);
          r = THREE.MathUtils.lerp(r, 0.88, lavaT);
          g = THREE.MathUtils.lerp(g, 0.24, lavaT);
          b = THREE.MathUtils.lerp(b, 0.04, lavaT);
          const glowGain = 0.65 + heatWeight * 0.85;
          gr = lavaT * 1.05 * glowGain;
          gg = lavaT * 0.30 * glowGain;
          gb = lavaT * 0.04 * glowGain;
        }
      } else if (wId === 'europa') {
        if (hNorm < -0.05) {
          const saltT = THREE.MathUtils.clamp((-0.05 - hNorm) * 2.1, 0, 0.75);
          r = THREE.MathUtils.lerp(r, 0.52, saltT * 0.55);
          g = THREE.MathUtils.lerp(g, 0.26, saltT * 0.55);
          b = THREE.MathUtils.lerp(b, 0.14, saltT * 0.55);
        }
      } else if (wId === 'enceladus' && hNorm < -0.06) {
        const iceT = THREE.MathUtils.clamp((-0.06 - hNorm) * (2.0 + heatWeight * 0.8), 0, 1);
        b = Math.min(1.0, b + iceT * 0.18);
        gb = iceT * (0.22 + heatWeight * 0.16);
        gg = iceT * (0.12 + heatWeight * 0.08);
      } else if (wId === 'titan' && hNorm < -0.14) {
        const lakeT = THREE.MathUtils.clamp((-0.14 - hNorm) * 2.2, 0, 0.75);
        r *= (1 - lakeT * 0.52);
        g *= (1 - lakeT * 0.44);
        b *= (1 - lakeT * 0.32);
      }

      colAttr.setXYZ(i, r, g, b);
      glowAttr.setXYZ(i, gr, gg, gb);
    }
    colAttr.needsUpdate = true;
    glowAttr.needsUpdate = true;

    // Continuously harmonize scattered boulders & strata slabs with local planetary regolith albedo + frost
    this._rockTargetColor.setHex(styleRef.bColor).lerp(this._centerSampledColor, 0.58);
    this._slabTargetColor.setHex(styleRef.sColor).lerp(this._centerSampledColor, 0.58);
    if (frostWeight > 0.01) {
      this._tmpColorA.setHex(0xdbeafe);
      this._rockTargetColor.lerp(this._tmpColorA, frostWeight * 0.62);
      this._slabTargetColor.lerp(this._tmpColorA, frostWeight * 0.62);
    }
    this.boulderMaterial.color.copy(this._rockTargetColor);
    this.slabMaterial.color.copy(this._slabTargetColor);

    const baseScale = Math.max(0.00028, planetRadius * 0.0022) * (0.25 + 0.75 * this.detailBlend);
    const slabCount = Math.floor(this.instancesCount * 0.45);
    const angularSpread = spread / Math.max(0.0001, planetRadius);
    const gridN = Math.max(64, Math.round(6.0 / Math.max(0.015, angularSpread)));
    const spanCells = Math.max(4, Math.min(8, Math.ceil((angularSpread * gridN) * 0.52) + 1));

    // Camera normal in planet-locked local space
    this._camLocal.copy(up).applyQuaternion(this._invQuat).normalize();
    const ax = Math.abs(this._camLocal.x);
    const ay = Math.abs(this._camLocal.y);
    const az = Math.abs(this._camLocal.z);
    let domFace = 0;
    let faceU = 0;
    let faceV = 0;
    if (ax >= ay && ax >= az) {
      domFace = this._camLocal.x >= 0 ? 0 : 1;
      faceU = this._camLocal.y / ax;
      faceV = this._camLocal.z / ax;
    } else if (ay >= ax && ay >= az) {
      domFace = this._camLocal.y >= 0 ? 2 : 3;
      faceU = this._camLocal.x / ay;
      faceV = this._camLocal.z / ay;
    } else {
      domFace = this._camLocal.z >= 0 ? 4 : 5;
      faceU = this._camLocal.x / az;
      faceV = this._camLocal.y / az;
    }

    const baseCu = Math.floor((faceU * 0.5 + 0.5) * gridN);
    const baseCv = Math.floor((faceV * 0.5 + 0.5) * gridN);
    const maxCosAngle = Math.cos(angularSpread * 1.12);

    const setDirFromFaceUv = (face, uNorm, vNorm, out) => {
      const su = uNorm * 2 - 1;
      const sv = vNorm * 2 - 1;
      if (face === 0) out.set(1, su, sv);
      else if (face === 1) out.set(-1, su, sv);
      else if (face === 2) out.set(su, 1, sv);
      else if (face === 3) out.set(su, -1, sv);
      else if (face === 4) out.set(su, sv, 1);
      else out.set(su, sv, -1);
      return out.normalize();
    };

    // Scatter rocks across fixed planet-locked spatial cells so boulders NEVER slide with the camera
    let bIdx = 0;
    let sIdx = 0;
    const perCellRocks = Math.max(1, Math.ceil(this.instancesCount / ((spanCells * 2 + 1) * (spanCells * 2 + 1))));
    for (let du = -spanCells; du <= spanCells && (bIdx < this.instancesCount || sIdx < slabCount); du += 1) {
      for (let dv = -spanCells; dv <= spanCells && (bIdx < this.instancesCount || sIdx < slabCount); dv += 1) {
        const cu = THREE.MathUtils.clamp(baseCu + du, 0, gridN - 1);
        const cv = THREE.MathUtils.clamp(baseCv + dv, 0, gridN - 1);
        for (let k = 0; k < perCellRocks && bIdx < this.instancesCount; k += 1) {
          const jx = hash3(cu, cv, domFace * 31 + k * 7 + 1);
          const jy = hash3(cu, cv, domFace * 31 + k * 7 + 2);
          const scaleSeed = hash3(cu, cv, domFace * 31 + k * 7 + 3);
          const rotSeed = hash3(cu, cv, domFace * 31 + k * 7 + 4);
          const uCell = (cu + jx) / gridN;
          const vCell = (cv + jy) / gridN;
          setDirFromFaceUv(domFace, uCell, vCell, this._cellDir);
          if (this._cellDir.dot(this._camLocal) < maxCosAngle) continue;

          this._cellWorldDir.copy(this._cellDir).applyQuaternion(this._bodyQuatCopy).normalize();
          const macroOffset = typeof terrainOffsetFn === 'function' ? terrainOffsetFn(this._cellWorldDir) : 0;
          const microHill = this._groundBump(this._cellDir.x, this._cellDir.y, this._cellDir.z, bumpAmp * this.detailBlend);
          const isOutcrop = ((cu + cv + k) % 9) === 0;
          const tierScale = isOutcrop ? (1.85 + scaleSeed * 1.45) : (0.34 + scaleSeed * 0.84);
          const scaleXZ = (0.48 + jx * 0.68) * tierScale;
          const scaleY = (0.34 + jy * 0.62) * tierScale;

          this.dummy.position.copy(this._cellWorldDir).multiplyScalar(planetRadius + macroOffset + microHill);
          this._qAlign.setFromUnitVectors(this._yAxis, this._cellWorldDir);
          this.dummy.quaternion.copy(this._qAlign);
          this.dummy.rotateX((jx - 0.5) * 0.45);
          this.dummy.rotateY(rotSeed * Math.PI * 2);
          this.dummy.rotateZ((jy - 0.5) * 0.45);
          this.dummy.scale.set(baseScale * scaleXZ, baseScale * scaleY, baseScale * scaleXZ);
          this.dummy.updateMatrix();
          this.boulderMesh.setMatrixAt(bIdx, this.dummy.matrix);
          bIdx += 1;

          if (sIdx < slabCount && (k === 0 && ((cu * 3 + cv * 5) & 1) === 0)) {
            const sjx = hash3(cu + 11, cv + 7, domFace * 19 + 5);
            const sjy = hash3(cu + 11, cv + 7, domFace * 19 + 6);
            setDirFromFaceUv(domFace, (cu + sjx) / gridN, (cv + sjy) / gridN, this._cellDir);
            this._cellWorldDir.copy(this._cellDir).applyQuaternion(this._bodyQuatCopy).normalize();
            const sMacro = typeof terrainOffsetFn === 'function' ? terrainOffsetFn(this._cellWorldDir) : 0;
            const sMicro = this._groundBump(this._cellDir.x, this._cellDir.y, this._cellDir.z, bumpAmp * this.detailBlend);
            const slabS = baseScale * 1.45;
            const sXZ = (0.55 + scaleSeed * 0.65);
            this.dummy.position.copy(this._cellWorldDir).multiplyScalar(planetRadius + sMacro + sMicro);
            this._qAlign.setFromUnitVectors(this._yAxis, this._cellWorldDir);
            this.dummy.quaternion.copy(this._qAlign);
            this.dummy.rotateY(rotSeed * Math.PI * 2 + 1.1);
            this.dummy.scale.set(slabS * sXZ, slabS * 0.35, slabS * sXZ);
            this.dummy.updateMatrix();
            this.slabMesh.setMatrixAt(sIdx, this.dummy.matrix);
            sIdx += 1;
          }
        }
      }
    }
    // Hide unused pool instances cleanly without shifting active indices
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    while (bIdx < this.instancesCount) {
      this.boulderMesh.setMatrixAt(bIdx, this.dummy.matrix);
      bIdx += 1;
    }
    while (sIdx < slabCount) {
      this.slabMesh.setMatrixAt(sIdx, this.dummy.matrix);
      sIdx += 1;
    }
    this.boulderMesh.instanceMatrix.needsUpdate = true;
    this.slabMesh.instanceMatrix.needsUpdate = true;

    if (this.plumeActiveWorld && this.plumeMesh) {
      this.plumeUp.copy(up);
      this.plumeTangent.copy(right);
      this.plumeBinormal.copy(forward);
      this.plumeRadiusScale = Math.max(0.008, spread * 0.65);
      this.plumeMat.size = Math.max(0.0022, baseScale * 1.15);
      const ventOffsets = [
        [0.42, 0.34],
        [-0.55, 0.28],
        [0.18, -0.52]
      ];
      for (let v = 0; v < 3; v += 1) {
        const vx = ventOffsets[v][0] * spread * 0.72;
        const vz = ventOffsets[v][1] * spread * 0.72;
        const vDir = up.clone().multiplyScalar(planetRadius)
          .addScaledVector(right, vx)
          .addScaledVector(forward, vz)
          .normalize();
        const vMacro = typeof terrainOffsetFn === 'function' ? terrainOffsetFn(vDir) : 0;
        this.plumeOrigins[v].copy(vDir).multiplyScalar(planetRadius + vMacro);
      }
    }
  }

  updatePlumes(dt = 0.016) {
    if (!this.isActive || !this.plumeActiveWorld || !this.plumeMesh?.visible) return;
    const arr = this.plumePositions;
    const hScale = this.plumeRadiusScale;
    for (let i = 0; i < this.plumeCount; i += 1) {
      const s = this.plumeSeeds[i];
      s.phase = (s.phase + dt * s.speed) % 1.0;
      const p = s.phase;
      const origin = this.plumeOrigins[s.ventIdx];
      const lift = p * hScale * (0.45 + (s.ventIdx % 2) * 0.35);
      const flare = (0.04 + p * p * 0.45) * hScale;
      const ix = i * 3;
      arr[ix] = origin.x + this.plumeUp.x * lift + (this.plumeTangent.x * s.spreadX + this.plumeBinormal.x * s.spreadZ) * flare;
      arr[ix + 1] = origin.y + this.plumeUp.y * lift + (this.plumeTangent.y * s.spreadX + this.plumeBinormal.y * s.spreadZ) * flare;
      arr[ix + 2] = origin.z + this.plumeUp.z * lift + (this.plumeTangent.z * s.spreadX + this.plumeBinormal.z * s.spreadZ) * flare;
    }
    this.plumeGeo.attributes.position.needsUpdate = true;
  }

  raycastSurfaceObjects(raycaster) {
    if (!this.isActive || !raycaster) return null;
    const targets = [];
    if (this.boulderMesh?.visible) targets.push(this.boulderMesh);
    if (this.slabMesh?.visible) targets.push(this.slabMesh);
    if (this.groundMesh?.visible) targets.push(this.groundMesh);
    if (!targets.length) return null;
    const hits = raycaster.intersectObjects(targets, false);
    if (!hits.length) return null;
    const hit = hits[0];
    let objectKind = "regolith";
    if (hit.object === this.boulderMesh) objectKind = "boulder";
    else if (hit.object === this.slabMesh) objectKind = "slab";
    return {
      objectKind,
      point: hit.point,
      faceNormal: hit.face?.normal ? hit.face.normal.clone() : null,
      distance: hit.distance
    };
  }
}
