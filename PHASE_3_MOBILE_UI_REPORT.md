# PHASE 3 MOBILE UX ARCHITECTURE & REFACTOR REPORT — ASTRONOMY DZ ORBIT

**Phase:** 3 — Context-Aware 5-Section Mobile UI / UX Architecture (`body.mobile-profile`)  
**Specification Reference:** [MOBILE_UX_ARCHITECTURE_PROPOSAL.md](file:///c:/Users/DATA%20NET/Downloads/Astronomy%20DZ/MOBILE_UX_ARCHITECTURE_PROPOSAL.md)  
**Desktop Isolation:** `body:not(.mobile-profile)` layout, sidebar `.panel`, `.control-group` grid spacing, and shortcuts remain 100% intact.

---

## 1. Architecture Summary (Implemented Under `body.mobile-profile`)

### A. 5-Section Dedicated Bottom Navigation (`#mobileBottomNav`)
Docked cleanly to `env(safe-area-inset-bottom)` with `min-height: 48px` buttons and mutual-exclusion drawer behavior (tapping the active tab closes the sheet to maximize the 3D scene):
1. **🔭 المرصد (`observatory`):** Time play/pause/reverse/reset, speed slider, UTC Now / J2000 presets, orbital layers (`showOrbits`, `showAsteroids`, `showComets`, `showDust`, `showTech`, `showLabels`, `floatingOriginEnable`), expandable ephemeris precision/checkpoints/phenomena/Habitable Zone, and `#simStats`.
2. **🪐 الكواكب (`planets`):** Target selector (`#quickFocusSelect`), `#quickLandBtn`, `#quickExploreBtn`, `#quickFollowBtn`, `#quickAudioBtn`, plus expandable scientific dossier (`#objectInfo`) and NASA/JPL citations (`#scienceSources`), alongside the contextual `#planetSheet` quick card when tapping bodies on the canvas.
3. **🚀 الاستكشاف (`exploration`):** Context-filtered hub separating Orbital deep-space tools (`#nBodySandboxBtn`, `#warpDriveBtn`, `#interstellarSelect`, `#historicProbeSelect`, `#exploreBtn`, `#surfaceEnterBtn`) from Surface/Gas-Giant/EVA controls (`#surfaceExitBtn`, `#walkModeBtn`, `#surfaceTraverseBtn`, `#skyLookBtn`, altitude/terrain/landing detail, climate overrides, and `#explorerInfo`).
4. **🧭 الملاحة (`navigation`):** Camera zoom (`#zoomRange`), virtual pads quick toggle (`#mobileNavPadsToggleBtn`), floating Flight Computer bar (`.flight-hud` + `#freeCamBtn` shown only when `navigation` is open in `orbital` context), and expandable touch sensitivity / handedness / VR immersion settings.
5. **🛠️ الأدوات (`tools`):** Space Audio (`#audioEnable`, `#audioVolume`, `#audioMode`, `#audioStatus`), Photo Mode (`#photoModeBtn`), Telescope (`#telescopeBtn`), Sandbox Light Ping & Slingshot Probe (`#lightPingBtn`, `#launchProbeBtn`), visual presets (`#scopePresetBtn`, `#cinematic4kBtn`), and `#missionTrackerCard`.

### B. Context-Aware Interface (`data-mobile-context`)
Derived directly from existing `orbit.js` simulation flags via `syncMobileUiContext()` (**zero duplicated simulation state**):
- **`orbital`:** Full 3D Solar System, compact top target/FPS header, orbital layers & Flight Computer available, surface/EVA/plunge controls hidden.
- **`travel`:** Auto-closes drawers; displays `#travelHud` (`#travelRoute`, `#travelPhase`, `#travelEta`, `#travelProgress`, `#cancelTravelBtn`).
- **`surface`:** Displays `#expeditionHud` (`#worldSurvivalCard` + `#expLandingSiteSelect` + `#expEvaBtn` + `#expDropBtn` + `#expSkyBtn` + `#expeditionReturnBtn`) while hiding orbital-only checkpoints/asteroids/interstellar panels.
- **`gas_plunge`:** Displays `#expeditionHud` + `#jupiterDiveControl` (4 pressure decks) + `#expRepairProbeBtn`; hides solid-world EVA, Rover, Flags, Outpost, and Landing Sites.
- **`eva`:** Automatically minimizes `#worldSurvivalCard` (`hudCompact`) so terrain & branded astronaut/rover remain clear; displays `#onScreenControls` (`#movePad`, `#lookPad`) with SpaceNav-only buttons hidden.
- **`sky`:** Displays `#expSkyReadout` (angular diameters) + solar angle slider + telescope controls cleanly without virtual joysticks blocking the sky.
- **`photo`:** Fades out `#mobileBottomNav`, top bar, and all drawers (`body.photo-mode`), leaving only `#photoHudBar`.

---

## 2. Files Modified & Selectors / Components Reorganized

### `orbit.html`
- **Desktop-Safe Transparent Section Wrappers:** Wrapped controls inside `#orbitPanel` in `.mobile-section-group[data-mobile-section="..."]` (`observatory`, `planets`, `exploration`, `navigation`, `tools`) and `<details class="mobile-sub-details" open>` accordions using `display: contents` and `summary.mobile-sub-summary { display: none; }` on Desktop (`body:not(.mobile-profile)`).
- **Context Filtering Attributes:** Added `data-ctx-only="orbital" | "surface" | "solid_surface"` attributes for clean CSS isolation across modes.
- **Navigation Bar & Drawer Header:** Added `#mobileBottomNav` (`#mobileNavObservatoryBtn`, `#mobileNavPlanetsBtn`, `#mobileNavExplorationBtn`, `#mobileNavNavigationBtn`, `#mobileNavToolsBtn`), `#mobileNavPadsToggleBtn`, `#mobileDrawerTitle`, `#mobileDrawerCloseBtn`, `#mobileDrawerBackdrop`.
- **Isolated Mobile CSS Layer:** Scoped layout, safe-area padding (`env(safe-area-inset-*)`), `100dvh` viewport, `44px+` touch targets, `<= 375px` ultra-narrow support (`320×568` safe), and `@media (max-height: 520px) and (orientation: landscape)` rules strictly under `body.mobile-profile`.

### `orbit.js`
- **`worldUi` Updates:** Bound `#mobileBottomNav`, all 5 nav buttons, `#mobileDrawerTitle`, `#mobileDrawerCloseBtn`, `#mobileDrawerBackdrop`, and `#mobileNavPadsToggleBtn`.
- **State & Context Functions:** Implemented `setMobileNavSection(section)`, `setMobilePadsOpen(open)`, and `syncMobileUiContext()` called on `setPhotoModeEnabled`, `enterSurfaceMode`, `exitSurfaceMode`, `enterEvaMode`, `exitEvaMode`, `triggerSkyLook`, and throttled `tick()` heavy updates, plus collapsing `.mobile-sub-details` only when `mobileLiteMode` is true during `init()`.
- **Planet Tap Behavior:** Tapping a celestial body on the mobile 3D canvas while drawers are closed opens the `#planetSheet` quick card cleanly above `#mobileBottomNav`.

---

## 3. Verification Results (Executed After Final Edit)

- **JavaScript Syntax (`node --check orbit.js`):** Passed (`exit code 0`).
- **CSS Structural Audit (`orbit.html` `<style>`):** `cssBraceBalance: 0`, `cssMinDepth: 0`.
- **DOM / JS Integrity Check (`orbit.html` vs `orbit.js`):**
  - `missingInHtml: []` (0 missing IDs)
  - `navIdsWired: true` (all 10 mobile navigation/drawer IDs wired cleanly in `orbit.js`)
  - `totalInteractive: 106` (`unreferencedControls` contains only pre-existing fallback `retryOrbitLoadBtn` in inline error handler)
- **Automated Orbit Regression Suite (23 scripts):** All 23 executed `.mjs` suites passed (`exit code 0`): `test-phase1-orbit.mjs` .. `test-phase7-orbit.mjs`, `test-phase3-mars-complete.mjs`, `test-orbital-sandbox-extras.mjs`, `test-camera-kinematics.mjs`, `test-terrain-traversal.mjs`, `test-seamless-continuity.mjs`, `test-sensory-emblem-sky.mjs`, `test-all-worlds-realism.mjs`, `test-expedition-finale.mjs`, `test-pillar1.mjs` .. `test-pillar5.mjs`, `test-priority1.mjs` .. `test-priority3.mjs`.
- **Live Browser Responsive Viewport Check Status:** Interactive browser screenshots/console inspection across `320×568`–`768×1024` & landscape were not captured in this session because Chrome remote debugging (`DevToolsActivePort`) was unavailable (`chrome_devtools` MCP requires `chrome://inspect/#remote-debugging` enabled).

---

## 4. Remaining Phase 4 Scope (Intentionally Untouched Here)

- Refactor `bindPad` (`orbit.js`) to unified Pointer Events with `pointerId` tracking and test pinch/single-finger gesture edge cases in **Phase 4**.
