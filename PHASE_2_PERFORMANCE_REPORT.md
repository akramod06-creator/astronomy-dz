# PHASE 2 PERFORMANCE REPORT — ASTRONOMY DZ ORBIT ENGINE

**Phase:** 2 — Mobile Performance Engine Optimization (Isolated to Mobile Profile)  
**Target Device:** Samsung Galaxy F13 (Exynos 850 / Mali-G52 MP1 / ~4 GB RAM)  
**Reference:** `MOBILE_AUDIT_REPORT.md`

---

## 1. Files Modified

1. `orbit.js` (isolated mobile performance, initialization, texture streaming, resource cleanup, and animation-loop guards)
2. `orbit-modules/moon-phenomena.js` (`update(dt, opts)` visibility & distance culling for volcanic/cryovolcanic plume GPU updates)
3. `orbit-modules/planetary-storms.js` (`update(dt, opts)` host-visibility & distance culling for storm/lightning animations)
4. `orbit-modules/orbital-sandbox-extras.js` (`isSlingshotActive()` state accessor so the main loop skips inactive gravity-well iterations)

---

## 2. Problems Identified & Exact Functions Modified

### A. Mobile Profile Isolation & Duplicate WebGL Probe
- **Functions/Locations:** `orbit.js` (`isTouchLikeDevice`, `alreadyLikelyLowEndMobile`, `glProbe` guard, `syncTouchUiMode`)
- **Problem:** `window.innerWidth <= 900` inside `isTouchLikeDevice` and `syncTouchUiMode()` forced narrow desktop windows into `mobileLiteMode` / `mobile-simple`. Additionally, startup unconditionally created and destroyed a throwaway WebGL context (`glProbe`) even on desktop (`!mobileLiteMode`) and on Android hardware already classified as `lowEndMobile`.
- **Optimization Implemented:**
  - Removed `window.innerWidth <= 900` from `isTouchLikeDevice` and `syncTouchUiMode()`; mobile detection now relies on explicit `?profile=mobile`/`?mobile=1`, native Capacitor WebView, `(pointer: coarse)`, or `"ontouchstart" in window` paired with a mobile/tablet `User-Agent`.
  - Skipped the throwaway `glProbe` WebGL context on desktop and already-identified low-end mobile devices (`alreadyLikelyLowEndMobile`).
  - Removed `applyMobileStartupProfile()` from `resize()` and added zero-dimension guards (`r.width <= 0 || r.height <= 0`), preventing resize/address-bar changes from overwriting user settings or dividing by zero.

### B. Three.js Rendering & DPR Calibration
- **Functions/Locations:** `orbit.js` (`getPixelRatioCap`, `applyAdaptiveTier`, `postProcessor`, `applyBodyOrbitalAtmosphereVisuals`)
- **Problem:**
  1. `isGalaxyF13` previously had higher DPR caps (`1.0 / 0.95 / 0.88` and adaptive `0.96 / 0.92 / 0.82`) than generic `lowEndMobile`.
  2. `postProcessor` (`EffectComposer` + `UnrealBloomPass`) was instantiated unconditionally on mobile even though bloom is disabled on `mobileLiteMode`.
  3. `applyBodyOrbitalAtmosphereVisuals(id, mesh)` added a duplicate `SphereGeometry` + `ShaderMaterial` sphere onto planets whenever `setupTerrainMaterial` ran twice (first in `buildScene` before textures arrived, and again in `hydrateSceneTexturesProgressive`).
- **Optimization Implemented:**
  - Calibrated `isGalaxyF13` DPR caps (`high: 0.86`, `balanced: 0.78`, `low: 0.68`, default `0.76`) and `applyAdaptiveTier` scales (`0.90 / 0.82 / 0.72`).
  - Deferred/skipped `postProcessor` creation on `mobileLiteMode` (`postProcessor = mobileLiteMode ? null : createPostProcessor(...)`).
  - Added `existingRecord?.orbitalAtmosphereMesh` guard in `applyBodyOrbitalAtmosphereVisuals`, eliminating duplicate transparent BackSide additive atmosphere meshes.

### C. Startup Initialization & Memory / Texture Management
- **Functions/Locations:** `orbit.js` (`ensureSuitBadgeLoaded`, `makeLabel`, `loadTex`, `createSurfaceAtmosphere`, `buildDustAndAsteroids`, `buildScene`, `hydrateSceneTexturesProgressive`, `clearTerrainMeshes`, `syncTerrainMeshes`, `init`)
- **Problem:**
  1. Disabled dust/asteroid particle buffers (`buildDustAndAsteroids()`) and EVA suit badge textures loaded eagerly on mobile boot.
  2. `makeLabel()` created `512×128` `CanvasTexture` sprites on mobile (~4× more texture memory than needed).
  3. `createSurfaceAtmosphere()` instantiated a new `THREE.TextureLoader()` and re-fetched parent planet textures without checking `bodyMap` or `texCacheMap`.
  4. `hydrateSceneTexturesProgressive()` launched all queued textures simultaneously (`Promise.allSettled`), stalling main-thread decode + canvas downscaling on mobile.
  5. `loadTex()` allowed up to `2048px` textures for hero bodies and `1536px` for secondary bodies on non-ultra `lowEndMobile`.
  6. `createSpaceEnvironmentReflection()` (PMREM cubemap generation) still executed on `lowEndMobile` / Galaxy F13.
  7. `clearTerrainMeshes()` and `syncTerrainMeshes()` only disposed `mesh.material` when `mesh.material.normalMap` was truthy.
- **Optimization Implemented:**
  - Deferred `buildDustAndAsteroids()` on `mobileLiteMode` until `settings.showDust` or `settings.showAsteroids` becomes active (`updateSceneVisibility()`).
  - Lazy-loaded `astronomy-dz-badge.jpg` via `ensureSuitBadgeLoaded()` upon entering EVA mode on `mobileLiteMode` (desktop retains eager loading).
  - Scaled `makeLabel()` canvas to `256×64` on `mobileLiteMode` (`512×128` preserved on desktop).
  - Reused `bodyMap` / `texCacheMap` textures in `createSurfaceAtmosphere()` (falling back to shared `loader` only on cache miss).
  - Bounded `hydrateSceneTexturesProgressive()` on `mobileLiteMode` to a sequential/bounded worker queue (`concurrency = lowEndMobile ? 1 : 2`) with frame yields (desktop preserves parallel loading).
  - Lowered `lowEndMobile` `loadTex` max width caps (`1536` hero / `1024` secondary; `1024`/`768` on `ultraLowEndMobile`).
  - Skipped PMREM `createSpaceEnvironmentReflection` on `lowEndMobile` as well as `ultraLowEndMobile`.
  - Fixed `clearTerrainMeshes` / `syncTerrainMeshes` to dispose cloned `mesh.material` unconditionally.

### D. Animation Loop (`tick`) & Per-Frame Allocations
- **Functions/Locations:** `orbit.js` (`updatePositions`, `updateLabelReadability`, `tick`), `orbit-modules/moon-phenomena.js` (`update`), `orbit-modules/planetary-storms.js` (`update`), `orbit-modules/orbital-sandbox-extras.js` (`isSlingshotActive`)
- **Problem:**
  1. `updatePositions()` allocated 4+ `new THREE.Vector3()` instances and evaluated `evaluateLivePhenomena()` + `phenomenaShadowViz.update()` every single frame.
  2. `surfaceSky` loop inside `tick()` allocated fresh `new THREE.Vector3()` instances per moon/planet/transit candidate and rewrote `expSkyReadout.innerHTML` 60 times/sec.
  3. `updateLabelReadability()` iterated all planets, moons, and comets even when `settings.showLabels` was disabled.
  4. `navRadar.update()` built entity arrays and drew to the 2D canvas even when hidden via CSS (`display: none` under `.touch-ui`).
  5. `stormEngine.update()` and `moonPhenomenaEngine.update()` updated CPU arrays and set `BufferAttribute.needsUpdate = true` every frame even when target bodies were invisible or far from the camera.
  6. `tick()` updated `gravityWellsCache` across 13 bodies every frame even when no free-flight slingshot probe was active.
- **Optimization Implemented:**
  - Replaced per-frame `Vector3` allocations in `evaluateLivePhenomena` (`galMoonScratch`, `planetListScratch`) and `surfaceSky` (`skyVecPool` + `getSkyScratchVec`) with reusable pre-allocated scratch vectors; throttled `expSkyReadout.innerHTML` writes to `runHeavyUpdate` on mobile.
  - Gated `evaluateLivePhenomena()` on `!mobileLiteMode || runHeavyUpdate` while preserving 100% per-frame Keplerian/JPL/N-body orbital positions, tidal-lock quaternions, and ring shadows.
  - Added early exit (`labelsHiddenApplied`) in `updateLabelReadability()` when labels are hidden.
  - Skipped `navRadar.update()` whenever `worldUi.navRadarCanvas.offsetParent === null`.
  - Throttled `stormEngine.update()`, `moonPhenomenaEngine.update()`, and `sandboxExtras.updateHistoricProbes()` on `mobileLiteMode` via `runHeavyUpdate` with `cameraPos` visibility/distance culling inside `moon-phenomena.js` and `planetary-storms.js`.
  - Guarded `gravityWellsCache` updates with `sandboxExtras.isSlingshotActive()`.

---

## 3. Measurements & Verification Results

### A. Automated Verification Suite (`node --check` & `scripts/test-*.mjs`)
All JavaScript syntax checks (`node --check`) passed cleanly with exit code 0 across `orbit.js`, `orbit-modules/moon-phenomena.js`, `orbit-modules/planetary-storms.js`, and `orbit-modules/orbital-sandbox-extras.js`.

All 23 core simulation/architecture `.mjs` tests executed after the final edit passed (`exit code 0`):
- `scripts/test-phase1-orbit.mjs`: `PHASE1_TESTS_OK` (33 bodies, Keplerian orbits, barometric drag, provenance tags)
- `scripts/test-phase2-orbit.mjs`: `PHASE2_TESTS_OK` (3D trajectory arcs, Delta-V maneuvers, telemetry wiring)
- `scripts/test-phase3-orbit.mjs`: `PHASE3_TESTS_OK` (26 world landmark catalogs, MOLA relief, contextual detection)
- `scripts/test-phase3-mars-complete.mjs`: `PHASE3_MARS_COMPLETE_OK` (`landmarksCount: 7`, `olympusKm: 23.42`, `hellasKm: -6.68`, `marsSolarDeg: 0.35`)
- `scripts/test-phase4-orbit.mjs`: `PHASE4_TESTS_OK` (giant-planet atmospheric splines, zonal jets, optical extinction)
- `scripts/test-phase5-orbit.mjs`: `PHASE5_TESTS_OK` (lunar phases, eclipse cones, Galilean transit shadows, conjunctions)
- `scripts/test-phase6-orbit.mjs`: `PHASE6_TESTS_OK` (19 moon profiles, ice/rock roughness, Io/Enceladus/Triton plumes)
- `scripts/test-phase7-orbit.mjs`: `PHASE7_TESTS_OK` (orbital & surface radar math)
- `scripts/test-orbital-sandbox-extras.mjs`: `ORBITAL_SANDBOX_EXTRAS_TESTS_OK`
- `scripts/test-camera-kinematics.mjs`: `CAMERA_KINEMATICS_TESTS_OK`
- `scripts/test-terrain-traversal.mjs`: `TERRAIN_TRAVERSAL_TESTS_OK`
- `scripts/test-seamless-continuity.mjs`: `SEAMLESS_CONTINUITY_OK`
- `scripts/test-sensory-emblem-sky.mjs`: `SENSORY_EMBLEM_SKY_TESTS_OK`
- `scripts/test-all-worlds-realism.mjs`: `ALL_30_WORLDS_REALISM_OK` (`total: 30`, `solidWorlds: 26`, `giantWorlds: 4`, `moonsWithHostSky: 19`)
- `scripts/test-expedition-finale.mjs`: `EXPEDITION_FINALE_TESTS_OK`
- `scripts/test-pillar1.mjs` .. `scripts/test-pillar5.mjs`: All 5 passed (`PILLAR1_TESTS_OK` .. `PILLAR5_TESTS_OK`)
- `scripts/test-priority1.mjs` .. `scripts/test-priority3.mjs`: All 3 passed (`PRIORITY1_TESTS_OK` .. `PRIORITY3_TESTS_OK`)

*Pre-existing unrelated check note:* `scripts/test-priority4.mjs` failed with an `AssertionError` flagging `retryOrbitLoadBtn` inside `orbit.html` inline fallback script (unchanged in Phase 2).

### B. Deterministic Node Micro-Benchmark (Measured After Final Edit)
Testing `createMoonPhenomenaEngine` (5,000 `update` iterations with Io at distance 200 vs camera at 190) and `createOrbitalSandboxExtras`:
- **Unculled `moonPhenomenaEngine.update(0.016, null)` (5,000 calls):** `13.083 ms` (plus 5,000 `BufferAttribute.needsUpdate` increments)
- **Culled `moonPhenomenaEngine.update(0.016, { cameraPos })` (5,000 calls):** `2.637 ms` (**~4.96× faster**, **0** GPU buffer upload triggers when distant)
- **`orbitalSandboxExtras.isSlingshotActive()` idle state:** `false` (skipping all 13 `gravityWellsCache` lookups per frame while idle)

### C. Live Browser FPS / Memory Benchmark Status
- **Status:** Not measured in live Chrome during this run because `chrome_devtools` MCP could not connect (`Could not find DevToolsActivePort at C:\Users\DATA NET\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).
- Live browser FPS, frame-time consistency, JS heap size, and visual desktop/mobile playthrough checks (load, camera drag/zoom, planet selection, landing & return to orbit) can be captured as soon as Chrome remote debugging (`chrome://inspect/#remote-debugging`) is enabled.

---

## 4. Remaining Bottlenecks (Targeted for Phases 3–4 / Optional Follow-up)

1. **Mobile UI Layout, Touch Target Sizing & Overflow (`orbit.html`):** `.mobile-simple` still hides `Explorer Lab`, `.stats`, `.object-info`, and shrinks buttons below `44×44 px` (deferred strictly to **Phase 3 — Mobile UI Refactor**).
2. **Duplicate Touch/Pointer Listeners in `bindPad` (`orbit.js:3219-3259`):** Deferred strictly to **Phase 4 — Touch Interaction**.
3. **Eager Initial Scene Graph Construction:** While dust/asteroids, bloom post-processing, PMREM cubemap, and EVA badge loading are now deferred on mobile, `buildScene()` still builds all planet/moon spheres and orbital ring `Line` geometries synchronously on startup.

---

**Phase 2 Complete.** Ready for your review and approval before beginning **Phase 3 — Mobile UI Refactor**.
