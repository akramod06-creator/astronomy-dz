# Terrain Engine & LOD Controller Documentation

## Overview

The Terrain Engine is an advanced planetary surface rendering system that adds realistic 3D terrain to the Astronomy Application's Orbit mode. It provides:

- **Multi-Level LOD (Level of Detail)**: Automatically adjusts geometry complexity based on camera distance
- **Dynamic Tile Management**: Loads and unloads terrain tiles efficiently based on visibility
- **Procedural Detail Generation**: Blends base heightmaps with procedural noise for visual richness
- **Mobile-Safe Performance**: Optimized for both high-end desktops and low-power mobile devices
- **Adaptive Quality**: Automatically scales rendering quality based on frame rate and device capabilities

## Architecture

### Modular Design

The terrain system is composed of three independent, non-destructive modules:

1. **Terrain Engine** (`terrain-engine.js`)
   - Manages tile creation, caching, loading, and unloading
   - Handles heightfield sampling and normal map generation
   - Implements procedural detail blending

2. **Terrain LOD Controller** (`terrain-lod-controller.js`)
   - Determines optimal LOD level based on camera distance
   - Adapts quality tier based on frame rate
   - Provides material and renderer configuration per LOD level

3. **Orbit Integration** (`orbit.js`)
   - Instantiates and updates the terrain systems
   - Integrates terrain updates into the main render loop
   - Handles resource cleanup on page unload

### Data Flow

```
Camera Position
      ↓
LOD Controller calculates LOD level
      ↓
Terrain Engine updates active tiles
      ↓
Heightfield sampler provides elevation data
      ↓
Procedural noise blends with base heightmap
      ↓
Normal maps generated from terrain data
      ↓
Rendered geometry displayed on screen
```

## Performance Tiers

The system automatically adjusts quality based on device capabilities:

### Ultra Tier (Desktop, High-End)
- LOD Distances: 30, 80, 200, 600, 2000 units
- Subdivisions: 8, 7, 6, 5, 4 vertices per edge
- Procedural Strength: 15% - 55%
- Normal Resolution: 256 × 256 down to 64 × 64 px
- Max Active Tiles: 16
- Shadow Mapping: Enabled

### High Tier (Desktop, Mid-Range)
- LOD Distances: 50, 150, 400, 1200, 4000 units
- Subdivisions: 7, 6, 5, 4, 3 vertices per edge
- Procedural Strength: 20% - 60%
- Normal Resolution: 256 × 128 down to 64 px
- Max Active Tiles: 16
- Shadow Mapping: Enabled

### Balanced Tier (Mobile/Tablet)
- LOD Distances: 80, 240, 600, 1800, 6000 units
- Subdivisions: 6, 5, 4, 3, 2 vertices per edge
- Procedural Strength: 28% - 65%
- Normal Resolution: 128 × 128 down to 32 px
- Max Active Tiles: 8
- Shadow Mapping: Partial

### Eco Tier (Low-End Mobile)
- LOD Distances: 150, 450, 1200, 3600, 12000 units
- Subdivisions: 5, 4, 3, 2, 1 vertices per edge
- Procedural Strength: 35% - 75%
- Normal Resolution: 128 × 64 down to 32 px
- Max Active Tiles: 4
- Shadow Mapping: Disabled

## Key Features

### 1. Procedural Terrain Detail

The engine uses **Fractional Brownian Motion (FBM)** to blend base heightmaps with procedural noise:

```javascript
blendHeightWithProcedural(baseHeight, u, v, strength = 0.35)
```

This approach:
- Fills gaps in low-resolution heightmaps
- Adds visual variation without requiring massive texture downloads
- Creates realistic micro-terrain at all zoom levels
- Blends smoothly with base heightfield data

### 2. Dynamic Tile Loading

Tiles are managed using a quad-tree spatial structure:
- Only tiles within visible distance are loaded
- Tiles are cached to avoid re-generating identical data
- Load queue respects frame budget to prevent stuttering
- Unloaded tiles are disposed and memory is freed

Configuration:
```javascript
maxTilesActive: 16,          // Maximum tiles in memory
maxTilesLoad: 8,             // Maximum tiles loading per frame
frameLoadBudget: 4           // Tiles to load per frame (respects FPS)
```

### 3. Adaptive Quality

The LOD controller automatically adjusts quality tier:

**Downgrade triggers:**
- FPS drops below 45 for 2 seconds

**Upgrade triggers:**
- FPS stays above 55 for 2 seconds

This ensures smooth performance across device types without manual configuration.

### 4. Normal Map Generation

For each terrain tile, normal maps are computed from heightfield data:

```javascript
generateNormalMapForTile(sampler, subdivisions, uMin, uMax, vMin, vMax)
```

- 3×3 Sobel filtering for edge detection
- Adjustable normal strength per LOD level
- Cached and reused to minimize recomputation

## Integration Points

### 1. Initialization (orbit.js, ~line 640)

```javascript
const terrainEngine = createTerrainEngine({
  enabled: !lowEndMobile && mobileEnabled !== false,
  maxTilesActive: mobileLiteMode ? 8 : 16,
  maxTilesLoad: mobileLiteMode ? 3 : 6,
  lodDistances: [50, 150, 400, 1200],
  tileSubdivisions: [6, 5, 4, 3],
  proceduralStrength: 0.35,
  mobileEnabled: mobileLiteMode,
  mobileLiteMode,
  lowEndMobile,
  frameLoadBudget: mobileLiteMode ? 2 : 4,
});

const terrainLodController = createTerrainLodController({
  baseQualityTier: mobileLiteMode ? (lowEndMobile ? "eco" : "balanced") : "high",
  mobileMode: mobileLiteMode,
  lowEndMode: lowEndMobile,
  maxGeometryComplexity: lowEndMobile ? 250000 : 500000,
  targetFrameTime: 16,
  enableAdaptive: !lowEndMobile,
});
```

### 2. Main Render Loop (orbit.js, tick function ~line 6681)

```javascript
// Update terrain LOD and active tiles (only in surface/landing mode)
if (surface.active && surface.targetId) {
  const targetEntity = entityMap.get(surface.targetId);
  if (targetEntity) {
    const targetRadius = getEntityRadius(surface.targetId);
    terrainLodController.recordFrameTime(dt * 1000);
    terrainLodController.updateAdaptiveQuality();
    
    const baseHeightSampler = terrainRuntime.get(surface.targetId)?.sampler;
    if (terrainEngine.enabled && baseHeightSampler) {
      terrainEngine.updateActiveTiles(
        camera.position,
        targetEntity.position,
        targetRadius,
        surface.targetId,
        baseHeightSampler
      );
    }
  }
}
```

### 3. Resource Cleanup (orbit.js, ~line 6776)

```javascript
// Cleanup terrain resources on page unload
window.addEventListener("beforeunload", () => {
  if (terrainEngine?.dispose) terrainEngine.dispose();
});
```

## API Reference

### TerrainEngine API

#### `updateActiveTiles(cameraWorldPos, bodyWorldPos, bodyRadius, bodyId, baseHeightSampler)`
Updates the set of active terrain tiles based on camera position and distance.

**Parameters:**
- `cameraWorldPos` (Vector3): Current camera world position
- `bodyWorldPos` (Vector3): Planet/moon center world position
- `bodyRadius` (number): Physical radius of the celestial body
- `bodyId` (string): Identifier of the body
- `baseHeightSampler` (Object): Heightfield data sampler

#### `getActiveTileGeometry()`
Returns array of currently loaded tile geometry objects for rendering.

#### `blendHeightWithProcedural(baseHeight, u, v, strength)`
Blends base heightfield with procedural detail.

**Returns:** Blended height value (0-1)

#### `dispose()`
Cleans up all terrain resources and GPU memory.

#### `getStats()`
Returns diagnostic statistics:
```javascript
{
  activeTileCount: number,
  cachedTileCount: number,
  queuedTileCount: number,
  totalVertices: number,
  totalTriangles: number
}
```

### TerrainLodController API

#### `getCurrentConfig()`
Returns current LOD configuration (distances, subdivisions, procedural strengths).

#### `getLodLevelFromDistance(distanceToSurface)`
Determines LOD level from camera distance to surface.

**Returns:** LOD level (0 = highest detail, 4 = lowest detail)

#### `getLodGeometryParams(lodLevel)`
Gets geometry parameters for specific LOD level.

**Returns:**
```javascript
{
  subdivisions: number,
  proceduralStrength: number,
  normalResolution: number,
  vertexBudget: number
}
```

#### `recordFrameTime(deltaTime)`
Records frame time for adaptive quality decisions.

**Parameters:**
- `deltaTime` (number): Frame duration in milliseconds

#### `updateAdaptiveQuality()`
Checks if quality tier should be adjusted based on frame history.

#### `setQualityTier(tier)`
Manually set quality tier: `"ultra"`, `"high"`, `"balanced"`, or `"eco"`.

#### `getStats()`
Returns diagnostic statistics including current tier and FPS estimates.

## Mobile Optimization

### Device Detection
- Low-end devices: ≤4GB RAM, ≤6 CPU cores, Galaxy F13, Mobile Safari
- Ultra-low-end: ≤3GB RAM, ≤4 CPU cores, or forced safe mode
- Forces downgrade to "eco" tier automatically

### Performance Guards
- **Tile Budget**: Mobile devices load fewer tiles simultaneously (3-4 vs 6-8 on desktop)
- **Pixel Ratio Cap**: Reduced from 2.0 to 0.75-0.9 on mobile
- **Procedural Strength**: Increased (more noise fill = less geometry needed)
- **Frame Load Budget**: 2 tiles/frame on mobile vs 4 on desktop

### Memory Management
- Heightfield samplers stored as Float32Arrays
- Normal maps cached and reused
- Inactive tiles disposed immediately
- Total tile cache limited to prevent OOM

## Future Enhancements

Potential improvements (non-breaking):

1. **GPU Compute Shaders**: Offload normal map generation to GPU
2. **Texture Streaming**: Load base heightmaps on-demand from server
3. **Erosion Simulation**: Add weathering patterns and erosion details
4. **Satellite Imagery**: Blend satellite textures with procedural terrain
5. **Shadow Casting**: Real-time shadow maps for accurate crater lighting
6. **Tessellation Shaders**: Hardware-based geometry subdivision (desktop only)
7. **Tile Compression**: KTX2/Basis compression for heightmap data
8. **Network Integration**: Download terrain updates from remote catalog

## Testing & Validation

### Performance Targets

**60 FPS Target:**
- Desktop (Chrome/Firefox): 60+ FPS during terrain landing
- Mobile (average): 30-40 FPS in balanced tier
- Low-end mobile: 18-24 FPS in eco tier

### Memory Targets

**Memory Usage:**
- Desktop: < 150 MB for terrain data
- Mobile: < 50 MB for terrain data
- Ultra-low-end: < 30 MB for terrain data

### Quality Assurance

1. No visible popping when transitioning between LOD levels
2. Smooth blending between procedural and base heightfield
3. Normal vectors consistent across tile boundaries
4. No artifacts at terrain tile edges
5. Maintains existing orbit/landing/EVA functionality
6. Compatible with all device classes

## Troubleshooting

### Terrain not appearing
- Check `surface.active` is true
- Verify `surface.targetId` is set to a solid body
- Check console for `terrainEngine.enabled` status
- Verify base heightmaps loaded into `terrainRuntime`

### Performance issues
- Check `terrainLodController.getStats()` for tile count
- Look for excessive vertex/triangle counts in stats
- Verify quality tier matches device capability
- Check frame history in LOD controller

### Visual artifacts
- Verify normal map resolution adequate for LOD level
- Check procedural strength isn't too high
- Inspect heightfield data range (should be 0-1)
- Test with quality tier downgrade

## References

- **Procedural Noise**: Perlin noise and FBM techniques
- **LOD Strategies**: Typical game engine terrain approaches
- **Normal Mapping**: Sobel filtering for heightfield normals
- **Tile Management**: Quad-tree spatial partitioning
- **Mobile Performance**: Industry best practices for mobile rendering

## License & Attribution

This terrain engine is part of the Astronomy Application and follows the same license terms.
