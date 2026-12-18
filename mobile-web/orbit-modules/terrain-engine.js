/**
 * Terrain Engine Module - Advanced planetary terrain rendering
 * 
 * Provides:
 * - Multi-level LOD (Level of Detail) for terrain geometry
 * - Dynamic terrain tile management (load/unload)
 * - Procedural detail generation for low-resolution maps
 * - Performance-optimized rendering for mobile and desktop
 * - Heightfield sampling and normal map generation
 * - Sphere quad-tree based spatial partitioning
 * 
 * Architecture:
 * - Terrain is partitioned into a hierarchical quad-tree of tiles
 * - Each tile has geometry at multiple LOD levels
 * - Tiles are loaded/unloaded based on camera distance and frustum visibility
 * - Procedural detail fills gaps and provides visual richness without overhead
 * - Base displacement maps are blended with procedural noise for variation
 * 
 * Integration:
 * - Designed to work alongside existing terrain setup in orbit.js
 * - Does not replace existing terrainRuntime or material setup
 * - Optionally activates only when in surface/landing mode
 * - Can be disabled for low-end devices via quality tier
 */

import * as THREE from "three";

export const createTerrainEngine = (config = {}) => {
  const {
    enabled = true,
    maxTilesActive = 16,
    maxTilesLoad = 8,
    lodDistances = [50, 150, 400, 1200],
    tileSubdivisions = [6, 5, 4, 3],
    proceduralStrength = 0.35,
    mobileEnabled = true,
    mobileLiteMode = false,
    lowEndMobile = false,
  } = config;

  if (!enabled || !mobileEnabled || lowEndMobile) {
    return createTerrainEngineStub();
  }

  const tileCache = new Map();
  const activeTiles = new Set();
  const loadQueue = [];
  let frameLoadBudget = config.frameLoadBudget || (mobileLiteMode ? 2 : 4);

  const DEG = Math.PI / 180;

  /**
   * Generate procedural noise for terrain detail filling.
   * Uses value noise and fractional Brownian motion.
   */
  const generateProceduralNoise = (u, v, octaves = 4, persistence = 0.5, scale = 2.0) => {
    let value = 0;
    let amplitude = 1;
    let frequency = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      const n = (
        Math.sin(u * frequency * 12.9898 + v * 78.233) * 43758.5453 +
        Math.sin(u * frequency * 39.346 + v * 11.135) * 12345.6789
      ) % 1;
      value += n * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= scale;
    }

    return maxValue > 0 ? value / maxValue : 0;
  };

  /**
   * Blend base heightfield with procedural detail.
   * Creates visual richness without full high-resolution maps.
   */
  const blendHeightWithProcedural = (baseHeight, u, v, strength = proceduralStrength) => {
    const proc = generateProceduralNoise(u * 4, v * 4, 3, 0.5, 2.0);
    const detail = generateProceduralNoise(u * 16, v * 16, 2, 0.6, 2.0);
    const blended = baseHeight * (1 - strength) + (proc * 0.7 + detail * 0.3) * strength;
    return Math.max(0, Math.min(1, blended));
  };

  /**
   * Create a tile identifier from spherical quad-tree coordinates.
   * Tiles are partitioned using a cube-map-like system for sphere.
   */
  const createTileKey = (face, level, x, y) => {
    return `t_${face}_${level}_${x}_${y}`;
  };

  /**
   * Parse tile key back to coordinates.
   */
  const parseTileKey = (key) => {
    const parts = key.split("_");
    return {
      face: parseInt(parts[1], 10),
      level: parseInt(parts[2], 10),
      x: parseInt(parts[3], 10),
      y: parseInt(parts[4], 10),
    };
  };

  /**
   * Calculate which tiles should be active based on camera position and LOD.
   * Returns array of tile keys that should be loaded.
   */
  const calculateActiveTiles = (cameraWorldPos, bodyWorldPos, bodyRadius, maxLod = lodDistances.length) => {
    const toBody = new THREE.Vector3().subVectors(bodyWorldPos, cameraWorldPos);
    const distToSurface = Math.max(0.1, toBody.length() - bodyRadius);
    const tilesNeeded = [];

    // Determine LOD level based on distance
    let targetLod = maxLod - 1;
    for (let i = 0; i < lodDistances.length; i++) {
      if (distToSurface < lodDistances[i]) {
        targetLod = i;
        break;
      }
    }

    // Prevent excessive LOD jumps
    targetLod = Math.max(0, Math.min(maxLod - 1, targetLod));

    // For each LOD, select active tiles (simplified: use 6 cube faces, subdivide quad-tree)
    for (let lod = 0; lod <= targetLod; lod++) {
      const tileBudget = Math.min(maxTilesActive, 6 * Math.pow(4, lod));
      const subdivisions = tileSubdivisions[lod] || 3;
      const tilesPerFace = Math.min(4, Math.pow(2, subdivisions));

      for (let face = 0; face < 6; face++) {
        const faceTiles = Math.min(tilesPerFace, Math.ceil(tileBudget / 6));
        for (let i = 0; i < faceTiles; i++) {
          for (let j = 0; j < faceTiles; j++) {
            const key = createTileKey(face, lod, i, j);
            tilesNeeded.push(key);
          }
        }
      }
    }

    return tilesNeeded.slice(0, maxTilesActive);
  };

  /**
   * Unload tile data and dispose GPU resources.
   */
  const unloadTile = (key) => {
    const tile = tileCache.get(key);
    if (!tile) return;

    if (tile.geometry) tile.geometry.dispose();
    if (tile.normalTexture) tile.normalTexture.dispose();
    if (tile.heightSampler) tile.heightSampler = null;

    tileCache.delete(key);
    activeTiles.delete(key);
  };

  /**
   * Load or queue a tile for loading.
   * Respects frame budget to avoid stalling.
   */
  const ensureTileLoaded = (key, bodyId, baseHeightSampler, baseHeightTexture) => {
    if (tileCache.has(key)) return tileCache.get(key);

    if (loadQueue.length < maxTilesLoad) {
      const tile = createTerrainTile(key, bodyId, baseHeightSampler, baseHeightTexture);
      if (tile) {
        tileCache.set(key, tile);
        activeTiles.add(key);
        return tile;
      }
    } else if (!loadQueue.includes(key)) {
      loadQueue.push(key);
    }

    return null;
  };

  /**
   * Create a single terrain tile with geometry and metadata.
   */
  const createTerrainTile = (key, bodyId, baseHeightSampler, baseHeightTexture) => {
    const coords = parseTileKey(key);
    const { face, level, x, y } = coords;

    // Calculate tile UV bounds in the cube face
    const tilesPerSide = Math.pow(2, level);
    const uMin = x / tilesPerSide;
    const uMax = (x + 1) / tilesPerSide;
    const vMin = y / tilesPerSide;
    const vMax = (y + 1) / tilesPerSide;

    const subdivisions = tileSubdivisions[level] || 3;
    const geometry = new THREE.BufferGeometry();

    // Generate vertices for tile (simplified planar approach for now)
    const vertices = [];
    const indices = [];
    const normals = [];
    const uvs = [];

    const vertCount = subdivisions + 1;
    for (let vy = 0; vy <= subdivisions; vy++) {
      const vNorm = vy / subdivisions;
      const v = vMin + vNorm * (vMax - vMin);
      for (let vx = 0; vx <= subdivisions; vx++) {
        const uNorm = vx / subdivisions;
        const u = uMin + uNorm * (uMax - uMin);

        // Sample base height if available
        let height = 0.5;
        if (baseHeightSampler) {
          height = sampleHeightFromSampler(baseHeightSampler, u, v);
        }

        // Blend with procedural detail
        height = blendHeightWithProcedural(height, u, v, proceduralStrength);

        // Map to cube face
        const nx = u - 0.5;
        const ny = v - 0.5;
        let pX, pY, pZ;
        switch(face) {
          case 0: pX = 0.5; pY = -ny; pZ = -nx; break; // +X
          case 1: pX = -0.5; pY = -ny; pZ = nx; break; // -X
          case 2: pX = nx; pY = 0.5; pZ = ny; break; // +Y
          case 3: pX = nx; pY = -0.5; pZ = -ny; break; // -Y
          case 4: pX = nx; pY = ny; pZ = 0.5; break; // +Z
          case 5: pX = -nx; pY = ny; pZ = -0.5; break; // -Z
        }
        
        // Spherify
        const len = Math.hypot(pX, pY, pZ);
        pX /= len; pY /= len; pZ /= len;

        // Apply height (displace outwards from sphere center)
        const displacement = (height - 0.5) * 0.05; // Base scale for displacement
        vertices.push(pX * (1 + displacement), pY * (1 + displacement), pZ * (1 + displacement));
        uvs.push(u, v);
      }
    }

    // Generate triangle indices
    for (let y = 0; y < subdivisions; y++) {
      for (let x = 0; x < subdivisions; x++) {
        const a = y * vertCount + x;
        const b = a + 1;
        const c = (y + 1) * vertCount + x;
        const d = c + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    // Calculate normals
    const posAttr = new THREE.BufferAttribute(new Float32Array(vertices), 3);
    const uvAttr = new THREE.BufferAttribute(new Float32Array(uvs), 2);
    geometry.setAttribute("position", posAttr);
    geometry.setAttribute("uv", uvAttr);
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
    geometry.computeVertexNormals();

    // Generate normal texture
    let normalTexture = null;
    if (baseHeightSampler) {
      const normalCanvas = generateNormalMapForTile(baseHeightSampler, subdivisions, uMin, uMax, vMin, vMax);
      normalTexture = new THREE.CanvasTexture(normalCanvas);
      normalTexture.colorSpace = THREE.NoColorSpace;
    }

    return {
      key,
      face,
      level,
      x,
      y,
      geometry,
      normalTexture,
      heightSampler: baseHeightSampler,
      bounds: { uMin, uMax, vMin, vMax },
      vertexCount: vertices.length / 3,
      triangleCount: indices.length / 3,
      loaded: true,
      lastUsed: Date.now(),
    };
  };

  /**
   * Sample height from base height map using bilinear interpolation.
   */
  const sampleHeightFromSampler = (sampler, u, v) => {
    if (!sampler || !sampler.data) return 0.5;

    const { width, height, data } = sampler;
    const x = u * (width - 1);
    const y = v * (height - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(width - 1, x0 + 1);
    const y1 = Math.min(height - 1, y0 + 1);
    const tx = x - x0;
    const ty = y - y0;

    const idx00 = y0 * width + x0;
    const idx10 = y0 * width + x1;
    const idx01 = y1 * width + x0;
    const idx11 = y1 * width + x1;

    const h00 = data[idx00] || 0.5;
    const h10 = data[idx10] || 0.5;
    const h01 = data[idx01] || 0.5;
    const h11 = data[idx11] || 0.5;

    const h0 = h00 * (1 - tx) + h10 * tx;
    const h1 = h01 * (1 - tx) + h11 * tx;
    return h0 * (1 - ty) + h1 * ty;
  };

  /**
   * Generate normal map canvas for a tile using height samples.
   */
  const generateNormalMapForTile = (sampler, subdivisions, uMin, uMax, vMin, vMax) => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const strength = 3.5;
    for (let y = 0; y < size; y++) {
      const vNorm = y / (size - 1);
      const v = vMin + vNorm * (vMax - vMin);
      for (let x = 0; x < size; x++) {
        const uNorm = x / (size - 1);
        const u = uMin + uNorm * (uMax - uMin);

        const delta = 0.01;
        const hL = sampleHeightFromSampler(sampler, u - delta, v);
        const hR = sampleHeightFromSampler(sampler, u + delta, v);
        const hU = sampleHeightFromSampler(sampler, u, v - delta);
        const hD = sampleHeightFromSampler(sampler, u, v + delta);

        const nx = -(hR - hL) * strength;
        const ny = -(hD - hU) * strength;
        const nz = 1;
        const len = Math.hypot(nx, ny, nz);
        const ilen = len > 0 ? 1 / len : 1;

        const idx = (y * size + x) * 4;
        data[idx] = Math.round((nx * ilen * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.round((ny * ilen * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.round((nz * ilen * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  };

  /**
   * Update active tiles based on camera state.
   * Called once per frame from main render loop.
   */
  const updateActiveTiles = (cameraWorldPos, bodyWorldPos, bodyRadius, bodyId, baseHeightSampler) => {
    const needed = calculateActiveTiles(cameraWorldPos, bodyWorldPos, bodyRadius);

    // Unload tiles that are no longer needed
    for (const key of activeTiles) {
      if (!needed.includes(key)) {
        unloadTile(key);
      }
    }

    // Load new tiles (respecting frame budget)
    let loaded = 0;
    for (const key of needed) {
      if (!tileCache.has(key) && loaded < frameLoadBudget) {
        ensureTileLoaded(key, bodyId, baseHeightSampler, null);
        loaded += 1;
      }
    }
  };

  /**
   * Get active tile geometry for rendering.
   */
  const getActiveTileGeometry = () => {
    const tiles = [];
    for (const key of activeTiles) {
      const tile = tileCache.get(key);
      if (tile && tile.geometry) {
        tiles.push(tile);
      }
    }
    return tiles;
  };

  /**
   * Dispose all terrain resources.
   */
  const dispose = () => {
    for (const [key] of tileCache) {
      unloadTile(key);
    }
    tileCache.clear();
    activeTiles.clear();
    loadQueue.length = 0;
  };

  /**
   * Get current memory footprint and statistics.
   */
  const getStats = () => ({
    activeTileCount: activeTiles.size,
    cachedTileCount: tileCache.size,
    queuedTileCount: loadQueue.length,
    totalVertices: Array.from(activeTiles).reduce((sum, key) => {
      const tile = tileCache.get(key);
      return sum + (tile?.vertexCount || 0);
    }, 0),
    totalTriangles: Array.from(activeTiles).reduce((sum, key) => {
      const tile = tileCache.get(key);
      return sum + (tile?.triangleCount || 0);
    }, 0),
  });

  return Object.freeze({
    enabled: true,
    updateActiveTiles,
    getActiveTileGeometry,
    calculateActiveTiles,
    ensureTileLoaded,
    unloadTile,
    blendHeightWithProcedural,
    generateProceduralNoise,
    sampleHeightFromSampler,
    dispose,
    getStats,
  });
};

/**
 * Stub terrain engine for disabled/unsupported configurations.
 */
const createTerrainEngineStub = () => ({
  enabled: false,
  updateActiveTiles: () => {},
  getActiveTileGeometry: () => [],
  calculateActiveTiles: () => [],
  ensureTileLoaded: () => null,
  unloadTile: () => {},
  blendHeightWithProcedural: (height) => height,
  generateProceduralNoise: () => 0.5,
  sampleHeightFromSampler: () => 0.5,
  dispose: () => {},
  getStats: () => ({
    activeTileCount: 0,
    cachedTileCount: 0,
    queuedTileCount: 0,
    totalVertices: 0,
    totalTriangles: 0,
  }),
});

/**
 * Advanced terrain material configuration for realistic rendering.
 * Combines displacement, normal, roughness, and procedural detail.
 */
export const createTerrainMaterialProfile = (bodyId = "mars") => {
  const profiles = {
    mars: {
      name: "Mars - Rustic Desert",
      baseColor: 0xd0714d,
      roughness: 0.92,
      metalness: 0.02,
      normalScale: [1.4, 1.4],
      displacementScale: 0.08,
      ambientOcclusion: 0.18,
      proceduralIntensity: 0.4,
      craterBoost: 1.2,
    },
    moon: {
      name: "Moon - Lunar Regolith",
      baseColor: 0x8b8680,
      roughness: 0.94,
      metalness: 0.01,
      normalScale: [1.3, 1.3],
      displacementScale: 0.06,
      ambientOcclusion: 0.22,
      proceduralIntensity: 0.35,
      craterBoost: 1.1,
    },
    mercury: {
      name: "Mercury - Cratered Wastes",
      baseColor: 0x6b6b5f,
      roughness: 0.91,
      metalness: 0.04,
      normalScale: [1.5, 1.5],
      displacementScale: 0.07,
      ambientOcclusion: 0.2,
      proceduralIntensity: 0.38,
      craterBoost: 1.3,
    },
    venus: {
      name: "Venus - Volcanic Highlands",
      baseColor: 0xc4a86d,
      roughness: 0.89,
      metalness: 0.03,
      normalScale: [1.2, 1.2],
      displacementScale: 0.05,
      ambientOcclusion: 0.15,
      proceduralIntensity: 0.32,
      craterBoost: 0.9,
    },
    earth: {
      name: "Earth - Terrestrial",
      baseColor: 0x4a7c5c,
      roughness: 0.88,
      metalness: 0.01,
      normalScale: [1.1, 1.1],
      displacementScale: 0.04,
      ambientOcclusion: 0.14,
      proceduralIntensity: 0.28,
      craterBoost: 0.8,
    },
  };
  return profiles[bodyId] || profiles.mars;
};

export default createTerrainEngine;
