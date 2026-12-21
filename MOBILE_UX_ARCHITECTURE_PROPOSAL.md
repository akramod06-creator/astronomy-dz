# ASTRONOMY DZ ORBIT — PHASE 3 PROPOSED MOBILE UX ARCHITECTURE & HANDLER MAPPING

**Status:** Proposal & Element Mapping Only (**No code modified; awaiting review before implementation**)  
**Target:** Context-aware, touch-first mobile Solar System Observatory (`body.mobile-profile` / `?profile=mobile`)  
**Desktop Isolation Guarantee:** Zero changes to desktop visual layout, sidebar structure, dimensions, CSS cascade, or keyboard/mouse behavior (`body:not(.mobile-profile)`).

---

## 1. Architectural Overview & Mobile Layer Stack

Instead of compressing or hiding parts of the desktop `#orbitPanel` inside a generic responsive layout, `body.mobile-profile` reorganizes the existing DOM into **four non-overlapping vertical zones** over a `100dvh` full-bleed WebGL canvas:

```
┌──────────────────────────────────────────────────────────┐  ← env(safe-area-inset-top)
│ [Status / World Pill]            [Target / FPS / Return] │  Layer 1: Compact Context Header (<= 48px)
├──────────────────────────────────────────────────────────┤
│ [Conditional Mode Banner: #travelHud / #expeditionHud]   │  Layer 2: Active Mode Strip (only when traveling/landed)
│                                                          │
│                  3D THREE.JS VIEWPORT                    │  Layer 3: Unobstructed Interactive Canvas (>75% height)
│            (Single-finger Rotate, Pinch Zoom)            │
│                                                          │
│   [On-Demand Context Overlay: EVA / Nav Pads OR Photo]   │  Layer 3b: Contextual Overlay (only in EVA / SpaceNav / Photo)
│ ┌──────────────────────────────────────────────────────┐ │
│ │   Active Mobile Drawer / Sheet (1 open at a time)    │ │  Layer 4: Expandable Sheet (max 68dvh, scrollable)
│ └──────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────┤
│ [🔭المرصد] [🪐الكواكب] [🚀الاستكشاف] [🧭الملاحة] [🛠️الأدوات] │  Layer 5: Fixed 5-Section Bottom Nav (48px+ targets)
└──────────────────────────────────────────────────────────┘  ← env(safe-area-inset-bottom)
```

### Key UX Rules
1. **Mutually Exclusive Sheet:** Only **one** section drawer (`Observatory`, `Planets`, `Exploration`, `Navigation`, or `Tools`) can be open at a time. Tapping the currently active bottom-nav item closes it immediately to restore a full `>80%` 3D viewport.
2. **Transparent Desktop Wrappers:** Logical grouping containers inside `.panel` use `.mobile-section-group { display: contents; }` on Desktop (`body:not(.mobile-profile)`), preserving pixel-identical Desktop layout and **100% of existing IDs and JS event listeners** with zero DOM duplication or state forks.
3. **Android Safe Areas & Orientations:**
   - Top bar respects `env(safe-area-inset-top/left/right)`.
   - Bottom nav (`#mobileBottomNav`) sits anchored to `env(safe-area-inset-bottom)`.
   - In landscape (`max-height: 520px and orientation: landscape`), active sheets dock on the side (`max-width: 360px; max-height: calc(100dvh - 80px)`) so the 3D horizon remains centered and unblocked.

---

## 2. Five-Section Mobile Navigation Architecture

| # | Bottom Nav Section | Arabic Label | Primary Purpose | Secondary Expandable (`<details>`) |
|---|---|---|---|---|
| 1 | **Observatory** (`observatory`) | **🔭 المرصد** | Simulation clock, play/pause/reverse, time speed, presets (`Now`/`J2000`), visible orbital layers | Ephemeris precision (`fast`/`precise`), historical checkpoints, live astronomical phenomena (`2026–2027` & dynamic), Habitable Zone (`HZ`), telemetry `#simStats` |
| 2 | **Planets** (`planets`) | **🪐 الكواكب** | Target picker (`#quickFocusSelect`), selected body summary (`#planetSheet` stats), primary actions (`Visit/Dive`, `Orbit`, `Follow`) | Scientific dossier (`#objectInfo`), NASA/JPL verified sources (`#scienceSources`) |
| 3 | **Exploration** (`exploration`) | **🚀 الاستكشاف** | **Context-Adaptive Hub:** Orbital expedition setup in space; Landing/Atmosphere/Dive/EVA/Sky controls when landed on a world | Terrain detail (`#terrainDetailSelect`), Landing model (`#landingRealismSelect`), Climate overrides (Temp/Pressure/Wind sliders & presets), Historic Probes & Interstellar jump (`#interstellarSelect`, `#warpDriveBtn`), N-Body gravity toggle |
| 4 | **Navigation** (`navigation`) | **🧭 الملاحة** | Camera zoom (`#zoomRange`), Free-cam, Follow toggle, Flight Computer (`TARGET`/`PRO`/`RET`/`NML`/`Inertial`), Space Navigation toggle (`#navToggleBtn`) & Virtual Pads trigger | Touch sensitivity sliders (`#touchSensitivityRange`), Left/Right handedness (`#handednessSelect`), VR Immersion mode (`#immersiveBtn`), Speed tier (`speed_down`/`speed_up`) |
| 5 | **Tools** (`tools`) | **🛠️ الأدوات** | Branded Photo Mode (`#photoModeBtn`), Optical Telescope (`#telescopeBtn`), Space Audio (`#audioEnable`, `#audioMode`, `#audioVolume`) | Speed-of-light Ping (`#lightPingBtn`), Gravity Slingshot Probe (`#launchProbeBtn`), Guided Missions (`#missionTrackerCard`), SolarSystemScope / 4K preset |

---

## 3. Context-Aware State Matrix (`data-mobile-context`)

Derived directly from existing `orbit.js` simulation state inside a lightweight `syncMobileUiContext()` helper (**no duplicated simulation state**):

| `data-mobile-context` | Trigger Condition (Existing State) | Compact Top Header | Floating Canvas Overlays | **Exploration** Panel Content | Hidden Irrelevant Controls |
|---|---|---|---|---|---|
| **`orbital`** | `!surface.active && !flight.active && !photoModeActive` | Target chip (`#selectedBodyName`) + FPS + Focus picker | `#planetSheet` only if user taps a body on canvas (auto-closes on drawer open) | Approach (`#exploreBtn`), Land/Dive (`#surfaceEnterBtn`), Altitude, Interstellar (`#interstellarSelect`, `#warpDriveBtn`), N-Body, Probes, Mission tracker | `#expeditionHud`, `#worldSurvivalCard`, `#jupiterDiveControl`, EVA/Rover/Flag/Outpost, Sun cycle slider, EVA pads |
| **`travel`** | `flight.active` | Minimal status badge | `#travelHud` (`#travelRoute`, `#travelPhase`, `#travelEta`, `#travelProgress`, `#cancelTravelBtn`) | Auto-minimizes drawer so trajectory animation is clearly visible | Surface HUD, Planet Sheet, Pads |
| **`surface`** | `surface.active && !surface.isGasPlunge && !eva.active && !surfaceSkyActive` | Compact `#expeditionHud` badge (`Title`, `Collapse`, `🛰️ Return to Orbit`) | Compact survival header (metrics collapsed until opened) | `#worldSurvivalCard` actions (`#expEvaBtn`, `#expDropBtn`, `#expChuteBtn`, `#expSkyBtn`, `#expTelescopeBtn`, `#expLightPingBtn`), `#expLandingSiteSelect`, Sun cycle, Climate `<details>` | Orbital Checkpoints, Asteroid/Dust/Orbit toggles, Interstellar/Probes, `#jupiterDiveControl`, EVA Rover/1st-Person |
| **`gas_plunge`** | `surface.active && surface.isGasPlunge` | Compact `#expeditionHud` badge (`Title`, `🛰️ Return`) | `#jupiterDiveControl` (4 pressure decks) + compact Hull/Temp/Press readout + `#expRepairProbeBtn` | Atmospheric depth controls, Storm/Plunge status, Climate `<details>` | Solid-surface EVA, Rover, Flags, Outpost, Landing Sites, Orbital layers |
| **`eva`** | `surface.active && eva.active` | Compact `#expeditionHud` (`Title`, `Collapse`, `🛰️ Return`) | `#onScreenControls` (`#movePad`, `#lookPad` + Jump/Boost/Rover `X`/Camera `C`/Flag `P`/Outpost/Exit EVA) | EVA Suit telemetry (`#expSuitSensoryReadout`), Landmark proximity (`#expLandmarkReadout`), `#expLandingSiteSelect` | SpaceNav Flight Computer buttons, Orbital layers, Interstellar/Probes, `#jupiterDiveControl` |
| **`sky`** | `surface.active && skyViewActive` | Compact `#expeditionHud` (`Title`, `Sky`, `🛰️ Return`) | `#expSkyReadout` (real Sun & visible planet/moon angular widths) | `#expSunTimeRange`, `#expSunCycleBtn`, `#expTelescopeBtn`, Exit Sky (`#skyLookBtn`) | `#movePad`/`#lookPad`, EVA Rover/Outpost, Orbital layers |
| **`photo`** | `photoModeActive === true` | Hidden (`opacity: 0; pointer-events: none`) | `#photoHudBar` ONLY (`#photoFovRange`, `#photoCaptureBtn`, `#photoExitBtn`) | All drawers & `#mobileBottomNav` hidden for unobstructed astrophotography | Everything except `#photoHudBar` |

---

## 4. Complete Element-to-Existing-Handler Mapping

Every interactive element and display panel in `orbit.html` is preserved with its exact ID and existing `orbit.js` handler:

### A. Observatory Section Controls
| Existing DOM ID | Type | Existing Handler / State in `orbit.js` | Mobile Section & Visibility |
|---|---|---|---|
| `#toggleBtn` | Button | `orbit.js:9057` (`running = !running`) | Observatory (Primary) |
| `#timeReverseBtn` | Button | `orbit.js:9062` (`timeDirection`) | Observatory (Primary) |
| `#resetBtn` | Button | `orbit.js:9068` (`exitSurfaceMode(); setSimTimeJ2000()`) | Observatory (Primary) |
| `#speedRange`, `#speedValue` | Range/Span | `orbit.js:9280` (`speed = Number(...)`) | Observatory (Primary) |
| `#timeNowBtn` | Button | `orbit.js:9286` (`simClock.setNow()`) | Observatory (Primary) |
| `#timeJ2000Btn` | Button | `orbit.js:9289` (`setSimTimeJ2000()`) | Observatory (Primary) |
| `#orbitPrecisionSelect`, `#orbitPrecisionTag` | Select/Span | `orbit.js:9299` (`setEphemerisPreset`) | Observatory (Expandable) |
| `#validationCheckpointSelect`, `#validationGoBtn`, `#validationStatus` | Select/Btn | `orbit.js:9292-9298` (`applyValidationCheckpoint`) | Observatory (Expandable; hidden in surface/EVA) |
| `#phenomenaSelect`, `#phenomenaGoBtn`, `#phenomenaLiveStatus` | Select/Btn | `orbit.js:9541` (`findNextPhenomenonDay`) | Observatory (Expandable; orbital only) |
| `#habZoneCheck`, `#habLumRange`, `#habLumVal` | Check/Range | `orbit.js:9497-9509` (`refreshHabZone`) | Observatory (Expandable; orbital only) |
| `#showOrbits`, `#showInnerOrbits`, `#showAsteroids`, `#showComets`, `#showDust`, `#showTech`, `#showLabels`, `#floatingOriginEnable` | Checkboxes | `orbit.js:9780-9788` (`settings.*` + lazy dust build) | Observatory (Primary Layer Grid; hidden in surface/EVA) |
| `#simStats` | Info Div | `updateStats()` in `tick()` | Observatory (`Telemetry <details>`) |
| `#timeScaleTag` | Status | `updateTimeScaleTag()` | Observatory (`Telemetry <details>`) |

### B. Planets Section Controls
| Existing DOM ID | Type | Existing Handler / State in `orbit.js` | Mobile Section & Visibility |
|---|---|---|---|
| `#quickFocusSelect`, `#focusSelect` | Select | `orbit.js:9330-9331` (`handleFocusChange`) | Planets (Primary) + Compact Top Header (`#focusSelect`) |
| `#planetSheet` (`#sheetTitle`, `#sheetMeta`, `#sheetType`, `#sheetDistance`, `#sheetOrbit`, `#sheetSpeed`, `#sheetCloseBtn`, `#sheetHandle`) | Sheet Card | `orbit.js:9095` + selection updater | Planets panel / Orbital peek card (auto-hidden in `in-world-experience` & when drawers open) |
| `#sheetLandBtn`, `#quickLandBtn` | Button | `orbit.js:9422`, `9353` (`enterSurfaceMode` / `exitSurfaceMode`) | Planets (Primary CTA) |
| `#sheetExploreBtn`, `#quickExploreBtn` | Button | `orbit.js:9417`, `9333` (`beginExploreFlight`) | Planets (Primary Action) |
| `#sheetFollowBtn`, `#quickFollowBtn`, `#followBtn` | Button | `orbit.js:9421`, `9352`, `9382` (`followTarget`) | Planets + Top Header (`#followBtn`) |
| `#objectInfo`, `#scienceSources` | Info Divs | `updateInfo()`, `renderScienceSources()` | Planets (`Scientific Data <details>`) |

### C. Exploration Section Controls (Context-Adaptive)
| Existing DOM ID | Type | Existing Handler / State in `orbit.js` | Mobile Context Visibility |
|---|---|---|---|
| `#exploreBtn`, `#surfaceEnterBtn`, `#surfaceExitBtn` | Buttons | `orbit.js:9412`, `9664-9670` (`beginExploreFlight`, `enterSurfaceMode`, `startSurfaceLiftoffSequence`) | `orbital` & `surface` |
| `#surfaceAltitudeRange`, `#surfaceAltitudeValue` | Range | `orbit.js:9679` (`startSurfaceLandingSequence` / `applySurfaceDistance`) | `orbital` & `surface` |
| `#landingRealismSelect`, `#landingRealismTag` | Select | `orbit.js:9689` (`landingRealismMode`) | Exploration (`<details>`) |
| `#terrainDetailSelect`, `#terrainDetailTag` | Select | `orbit.js:9697` (`setTerrainDetailPreset`) | Exploration (`<details>`) |
| `#nBodySandboxBtn` | Button | `orbit.js:9155` (`nBodyEngine`) | Exploration (`orbital` `<details>`) |
| `#warpDriveBtn`, `#interstellarSelect` | Btn/Select | `orbit.js:9252-9267` (`interstellarEngine`) | Exploration (`orbital`) |
| `#historicProbeSelect`, `#probeVisitBtn` | Select/Btn | `orbit.js:9487` (`visitHistoricProbe`) | Exploration (`orbital` `<details>`) |
| `#tempOffsetRange`, `#pressureRange`, `#windRange`, `#presetCalmBtn`, `#presetStormBtn`, `#presetFreezeBtn`, `#presetHeatBtn`, `#resetClimateBtn` | Climate | `orbit.js:9720-9746` (`climateAdjust`, `applyClimatePreset`) | Exploration (`surface`/`gas_plunge` `<details>`) |
| `#expeditionHud`, `#expeditionCompactBtn`, `#expeditionReturnBtn`, `#expeditionTitle`, `#expeditionSubtitle` | Surface HUD | `orbit.js:9433-9445` (`startSurfaceLiftoffSequence`, `hudCompact`) | `surface`, `gas_plunge`, `eva`, `sky` |
| `#worldSurvivalCard`, `#expTempVal`, `#expPressVal`, `#expWindVal`, `#expGravVal`, `#expHumanBadge`, `#expHullText`, `#expHullBar`, `#expHazardText`, `#expRepairProbeBtn` | Survival Card | `updateSpacecraftTelemetrySnapshot`, `orbit.js:9649` (`repairProbe`) | `surface`, `gas_plunge` (`eva`/`sky` compact) |
| `#expEvaBtn`, `#walkModeBtn`, `#walkStatus` | EVA Entry | `orbit.js:9446`, `9671` (`toggleEvaMode`) | `surface` & `eva` (hidden on gas giants) |
| `#expRoverBtn`, `#expCameraViewBtn`, `#expPlantFlagBtn`, `#expOutpostBtn` | EVA/Surface | `orbit.js:9452-9474` (`toggleRoverMode`, `toggleEvaCameraView`, `plantExpeditionFlag`, `deployOutpostHere`) | `surface` / `eva` (auto-hidden when unavailable) |
| `#expDropBtn`, `#expChuteBtn`, `#expDropReadout` | Free-fall | `orbit.js:9460-9469` (`startFreeFallDrop`, `toggleDropChute`) | `surface` (solid/dense worlds) |
| `#expSkyBtn`, `#skyLookBtn`, `#skyStatus`, `#expSkyReadout`, `#expSunTimeRange`, `#expSunCycleBtn`, `#expSunTimeLabel` | Sky/Sun | `orbit.js:9511-9539`, `9610`, `9677` (`triggerSkyLook`, solar cycle) | `surface` & `sky` |
| `#expLandingSiteWrap`, `#expLandingSiteSelect`, `#expLandmarkReadout` | Landmarks | `orbit.js:9613` (`expLandingSiteSelect` teleport/site) | `surface` & `eva` (solid worlds) |
| `#surfaceTraverseBtn`, `#surfaceTraverseStatus` | Traverse | `orbit.js:9674` (`setSurfaceTraverseMode`) | `surface` (`<details>`) |
| `#jupiterDiveControl`, `#diveButtonsRow`, `#diveCurrentStats` | Gas Plunge | `orbit.js:9658` (`selectGasPlungeLayer`) | **`gas_plunge` ONLY** |
| `#explorerInfo`, `#expSuitSensoryReadout` | Readouts | `updateExplorerInfo`, suit physics | Exploration (`<details>`) |

### D. Navigation Section Controls
| Existing DOM ID / Selector | Type | Existing Handler / State in `orbit.js` | Mobile Context Visibility |
|---|---|---|---|
| `#zoomRange`, `#zoomValue` | Range | `orbit.js:9308` (`applyZoom`) | Navigation (Primary) |
| `#freeCamBtn` | Button | `orbit.js:9383` (`followId = null; setFlightComputerMode("off")`) | Navigation (Primary) |
| `#fcTargetBtn`, `#fcProgradeBtn`, `#fcRetrogradeBtn`, `#fcNormalBtn`, `#fcModeTag` | Flight Comp | `orbit.js:9389-9402` (`setFlightComputerMode`) | Navigation (`orbital`) |
| `#navInertialBtn` | Button | `orbit.js:9404` (`setSpaceNavInertialMode`) | Navigation (`orbital`) |
| `#navToggleBtn` | Button | `orbit.js:9764` (`setSpaceNavEnabled`) | Navigation (Primary) |
| `#onScreenControls`, `#movePad`, `#lookPad`, `.se-toolbar`, `.os-btn[data-action]` (`boost`, `brake`, `jump`, `follow`, `free`, `eva`, `sky`, `land`, `exit`, `speed_down`, `speed_up`, `hand`, `immersive`) | Touch Pads | `orbit.js:3312`, `9758-9903` (`bindPad`, `[data-action]`) | **Floating Overlay ONLY when `eva` OR `mobile-pads-open` / `spaceNav.enabled` OR `vr-mode`**; toolbar controls filtered by context (e.g., `jump`/`eva` in EVA/Surface, `speed`/`free` in SpaceNav) |
| `#touchSensitivityRange`, `#touchSensitivityRangeVr`, `#handednessSelect` | Prefs | `orbit.js:9700-9713` (`controlPrefs`, `applyHandedness`) | Navigation (`Input Settings <details>`) |
| `#immersiveBtn` | Button | `orbit.js:9714` (`setImmersiveMode`) | Navigation (`<details>`) |
| `#travelHud`, `#cancelTravelBtn`, `#travelRoute`, `#travelPhase`, `#travelEta`, `#travelProgress` | Travel HUD | `orbit.js:9420` (`cancelInterplanetaryTravel`) | **`travel` ONLY** |
| `#vrFx`, `#vrReticle`, `#vrTelemetry`, `#navRadarCanvas` | Overlays | Runtime HUD updaters (`navRadar` skipped when hidden) | VR / Telemetry mode only |

### E. Tools Section Controls
| Existing DOM ID | Type | Existing Handler / State in `orbit.js` | Mobile Context Visibility |
|---|---|---|---|
| `#photoModeBtn`, `#photoHudBar`, `#photoFovRange`, `#photoFovVal`, `#photoCaptureBtn`, `#photoExitBtn` | Photo Suite | `orbit.js:365`, `9227-9239` (`setPhotoModeEnabled`, `captureAstronomyDzPhoto`) | Tools (`#photoModeBtn`) -> enters `photo` context (`#photoHudBar` ONLY) |
| `#telescopeBtn`, `#expTelescopeBtn`, `#telescopeReticle`, `#telescopeReticleLabel` | Optical Zoom | `orbit.js:9475-9479` (`toggleOrCycleTelescope`) | Tools (also quick-linked in Surface/Sky) |
| `#audioEnable`, `#audioVolume`, `#audioVolumeValue`, `#audioMode`, `#audioStatus`, `#quickAudioBtn` | Space Audio | `orbit.js:9370`, `9748-9778` (`setAudioEnabled`, `persistGlobalAudioSettings`) | Tools (Primary) |
| `#lightPingBtn`, `#expLightPingBtn`, `#launchProbeBtn`, `#sandboxLiveStatus` | Sandbox Tools | `orbit.js:9481-9495` (`triggerSandboxLightPing`, `triggerSandboxSlingshot`) | Tools (`Sandbox <details>`) |
| `#missionTrackerCard` | Missions | `refreshMissionHud()` | Tools (`Missions <details>`) |
| `#scopePresetBtn`, `#cinematic4kBtn` | Visual Presets | `orbit.js:9138`, `9268` | Tools (`Visual Presets <details>`) |
| `#controlsHelpBtn`, `#controlsHelpCard`, `#uiDensityBtn`, `#uiModeTag`, `#panelToggleBtn` | Legacy Hooks | `orbit.js:9054`, `9086`, `9244` | Retained with IDs & listeners (`Tools <details>` / hidden desktop hooks) |
| `#mouseMenu` | Context Menu | `orbit.js:9817` (`onMouseMenuClick`) | Hidden on touch-primary mobile unless right-clicked |

---

## 5. Implementation Plan (Awaiting Approval Before Editing Code)

Once you review and approve this mapping:
1. **Step 1 (HTML Section Wrapping — Desktop-Safe):** Wrap existing children of `#orbitPanel` cleanly with transparent `.mobile-section-group` (`display: contents` on Desktop) containers tagged by `data-mobile-section` (`observatory`, `planets`, `exploration`, `navigation`, `tools`) and secondary expandable `<details class="mobile-sub-details">` accordions (styled as `display: contents` on Desktop so Desktop sees zero layout or styling shift!).
2. **Step 2 (5-Section `#mobileBottomNav` & Consolidated Context CSS):** Replace the temporary 3-tab top-drawer controls in `orbit.html` with the 5-section Bottom Navigation Bar (`Observatory`, `Planets`, `Exploration`, `Navigation`, `Tools`), clean top compact context header, single-open drawer container, and `data-mobile-context="..."` visibility matrix (`orbital`, `travel`, `surface`, `gas_plunge`, `eva`, `sky`, `photo`).
3. **Step 3 (`orbit.js` State Wiring without Logic Duplication):** Replace the temporary 3-tab drawer helpers with `setMobileNavSection(section)` (supports tap-again-to-close) and `syncMobileUiContext()` deriving `document.body.dataset.mobileContext` directly from existing simulation flags (`surface.active`, `surface.isGasPlunge`, `eva.active`, `flight.active`, `photoModeActive`, `surfaceSky?.isActive`).
4. **Step 4 (Verification & Report):** Verify `test-priority4.mjs` zero-dead-control parity, CSS/DOM integrity across all contexts and orientations (`320×568` to `768×1024` + Desktop), and write the final Phase 3 completion report.

---

**No files were modified for this architectural proposal.** Please review the 5-section navigation design, context matrix, and handler mapping above and confirm when to begin incremental implementation.
