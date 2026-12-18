/**
 * Terrain LOD (Level of Detail) Controller
 * 
 * Manages terrain geometry complexity based on:
 * - Camera distance from planet surface
 * - Device performance and quality tier
 * - Frame rate and GPU utilization
 * - Memory constraints
 * 
 * Automatically adjusts:
 * - Vertex density per tile
 * - Normal map resolution
 * - Displacement map sampling precision
 * - Procedural detail strength
 * - Shadow casting and receiving
 * - Instance count for instanced rendering
 */

export const createTerrainLodController = (config = {}) => {
  const {
    baseQualityTier = "balanced",
    mobileMode = false,
    lowEndMode = false,
    maxGeometryComplexity = 500000,
    targetFrameTime = 16,
    enableAdaptive = true,
  } = config;

  const DEG = Math.PI / 180;

  // LOD distance thresholds (in world units from surface)
  const LOD_DISTANCES = {
    ultra: [30, 80, 200, 600, 2000],
    high: [50, 150, 400, 1200, 4000],
    balanced: [80, 240, 600, 1800, 6000],
    eco: [150, 450, 1200, 3600, 12000],
  };

  // Subdivision counts per LOD level
  const SUBDIVISIONS = {
    ultra: [8, 7, 6, 5, 4],
    high: [7, 6, 5, 4, 3],
    balanced: [6, 5, 4, 3, 2],
    eco: [5, 4, 3, 2, 1],
  };

  // Procedural detail strength per LOD
  const PROCEDURAL_STRENGTHS = {
    ultra: [0.15, 0.25, 0.35, 0.45, 0.55],
    high: [0.20, 0.30, 0.40, 0.50, 0.60],
    balanced: [0.28, 0.35, 0.45, 0.55, 0.65],
    eco: [0.35, 0.45, 0.55, 0.65, 0.75],
  };

  // Normal map resolution per LOD
  const NORMAL_RESOLUTIONS = {
    ultra: [256, 256, 128, 128, 64],
    high: [256, 128, 128, 64, 64],
    balanced: [128, 128, 64, 64, 32],
    eco: [128, 64, 64, 32, 32],
  };

  let currentQualityTier = baseQualityTier;
  let frameHistory = [];
  const frameHistorySize = 30;
  let lastAdaptiveCheck = Date.now();

  /**
   * Get current LOD configuration.
   */
  const getCurrentConfig = () => {
    const tier = currentQualityTier;
    return {
      tier,
      distances: LOD_DISTANCES[tier],
      subdivisions: SUBDIVISIONS[tier],
      proceduralStrengths: PROCEDURAL_STRENGTHS[tier],
      normalResolutions: NORMAL_RESOLUTIONS[tier],
    };
  };

  /**
   * Transition factor (0..1) influenced by Surface Transition Manager.
   * When >0, it biases LOD selection toward higher detail as factor approaches 1.
   */
  let transitionFactor = 0.0;

  const setTransitionFactor = (t) => {
    transitionFactor = Math.max(0, Math.min(1, t || 0));
  };

  const getTransitionFactor = () => transitionFactor;

  /**
   * Compute effective LOD level from camera distance with optional transition bias.
   * When transitionFactor > 0, shrink distance thresholds to pick higher detail.
   */
  const getLodLevelFromDistance = (distanceToSurface) => {
    const config = getCurrentConfig();
    const distances = config.distances.slice();

    // If transitionFactor is active, bias distances downwards to favor higher LOD
    if (transitionFactor > 0) {
      const biasMultiplier = 1.0 - transitionFactor * 0.6; // up to 60% bias
      for (let i = 0; i < distances.length; i++) {
        distances[i] = Math.max(1, distances[i] * biasMultiplier);
      }
    }

    for (let i = 0; i < distances.length; i++) {
      if (distanceToSurface < distances[i]) {
        return i;
      }
    }
    return distances.length - 1;
  };

  /**
   * Get geometry parameters for a specific LOD level.
   */
  const getLodGeometryParams = (lodLevel) => {
    const config = getCurrentConfig();
    return {
      subdivisions: config.subdivisions[lodLevel] || 2,
      proceduralStrength: config.proceduralStrengths[lodLevel] || 0.5,
      normalResolution: config.normalResolutions[lodLevel] || 128,
      vertexBudget: estimateVertexBudget(config.subdivisions[lodLevel] || 2),
    };
  };

  /**
   * Estimate vertex count for a tile at given subdivision level.
   */
  const estimateVertexBudget = (subdivisions) => {
    return (subdivisions + 1) * (subdivisions + 1);
  };

  /**
   * Record frame time for adaptive quality adjustments.
   */
  const recordFrameTime = (deltaTime) => {
    frameHistory.push(deltaTime);
    if (frameHistory.length > frameHistorySize) {
      frameHistory.shift();
    }
  };

  /**
   * Calculate average frame time.
   */
  const getAverageFrameTime = () => {
    if (frameHistory.length === 0) return 0;
    const sum = frameHistory.reduce((a, b) => a + b, 0);
    return sum / frameHistory.length;
  };

  /**
   * Adjust quality tier based on performance.
   * Automatically downgrades if FPS drops, upgrades if stable.
   */
  const updateAdaptiveQuality = () => {
    if (!enableAdaptive) return;

    const now = Date.now();
    if (now - lastAdaptiveCheck < 2000) return; // Check every 2 seconds
    lastAdaptiveCheck = now;

    const avgFrameTime = getAverageFrameTime();
    if (avgFrameTime === 0) return;

    const fps = 1000 / avgFrameTime;

    // Downgrades
    if (fps < 45 && currentQualityTier !== "eco") {
      const tiers = ["ultra", "high", "balanced", "eco"];
      const idx = tiers.indexOf(currentQualityTier);
      if (idx < tiers.length - 1) {
        currentQualityTier = tiers[idx + 1];
        // eslint-disable-next-line no-console
        console.log(`[Terrain LOD] Downgrade to ${currentQualityTier} (FPS: ${fps.toFixed(1)})`);
      }
    }

    // Upgrades
    if (fps > 55 && currentQualityTier !== "ultra") {
      const tiers = ["ultra", "high", "balanced", "eco"];
      const idx = tiers.indexOf(currentQualityTier);
      if (idx > 0) {
        currentQualityTier = tiers[idx - 1];
        // eslint-disable-next-line no-console
        console.log(`[Terrain LOD] Upgrade to ${currentQualityTier} (FPS: ${fps.toFixed(1)})`);
      }
    }
  };

  /**
   * Forcibly set quality tier (for UI controls).
   */
  const setQualityTier = (tier) => {
    if (LOD_DISTANCES[tier]) {
      currentQualityTier = tier;
      return true;
    }
    return false;
  };

  /**
   * Get geometry scale for a tile based on distance.
   * Returns multiplier for vertex count.
   */
  const getGeometryScaleForDistance = (distance) => {
    const config = getCurrentConfig();
    const distances = config.distances;

    if (distance < distances[0]) return 1.6;
    if (distance < distances[1]) return 1.4;
    if (distance < distances[2]) return 1.2;
    if (distance < distances[3]) return 1.0;
    if (distance < distances[4]) return 0.8;
    return 0.6;
  };

  /**
   * Get shadow parameters based on LOD level and distance.
   */
  const getShadowConfig = (lodLevel, distance) => {
    const config = getCurrentConfig();
    const distances = config.distances;

    // Disable shadows for far LOD levels or on mobile
    const enableShadows = (
      !mobileMode && lodLevel < config.subdivisions.length - 2
    );

    const shadowMapSize = enableShadows
      ? (config.normalResolutions[lodLevel] || 128)
      : 0;

    const shadowBias = Math.pow(10, -lodLevel - 4);

    return {
      enabled: enableShadows,
      mapSize: shadowMapSize,
      bias: shadowBias,
      normalBias: shadowBias * 0.1,
      radius: Math.max(1, 8 - lodLevel * 2),
    };
  };

  /**
   * Calculate memory footprint of active terrain data.
   */
  const estimateMemoryFootprint = (tileCount, lodLevel) => {
    const config = getCurrentConfig();
    const subdivisions = config.subdivisions[lodLevel] || 2;
    const vertexCount = (subdivisions + 1) * (subdivisions + 1);
    const bytesPerVertex = 44; // position (12) + normal (12) + uv (8) + other (12)
    const normalMapBytes = (config.normalResolutions[lodLevel] || 128) * 
                          (config.normalResolutions[lodLevel] || 128) * 4;

    return (bytesPerVertex * vertexCount + normalMapBytes) * tileCount;
  };

  /**
   * Get renderer settings override for LOD optimization.
   */
  const getRendererSettings = (lodLevel) => {
    const config = getCurrentConfig();
    return {
      pixelRatio: currentQualityTier === "eco" ? 0.75 : (
        currentQualityTier === "balanced" ? 0.9 : 1.0
      ),
      antialias: currentQualityTier === "ultra",
      preserveDrawingBuffer: false,
      powerPreference: lowEndMode ? "low-power" : "default",
      stencil: false,
      depth: true,
      alpha: false,
    };
  };

  /**
   * Get material settings for LOD level.
   */
  const getMaterialSettings = (lodLevel) => {
    const config = getCurrentConfig();
    const params = getLodGeometryParams(lodLevel);

    return {
      displacementScale: 1.0 - (lodLevel * 0.12),
      normalScale: Math.max(0.6, 1.0 - (lodLevel * 0.15)),
      roughness: 0.88 + (lodLevel * 0.02),
      metalness: Math.max(0, 0.02 - (lodLevel * 0.004)),
      aoIntensity: Math.max(0, 0.18 - (lodLevel * 0.02)),
      proceduralStrength: params.proceduralStrength,
    };
  };

  /**
   * Reset and clear frame history (e.g., after scene change).
   */
  const resetFrameHistory = () => {
    frameHistory.length = 0;
  };

  /**
   * Get diagnostic statistics.
   */
  const getStats = () => {
    const avgFrameTime = getAverageFrameTime();
    return {
      currentTier: currentQualityTier,
      config: getCurrentConfig(),
      averageFrameTime: avgFrameTime,
      estimatedFps: avgFrameTime > 0 ? (1000 / avgFrameTime).toFixed(1) : "N/A",
      frameHistorySize: frameHistory.length,
      mobileMode,
      lowEndMode,
      adaptiveEnabled: enableAdaptive,
    };
  };

  return Object.freeze({
    getCurrentConfig,
    getLodLevelFromDistance,
    getLodGeometryParams,
    getGeometryScaleForDistance,
    getShadowConfig,
    getMaterialSettings,
    getRendererSettings,
    estimateMemoryFootprint,
    recordFrameTime,
    getAverageFrameTime,
    updateAdaptiveQuality,
    setQualityTier,
    resetFrameHistory,
    getStats,

    // Transition support
    setTransitionFactor,
    getTransitionFactor,
  });
};

export default createTerrainLodController;
