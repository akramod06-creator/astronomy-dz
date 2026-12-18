# Solar System Explorer — Architecture Assessment & Implementation Roadmap

**Project:** Astronomy DZ (`orbit.html` / `orbit.js` / `orbit-modules/*`)  
**Date:** 2026-12-14  
**Scope:** Complete pre-implementation audit covering existing architecture, reusable modules, gaps, target modular design, technical challenges, phased roadmap, and Phase 1 starting feature.

---

## 1. Clear Assessment of the Current Application

The Orbit module is already a custom **vanilla JavaScript + ES Modules + Three.js** simulation (`assets/vendor/three/build/three.module.js`), paired with a Capacitor Android wrapper (`package.json`, `capacitor.config.json`).

**Current strengths and runtime shape:**
- **Rendering & Scene Core:** Standard `WebGLRenderer` with `ACESFilmicToneMapping`, exponential fog (`FogExp2`), floating-origin rebasing (`floatingOrigin`), dynamic near/far clip plane adaptation, adaptive quality tiering (`adaptive-quality.js`), and low-end/mobile profiles (`mobileLiteMode`, `lowEndMobile`, `ultraLowEndMobile`).
- **Central Orchestration Bottleneck:** `orbit.js` (~329 KB / ~7,860 lines) acts as a monolithic coordinator inside an IIFE: it owns Three.js scene setup, simulation loop (`tick`), UI bindings (`orbit.html`), camera/flight/EVA controllers, orbital updating, terrain material wiring, atmospheric lighting, procedural Web Audio synthesis, and NASA Mars audio playback.
- **Simulation Fidelity Today:**
  - **Orbits** use Keplerian orbital elements (`ephemeris-engine.js` + `bodies`/`moons`/`comets` in `orbit-modules/data.js`). `ephemeris-jpl.js` exists as an analytical secular-variation stub with a simulated `1200ms` loader rather than true JPL DE kernels/SPICE/Horizons data.
  - **Surface Exploration** currently combines sphere height/bump displacement derived from 2D albedo textures (`setupTerrainMaterial` in `orbit.js`), an optional quadtree tile helper (`terrain-engine.js` + `terrain-lod-controller.js` driven by procedural noise blending), and a camera-centered procedural ground patch + instanced boulders (`surface-details.js`). It does **not** use real topographic/DEM datasets (e.g., Mars MOLA, Moon LOLA) or selectable landing sites/landmarks.
  - **Giant Planet Exploration** (`world-immersion.js`) already separates gas/ice giants (`isGasGiantWorld`) into an atmospheric plunge model with 4 preset layers per giant planet (`PLUNGE_LAYERS_BY_ID`), structural hull integrity damage (`damagePerSec`), lightning flashes, storm particles (`weather-engine.js`), and visor overlays. However, depth physics, radiative lighting attenuation, and storm geometry are still largely parametric/HUD-driven rather than true volumetric/latitudinal/wind-field atmospheric simulation.
  - **Astronomical Phenomena** (`space-events-engine.js`) exists as a standalone calculator for the observatory calendar UI, **disconnected** from the 3D `orbit.js` viewport (no live 3D eclipse umbra/penumbra casting, ring shadows on Saturn, moon transit shadows on Jupiter, or event-seek telemetry in `orbit.js`).

---

## 2. What Already Exists and Can Be Reused

### A. Wired & Active Foundation
- **Catalog & Profiles (`orbit-modules/data.js`):** 9 major bodies (`mercury`..`pluto`), 19 moons (`moon`, `phobos`, `deimos`, Galilean moons, Saturnian moons including `titan` & `enceladus`, Uranian moons, `triton`, `charon`), 2 comets (`halley`, `encke`), plus `climateProfiles`, `geoProfiles`, `envModeById`, `landingProfileByMode`, `landingProfileById`, and `acousticClassById`.
- **Orbital Precision & Time (`orbit-modules/ephemeris-engine.js`, `orbit-modules/time-system.js`):** Working Kepler solver with selectable iteration tiers (`fast`, `precise`, `research`) and TT/UTC/J2000 clock (`simClock`) plus validation checkpoints (`j2000`, `apollo11`, `cassini_soi`, `new_horizons_pluto`, `europa_clipper_launch`).
- **Sky & Surface Sub-Engines (`orbit-modules/surface-sky-engine.js`, `orbit-modules/surface-details.js`, `orbit-modules/weather-engine.js`):**
  - Custom GLSL Rayleigh/Mie twilight sky dome with solar disc, corona, world profiles (`WORLD_SKY_PROFILES`), and parent-body 2D overlay (`drawParentOverlay`).
  - Procedural normal/color ground patch + multi-tier instanced boulders/slabs (`SurfaceDetailsEngine`) with `sampleLocalHeight`.
  - Particle precipitation/dust/storm vortex system (`WeatherEngine`).
- **Atmospheric Plunge & Survival (`orbit-modules/world-immersion.js`):** Per-planet pressure/temp/wind layer definitions for `jupiter`, `saturn`, `uranus`, and `neptune`, plus survival/hazard diagnostics (`getWorldSurvivalSnapshot`).
- **Orbital Shaders & Quality (`orbit-modules/halo-shader.js`, `orbit-modules/atmosphere-shader.js`, `orbit-modules/adaptive-quality.js`):** Existing sun-aware planetary limb/halo shaders and FPS-driven quality scaling.
- **Controls & Audio:** Free Space-Engine style camera (`spaceNav`), autopilot flight vectors (`TARGET`, `PROGRADE`, `RETROGRADE`, `NORMAL`), EVA walking + free-fall drop (`startFreeFallDrop`), virtual touch pads, Web Audio procedural signatures (`audio-signatures.js`), and real NASA Mars audio loops (`assets/audio/nasa/*.mp3`).
- **Assets (`assets/textures/*`):** Equirectangular maps for Sun, Moon, all 8 planets, Pluto, plus `assets/textures/jupiter_grs.jpg`.

### B. Unwired / Partial Modules Already in `orbit-modules/` Ready to Integrate or Refactor
These exist in `orbit-modules/` (and `assets/vendor/three/`) and are currently **not imported** in `orbit.js`:
- `orbit-modules/planetary-storms.js` (curved JunoCam Great Red Spot mesh, ammonia cirrus parallax veil, Neptune Dark Spot, lightning flashes — ready to wire into `orbit.js` or an atmospheric engine).
- `orbit-modules/post-processing.js` (paired with vendored `EffectComposer` & `UnrealBloomPass` in `assets/vendor/three/examples/jsm/postprocessing/`).
- `orbit-modules/surface-transition.js` (`createSurfaceTransitionManager` state machine: `idle -> approaching -> entering -> surface -> departing`).
- `orbit-modules/real-sky-engine.js` (RA/Dec spectral-class star layer prototype).
- `orbit-modules/n-body-physics.js`, `orbit-modules/flight-computer.js`, `orbit-modules/procedural-universe.js`, `orbit-modules/black-hole-shader.js`.
- `space-events-engine.js` (astronomical events math outside `orbit.html`).

---

## 3. What Is Missing to Achieve the Master Vision

1. **Modular Decoupling & State Architecture:** `orbit.js` mixes physics, UI DOM updates, Three.js rendering, input, audio, and environment logic in one ~7,860-line IIFE. There is no clean simulation bus/store or independent `SpacecraftController`, `AtmosphericExplorationEngine`, or `ContextualInformationSystem`.
2. **Real Topographic Terrain & Named Landing Sites (Mode B):**
   - Displacement is derived from **color/albedo textures** (`makeReliefFromTexture`), not true elevation datasets (e.g., MOLA heightmaps for Mars, LOLA for the Moon, MESSENGER/Mercury topography).
   - No landmark coordinates/POI database (e.g., Olympus Mons, Valles Marineris, Gale/Jezero Crater, Tycho, Maxwell Montes) for landing-site selection, contextual inspection, or terrain-anchored geological features.
   - `SurfaceDetailsEngine` uses generic repeating procedural dunes/craters instead of location-specific biome/topography chunks, and lacks directional shadows on terrain/rocks.
   - Moons currently share `textures.moon` in `orbit.js` instead of dedicated moon maps/geology (Io volcanism, Europa lineae, Titan lakes, Enceladus plumes).
3. **True Giant-Planet Atmospheric Simulation (Mode C):**
   - `jupiter`, `saturn`, `uranus`, and `neptune` only switch discrete HUD presets (`diveLayerIndex`) with `FogExp2` + swirling point particles and an `altMul` camera radius clamp.
   - Missing continuous altitude/pressure/density/temperature profiles (`barometric + adiabat interpolation`), latitude-dependent zonal jet streams (`windKmh` varying by latitude & depth, Saturn's north polar hexagon, Jupiter's belts/zones), volumetric cloud deck strata, buoyancy/drag flight physics during descent, and real sensor/structural telemetry limits (thermal flux, dynamic pressure `q = 0.5 * rho * v^2`, crush depth, radiation belts).
   - `planetary-storms.js` (GRS / Neptune Dark Spot) is not integrated into `orbit.js`.
4. **3D Astronomical Phenomena Engine:**
   - No eclipse geometry in 3D (Moon/Earth solar/lunar eclipse umbra/penumbra cones on planet/moon shaders, Galilean moon transits/shadows across Jupiter, Saturn ring-shadow projection on Saturn's globe and globe-shadow on rings).
   - No resonance/conjunction/transit inspector or camera-viewpoint lock directly inside `orbit.js`.
5. **Scientific Epistemic Layer & Contextual Science UI:**
   - `science-sources.js` only renders static hyperlinks. Nothing tags displayed numbers or visuals with explicit provenance tiers: *(1) Measured Data*, *(2) Derived Physics*, *(3) Modeled Simulation*, *(4) Hypothesis/Uncertainty*, *(5) Artistic Approximation*.
   - `ephemeris-jpl.js` uses a fake `1200ms` timeout (`loadKernels`) and simplified secular drift; true Horizons/SPICE-backed reference tables or higher-accuracy analytical series are not yet wired.
6. **Immersive Spacecraft & Context-Adaptive HUD:**
   - Spacecraft flight lacks orbital mechanics readout (apoapsis, periapsis, eccentricity, Delta-V, specific orbital energy, SOI indicator, trajectory prediction arc, realistic thrusters/RCS/retrograde burn telemetry).
   - Current UI overlays multiple panels in `orbit.html` rather than cleanly transitioning HUD modes between **Orbital**, **Descent/Atmospheric**, and **Surface/EVA** contexts, plus a true navigation minimap/radar.

---

## 4. Required Technical Architecture

Keep **HTML5 + Vanilla ES Modules + Three.js (`orbit.html` entry)** without forcing a framework rewrite, while refactoring `orbit.js` into a thin application shell coordinating dedicated modules under `orbit-modules/`:

1. **`CoreSimulationContext` (Event Bus + Time + Floating Origin):** Single source of truth for Julian Date (`TT`/`UTC`), simulation state, entity transforms, and camera-relative floating-origin coordinates.
2. **`OrbitalMechanics` & `ScientificDataManager` (`ephemeris-engine.js`, `ephemeris-jpl.js`, `data.js`, `science-sources.js`, new `datasets/` JSON manifests):**
   - Ephemeris providers (Kepler, analytical perturbations / precomputed JPL Horizons ephemeris tables for validation epochs, Moon ELP-style perturbation terms).
   - Explicit provenance metadata schema (`measured`, `derived`, `simulated`, `uncertain`, `artistic`) attached to every physical constant and geological/atmospheric record.
3. **`SpacecraftController` (replacing scattered `spaceNav`, `flight`, `flightComputer`, `eva`):**
   - Unified kinematics state machine: `ORBITAL_FREE` -> `TRANSFER_AUTOPILOT` -> `ORBITAL_CAPTURE` -> `ATMOSPHERIC_DESCENT` -> `SURFACE_EVA` / `GAS_PLUNGE`.
   - Real orbital element telemetry relative to current Sphere of Influence (SOI), RCS/main-engine burn vectors, atmospheric drag/heating (`rho * v^2`, `rho * v^3`).
4. **`PlanetaryRenderer` & `SurfaceExplorationEngine` (`terrain-engine.js`, `terrain-lod-controller.js`, `surface-details.js`, `surface-sky-engine.js`, `surface-transition.js`):**
   - Orbit-to-surface continuous LOD chunked quadtree fed by lazy-loaded real elevation heightmaps (e.g., compressed 8-bit/16-bit PNG DEM tiles for Mars/Moon first) blended with multi-octave procedural micro-detail at meter scale.
   - Surface landmark & geology registry (POIs with lat/lon/elevation, raycast/proximity triggers, rock/crater/dune biome masks).
5. **`AtmosphericExplorationEngine` (new `atmospheric-engine.js` + `planetary-storms.js` + `world-immersion.js` + `weather-engine.js`):**
   - Continuous altitude-based P-T-rho (pressure-temperature-density) spline profiles per giant planet (`jupiter`, `saturn`, `uranus`, `neptune`) + rocky worlds with atmospheres (`venus`, `mars`, `earth`, `titan`, `pluto`, `triton`).
   - Multi-layer volumetric cloud strata shaders, zonal wind fields (`u(lat, depth)`), 3D storm systems (GRS, Saturn polar hexagon, Neptune dark vortex), radiative light attenuation, lightning, and structural hull/thermal simulation.
6. **`AstronomyPhenomenaEngine` (shader + geometry bridge with `space-events-engine.js` logic):**
   - Analytical shadow-ray / cone intersection inside planet, moon, and ring shaders for solar/lunar eclipses, satellite transits, and ring/planet mutual shadows; live event jump-to-time + observatory markers.
7. **`ContextualInformationSystem` & `ExplorationInterface` (`orbit.html` + modular UI controller):**
   - Context-aware HUD switcher (Spacecraft/Orbit, Descent/Plunge, Surface/EVA), interactive POI/landmark inspector with epistemic provenance badges, and navigation radar/minimap.

---

## 5. Main Technical Challenges

1. **WebGL Depth Buffer Precision & Orbit-to-Surface Scale (Scale Factor $10^9$):**
   - Transitioning seamlessly from AU orbital distances to 2-meter EVA eye height causes Z-fighting, texture swimming, and jitter if world coordinates sit far from `(0,0,0)`.
   - *Solution:* Strict camera-relative rendering (`floatingOrigin` applied consistently to **every** mesh, light, sky dome, and terrain chunk) plus split/logarithmic near-far precision management.
2. **Real Elevation & High-Res Planetary Asset Streaming on Mobile/Capacitor:**
   - Currently `assets/textures/` already contains several ~12–15 MB textures (`mercury.jpg`, `moon.jpg`, `pluto.jpg`, `venus.jpg`), which strain mobile WebGL memory (`MAX_TEXTURE_SIZE` and Capacitor APK size).
   - *Solution:* Progressive lazy loading + downsampled mobile presets (1K/2K base, 4K+ DEM/albedo chunks streamed only when approaching/landing on the active target, and GPU resource disposal on world exit).
3. **Terrain Continuity (Sphere Mesh vs Quadtree Chunks vs Local EVA Horizon):**
   - Right now `orbit.js` has three disconnected ground representations: displaced `SphereGeometry`, `terrainEngine` tiles, and `SurfaceDetailsEngine`'s local ring.
   - *Solution:* Converge onto one unified height function $H(\text{lat}, \text{lon}) = H_{\text{DEM}}(\text{lat}, \text{lon}) + H_{\text{micro}}(\text{pos})$ shared identically by orbital displacement, surface chunks, boulder placement, and EVA foot collision.
4. **Scientific Integrity vs Performance (Atmospheric Scattering & Eclipse Shadows):**
   - True volumetric raymarching per pixel hurts mobile frame rates (must maintain 60 FPS desktop / 30+ FPS mobile).
   - *Solution:* Pre-integrated analytical scattering LUTs / lightweight fragment shaders + stacked parallax cloud shells + analytical sphere/ring shadow intersection in planet shaders instead of heavy high-res WebGL shadow maps across AU scales.

---

## 6. Phased Implementation Roadmap

1. **Phase 1 — Architectural Cleanup & Scientific Foundation:**
   - Extract modular state/controller boundaries out of `orbit.js` without breaking any existing UI control.
   - Define the `ScientificDataManager` schema enforcing explicit **Provenance Badges** (`Measured`, `Derived`, `Simulated`, `Hypothesis`, `Artistic`).
   - Replace simulated `ephemeris-jpl.js` timeout behavior with honest, clearly labeled analytical ephemeris + Moon/planetary perturbation precision and date verification.
2. **Phase 2 — Mode A Upgrade (Orbital Mechanics & Spacecraft Navigation):**
   - Real SOI orbital telemetry (apoapsis, periapsis, eccentricity, orbital speed, radial/tangential velocity, trajectory prediction arc around focused body).
   - Integrate `post-processing.js` safely (desktop/high-tier adaptive bloom) and clean orbital context HUD.
3. **Phase 3 — Mode B Prototype on Mars (Real Elevation, Landmarks & Unified Terrain):**
   - Add compressed Mars MOLA elevation heightmap + named Mars geological landmarks (Olympus Mons, Valles Marineris, Jezero Crater, Gale Crater, Hellas Planitia).
   - Unify terrain sampling across orbital approach, quadtree LOD, EVA foot height, and `SurfaceDetailsEngine` rocks/dunes, plus selectable landing coordinates/presets and contextual landmark inspection.
4. **Phase 4 — Mode C Prototype on Jupiter (Independent Atmospheric Descent Simulation):**
   - Wire `planetary-storms.js` (GRS + lightning + cirrus) cleanly, then build continuous barometric/thermal/density depth splines (`P(z), T(z), rho(z)`) from `0.1 bar` upper haze down through NH3, NH4SH, H2O clouds to crush depth.
   - Model real aerodynamic drag, dynamic pressure, convective heating, zonal wind shear, lighting extinction, and structural damage.
5. **Phase 5 — Planetary Environment & Astronomical Phenomena Engines:**
   - Generalized per-world environmental model (`atmosphere/radiative/wind/illumination` driving physics & visuals).
   - Custom planetary/ring shader shadow casting for real-time **solar/lunar eclipses**, **Jupiter moon transits/shadows**, **Saturn ring shadows**, plus jump-to-phenomenon controls bridging `space-events-engine.js` into 3D.
6. **Phase 6 — Extend Mode C & Mode D Across Giant Planets, Priority Moons, and Small Bodies:**
   - Independent atmospheric engines for **Saturn** (north polar hexagon, ring-plane viewpoints, helium rain/cloud bands), **Uranus** (97.77 deg axial tilt seasonal extremes & methane haze), and **Neptune** (2,100 km/h supersonic winds & dark vortex).
   - Distinct moon surfaces & phenomena: **Moon** (LOLA craters), **Phobos & Deimos** (microgravity hopping), **Io** (volcanic plumes/lava calderas), **Europa** (fractured ice lineae), **Ganymede/Callisto**, **Titan** (methane lakes & thick orange haze descent), **Enceladus** (south-polar cryovolcanic plumes), **Triton** (nitrogen geysers), and **Pluto/Charon**.
7. **Phase 7 — Contextual Scientific Interface, Navigation Map & Mobile/Desktop Polish:**
   - Context-adaptive spacecraft/descent/surface HUD, radar/globe minimap showing rover/probe lat-lon & nearby features, lazy asset caching, and full desktop + Capacitor Android performance verification.

---

## 7. First Realistic Feature to Implement (Pending Approval)

1. **Create `orbit-modules/scientific-data.js`** separating verified NASA/JPL physical/orbital parameters from simulation/model approximations, with explicit provenance tags rendered in `#objectInfo` / `#explorerInfo`.
2. **Create `orbit-modules/spacecraft-telemetry.js`** computing live **Two-Body Keplerian Osculating Elements** around the active primary/SOI body (altitude km, orbital velocity km/s, escape velocity, apoapsis/periapsis, orbital period, solar flux in W/m^2, local solar elevation) alongside a crisp **context-aware HUD mode switcher** (`Orbital` / `Atmospheric Descent` / `Surface EVA`) — zero placeholder telemetry, zero fake buttons, and 100% compatible with existing controls.
