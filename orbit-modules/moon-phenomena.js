/**
 * Moon & Small-Body Specialization Engine (Phase 6 / Priority 1B — Mode D)
 *
 * Provides per-world procedural planetological textures (eliminating generic Moon reuse),
 * irregular triaxial & crater-scarred 3D geometries (Phobos, Deimos, Vesta, Ceres, comets),
 * Titan northern polar hydrocarbon methane seas, and active Io/Enceladus/Triton plumes.
 */

export const MOON_WORLD_MODELS = Object.freeze({
  moon: { tintHex: 0xffffff, roughness: 0.96, metalness: 0.01, emissiveHex: 0x000000, plume: null },
  phobos: { tintHex: 0xffffff, roughness: 0.97, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  deimos: { tintHex: 0xffffff, roughness: 0.97, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  ceres: { tintHex: 0xffffff, roughness: 0.94, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  vesta: { tintHex: 0xffffff, roughness: 0.95, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  io: {
    tintHex: 0xffffff,
    roughness: 0.86,
    metalness: 0.03,
    emissiveHex: 0x180700,
    plume: {
      name: "ثوران لوكي باتيرا البركاني",
      dir: [0.61, 0.22, 0.76],
      colorHex: 0xff9a3c,
      heightMul: 0.34,
      spread: 0.14,
      speed: 0.55
    }
  },
  europa: { tintHex: 0xffffff, roughness: 0.30, metalness: 0.07, emissiveHex: 0x040b14, plume: null },
  ganymede: { tintHex: 0xffffff, roughness: 0.84, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  callisto: { tintHex: 0xffffff, roughness: 0.92, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  enceladus: {
    tintHex: 0xffffff,
    roughness: 0.24,
    metalness: 0.10,
    emissiveHex: 0x05101a,
    plume: {
      name: "نفاثات القطب الجنوبي الجليدية",
      dir: [0.05, -0.99, 0.12],
      colorHex: 0xcbeeff,
      heightMul: 0.52,
      spread: 0.22,
      speed: 0.72
    }
  },
  dione: { tintHex: 0xffffff, roughness: 0.52, metalness: 0.04, emissiveHex: 0x000000, plume: null },
  rhea: { tintHex: 0xffffff, roughness: 0.68, metalness: 0.03, emissiveHex: 0x000000, plume: null },
  titan: { tintHex: 0xffffff, roughness: 0.78, metalness: 0.02, emissiveHex: 0x100700, hasMethaneSeas: true, plume: null },
  iapetus: { tintHex: 0xffffff, roughness: 0.85, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  miranda: { tintHex: 0xffffff, roughness: 0.66, metalness: 0.03, emissiveHex: 0x000000, plume: null },
  ariel: { tintHex: 0xffffff, roughness: 0.56, metalness: 0.04, emissiveHex: 0x000000, plume: null },
  umbriel: { tintHex: 0xffffff, roughness: 0.92, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  titania: { tintHex: 0xffffff, roughness: 0.74, metalness: 0.03, emissiveHex: 0x000000, plume: null },
  oberon: { tintHex: 0xffffff, roughness: 0.78, metalness: 0.02, emissiveHex: 0x000000, plume: null },
  triton: {
    tintHex: 0xffffff,
    roughness: 0.48,
    metalness: 0.05,
    emissiveHex: 0x08040a,
    plume: {
      name: "سخانات النيتروجين القطبية",
      dir: [0.22, -0.94, 0.26],
      colorHex: 0xd9ecff,
      heightMul: 0.36,
      spread: 0.16,
      speed: 0.48
    }
  },
  charon: { tintHex: 0xffffff, roughness: 0.86, metalness: 0.02, emissiveHex: 0x000000, plume: null }
});

export const IRREGULAR_SHAPE_PROFILES = Object.freeze({
  phobos: {
    scale: [1.22, 0.90, 0.82],
    lumps: 0.08,
    bilobe: 0.0,
    crater: { dir: [0.74, -0.17, 0.65], cosRadius: 0.82, depth: 0.26, rim: 0.06 } // Stickney
  },
  deimos: {
    scale: [1.18, 0.94, 0.84],
    lumps: 0.09,
    bilobe: 0.0,
    crater: { dir: [-0.62, 0.32, 0.71], cosRadius: 0.88, depth: 0.16, rim: 0.04 }
  },
  vesta: {
    scale: [1.06, 0.90, 1.04],
    lumps: 0.055,
    bilobe: 0.0,
    crater: { dir: [0.12, -0.97, 0.21], cosRadius: 0.68, depth: 0.18, rim: 0.07, centralPeak: 0.13 } // Rheasilvia + peak
  },
  ceres: {
    scale: [1.02, 0.94, 1.02],
    lumps: 0.018,
    bilobe: 0.0,
    crater: { dir: [-0.48, 0.34, 0.81], cosRadius: 0.93, depth: 0.04, rim: 0.02 } // Occator subtle dimple
  },
  halley: {
    scale: [1.46, 0.78, 0.72],
    lumps: 0.14,
    bilobe: 0.28,
    crater: null
  },
  encke: {
    scale: [1.34, 0.82, 0.78],
    lumps: 0.12,
    bilobe: 0.18,
    crater: null
  }
});

export function getMoonVisualStyle(id) {
  return MOON_WORLD_MODELS[id] || MOON_WORLD_MODELS.moon;
}

export function getIrregularBodyShapeProfile(id) {
  return IRREGULAR_SHAPE_PROFILES[id] || null;
}

/**
 * Deterministically sculpts SphereGeometry into realistic triaxial/impacted/bilobed small-body form.
 */
export function applyIrregularBodyGeometry(geometry, id) {
  const profile = getIrregularBodyShapeProfile(id);
  const posAttr = geometry?.attributes?.position;
  if (!profile || !posAttr) return false;

  const arr = posAttr.array;
  const count = posAttr.count || (arr.length / 3);
  const [sx, sy, sz] = profile.scale;
  const crater = profile.crater;
  let cLen = 1;
  let cx = 0; let cy = 0; let cz = 1;
  if (crater) {
    cLen = Math.hypot(crater.dir[0], crater.dir[1], crater.dir[2]) || 1;
    cx = crater.dir[0] / cLen;
    cy = crater.dir[1] / cLen;
    cz = crater.dir[2] / cLen;
  }

  for (let i = 0; i < count; i += 1) {
    const ix = i * 3;
    const x = arr[ix];
    const y = arr[ix + 1];
    const z = arr[ix + 2];
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;

    // Asymmetric rocky harmonics
    let mod = 1.0
      + profile.lumps * (
        Math.sin(nx * 3.7 + ny * 2.1) * 0.55
        + Math.cos(nz * 4.3 - nx * 2.7) * 0.32
        + Math.sin(ny * 6.1 + nz * 3.9) * 0.18
      );

    // Bilobed comet waist pinch near x=0
    if (profile.bilobe > 0) {
      const pinch = Math.exp(-(nx * nx) * 4.2);
      mod *= 1 - profile.bilobe * pinch;
    }

    // Giant basin indentation + rim + optional central peak (e.g., Rheasilvia)
    if (crater) {
      const dot = nx * cx + ny * cy + nz * cz;
      if (dot > crater.cosRadius) {
        const u = Math.min(1, Math.max(0, (dot - crater.cosRadius) / (1 - crater.cosRadius)));
        const bowl = Math.sin(u * Math.PI * 0.5);
        mod -= crater.depth * bowl * (1 - u * 0.15);
        if (crater.centralPeak && u > 0.72) {
          const pu = (u - 0.72) / 0.28;
          mod += crater.centralPeak * pu * pu;
        }
      } else if (dot > crater.cosRadius - 0.14) {
        const ru = 1 - Math.abs(dot - crater.cosRadius) / 0.14;
        mod += (crater.rim || 0) * Math.max(0, ru);
      }
    }

    arr[ix] = x * sx * mod;
    arr[ix + 1] = y * sy * mod;
    arr[ix + 2] = z * sz * mod;
  }

  posAttr.needsUpdate = true;
  if (typeof geometry.computeVertexNormals === "function") {
    geometry.computeVertexNormals();
  }
  return true;
}

function hash2d(x, y, seed) {
  let n = Math.imul(Math.floor(x), 374761393) ^ Math.imul(Math.floor(y), 668265263) ^ Math.imul(seed, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fbm2d(u, v, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 4;
  for (let o = 0; o < octaves; o += 1) {
    const px = u * freq;
    const py = v * freq;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const fx = px - ix;
    const fy = py - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const ix1 = (ix + 1) % freq;
    const iy1 = iy + 1;
    const a = hash2d(ix % freq, iy, seed + o * 31);
    const b = hash2d(ix1, iy, seed + o * 31);
    const c = hash2d(ix % freq, iy1, seed + o * 31);
    const d = hash2d(ix1, iy1, seed + o * 31);
    const nx0 = a + (b - a) * ux;
    const nx1 = c + (d - c) * ux;
    sum += (nx0 + (nx1 - nx0) * uy) * amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum;
}

const WORLD_SURFACE_COLOR_RECIPES = {
  io: { base: [216, 178, 56], mid: [236, 128, 38], dark: [46, 26, 14], bright: [250, 240, 178], pattern: "volcanic_calderas" },
  europa: { base: [222, 232, 242], mid: [176, 134, 98], dark: [122, 74, 46], bright: [248, 252, 255], pattern: "chaos_lineae" },
  ganymede: { base: [138, 132, 126], mid: [176, 172, 166], dark: [76, 70, 66], bright: [220, 224, 228], pattern: "grooved_sulci" },
  callisto: { base: [92, 86, 82], mid: [126, 118, 112], dark: [54, 48, 46], bright: [212, 218, 224], pattern: "multi_ring_craters" },
  enceladus: { base: [232, 244, 252], mid: [198, 224, 244], dark: [104, 172, 224], bright: [255, 255, 255], pattern: "tiger_stripes" },
  dione: { base: [190, 198, 208], mid: [148, 156, 166], dark: [98, 106, 118], bright: [236, 242, 248], pattern: "wispy_fractures" },
  rhea: { base: [174, 180, 188], mid: [136, 142, 150], dark: [86, 92, 100], bright: [222, 228, 236], pattern: "wispy_fractures" },
  titan: { base: [218, 146, 60], mid: [168, 96, 36], dark: [22, 18, 16], bright: [242, 186, 98], pattern: "titan_dunes_seas" },
  iapetus: { base: [204, 206, 210], mid: [134, 120, 106], dark: [44, 34, 28], bright: [236, 238, 242], pattern: "two_tone_albedo" },
  miranda: { base: [166, 174, 184], mid: [126, 134, 144], dark: [82, 88, 98], bright: [216, 224, 232], pattern: "chevron_coronae" },
  ariel: { base: [186, 194, 204], mid: [144, 152, 162], dark: [92, 98, 108], bright: [228, 236, 244], pattern: "wispy_fractures" },
  umbriel: { base: [92, 96, 104], mid: [70, 74, 80], dark: [46, 50, 56], bright: [214, 224, 234], pattern: "wunda_crater" },
  titania: { base: [162, 158, 156], mid: [128, 124, 122], dark: [82, 78, 76], bright: [208, 206, 204], pattern: "chasma_rifts" },
  oberon: { base: [148, 140, 138], mid: [118, 108, 106], dark: [72, 62, 60], bright: [194, 188, 184], pattern: "dark_floor_craters" },
  triton: { base: [188, 176, 184], mid: [152, 140, 148], dark: [68, 58, 66], bright: [232, 206, 212], pattern: "cantaloupe_plumes" },
  charon: { base: [158, 154, 156], mid: [124, 118, 120], dark: [122, 68, 48], bright: [206, 204, 206], pattern: "mordor_polar" },
  phobos: { base: [108, 100, 92], mid: [82, 76, 70], dark: [46, 42, 38], bright: [142, 134, 124], pattern: "stickney_grooves" },
  deimos: { base: [118, 110, 100], mid: [92, 84, 76], dark: [58, 52, 46], bright: [150, 142, 132], pattern: "smooth_regolith" },
  ceres: { base: [102, 100, 98], mid: [78, 76, 74], dark: [50, 48, 46], bright: [244, 248, 252], pattern: "occator_salts" },
  vesta: { base: [128, 122, 116], mid: [96, 90, 84], dark: [56, 52, 48], bright: [184, 178, 172], pattern: "rheasilvia_rays" },
  pluto: { base: [176, 148, 126], mid: [142, 112, 92], dark: [82, 42, 34], bright: [240, 232, 218], pattern: "tombaugh_heart" }
};

const textureCache = new Map();

function mix3(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];
}

/**
 * Generates an equirectangular CanvasTexture unique to the requested moon or dwarf/asteroid.
 */
export function buildProceduralWorldTexture(THREE, id, { lowRes = false } = {}) {
  const recipe = WORLD_SURFACE_COLOR_RECIPES[id];
  if (!recipe || typeof document === "undefined") return null;
  const cacheKey = `${id}:${lowRes ? "lo" : "hi"}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);

  const width = lowRes ? 256 : 512;
  const height = lowRes ? 128 : 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(width, height);
  const data = img.data;
  let seed = 0;
  for (let i = 0; i < id.length; i += 1) seed = (seed * 31 + id.charCodeAt(i)) | 0;

  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    const lat = (0.5 - v) * Math.PI; // +pi/2 north -> -pi/2 south
    const latDeg = lat * (180 / Math.PI);
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const lonDeg = (u - 0.5) * 360;
      const n1 = fbm2d(u, v, seed + 7, 4);
      const n2 = fbm2d((u * 1.7) % 1, (v * 1.9) % 1, seed + 53, 3);
      let col = mix3(recipe.base, recipe.mid, Math.min(1, Math.max(0, (n1 - 0.28) * 1.9)));

      if (recipe.pattern === "chaos_lineae") {
        // Intersecting brownish cycloidal ridges across pale Europa ice
        const lineA = Math.abs(Math.sin((u * 9.5 + v * 5.2 + n1 * 0.6) * Math.PI));
        const lineB = Math.abs(Math.sin((u * 7.2 - v * 8.4 + n2 * 0.55) * Math.PI));
        const ridge = Math.max(1 - lineA * 11, 1 - lineB * 12);
        if (ridge > 0) col = mix3(col, recipe.dark, Math.min(0.88, ridge * 0.92));
        if (n2 > 0.66) col = mix3(col, recipe.bright, 0.52);
      } else if (recipe.pattern === "volcanic_calderas") {
        // Io: Loki caldera + pyroclastic dark rings + sulfur flows
        const caldera = fbm2d((u * 2.4) % 1, (v * 2.4) % 1, seed + 91, 3);
        if (caldera < 0.34) col = mix3(col, recipe.dark, 0.92);
        else if (caldera < 0.41) col = mix3(col, [182, 42, 18], 0.75);
        else if (n1 > 0.64) col = mix3(col, recipe.bright, 0.62);
      } else if (recipe.pattern === "titan_dunes_seas") {
        // Dark hydrocarbon equatorial dunes + northern Kraken/Ligeia polar seas
        const duneMask = Math.exp(-((latDeg / 26) ** 2)) * (0.5 + 0.5 * Math.sin(u * 64 + n2 * 5));
        col = mix3(col, recipe.mid, duneMask * 0.72);
        if (latDeg > 58 && n1 < 0.49) {
          col = mix3(col, recipe.dark, 0.94); // Hydrocarbon mare
        } else if (Math.abs(latDeg) > 68) {
          col = mix3(col, recipe.bright, 0.25);
        }
      } else if (recipe.pattern === "tiger_stripes") {
        // Enceladus icy white + cyan fractured south polar sulci
        if (latDeg < -58) {
          const stripe = Math.abs(Math.sin((u * 6 + v * 12 + n2 * 0.35) * Math.PI));
          if (stripe < 0.16) col = mix3(col, recipe.dark, 0.85);
        }
        if (n1 > 0.55) col = mix3(col, recipe.bright, 0.45);
      } else if (recipe.pattern === "two_tone_albedo") {
        // Iapetus dark trailing Cassini Regio (~lon -90..+90 around u=0.5)
        const cassini = Math.max(0, Math.cos((lonDeg * Math.PI) / 180)) * Math.cos(lat * 0.9);
        if (cassini > 0.35) col = mix3(col, recipe.dark, Math.min(0.95, (cassini - 0.3) * 1.4));
      } else if (recipe.pattern === "occator_salts") {
        // Ceres dark clay + blazing Cerealia salt domes at Occator (-120.7, +19.8)
        const dOcc = Math.hypot((lonDeg + 120.7) * 0.8, latDeg - 19.8);
        if (dOcc < 5.2) col = mix3(col, recipe.bright, 0.96 * (1 - dOcc / 5.2));
        else if (n2 > 0.68) col = mix3(col, recipe.dark, 0.45);
      } else if (recipe.pattern === "tombaugh_heart") {
        // Pluto: Cthulhu Macula dark equatorial tholins + Sputnik Planitia / Tombaugh Regio bright nitrogen heart
        const cthulhu = Math.exp(-(((lonDeg - 102) / 56) ** 2) - (((latDeg + 5) / 17) ** 2));
        if (cthulhu > 0.25) col = mix3(col, recipe.dark, Math.min(0.9, cthulhu));
        const heart = Math.exp(-(((lonDeg - 172) / 24) ** 2) - (((latDeg - 18) / 26) ** 2));
        if (heart > 0.32) col = mix3(col, recipe.bright, Math.min(0.95, heart * 1.15));
      } else if (recipe.pattern === "mordor_polar") {
        // Charon reddish Mordor Macula at north pole
        if (latDeg > 56 + n1 * 12) col = mix3(col, recipe.dark, 0.84);
        if (Math.abs(latDeg - 12) < 5 && lonDeg > -60 && lonDeg < 40) col = mix3(col, recipe.mid, 0.72);
      } else if (recipe.pattern === "cantaloupe_plumes") {
        // Triton pink south nitrogen cap + dark plume streaks
        if (latDeg < -34 + n1 * 10) col = mix3(col, recipe.bright, 0.72);
        else if (n2 < 0.36) col = mix3(col, recipe.dark, 0.55);
      } else if (recipe.pattern === "wunda_crater") {
        // Umbriel bright Wunda ring
        const dWunda = Math.hypot(lonDeg + 86.4, latDeg + 7.9);
        if (dWunda > 6 && dWunda < 11) col = mix3(col, recipe.bright, 0.86);
      } else if (recipe.pattern === "rheasilvia_rays") {
        if (latDeg < -54) col = mix3(col, recipe.bright, 0.62);
        if (Math.abs(latDeg) < 18 && n2 < 0.44) col = mix3(col, recipe.dark, 0.55);
      } else if (recipe.pattern === "grooved_sulci") {
        // Ganymede dark Galileo Regio vs icy grooved bands
        if (n1 < 0.42) col = mix3(col, recipe.dark, 0.78);
        else if (Math.abs(Math.sin((u * 14 + v * 9) * Math.PI)) < 0.25) col = mix3(col, recipe.bright, 0.58);
      } else {
        // Craters / chasma rifts / multi-ring haloes
        const cField = fbm2d((u * 4.5) % 1, (v * 4.5) % 1, seed + 137, 3);
        if (cField > 0.69) col = mix3(col, recipe.bright, 0.55);
        else if (cField < 0.31) col = mix3(col, recipe.dark, 0.52);
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(col[0])));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(col[1])));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(col[2])));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  if ("SRGBColorSpace" in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

/**
 * Generates an alpha mask for Titan's northern polar hydrocarbon lakes & seas.
 */
function buildTitanSeaMaskTexture(THREE, lowRes = false) {
  if (typeof document === "undefined") return null;
  const cacheKey = `titan-sea-mask:${lowRes ? "lo" : "hi"}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);
  const width = lowRes ? 128 : 256;
  const height = lowRes ? 64 : 128;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(width, height);
  const data = img.data;
  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    const latDeg = (0.5 - v) * 180;
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const n1 = fbm2d(u, v, 907, 3);
      const isSea = latDeg > 58 && n1 < 0.49 ? 255 : 0;
      const idx = (y * width + x) * 4;
      data[idx] = isSea;
      data[idx + 1] = isSea;
      data[idx + 2] = isSea;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

export function createMoonPhenomenaEngine(THREE, { mobileLiteMode = false } = {}) {
  const emitters = [];

  const getWorldTexture = (id) => buildProceduralWorldTexture(THREE, id, { lowRes: mobileLiteMode });

  const applyMoonSurfaceLook = (id, material, mapTex = null) => {
    if (!material) return;
    const style = getMoonVisualStyle(id);
    if (mapTex) {
      material.map = mapTex;
      if (material.color) material.color.setHex(0xffffff);
    } else if (material.color) {
      material.color.setHex(style.tintHex);
    }
    material.roughness = style.roughness;
    material.metalness = style.metalness;
    if (material.emissive) material.emissive.setHex(style.emissiveHex);
    material.needsUpdate = true;
  };

  const attachTitanMethaneSeas = (entry) => {
    if (!entry?.mesh || entry.titanSeaMesh) return;
    const r = (entry.def?.r || 0.4) * 1.003;
    const mask = buildTitanSeaMaskTexture(THREE, mobileLiteMode);
    if (!mask) return;
    const seaGeo = new THREE.SphereGeometry(r, mobileLiteMode ? 24 : 40, mobileLiteMode ? 16 : 24);
    const seaMat = new THREE.MeshPhongMaterial({
      color: 0x0b161c,
      specular: 0xffe4b8,
      shininess: 185,
      emissive: 0x04070a,
      alphaMap: mask,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const seaMesh = new THREE.Mesh(seaGeo, seaMat);
    entry.mesh.add(seaMesh);
    entry.titanSeaMesh = seaMesh;
  };

  const attachMoonEffects = (moonMap) => {
    const count = mobileLiteMode ? 48 : 88;
    moonMap.forEach((entry, id) => {
      const style = getMoonVisualStyle(id);
      if (entry.mesh?.material) applyMoonSurfaceLook(id, entry.mesh.material, entry.mesh.material.map || null);
      if (style.hasMethaneSeas) attachTitanMethaneSeas(entry);
      if (!style.plume || !entry.mesh) return;

      const r = entry.def.r || 0.25;
      const pSpec = style.plume;
      const dir = new THREE.Vector3(...pSpec.dir).normalize();
      const ref = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const tA = new THREE.Vector3().crossVectors(ref, dir).normalize();
      const tB = new THREE.Vector3().crossVectors(dir, tA).normalize();

      const positions = new Float32Array(count * 3);
      const phases = new Float32Array(count);
      const angles = new Float32Array(count);
      for (let i = 0; i < count; i += 1) {
        phases[i] = Math.random();
        angles[i] = Math.random() * Math.PI * 2;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: pSpec.colorHex,
        size: Math.max(0.012, r * 0.08),
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      entry.mesh.add(points);

      emitters.push({
        id,
        points,
        geo,
        positions,
        phases,
        angles,
        count,
        radius: r,
        dir,
        tA,
        tB,
        height: r * pSpec.heightMul,
        spread: r * pSpec.spread,
        speed: pSpec.speed
      });
    });
  };

  const tmpCamWorld = new THREE.Vector3();

  const update = (dt = 0.016, opts = null) => {
    const camPos = opts?.cameraPos || null;
    for (let eIdx = 0; eIdx < emitters.length; eIdx += 1) {
      const em = emitters[eIdx];
      if (em.points?.parent && !em.points.parent.visible) continue;
      if (camPos && em.points?.parent) {
        em.points.parent.getWorldPosition(tmpCamWorld);
        const maxDist = opts?.maxDist ?? Math.max(14, em.radius * 44);
        if (camPos.distanceToSquared(tmpCamWorld) > maxDist * maxDist) continue;
      }
      for (let i = 0; i < em.count; i += 1) {
        em.phases[i] = (em.phases[i] + dt * em.speed) % 1.0;
        const p = em.phases[i];
        const rad = em.radius * 0.99 + p * em.height;
        const fan = p * em.spread;
        const ang = em.angles[i];
        const ox = Math.cos(ang) * fan;
        const oz = Math.sin(ang) * fan;
        const ix = i * 3;
        em.positions[ix] = em.dir.x * rad + em.tA.x * ox + em.tB.x * oz;
        em.positions[ix + 1] = em.dir.y * rad + em.tA.y * ox + em.tB.y * oz;
        em.positions[ix + 2] = em.dir.z * rad + em.tA.z * ox + em.tB.z * oz;
      }
      em.geo.attributes.position.needsUpdate = true;
    }
  };

  return {
    getWorldTexture,
    applyMoonSurfaceLook,
    attachTitanMethaneSeas,
    attachMoonEffects,
    update
  };
}
