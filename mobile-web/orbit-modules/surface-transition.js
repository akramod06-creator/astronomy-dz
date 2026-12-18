/**
 * Surface Transition Manager (Planetary Immersion Engine)
 * Pure vector math, zero top-level bare "three" import for universal browser/Node support.
 *
 * Responsibilities:
 * - Compute normalized approach factor t in [0..1] based on camera distance/velocity
 * - Provide state machine: idle -> approaching -> entering -> surface -> departing
 * - Smoothly drive terrainLodController.setTransitionFactor(t) so LOD increases during approach
 * - Provide hints for progressive streaming (e.g., when to request higher LOD tiles / instancing)
 *
 * Usage:
 * const mgr = createSurfaceTransitionManager({camera, body, terrainLodController, terrainEngine});
 * mgr.update(delta, cameraWorldPos, cameraVelocity);
 * const t = mgr.getFactor();
 */
export const createSurfaceTransitionManager = (opts = {}) => {
  const {
    camera = null,
    body: initialBody = null, // { id, worldPosition (THREE.Vector3), radius }
    terrainLodController = null,
    terrainEngine = null,
    approachInner = 20, // within this distance factor will be ~1 (very close)
    approachOuter = 2000, // outside this distance factor will be ~0
    velocityInfluence = 0.001, // how much relative velocity accelerates approach
    smoothing = 0.12, // smoothing for factor (0..1), lower is smoother
    onStateChange = null,
  } = opts;

  const cloneVec3 = (v) => (v && typeof v === "object" ? { x: Number(v.x) || 0, y: Number(v.y) || 0, z: Number(v.z) || 0 } : null);
  let body = initialBody
    ? {
        id: initialBody.id || null,
        radius: typeof initialBody.radius === "number" ? initialBody.radius : 0,
        worldPosition: cloneVec3(initialBody.worldPosition)
      }
    : null;

  let factor = 0.0; // smoothed approach factor
  let rawFactor = 0.0; // instantaneous
  let state = "idle"; // idle | approaching | entering | surface | departing
  let lastUpdate = performance.now();
  let lastDistance = null;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  const computeRawFactorFromDistance = (distance) => {
    // distance is distance to surface (>=0)
    if (distance <= approachInner) return 1.0;
    if (distance >= approachOuter) return 0.0;
    // map [approachOuter..approachInner] -> [0..1]
    const t = 1 - (distance - approachInner) / Math.max(1e-6, (approachOuter - approachInner));
    return clamp01(t);
  };

  const updateState = (d, t) => {
    const prev = state;
    if (t <= 0.001) state = "idle";
    else if (t > 0.001 && t < 0.2) state = "approaching";
    else if (t >= 0.2 && t < 0.95) state = "entering";
    else if (t >= 0.95) state = "surface";

    // Detect departing when factor decreases significantly
    if (prev === "surface" && t < 0.9) state = "departing";

    if (state !== prev && typeof onStateChange === "function") {
      try { onStateChange(state, prev); } catch (e) { console.warn("onStateChange threw:", e); }
    }
  };

  const update = (delta, cameraWorldPos, cameraVelocity = null) => {
    try {
      if (!cameraWorldPos || !body || !body.worldPosition) return;

      const dx = body.worldPosition.x - cameraWorldPos.x;
      const dy = body.worldPosition.y - cameraWorldPos.y;
      const dz = body.worldPosition.z - cameraWorldPos.z;
      const toLen = Math.hypot(dx, dy, dz);
      const distToSurface = Math.max(0, toLen - (body.radius || 0));

      let vInfluence = 0;
      if (cameraVelocity && toLen > 1e-6) {
        const vx = cameraVelocity.x || 0;
        const vy = cameraVelocity.y || 0;
        const vz = cameraVelocity.z || 0;
        const vAlong = (vx * dx + vy * dy + vz * dz) / toLen;
        vInfluence = Math.max(0, vAlong) * velocityInfluence; // positive dot toward body increases approach factor
      }

      rawFactor = computeRawFactorFromDistance(distToSurface) + vInfluence;
      rawFactor = clamp01(rawFactor);

      // Smooth factor using exponential smoothing
      const alpha = clamp01(1 - Math.pow(1 - smoothing, Math.max(1, delta * 60)));
      factor += (rawFactor - factor) * alpha;

      // Update terrain LOD controller if present
      if (terrainLodController && typeof terrainLodController.setTransitionFactor === "function") {
        terrainLodController.setTransitionFactor(factor);
      }

      updateState(distToSurface, factor);

      lastDistance = distToSurface;
      lastUpdate = performance.now();
    } catch (e) {
      // Non-fatal, log with contextual hint
      // eslint-disable-next-line no-console
      console.warn("SurfaceTransitionManager.update error:", e);
    }
  };

  const getFactor = () => factor;
  const getRawFactor = () => rawFactor;
  const getState = () => state;

  const setBody = (newBody) => {
    // Accept either an object with worldPosition ({x,y,z} / THREE.Vector3) and radius, or null to clear.
    if (!newBody) {
      body = null;
      return;
    }
    const nextPos = newBody.worldPosition
      ? cloneVec3(newBody.worldPosition)
      : (body?.worldPosition ? cloneVec3(body.worldPosition) : null);
    body = {
      id: newBody.id || body?.id || null,
      radius: typeof newBody.radius === "number" ? newBody.radius : (body?.radius || 0),
      worldPosition: nextPos
    };
  };

  const reset = () => {
    factor = 0;
    rawFactor = 0;
    state = "idle";
    if (terrainLodController && typeof terrainLodController.setTransitionFactor === "function") {
      terrainLodController.setTransitionFactor(0);
    }
  };

  return Object.freeze({
    update,
    getFactor,
    getRawFactor,
    getState,
    setBody,
    reset,
  });
};

export default createSurfaceTransitionManager;