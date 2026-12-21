# MOBILE AUDIT REPORT — ASTRONOMY DZ ORBIT SIMULATOR

**Phase:** 1 — Codebase Audit (No Code Modifications)  
**Target Device:** Samsung Galaxy F13 (Exynos 850 / Mali-G52 MP1 / ~4 GB RAM, 720p–1080p class viewport, mobile Chromium / WebView)  
**Primary Entry Points Inspected:**
- `orbit.html` (lines 1–2396)
- `orbit.js` (lines 1–10318)
- Supporting modules inspected: `orbit-modules/adaptive-quality.js`, `orbit-modules/post-processing.js`, `orbit-modules/planetary-storms.js`, `orbit-modules/moon-phenomena.js`

---

## Executive Summary

The simulator already contains a mobile detection branch (`?profile=mobile`, `mobileLiteMode`, `lowEndMobile`, `ultraLowEndMobile`, `isGalaxyF13`), an adaptive quality controller, and mobile CSS hooks (`body.mobile-simple`, `body.mobile-profile`, `body.touch-ui`, `@media (max-width: 1100px)`, `@media (max-width: 640px)`).

However, **heavy initialization, eager high-resolution texture decoding/processing, unconditional per-frame simulation work, hidden-but-active scene layers, and overlapping/undersized HUD elements still execute even on `?profile=mobile` and Galaxy F13**, while several mobile layout and event rules **leak into narrow desktop windows (`window.innerWidth <= 900`)** and **hide legitimate application controls** instead of providing a collapsible mobile presentation layer.

---

## 1. Mobile Detection & Desktop Isolation Bugs

### 1.1 Narrow Desktop Windows Trigger Mobile Mode (`<= 900px` / `<= 1100px`)
- **Where:**
  - `orbit.js:488-492` (`isTouchLikeDevice`)
  - `orbit.js:517-521` (`mobileLiteMode`)
  - `orbit.js:968-976` (`syncTouchUiMode`)
  - `orbit.html:1600-1620` (`@media (max-width: 1100px)`)
- **Root Cause:**
  1. `isTouchLikeDevice` evaluates `!!coarsePointerQuery?.matches || ("ontouchstart" in window) || window.innerWidth <= 900`.
  2. `mobileLiteMode` is initialized once from `forceMobileProfile || isNativeApp || isTouchLikeDevice`. If a desktop browser opens at `<= 900px` (split-screen or DevTools side pane), `mobileLiteMode` permanently enables low-end mode, disables shadows, lowers star/planet geometry, and mutates settings via `applyMobileStartupProfile()`.
  3. `syncTouchUiMode()` also checks `window.innerWidth <= 900` and `"ontouchstart" in window` (which can be true on desktop touchscreen laptops / 2-in-1 PCs) and toggles `touch-ui` + `mobile-simple`.
  4. `@media (max-width: 1100px)` changes `.app` layout to single-column and moves `.panel` below `.viewport` even for non-mobile desktop windows.
- **Desktop Regression Risk:** **HIGH** — resizing a desktop window triggers mobile UI stripping, hides Explorer Lab and telemetry HUDs, and overwrites desktop camera/visibility expectations.
- **Proposed Fix (Phase 5 / Desktop Isolation):**
  - Strictly separate **capability + explicit profile** (`?profile=mobile`, `?mobile=1`, native WebView, or coarse pointer `(pointer: coarse) and (hover: none)`) from raw viewport width (`innerWidth <= 900`).
  - Scope the redesigned mobile presentation layer to `body.mobile-profile` (triggered by `?profile=mobile` or verified mobile/touch-only environment), leaving desktop narrow windows untouched or cleanly responsive without stripping desktop features.

### 1.2 Synchronous Startup WebGL Context Probe
- **Where:** `orbit.js:495-508`
- **Root Cause:** Creates an offscreen `<canvas>` and full temporary `webgl`/`experimental-webgl` context just to query `WEBGL_debug_renderer_info`, then calls `loseContext()`. On Mali/Exynos mobile Chromium, creating two WebGL contexts back-to-back adds startup latency and driver memory churn.
- **Proposed Fix:** Query `WEBGL_debug_renderer_info` from the already-created `renderer.getContext()` or defer/guard before heavy GPU allocation without creating a throwaway WebGL context when `forceMobileProfile` is active.

### 1.3 Galaxy F13 Pixel Ratio Cap Anomaly
- **Where:** `orbit.js:978-992` (`getPixelRatioCap`) and `orbit.js:1415-1435` (`applyAdaptiveTier`)
- **Root Cause:**
  - When `isGalaxyF13` is true, `getPixelRatioCap("balanced")` returns `0.95` and `"high"` returns `1.0`, whereas generic `ultraLowEndMobile` returns `0.74`–`0.82` and generic `lowEndMobile` returns `0.82`–`0.90`.
  - Meanwhile in `orbit.js:510`, Galaxy F13 detection relies solely on `/SM-E135/i` or `/Galaxy\s*F13/i` in `navigator.userAgent` (which Chrome UA Client Hints/Reduction often masks as generic Android `K`!). Thus, an actual Galaxy F13 can fall back to `isUnknownRamAndroidPhone` (`lowEndMobile = true, ultraLowEndMobile = false`), getting `heavyUpdateDivider: 3` instead of `4` and larger fill-rate load unless `?profile=mobile&safe=1` is passed.
- **Proposed Fix:** Make `?profile=mobile` use hardware/FPS/fill-rate-aware DPR clamping (e.g., capping canvas backing resolution sensibly around `0.75–0.85` on budget mobile GPUs / high-DPR phones, with dynamic DPR scaling when frame time exceeds budget) rather than hardcoding higher DPR for UA-matched F13 than for `lowEndMobile`.

---

## 2. Why `mobileLiteMode`, `lowEndMobile`, `ultraLowEndMobile` & `heavyUpdateDivider` Fall Short

Despite those flags existing in `orbit.js:517-582`, major startup and per-frame workloads bypass them:

### 2.1 Unconditional Heavy Initialization (Executed Even When Disabled on Mobile)
1. **Disabled Scene Layers Still Built & Allocated:**
   - `buildDustAndAsteroids()` (`orbit.js:7040-7073`) builds `Points` geometry, color/size buffers, and adds `dustMesh` + `asteroidMesh` to `scene`, **even though `applyMobileStartupProfile()` (`orbit.js:2857-2861`) immediately sets `showAsteroids = false` and `showDust = false`** on mobile!
   - `makeLabel()` creates `512x128` `CanvasTexture` + `SpriteMaterial` + `Sprite` for planets, moons, comets, and bright stars during `buildScene()`, **even though `applyMobileStartupProfile()` disables `showLabels = false`** on `mobileLiteMode`.
   - `createPostProcessor(renderer, scene, camera)` (`orbit.js:1328`) is always instantiated; bloom passes should never allocate targets unless enabled on non-restricted devices.
   - `stormEngine = createPlanetaryStormEngine(scene)` (`orbit-modules/planetary-storms.js`) and `moonPhenomenaEngine.attachMoonEffects(moonMap)` (`orbit-modules/moon-phenomena.js:465-520`) eagerly allocate storm curve meshes, lightning flashes, 1024×640 / 512×320 canvases, Titan procedural methane sea overlay meshes + alphaMap canvases, and particle plume `BufferGeometry` emitters on boot.
   - `evaCharacter`, `roverCtrl`, `surfaceTracks`, `interstellarEngine`, `sandboxExtras`, `navRadar` are all eagerly initialized at startup regardless of whether the user ever enters surface/EVA or interstellar mode.
   - `setTimeout(() => createSpaceEnvironmentReflection(THREE, renderer, scene), 120)` (`orbit.js:10311`) still triggers PMREM environment cubemap generation on `lowEndMobile` and `isGalaxyF13` (only skipped when `ultraLowEndMobile` is true).

2. **Main-Thread Texture Decoding & CPU Downscaling Storm:**
   - `hydrateSceneTexturesProgressive()` (`orbit.js:7365-7425`) queues textures and calls `await Promise.allSettled(tasks)` — **firing all queued texture fetches/decodes concurrently** (`MOBILE_TEXTURE_PRIORITY`: 3 for ultraLow, 4 for lowEnd, 8 for standard mobile) and only gating subsequent background textures via `setTimeout`, which can stall mobile Chromium main thread + texture upload queue on large planetary maps (e.g., 12–16 MB `earth.png`, `moon.jpg`, `mars.jpg`).
   - `downscaleTextureForDevice()` runs on the CPU main thread by drawing full high-res decoded images onto a `<canvas>` (e.g., `1024` or `2048` px), creating a second GPU texture upload and leaving large decoded `Image` data transiently in RAM.
   - `createSurfaceAtmosphere(id)` (`orbit.js:3894-3898`) creates a brand new `new THREE.TextureLoader()` and loads `assets/textures/<parent>` fresh **without checking `texCacheMap`**!
   - `makeReliefFromTexture(mapTex, id)` (`orbit.js:1679-1799`) creates 3 full offscreen `<canvas>` objects (`srcCanvas`, `outCanvas`, `normalCanvas`) and performs per-pixel loops + `getImageData` (`willReadFrequently: true`) + Sobel normal generation synchronously on the main thread when enabled (e.g. `HIGH_PRIORITY_MOBILE_RELIEF` on non-low-end mobile).

### 2.2 Per-Frame (`tick`) Bottlenecks Bypassing `heavyUpdateDivider`
Inside `tick(now)` (`orbit.js:9829-10234`):
- `heavyUpdateDivider` (`4` on Galaxy F13 / ultraLow, `3` on lowEnd, `2` on mobileLite) **only throttles**:
  - `updateSpacecraftTelemetrySnapshot` (`orbit.js:9890-9892`)
  - `updateBodyOrbitalVisuals` (`orbit.js:9894`)
  - `updateClimateVisuals` (`orbit.js:9895`) — *note:* on mobile this throttles sky/fog updates to every 4th frame even during landing/surface!
  - `updateLabelReadability` (`orbit.js:9950`) — still runs periodically even when `settings.showLabels === false`!
- Meanwhile, the following **run on 100% of frames (`60` calls/sec target)** even on `ultraLowEndMobile`:
  1. `stormEngine.update(dt)` (`orbit.js:9837` / `planetary-storms.js:464-488`) iterates all active storms and computes `Math.random()` / material opacity every frame even when the camera is light-seconds away or inside another system.
  2. `moonPhenomenaEngine.update(dt)` (`orbit.js:9840` / `moon-phenomena.js:522-540`) updates CPU particle arrays for Io, Enceladus, and Triton plumes and flags `em.geo.attributes.position.needsUpdate = true` **every single frame**, forcing continuous vertex buffer uploads to the mobile GPU even when those moons are tiny sub-pixel dots or off-screen!
  3. `updatePositions(dt)` (`orbit.js:9884`, `7432-7611`) not only integrates planetary/moon positions, it ALSO calls `evaluateLivePhenomena(...)` + `phenomenaShadowViz.update(...)` (`orbit.js:7546-7610`) **every single frame**, allocating **multiple `new THREE.Vector3()` objects per frame** (up to 4 `new THREE.Vector3()` allocations in `galMoons` alone on line `7555`), even when the user is on a planetary surface or the Phenomena status UI (`.advanced-only`) is hidden!
  4. `surfaceSky.update(...)` (`orbit.js:10087`) builds `skyBodies` (`orbit.js:10017`, `10067`, `10076`, `10082`) by allocating fresh `new THREE.Vector3()` instances for moons and planets **every frame** while in surface mode.
  5. `navRadar.update(...)` (`orbit.js:9951-9990`) executes even on `body.touch-ui`, where `.touch-ui .nav-radar-card` (`orbit.html:1164-1166`) is `display: none`! The simulation renders a 2D `<canvas>` radar that CSS completely hides.
  6. `sandboxExtras.updateHistoricProbes`, `updateLightPing`, `updateSlingshotProbe`, and `interstellarEngine.update(dt)` (`orbit.js:10185-10232`) run every frame even when unused.

### 2.3 Terrain Mesh Churn & Memory / GC Leaks
- **Where:** `orbit.js:9780-9827` (`syncTerrainMeshes`) and `orbit.js:9902-9904`
- **Root Cause:**
  - `tick()` clears `activeTerrainMeshes` (`if (activeTerrainMeshes.size > 0) clearTerrainMeshes();`) every frame and `syncTerrainMeshes` rebuilds/clones materials per active tile (`material.clone()`).
  - If `mesh.material.normalMap` is absent, cloned `Material` cleanup paths can leak shader/program references, and per-frame terrain mesh churn + `Vector3` allocations inside `tick()`, `updatePositions()`, `updateFlightComputer()`, and `surfaceSky` trigger frequent V8/Oilpan GC pauses (micro-stutters) on 4 GB Android devices.
- **Texture Cache Growth:** `texCacheMap` (`orbit.js:1563-1600`) retains all loaded textures indefinitely with no LRU eviction or mobile-tier cap when switching targets or touring all planets/moons.

---

## 3. Mobile UI, Layout & Accessibility Audit (`orbit.html`)

### 3.1 Critical Feature Stripping in `body.mobile-simple`
- **Where:** `orbit.html:1464-1492`
- **Root Cause:**
  - `body.mobile-simple .panel .control-group:not(:first-of-type)` hides the **entire 2nd `<div class="control-group">` ("Explorer Lab", `orbit.html:1936-2035`)** on mobile!
  - That removes user access to:
    - Landing / Surface Enter & Exit buttons (`#surfaceEnterBtn`, `#surfaceExitBtn`)
    - EVA toggle (`#walkModeBtn`) — while `orbit.html:1481-1482` *also* hides `#lookPanel .os-btn[data-action="eva"]` and `[data-action="sky"]`!
    - Terrain Detail (`#terrainDetailSelect`)
    - Gravity / N-Body / Planet-relative physics / Atmospheric Audio mode / Photo Mode (`#photoModeBtn`) / VR toggle / Left-handed toggle (`[data-action="hand"]` hidden at `orbit.html:1478`).
  - Also hides `.panel .stats`, `.panel .object-info`, and `.panel .explorer-info`, leaving users unable to read full scientific data and citations on mobile.
- **Proposed Fix (Phase 3):** Instead of deleting/hiding `.control-group:not(:first-of-type)` with `!important`, move secondary controls, Explorer Lab tools, and scientific cards into a **mobile bottom-drawer / collapsible accordion tabs** inside `?profile=mobile`, preserving 100% of features without permanent screen clutter.

### 3.2 Touch Targets Smaller Than `44x44` CSS px
- **Where & Observed Styles:**
  - `orbit.html:1565-1568` (`body.mobile-simple .os-btn`): `padding: 7px 9px; font-size: 11px;` → rendered height **~28–31 px** (below 44 px minimum).
  - `orbit.html:1558-1563` (`body.mobile-simple .sheet-actions button`): `padding: 7px 5px; font-size: 11px;` → rendered height **~28–32 px**, plus `flex-wrap: nowrap` squeezes 3–4 buttons horizontally on 360 px screens (`Galaxy F13` logical width ~360–412 CSS px), risking text clipping or accidental neighboring taps.
  - `orbit.html:1572-1579` + `orbit.html:526-535`: `.expedition-compact-btn` (`padding: 5px 10px; font-size: 11px`), `.survival-actions button` (`padding: 5px 10px`), `.expedition-return-btn` (`padding: 6px 14px`) → all **~24–33 px tall**.
  - `orbit.html:92-104`: `.panel-toggle` (`36x36` px) → below `44x44` px.
  - `orbit.html:1049-1054`: `.cancel-travel-btn` (`padding: 5px 8px; font-size: 11px`) → **~26 px tall**.
  - `orbit.html:1522-1527`: `body.mobile-simple .os-pad` shrinks movement/look virtual pads from `146x146` down to `92x92` px, cramped near bottom buttons.
- **Proposed Fix:** Enforce `min-height: 44px; min-width: 44px` on all interactive buttons/toggles/selects under `body.mobile-profile` with comfortable spacing (`gap >= 8px`).

### 3.3 Viewport Real-Estate, Crowding & Vertical Overlap Risks
- **Where:** `orbit.html:1529-1563`, `1600-1695`
- **Root Cause:**
  1. On `@media (max-width: 640px)`, `.viewport` is locked to `height: 62vh; min-height: 390px;` (`orbit.html:1641-1645`), while `#orbitPanel` (`order: 2`) sits below `.viewport`, forcing page scrolling (`body` has `display: grid; padding: 8px;`) rather than using a full-bleed mobile app viewport (`100dvh`) with a drawer/sheet.
  2. Inside the `62vh` (~390–450 px) viewport:
     - `.hud-top` sits at `top: 8px` (`orbit.html:1647-1651`).
     - `.travel-hud` sits at `top: 58px` (`orbit.html:1658-1662`) — can overlap `.hud-top` if `.hud-top` wraps onto 2 lines!
     - `body.mobile-simple .bottom-sheet` sits at `bottom: 142px; right: 8px; left: 8px` (`orbit.html:1529-1535`), and `.bottom-sheet.collapsed` uses `bottom: 82px; transform: translateY(100%);` (`orbit.html:1664-1671`), which can slide off/under `.se-grid` or overlap `.travel-hud` / `.hud-top` simultaneously on shorter portrait screens (`640–760 px`).
     - `.on-screen-controls` places `.se-toolbar` in row 1 (`align-items: end` on `1fr`) AND `.se-grid` at the bottom, colliding with `#planetSheet` whenever `#planetSheet` is open, and `.expedition-hud` + `.world-survival-card` (`max-height: min(56vh, calc(100vh - 205px))`) overlaps `.se-toolbar` / pads when in surface exploration mode.
  3. `#texStreamPill` (`orbit.html:2250`) and `.photo-hud-bar` (`orbit.html:1717-1745`) use `position: fixed` outside `.viewport` bounds; on narrow viewports `.photo-hud-bar` (`display: flex; gap: 10px` without `flex-wrap: wrap` or `max-width`) can exceed `100vw` horizontally.
  4. `body` safe-area insets are applied on `@media (max-width: 640px)` (`orbit.html:1625-1628`), **but not on `641–900px` landscape phones** (notched/pill bars in landscape).

---

## 4. Touch Interaction, Event Handling & Resize Audit

### 4.1 Duplicate Start/Move/End Firing in `bindPad`
- **Where:** `orbit.js:3219-3259` (`bindPad`)
- **Root Cause:** `bindPad` attaches BOTH Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointerleave`) **AND** Touch Events (`touchstart`, `touchmove`, `touchend`, `touchcancel`) to the exact same `#movePad` and `#lookPad` elements without deduplicating or canceling default synthesized events.
  - On Android Chrome (Galaxy F13), touching the pad dispatches `pointerdown` AND `touchstart`, `pointermove` AND `touchmove`, and `pointerup` triggers `end` cleanly only if pointer/touch state don't race (`pointerleave` or `pointercancel` can also reset `touchControls[stateKey] = false` mid-drag!).
  - Furthermore, `move` calls `ev.preventDefault()` on `pointermove` (where `preventDefault` is a no-op for scroll) and uses `ev.touches[0]` without tracking `identifier`/`pointerId`, meaning a second finger (e.g., pinch or hitting Boost while dragging MovePad) can hijack `touches[0]`!
- **Proposed Fix (Phase 4):** Unify `bindPad` on Pointer Events (`pointerdown` / `pointermove` / `pointerup` / `pointercancel`) with active `pointerId` tracking + `setPointerCapture` + CSS `touch-action: none`, eliminating double-event processing and multi-touch finger-stealing.

### 4.2 Touch Action, Canvas Drag & Page Scroll Conflicts
- **Where:** `orbit.html:838-843`, `orbit.html:1641-1645`, `orbit.js:8860-8910`
- **Root Cause:**
  - Because `orbit.html:1602-1645` places `#orbitPanel` below a `62vh` `.viewport`, swiping near `.hud-top`, `.bottom-sheet`, `.expedition-hud`, or `.on-screen-controls` (`pointer-events: none` containers with `pointer-events: auto` children lacking `touch-action: none` or `overscroll-behavior: contain`) can initiate Chrome **overscroll pull-to-refresh** or page vertical scrolling instead of intended UI/camera interaction.
  - `canvas` itself lacks an explicit CSS `touch-action: none;` rule prior to JS `OrbitControls` hydration.
  - `orbit.js:968-976` + `orbit.js:9658-9680`: `controls` listens for wheel/drag while `#worldSurvivalCard` and `.panel` scroll vertically; horizontal swipe inside `.world-survival-card` or `.bottom-sheet` needs `overscroll-behavior: contain` and strict pointer/touch isolation from `OrbitControls`.

### 4.3 Un-debounced `resize()` Overwriting User Settings & Missing `orientationchange`
- **Where:** `orbit.js:8923-8933` (`resize`) and `orbit.js:9662`
- **Root Cause:**
  1. `resize()` calls `applyMobileStartupProfile()` **every time the browser resizes** (which happens frequently on mobile when the Android Chrome address bar collapses/expands on scroll, or on soft keyboard / orientation change!). This silently resets `showAsteroids`, `showComets`, `showDust`, `showTech`, `showLabels`, `showOrbitLines`, `planetSheet` collapsed state, and density (`applyUiDensity(true)`).
  2. `resize()` lacks a `r.width <= 0 || r.height <= 0` check before dividing `camera.aspect = r.width / r.height`.
  3. No `orientationchange` or `window.visualViewport` resize debounce exists, causing redundant `renderer.setSize` + `applyRendererQualityFromSettings()` calls during rotation animations.

---

## 5. Prioritized Fix Plan (For Phases 2–5)

| Phase | Scope | Concrete Changes | Desktop Regression Risk |
|---|---|---|---|
| **Phase 2: Mobile Performance Engine** | `orbit.js`, `orbit-modules/*` (scoped by `mobileLiteMode` / `mobile-profile` guards) | 1. **Lazy scene layers on mobile:** Skip building/attaching dust, asteroid belt, star labels, and post-processing bloom targets unless explicitly toggled on; defer `evaCharacter`, `roverCtrl`, and PMREM reflection until surface/user needs them.<br>2. **Texture streaming & cache discipline:** Gate progressive texture concurrency (1–2 at a time on `lowEndMobile`/`isGalaxyF13`, capped via `requestIdleCallback`/frame-budget spacing), reuse `texCacheMap` inside `createSurfaceAtmosphere()`, avoid duplicate main-thread canvas relief generation on budget phones.<br>3. **Per-frame (`tick`) optimization:** Skip `navRadar.update()` when `.nav-radar-card` is hidden; throttle `stormEngine.update()`, `moonPhenomenaEngine.update()` (skip GPU `needsUpdate` unless moon/planet is nearby/visible!), and `evaluateLivePhenomena()` (don't run 4+ `Vector3` allocations every frame at 60 Hz when not viewing phenomena); hoist reusable scratch `Vector3` objects out of `updatePositions`, `evaluateLivePhenomena`, and `surfaceSky.update`; fix `syncTerrainMeshes` material disposal. | **Low** — guarded behind `mobileLiteMode` / visibility checks; zero alteration to orbital Kepler/ephemeris math or desktop visual defaults. |
| **Phase 3: Mobile Presentation Layer (`?profile=mobile`)** | `orbit.html` + mobile UI helpers in `orbit.js` (scoped under `body.mobile-profile`) | 1. Replace `62vh` split + permanent vertical scrolling with a `100dvh` full-viewport layout for `body.mobile-profile` with safe-area padding (`env(safe-area-inset-*)`).<br>2. Re-expose hidden Explorer Lab controls, terrain detail, astronomical audio, photo mode, and scientific info inside a clean **collapsible mobile drawer / bottom sheet with tabs**, instead of hiding `.control-group:not(:first-of-type)` with `!important`.<br>3. Enforce `min-height: 44px; min-width: 44px` touch targets across `.os-btn`, `.sheet-actions button`, `.expedition-return-btn`, `.survival-actions button`, `.panel-toggle`.<br>4. Prevent overlap between `.hud-top`, `.travel-hud`, `.expedition-hud`, `#planetSheet`, and `.on-screen-controls` using coordinated z-index / slot visibility and `photo-hud-bar` flex wrapping. | **Very Low** — all CSS rules scoped strictly to `body.mobile-profile`, desktop styles remain untouched. |
| **Phase 4: Touch & Event Hardening** | `orbit.js` (`bindPad`, `resize`, canvas/HUD touch rules) & `orbit.html` | 1. Refactor `bindPad` to single Pointer Events API with `pointerId` tracking and `touch-action: none` (removing duplicate `touchstart/move/end` listeners).<br>2. Add `overscroll-behavior: contain` on scrollable drawers and `touch-action: none` on `#viewportRoot` / `canvas`.<br>3. Run `applyMobileStartupProfile()` only on initial startup (not inside `resize()`), debounce `resize` / `orientationchange`, and guard zero-size bounds. | **Low** — mouse & keyboard desktop paths remain identical. |
| **Phase 5: Desktop Isolation & Measurement** | `orbit.js`, browser/viewport validation | 1. Remove `window.innerWidth <= 900` from `isTouchLikeDevice` / `syncTouchUiMode` so narrow desktop windows remain in desktop profile.<br>2. Benchmark desktop (`orbit.html`) vs mobile (`orbit.html?profile=mobile`, 360×800 throttled + Galaxy F13 class settings): load time, interactive time, FPS, frame-time stability, heap/texture count, and regression across orbital flight, landing, EVA, sky view, and return to orbit. | **None (Verification & Cleanup)** |

---

## 6. Verification Notes & Baseline Risks Observed

- **No files were modified in Phase 1** (`MOBILE_AUDIT_REPORT.md` is the sole new file).
- All line numbers and symbol names in this report were directly verified against `orbit.html`, `orbit.js`, `orbit-modules/adaptive-quality.js`, `orbit-modules/post-processing.js`, `orbit-modules/planetary-storms.js`, and `orbit-modules/moon-phenomena.js`.
- Ready to proceed to **Phase 2 — Mobile Performance Engine** upon your review and approval.
