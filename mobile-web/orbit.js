import * as THREE from "three";
import { SurfaceSkyEngine } from "./orbit-modules/surface-sky-engine.js";
import { SurfaceDetailsEngine } from "./orbit-modules/surface-details.js";
import { WeatherEngine } from "./orbit-modules/weather-engine.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  bodies,
  moons,
  comets,
  climateProfiles,
  acousticClassById,
  envModeById,
  geoProfiles,
  landingProfileByMode,
  landingProfileById,
  nasaAudioSamples
} from "./orbit-modules/data.js";
import { PLANET_AUDIO_SIGNATURES } from "./orbit-modules/audio-signatures.js";
import { getScienceSourcesForId } from "./orbit-modules/science-sources.js";
import { ADAPTIVE_QUALITY_PROFILES, pickAdaptiveTier } from "./orbit-modules/adaptive-quality.js";
import { EPHEMERIS_PRESETS, createEphemerisEngine } from "./orbit-modules/ephemeris-engine.js";
import { createTimeSystem } from "./orbit-modules/time-system.js";
import { createTerrainEngine, createTerrainMaterialProfile } from "./orbit-modules/terrain-engine.js";
import { createTerrainLodController } from "./orbit-modules/terrain-lod-controller.js";
import { createSurfaceTransitionManager } from "./orbit-modules/surface-transition.js";
import { createJplEphemerisEngine } from "./orbit-modules/ephemeris-jpl.js";
import { createAtmosphereMaterial, PLANET_ATMOSPHERE_PRESETS } from "./orbit-modules/atmosphere-shader.js";
import { createHaloMaterial, PLANET_HALO_PRESETS } from "./orbit-modules/halo-shader.js";
import {
  isGasGiantWorld,
  getPlungeLayers,
  getWorldSurvivalSnapshot,
  computeAtmosphericDepthBenchmark
} from "./orbit-modules/world-immersion.js";
import {
  PHYSICAL_DATA_BY_ID,
  getScientificBodyReport,
  renderProvenanceBadgeHtml,
  computePhysicalBodyDistanceKm,
  computeSolarAngularDiameterDeg,
  computeSurfaceSolarEclipseOcclusion
} from "./orbit-modules/scientific-data.js";
import { computeSpacecraftTelemetry } from "./orbit-modules/spacecraft-telemetry.js";
import { createOrbitalTrajectoryVisualizer } from "./orbit-modules/orbital-trajectory.js";
import { createNBodyEngine } from "./orbit-modules/n-body-physics.js";
import { createPostProcessor } from "./orbit-modules/post-processing.js";
import {
  getLandmarksForWorld,
  latLonToLocalDir,
  localDirToLatLon,
  sampleTopographicElevationKm,
  findNearestLandmark,
  computeScientificFieldBriefing
} from "./orbit-modules/surface-landmarks.js";
import { createPlanetaryStormEngine } from "./orbit-modules/planetary-storms.js";
import {
  altitudeRatioToDepthKm,
  sampleContinuousAtmosphere,
  getCloudDeckSpecs,
  computePlungeBuoyancyPhysics
} from "./orbit-modules/atmospheric-engine.js";
import {
  evaluateLivePhenomena,
  findNextPhenomenonDay,
  createPhenomenaShadowVisuals,
  UPCOMING_REAL_EVENTS_2026_2027,
  utcIsoToDaysSinceJ2000Tt
} from "./orbit-modules/phenomena-engine.js";
import {
  createMoonPhenomenaEngine,
  applyIrregularBodyGeometry
} from "./orbit-modules/moon-phenomena.js";
import {
  computeOrbitalRadarBlips,
  computeSurfaceRadarBlips,
  createNavigationRadar
} from "./orbit-modules/navigation-radar.js";
import {
  classifyGeologicalSample,
  computeSuitEnvironmentalPhysics,
  createEvaCharacterController
} from "./orbit-modules/eva-character.js";
import {
  AR_FLIGHT_MODE_LABEL,
  formatSpaceNavHud,
  formatVrTelemetryText,
  formatContextAwareSimStatsHtml,
  formatObjectInfoHtml
} from "./orbit-modules/hud-controller.js";
import {
  computeRoverSlopeAngles,
  computeRoverDynamicsStep,
  createRoverController,
  createSurfaceTracksController
} from "./orbit-modules/rover-engine.js";
import {
  createSpaceEnvironmentReflection,
  createReentryPlasmaEngine
} from "./orbit-modules/reentry-plasma.js";
import { INTERSTELLAR_DESTINATIONS } from "./orbit-modules/interstellar-data.js";
import { createInterstellarEngine } from "./orbit-modules/interstellar-engine.js";
import { createMissionTracker, composeAstronomyDzPhotoDataUrl } from "./orbit-modules/missions-photo.js";
import { createOrbitalSandboxExtras, HISTORIC_PROBES } from "./orbit-modules/orbital-sandbox-extras.js";
import { detectMobileDeviceProfile, createMobileFrameScheduler } from "./orbit-modules/mobile-scheduler.js";

(() => {
  const startupBeginMs = performance.now();
  let startupDurationMs = 0;
  const $ = (id) => document.getElementById(id);
  const ui = {
    viewportRoot: $("viewportRoot"),
    canvas: $("orbitCanvas"),
    toggleBtn: $("toggleBtn"),
    resetBtn: $("resetBtn"),
    uiDensityBtn: $("uiDensityBtn"),
    uiModeTag: $("uiModeTag"),
    quickFocusSelect: $("quickFocusSelect"),
    quickExploreBtn: $("quickExploreBtn"),
    quickLandBtn: $("quickLandBtn"),
    quickAudioBtn: $("quickAudioBtn"),
    quickFollowBtn: $("quickFollowBtn"),
    scopePresetBtn: $("scopePresetBtn"),
    speedRange: $("speedRange"),
    speedValue: $("speedValue"),
    orbitPrecisionSelect: $("orbitPrecisionSelect"),
    orbitPrecisionTag: $("orbitPrecisionTag"),
    timeNowBtn: $("timeNowBtn"),
    timeJ2000Btn: $("timeJ2000Btn"),
    validationCheckpointSelect: $("validationCheckpointSelect"),
    validationGoBtn: $("validationGoBtn"),
    validationStatus: $("validationStatus"),
    timeScaleTag: $("timeScaleTag"),
    zoomRange: $("zoomRange"),
    zoomValue: $("zoomValue"),
    stats: $("simStats"),
    objectInfo: $("objectInfo"),
    scienceSources: $("scienceSources"),
    showOrbits: $("showOrbits"),
    showInnerOrbits: $("showInnerOrbits"),
    showAsteroids: $("showAsteroids"),
    showComets: $("showComets"),
    showDust: $("showDust"),
    showTech: $("showTech"),
    showLabels: $("showLabels"),
    floatingOriginEnable: $("floatingOriginEnable"),
    focusSelect: $("focusSelect"),
    followBtn: $("followBtn"),
    freeCamBtn: $("freeCamBtn"),
    fcModeTag: $("fcModeTag"),
    fcTargetBtn: $("fcTargetBtn"),
    fcProgradeBtn: $("fcProgradeBtn"),
    fcRetrogradeBtn: $("fcRetrogradeBtn"),
    fcNormalBtn: $("fcNormalBtn"),
    navInertialBtn: $("navInertialBtn"),
    cameraState: $("cameraState"),
    seControlTag: $("seControlTag"),
    seSpeedTag: $("seSpeedTag"),
    exploreBtn: $("exploreBtn"),
    resetClimateBtn: $("resetClimateBtn"),
    tempOffsetRange: $("tempOffsetRange"),
    tempOffsetValue: $("tempOffsetValue"),
    pressureRange: $("pressureRange"),
    pressureValue: $("pressureValue"),
    windRange: $("windRange"),
    windValue: $("windValue"),
    presetCalmBtn: $("presetCalmBtn"),
    presetStormBtn: $("presetStormBtn"),
    presetFreezeBtn: $("presetFreezeBtn"),
    presetHeatBtn: $("presetHeatBtn"),
    explorerInfo: $("explorerInfo"),
    surfaceEnterBtn: $("surfaceEnterBtn"),
    surfaceExitBtn: $("surfaceExitBtn"),
    walkModeBtn: $("walkModeBtn"),
    walkStatus: $("walkStatus"),
    surfaceTraverseBtn: $("surfaceTraverseBtn"),
    surfaceTraverseStatus: $("surfaceTraverseStatus"),
    skyLookBtn: $("skyLookBtn"),
    skyStatus: $("skyStatus"),
    surfaceAltitudeRange: $("surfaceAltitudeRange"),
    surfaceAltitudeValue: $("surfaceAltitudeValue"),
    landingRealismSelect: $("landingRealismSelect"),
    landingRealismTag: $("landingRealismTag"),
    terrainDetailSelect: $("terrainDetailSelect"),
    terrainDetailTag: $("terrainDetailTag"),
    touchSensitivityRange: $("touchSensitivityRange"),
    touchSensitivityValue: $("touchSensitivityValue"),
    touchSensitivityRangeVr: $("touchSensitivityRangeVr"),
    handednessSelect: $("handednessSelect"),
    onScreenControls: $("onScreenControls"),
    movePanel: $("movePanel"),
    lookPanel: $("lookPanel"),
    movePad: $("movePad"),
    lookPad: $("lookPad"),
    audioEnable: $("audioEnable"),
    audioVolume: $("audioVolume"),
    audioVolumeValue: $("audioVolumeValue"),
    audioMode: $("audioMode"),
    audioStatus: $("audioStatus"),
    navToggleBtn: $("navToggleBtn"),
    immersiveBtn: $("immersiveBtn"),
    selectedBodyName: $("selectedBodyName"),
    topSpeed: $("topSpeed"),
    sheetTitle: $("sheetTitle"),
    sheetMeta: $("sheetMeta"),
    sheetType: $("sheetType"),
    sheetDistance: $("sheetDistance"),
    sheetOrbit: $("sheetOrbit"),
    sheetSpeed: $("sheetSpeed"),
    sheetExploreBtn: $("sheetExploreBtn"),
    sheetFollowBtn: $("sheetFollowBtn"),
    sheetLandBtn: $("sheetLandBtn"),
    travelHud: $("travelHud"),
    travelRoute: $("travelRoute"),
    travelPhase: $("travelPhase"),
    travelEta: $("travelEta"),
    travelProgress: $("travelProgress"),
    cancelTravelBtn: $("cancelTravelBtn"),
    vrFx: $("vrFx"),
    vrReticle: $("vrReticle"),
    vrTelemetry: $("vrTelemetry"),
    mouseMenu: $("mouseMenu"),
    mouseMenuTitle: $("mouseMenuTitle")
  };

  if (Object.values(ui).some((el) => !el)) {
    // eslint-disable-next-line no-console
    console.error("Orbit UI is missing required elements.");
    return;
  }

  const worldUi = {
    expeditionHud: $("expeditionHud"),
    expeditionIndicator: $("expeditionIndicator"),
    expeditionTitle: $("expeditionTitle"),
    expeditionSubtitle: $("expeditionSubtitle"),
    expeditionCompactBtn: $("expeditionCompactBtn"),
    expeditionReturnBtn: $("expeditionReturnBtn"),
    worldSurvivalCard: $("worldSurvivalCard"),
    expTempVal: $("expTempVal"),
    expPressVal: $("expPressVal"),
    expWindVal: $("expWindVal"),
    expGravVal: $("expGravVal"),
    expHumanBadge: $("expHumanBadge"),
    expHullText: $("expHullText"),
    expHullBar: $("expHullBar"),
    expHazardText: $("expHazardText"),
    expEvaBtn: $("expEvaBtn"),
    expRoverBtn: $("expRoverBtn"),
    expCameraViewBtn: $("expCameraViewBtn"),
    expDropBtn: $("expDropBtn"),
    expChuteBtn: $("expChuteBtn"),
    expPlantFlagBtn: $("expPlantFlagBtn"),
    expOutpostBtn: $("expOutpostBtn"),
    expTelescopeBtn: $("expTelescopeBtn"),
    expLightPingBtn: $("expLightPingBtn"),
    expDropReadout: $("expDropReadout"),
    expSuitSensoryReadout: $("expSuitSensoryReadout"),
    expSkyReadout: $("expSkyReadout"),
    expSunTimeRange: $("expSunTimeRange"),
    expSunTimeLabel: $("expSunTimeLabel"),
    expSunCycleBtn: $("expSunCycleBtn"),
    expSkyBtn: $("expSkyBtn"),
    expRepairProbeBtn: $("expRepairProbeBtn"),
    jupiterDiveControl: $("jupiterDiveControl"),
    diveTitleText: $("diveTitleText"),
    diveCurrentStats: $("diveCurrentStats"),
    diveButtonsRow: $("diveButtonsRow"),
    worldVisorOverlay: $("worldVisorOverlay"),
    expContextTag: $("expContextTag"),
    timeReverseBtn: $("timeReverseBtn"),
    expLandingSiteWrap: $("expLandingSiteWrap"),
    expLandingSiteSelect: $("expLandingSiteSelect"),
    expLandmarkReadout: $("expLandmarkReadout"),
    phenomenaSelect: $("phenomenaSelect"),
    phenomenaGoBtn: $("phenomenaGoBtn"),
    phenomenaLiveStatus: $("phenomenaLiveStatus"),
    navRadarCanvas: $("navRadarCanvas"),
    panelToggleBtn: $("panelToggleBtn"),
    cinematic4kBtn: $("cinematic4kBtn"),
    nBodySandboxBtn: $("nBodySandboxBtn"),
    warpDriveBtn: $("warpDriveBtn"),
    interstellarSelect: $("interstellarSelect"),
    missionTrackerCard: $("missionTrackerCard"),
    photoModeBtn: $("photoModeBtn"),
    photoHudBar: $("photoHudBar"),
    photoFovRange: $("photoFovRange"),
    photoFovVal: $("photoFovVal"),
    photoCaptureBtn: $("photoCaptureBtn"),
    photoExitBtn: $("photoExitBtn"),
    controlsHelpBtn: $("controlsHelpBtn"),
    controlsHelpCard: $("controlsHelpCard"),
    sheetCloseBtn: $("sheetCloseBtn"),
    planetSheet: $("planetSheet"),
    historicProbeSelect: $("historicProbeSelect"),
    probeVisitBtn: $("probeVisitBtn"),
    launchProbeBtn: $("launchProbeBtn"),
    lightPingBtn: $("lightPingBtn"),
    telescopeBtn: $("telescopeBtn"),
    habZoneCheck: $("habZoneCheck"),
    habLumRange: $("habLumRange"),
    habLumVal: $("habLumVal"),
    sandboxLiveStatus: $("sandboxLiveStatus"),
    telescopeReticle: $("telescopeReticle"),
    telescopeReticleLabel: $("telescopeReticleLabel"),
    mobileDrawerBackdrop: $("mobileDrawerBackdrop"),
    mobileDrawerTitle: $("mobileDrawerTitle"),
    mobileDrawerCloseBtn: $("mobileDrawerCloseBtn"),
    mobileBottomNav: $("mobileBottomNav"),
    mobileNavObservatoryBtn: $("mobileNavObservatoryBtn"),
    mobileNavPlanetsBtn: $("mobileNavPlanetsBtn"),
    mobileNavExplorationBtn: $("mobileNavExplorationBtn"),
    mobileNavNavigationBtn: $("mobileNavNavigationBtn"),
    mobileNavToolsBtn: $("mobileNavToolsBtn"),
    mobileNavPadsToggleBtn: $("mobileNavPadsToggleBtn"),
    devPerfPanel: $("devPerfPanel"),
    quickToursBar: $("quickToursBar"),
    tourApolloBtn: $("tourApolloBtn"),
    tourEnceladusBtn: $("tourEnceladusBtn"),
    tourMarsBtn: $("tourMarsBtn"),
    tourJupiterBtn: $("tourJupiterBtn"),
    quickToursCloseBtn: $("quickToursCloseBtn")
  };

  const spacecraftState = {
    primaryId: null,
    prevRelPos: new THREE.Vector3(),
    velScene: new THREE.Vector3(),
    lastTelemetry: null
  };
  let timeDirection = 1;
  let trajectoryViz = null;
  let postProcessor = null;
  let stormEngine = null;
  let phenomenaShadowViz = null;
  let latestPhenomena = null;
  let moonPhenomenaEngine = null;
  let navRadar = null;
  let nBodyEngine = null;
  let warpEffect = null;
  let cinematic4kActive = false;
  let photoModeActive = false;
  const DEFAULT_CAMERA_FOV = 54;
  const photoBadgeImg = typeof Image !== "undefined" ? new Image() : null;
  if (photoBadgeImg) photoBadgeImg.src = "./assets/astronomy-dz-badge.jpg";

  const missionTracker = createMissionTracker({
    storage: typeof window !== "undefined" ? window.localStorage : null
  });
  const refreshMissionHud = (newlyUnlocked = []) => {
    if (worldUi.missionTrackerCard) {
      worldUi.missionTrackerCard.innerHTML = missionTracker.renderHtml();
    }
    if (Array.isArray(newlyUnlocked) && newlyUnlocked.length > 0) {
      const m = newlyUnlocked[0];
      setValidationStatus(`🏆 مهمة مكتملة: ${m.titleAr}`, true);
      if (ui.explorerInfo) {
        ui.explorerInfo.innerHTML = `🏆 <strong>تم إنجاز مهمة: ${m.icon} ${m.titleAr}</strong><br />${m.descAr}`;
      }
      speakMissionCallout(`mission_${m.id}`, `تهانينا، تم إنجاز مهمة ${m.titleAr}.`);
    }
  };

  const voiceCalloutTimers = new Map();
  function speakMissionCallout(key, arabicText) {
    if (!arabicText || !audio?.enabled || typeof window === "undefined") return;
    if (typeof window.astroSpeak !== "function" || window.astroIsSpeaking) return;
    const nowMs = performance.now();
    const lastMs = voiceCalloutTimers.get(key) || 0;
    if (nowMs - lastMs < 12000) return;
    voiceCalloutTimers.set(key, nowMs);
    try {
      window.astroSpeak(arabicText);
    } catch {
      // Never block simulation loop on optional Web Speech failures
    }
  }

  function setPhotoModeEnabled(enabled) {
    photoModeActive = Boolean(enabled);
    document.body.classList.toggle("photo-mode", photoModeActive);
    if (worldUi.photoHudBar) worldUi.photoHudBar.hidden = !photoModeActive;
    if (worldUi.photoModeBtn) {
      worldUi.photoModeBtn.textContent = photoModeActive ? "📷 إغلاق وضع التصوير (K)" : "📸 وضع التصوير الفلكي (K)";
    }
    if (!photoModeActive) {
      camera.fov = DEFAULT_CAMERA_FOV;
      camera.updateProjectionMatrix();
      if (worldUi.photoFovRange) worldUi.photoFovRange.value = String(DEFAULT_CAMERA_FOV);
      if (worldUi.photoFovVal) worldUi.photoFovVal.textContent = `${DEFAULT_CAMERA_FOV}°`;
    }
    if (typeof syncMobileUiContext === "function") syncMobileUiContext();
  }

  function captureAstronomyDzPhoto() {
    renderSingleFrameSync(0.016);
    const targetEntity = getEntityById(surface.active ? surface.targetId : (followId || explorerTargetId || "sun"));
    const activeSector = interstellarEngine.getCurrentId();
    const sectorName = INTERSTELLAR_DESTINATIONS.find((d) => d.id === activeSector)?.nameAr;
    const caption = activeSector !== "solar_system" && sectorName
      ? `Astronomy DZ — ${sectorName}`
      : `Astronomy DZ — ${targetEntity?.name || "النظام الشمسي"}`;
    const subCaption = surface.active
      ? `رصد سطحي • مجال الرؤية ${Math.round(camera.fov)}°`
      : `استكشاف مداري • مجال الرؤية ${Math.round(camera.fov)}°`;
    let telemetryTag = "";
    if (surface.active && surface.targetId) {
      const cli = getCurrentClimate(surface.targetId);
      const gMs2 = getSurfaceGravity(surface.targetId);
      const sum = missionTracker.getSummary();
      telemetryTag = `${Math.round(cli?.tempC ?? 0)}°C | ${gMs2.toFixed(2)} m/s² | المهام ${sum.completedCount}/${sum.total}`;
    }
    const dataUrl = composeAstronomyDzPhotoDataUrl({
      webglCanvas: ui.canvas,
      overlayCanvas: surfaceSky?.isActive ? surfaceSky.parentOverlay : null,
      badgeImg: photoBadgeImg && photoBadgeImg.complete ? photoBadgeImg : null,
      caption,
      subCaption,
      telemetryTag
    });
    if (!dataUrl) return;
    const fileName = `astronomy-dz-${(surface.targetId || activeSector || "space")}-${Date.now()}.png`;
    const triggerDownload = () => {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setValidationStatus("📸 تم حفظ بطاقة Astronomy DZ!", true);
    };
    if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof File === "function") {
      fetch(dataUrl)
        .then((res) => res.blob())
        .then((blob) => {
          const shareFile = new File([blob], fileName, { type: "image/png" });
          if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [shareFile] })) {
            triggerDownload();
            return null;
          }
          return navigator.share({
            title: caption,
            text: `${caption}${telemetryTag ? ` (${telemetryTag})` : ""} — عبر منصة Astronomy DZ`,
            files: [shareFile]
          });
        })
        .then((shared) => {
          if (shared !== null) setValidationStatus("✨ تمت مشاركة بطاقة Astronomy DZ!", true);
        })
        .catch(() => triggerDownload());
      return;
    }
    triggerDownload();
  }

  const updateSpacecraftTelemetrySnapshot = (dt = 0.016) => {
    const primaryId = (surface.active && surface.targetId)
      ? surface.targetId
      : (followId || explorerTargetId || selected?.id || "sun");
    const primaryPos = getEntityPosition(primaryId, tmpPosA);
    const sunPos = getEntityPosition("sun", tmpPosB);
    const relNow = tmpV7.copy(camera.position).sub(primaryPos);
    if (spacecraftState.primaryId !== primaryId || !Number.isFinite(dt) || dt <= 0.0001) {
      spacecraftState.primaryId = primaryId;
      spacecraftState.prevRelPos.copy(relNow);
      spacecraftState.velScene.set(0, 0, 0);
    } else {
      const invDt = 1 / Math.max(0.001, Math.min(0.1, dt));
      spacecraftState.velScene
        .copy(relNow)
        .sub(spacecraftState.prevRelPos)
        .multiplyScalar(invDt);
      spacecraftState.prevRelPos.copy(relNow);
    }

    const climate = getCurrentClimate(primaryId);
    const radius = getEntityRadius(primaryId);
    const tel = computeSpacecraftTelemetry({
      primaryId,
      primarySceneRadius: radius,
      primaryPos,
      cameraPos: camera.position,
      cameraVelScene: spacecraftState.velScene,
      sunPos,
      sceneAu: AU,
      climate,
      explorationState: {
        surfaceActive: surface.active,
        isGasPlunge: surface.isGasPlunge,
        evaActive: eva.active,
        traverseMode: surface.traverseMode
      },
      dt
    });
    spacecraftState.lastTelemetry = tel;

    if (trajectoryViz) {
      const showArc = !surface.active
        && settings.showOrbits
        && tel.primaryId !== "sun"
        && tel.speedKmS > 0.05
        && tel.altitudeKm > 5;
      trajectoryViz.update({
        visible: showArc,
        primaryPos,
        primarySceneRadius: radius,
        primaryRadiusKm: tel.vectors?.primaryRadiusKm,
        rVecKm: tel.vectors?.rVecKm,
        vVecKmS: tel.vectors?.vVecKmS,
        muKm3s2: tel.vectors?.muKm3s2
      });
    }

    const ctx = tel?.context;
    if (worldUi.expContextTag && ctx) {
      worldUi.expContextTag.textContent = `الوضع: ${ctx.labelAr}`;
      worldUi.expContextTag.style.borderColor = `${ctx.accent}66`;
      worldUi.expContextTag.style.color = ctx.accent;
    }
    return tel;
  };

  const DEG = Math.PI / 180;
  const AU = 22;
  const coarsePointerQuery = window.matchMedia?.("(pointer: coarse)") || null;
  const isNativeApp = (
    location.protocol === "capacitor:"
    || (
      typeof window.Capacitor?.isNativePlatform === "function"
      && window.Capacitor.isNativePlatform()
    )
  );
  const queryParams = new URLSearchParams(window.location.search);
  const profileParam = queryParams.get("profile");
  const userAgent = navigator.userAgent || "";
  const hardwareProfile = detectMobileDeviceProfile({
    userAgent,
    search: window.location.search,
    coarsePointer: !!coarsePointerQuery?.matches,
    hasTouchStart: "ontouchstart" in window,
    isNativeApp,
    hardwareConcurrency: navigator.hardwareConcurrency || 4,
    deviceMemory: navigator.deviceMemory || 0,
    screenWidth: window.screen?.width || 0,
    screenHeight: window.screen?.height || 0,
    devicePixelRatio: window.devicePixelRatio || 1
  });
  const isTouchLikeDevice = hardwareProfile.isTouchLikeDevice;
  const forceSafeMobileProfile = hardwareProfile.forceSafeMobileProfile;
  const forceMobileProfile = hardwareProfile.forceMobileProfile;
  const mobileLiteMode = hardwareProfile.mobileLiteMode;
  const mobileCpuCores = hardwareProfile.cpuCores;
  const mobileMemoryGb = hardwareProfile.ramGb;
  const alreadyLikelyLowEndMobile = mobileLiteMode && hardwareProfile.lowEndMobile;
  let hasWebGLSupport = true;
  let detectedGpuRenderer = "";
  if (mobileLiteMode && !alreadyLikelyLowEndMobile) {
    const glProbe = document.createElement("canvas");
    const glProbeCtx = glProbe.getContext("webgl2", { antialias: false, powerPreference: "low-power" })
      || glProbe.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    hasWebGLSupport = !!glProbeCtx;
    if (glProbeCtx) {
      try {
        const dbg = glProbeCtx.getExtension("WEBGL_debug_renderer_info");
        detectedGpuRenderer = dbg ? String(glProbeCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
      } catch {
        detectedGpuRenderer = "";
      }
      glProbeCtx.getExtension("WEBGL_lose_context")?.loseContext?.();
    }
  }
  const isBudgetMobileGpu = /Mali-G5[0-6]|Mali-T\d+|Mali-4|Adreno\s*\(TM\)\s*(?:[34]\d\d|5[0-3]\d|60[0-9]|61[0-5])|PowerVR|IMG\b|Xclipse\s*5[0-3]\d|SwiftShader/i.test(detectedGpuRenderer);
  const isMidMobileGpu = /Mali-G57|Mali-G6[0-8]|Adreno\s*\(TM\)\s*(?:540|61[6-9]|6[2-9]\d)/i.test(detectedGpuRenderer);
  const isGalaxyF13 = hardwareProfile.isGalaxyF13 || (isBudgetMobileGpu && mobileMemoryGb > 0 && mobileMemoryGb <= 4);
  const lowEndMobile = hardwareProfile.lowEndMobile || (mobileLiteMode && isBudgetMobileGpu);
  const ultraLowEndMobile = hardwareProfile.ultraLowEndMobile;
  const midRangeMobile = mobileLiteMode && !lowEndMobile && (hardwareProfile.midRangeMobile || isMidMobileGpu);
  const flagshipMobile = mobileLiteMode && !lowEndMobile && !midRangeMobile;
  const mobileTier = !mobileLiteMode
    ? "desktop"
    : (lowEndMobile ? "low" : (midRangeMobile ? "mid" : "flagship"));
  const isBudgetPcHeuristic = !mobileLiteMode && (
    forceSafeMobileProfile
    || mobileCpuCores <= 4
    || (mobileMemoryGb > 0 && mobileMemoryGb <= 4)
  );
  let isBudgetPc = isBudgetPcHeuristic;
  const targetMobileFps = hardwareProfile.targetFps
    || ((lowEndMobile || isGalaxyF13 || forceSafeMobileProfile) ? 30 : (midRangeMobile ? 45 : 60));
  const frameScheduler = createMobileFrameScheduler({
    targetFps: mobileLiteMode ? targetMobileFps : 0,
    maxDtSec: 0.25
  });
  const immersiveRestrictedMobile = lowEndMobile;
  const PERF = mobileLiteMode
    ? {
        starCount: ultraLowEndMobile ? 800 : (lowEndMobile ? 1050 : (midRangeMobile ? 1700 : 2500)),
        milkyWayCount: ultraLowEndMobile ? 120 : (lowEndMobile ? 180 : (midRangeMobile ? 300 : 480)),
        starLabelCount: ultraLowEndMobile ? 3 : (lowEndMobile ? 4 : 6),
        orbitSegments: ultraLowEndMobile ? 64 : (lowEndMobile ? 76 : (midRangeMobile ? 96 : 120)),
        dustCount: ultraLowEndMobile ? 60 : (lowEndMobile ? 90 : (midRangeMobile ? 220 : 420)),
        asteroidCount: ultraLowEndMobile ? 50 : (lowEndMobile ? 80 : (midRangeMobile ? 180 : 320)),
        planetSegW: ultraLowEndMobile ? 30 : (lowEndMobile ? 36 : (midRangeMobile ? 44 : 52)),
        planetSegH: ultraLowEndMobile ? 18 : (lowEndMobile ? 22 : (midRangeMobile ? 28 : 34)),
        moonSegW: ultraLowEndMobile ? 16 : (lowEndMobile ? 20 : (midRangeMobile ? 26 : 32)),
        moonSegH: ultraLowEndMobile ? 10 : (lowEndMobile ? 14 : (midRangeMobile ? 18 : 22)),
        orbitalAtmoSegW: ultraLowEndMobile ? 18 : (lowEndMobile ? 22 : (midRangeMobile ? 28 : 34)),
        orbitalAtmoSegH: ultraLowEndMobile ? 12 : (lowEndMobile ? 14 : (midRangeMobile ? 18 : 22)),
        earthOverlaySegments: ultraLowEndMobile ? 20 : (lowEndMobile ? 26 : (midRangeMobile ? 34 : 42)),
        atmosphereSegW: ultraLowEndMobile ? 14 : (lowEndMobile ? 18 : (midRangeMobile ? 22 : 26)),
        atmosphereSegH: ultraLowEndMobile ? 10 : (lowEndMobile ? 12 : (midRangeMobile ? 16 : 20)),
        skyDomeSegW: ultraLowEndMobile ? 20 : (lowEndMobile ? 24 : 28),
        skyDomeSegH: ultraLowEndMobile ? 14 : (lowEndMobile ? 16 : 20),
        reliefSolidW: ultraLowEndMobile ? 192 : (lowEndMobile ? 256 : (midRangeMobile ? 384 : 512)),
        reliefSolidH: ultraLowEndMobile ? 96 : (lowEndMobile ? 128 : (midRangeMobile ? 192 : 256)),
        reliefGasW: ultraLowEndMobile ? 128 : (lowEndMobile ? 192 : (midRangeMobile ? 256 : 320)),
        reliefGasH: ultraLowEndMobile ? 64 : (lowEndMobile ? 96 : (midRangeMobile ? 128 : 160)),
        earthMaskW: ultraLowEndMobile ? 256 : (lowEndMobile ? 384 : 512),
        earthMaskH: ultraLowEndMobile ? 128 : (lowEndMobile ? 192 : 256),
        maxAnisotropy: 1,
        targetLodBase: ultraLowEndMobile ? 84 : (lowEndMobile ? 96 : (midRangeMobile ? 118 : 140)),
        targetLodBoost: ultraLowEndMobile ? 16 : (lowEndMobile ? 22 : 30),
        targetLodCapBalanced: ultraLowEndMobile ? 116 : (lowEndMobile ? 136 : (midRangeMobile ? 168 : 196)),
        targetLodCapUltra: ultraLowEndMobile ? 156 : (lowEndMobile ? 180 : (midRangeMobile ? 216 : 244)),
        heavyUpdateDivider: (ultraLowEndMobile || lowEndMobile) ? 4 : (midRangeMobile ? 3 : 2),
        antialias: false,
        powerPreference: flagshipMobile ? "default" : "low-power"
      }
    : (isBudgetPcHeuristic
      ? {
          starCount: 5600,
          milkyWayCount: 1200,
          starLabelCount: 10,
          orbitSegments: 160,
          dustCount: 1400,
          asteroidCount: 900,
          planetSegW: 76,
          planetSegH: 48,
          moonSegW: 56,
          moonSegH: 36,
          orbitalAtmoSegW: 52,
          orbitalAtmoSegH: 34,
          earthOverlaySegments: 64,
          atmosphereSegW: 34,
          atmosphereSegH: 26,
          skyDomeSegW: 32,
          skyDomeSegH: 24,
          reliefSolidW: 576,
          reliefSolidH: 288,
          reliefGasW: 416,
          reliefGasH: 208,
          earthMaskW: 576,
          earthMaskH: 288,
          maxAnisotropy: 4,
          targetLodBase: 160,
          targetLodBoost: 48,
          targetLodCapBalanced: 220,
          targetLodCapUltra: 280,
          heavyUpdateDivider: 2,
          antialias: true,
          powerPreference: "default"
        }
      : {
          starCount: 14000,
          milkyWayCount: 2600,
          starLabelCount: 14,
          orbitSegments: 260,
          dustCount: 3800,
          asteroidCount: 2200,
          planetSegW: 112,
          planetSegH: 72,
          moonSegW: 96,
          moonSegH: 64,
          orbitalAtmoSegW: 88,
          orbitalAtmoSegH: 56,
          earthOverlaySegments: 96,
          atmosphereSegW: 48,
          atmosphereSegH: 48,
          skyDomeSegW: 48,
          skyDomeSegH: 48,
          reliefSolidW: 1024,
          reliefSolidH: 512,
          reliefGasW: 704,
          reliefGasH: 352,
          earthMaskW: 1024,
          earthMaskH: 512,
          maxAnisotropy: 16,
          targetLodBase: 240,
          targetLodBoost: 92,
          targetLodCapBalanced: 320,
          targetLodCapUltra: 416,
          heavyUpdateDivider: 1,
          antialias: true,
          powerPreference: "high-performance"
        });
  let surfaceSky = null;
  let surfaceDetails = null;
  let weatherEngine = null;
  const HIGH_PRIORITY_MOBILE_RELIEF = new Set(["earth", "mars", "moon"]);
  const MOBILE_TEXTURE_PRIORITY = ultraLowEndMobile
    ? new Set(["sun", "earth", "mars"])
    : (lowEndMobile
      ? new Set(["sun", "moon", "earth", "mars"])
      : new Set(["sun", "moon", "mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]));
  const STAR_COUNT = PERF.starCount;
  const ZOOM_MIN = 0.12;
  const ZOOM_MAX = 4.5;
  const ZOOM_BASE_DISTANCE = 760;

  const terrainEngine = createTerrainEngine({
    enabled: !lowEndMobile,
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

  let running = true;
  let speed = 1;
  let lastT = performance.now();
  let audioProbe = 0;
  let fps = 0;
  let fpsFrames = 0;
  let fpsTime = 0;
  let followId = null;
  let followLastId = null;
  const followLastPos = new THREE.Vector3();
  const WORLD_UP_VEC = new THREE.Vector3(0, 1, 0);
  let lastOrbitCommandIssuedAt = 0;
  let selected = null;
  let explorerTargetId = "sun";
  const climateAdjust = { tempOffset: 0, pressure: 1, wind: 1 };
  const flight = {
    active: false,
    targetId: null,
    fromId: null,
    distance: 120,
    elapsed: 0,
    duration: 5,
    progress: 0,
    arcHeight: 0,
    uiTick: 0,
    completedUntil: 0,
    hideTimer: null,
    startOffset: new THREE.Vector3(),
    arrivalDirection: new THREE.Vector3(),
    arcDirection: new THREE.Vector3(),
    startPosition: new THREE.Vector3(),
    destinationPosition: new THREE.Vector3(),
    focusPosition: new THREE.Vector3(),
    currentPosition: new THREE.Vector3()
  };
  const surface = {
    active: false,
    targetId: null,
    mode: "orbital",
    traverseMode: false,
    traverseDir: new THREE.Vector3(0, 1, 0),
    traverseHeading: 0,
    traverseTargetAltitude: 0,
    atmosphere: null,
    skyDome: null,
    weather: null,
    terrainSampler: null,
    cycloneTime: 0,
    lastTarget: new THREE.Vector3(),
    blockSpaceView: false,
    hasLastHostRelDir: false,
    lastHostRelDir: new THREE.Vector3(0, 0, 1),
    solarEclipseFactor: 0,
    selectedLandingSiteId: null,
    geologyScanUntil: 0,
    stormFlash: 0,
    crackleLock: 0,
    landingSequence: null,
    liftoffSequence: null,
    starVisibility: 1,
    skyAssist: 0,
    entryStabilizer: 0,
    baseMinDistance: 18,
    baseMaxDistance: 7000,
    lodMesh: null,
    lodOriginalGeometry: null,
    isGasPlunge: false,
    diveLayerIndex: 0,
    hullIntegrity: 100,
    hudCompact: false,
    telemetryTick: 0,
    lightningCooldown: 0,
    solarManualActive: false,
    envWeights: { polarFrostFrac: 0, volcanicHeatFrac: 0 },
    solarAngleDeg: 18,
    solarCyclePlaying: false
  };
  const immersion = {
    enabled: false,
    targetFov: 54,
    altitudeR: 0,
    descentRps: 0,
    gForce: 1,
    turbulence: 0,
    lastAltitudeR: null,
    lastDescentRps: 0,
    phase: 0,
    landingPulseLock: 0
  };
  const keys = Object.create(null);
  const virtualKeys = Object.create(null);
  const eva = {
    active: false,
    thirdPerson: true,
    roverMode: false,
    roverSpeed: 0,
    roverSteer: 0,
    pointerLocked: false,
    dragActive: false,
    dragPointerId: null,
    dragMoved: 0,
    dragLastX: 0,
    dragLastY: 0,
    windClock: 0,
    lastSuitEnv: null,
    yaw: 0,
    pitch: 0,
    radialDir: new THREE.Vector3(0, 1, 0),
    hover: 0,
    verticalVel: 0,
    grounded: true,
    jumpQueued: false,
    thruster: 0,
    sinkRate: 0,
    stridePhase: 0,
    landingDip: 0,
    freeFall: false,
    chuteOpen: false,
    fallSpeedMs: 0,
    dropAltM: 0,
    headlampOverride: null
  };
  const touchControls = {
    moveActive: false,
    lookActive: false,
    moveStart: new THREE.Vector2(),
    moveDelta: new THREE.Vector2(),
    lookStart: new THREE.Vector2(),
    lookDelta: new THREE.Vector2(),
    sprintHeld: false,
    brakeHeld: false,
    jumpHeld: false
  };
  const controlPrefs = {
    touchSensitivity: 1,
    handedness: "right"
  };
  const mobileProfile = {
    applied: false
  };
  let landingRealismMode = "realistic";
  let terrainDetailPreset = "balanced";
  const spaceNav = {
    enabled: false,
    inertialMode: false,
    velocityVec: new THREE.Vector3(),
    lastThrustAccel: 0,
    speedStep: 0,
    minStep: -3,
    maxStep: 10,
    baseVelocity: 18,
    boostMultiplier: 2.2,
    brakeMultiplier: 0.25
  };

  const audio = {
    ctx: null,
    master: null,
    comp: null,
    dryGain: null,
    wetGain: null,
    convolver: null,
    envFilter: null,
    stereoPan: null,
    impulseBank: null,
    impulseKey: "vacuum",
    hissFilter: null,
    hissGain: null,
    resonanceOsc: null,
    resonanceGain: null,
    bedGain: null,
    windGain: null,
    rumbleGain: null,
    oscGain: null,
    noiseFilter: null,
    windFilter: null,
    rumbleFilter: null,
    lfo: null,
    lfoGain: null,
    source: null,
    oscA: null,
    oscB: null,
    rumbleOsc: null,
    sampleMaster: null,
    marsMicGain: null,
    marsWindGain: null,
    marsRotorGain: null,
    marsMicSrc: null,
    marsWindSrc: null,
    marsRotorSrc: null,
    sampleBuffers: {},
    cinemaGain: null,
    cinemaFilter: null,
    cinemaLfo: null,
    cinemaLfoGain: null,
    enabled: false
  };

  const settings = {
    showOrbits: true,
    showInnerOrbits: true,
    showAsteroids: true,
    showComets: true,
    showDust: true,
    showTech: true,
    showLabels: true,
    floatingOrigin: true
  };

  const appSettingsApi = window.ADZSettings || null;
  const appSettingsFallback = {
    lang: "ar",
    quality: "auto",
    soundMode: "realism",
    soundVolume: 0.45,
    soundEnabled: true,
    motion: "full"
  };
  let appSettings = appSettingsApi?.load ? appSettingsApi.load() : appSettingsFallback;
  const UI_MODE_KEY = "adz_orbit_ui_mode_v2";
  const ORBIT_EPH_KEY = "adz_orbit_ephemeris_v1";
  const ORBIT_TERRAIN_DETAIL_KEY = "adz_orbit_terrain_detail_v1";
  const ORBIT_COMMAND_KEY = "adz_orbit_command_v1";
  const uiState = { compact: true };
  const adaptiveQuality = {
    mobileHint: mobileLiteMode,
    tier: "high",
    fpsSampleSec: 0,
    fpsSampleFrames: 0,
    pixelRatioScale: 1,
    starDrawRatio: 1,
    weatherScale: 1,
    audioUpdateInterval: 0.15,
    hideDust: false,
    hideLabels: false,
    hideTech: false
  };
  const runtimeState = {
    pageHidden: document.visibilityState === "hidden",
    contextLost: false
  };
  const mobilePerfGuard = {
    emergency: ultraLowEndMobile,
    lowFpsHits: 0
  };
  let starGeometry = null;
  let dustPoints = null;
  let asteroidPoints = null;
  const simClock = createTimeSystem();
  simClock.setDaysSinceJ2000Tt(0);
  const ephemeris = createEphemerisEngine({ AU, DEG, defaultPreset: "precise" });
  const jplEphemeris = createJplEphemerisEngine({ AU, DEG });

  const floatingOrigin = {
    enabled: true,
    threshold: AU * 18,
    offset: new THREE.Vector3()
  };
  const previousWorldPosMap = new Map();
  const velocityMap = new Map();
  const moonDefById = new Map(moons.map((m) => [m.id, m]));
  const bodyDefById = new Map(bodies.map((b) => [b.id, b]));
  const cometDefById = new Map(comets.map((c) => [c.id, c]));
  const flightComputer = {
    mode: "off",
    targetId: "sun",
    lockStrength: 0.16,
    vectorLead: 36
  };
  const mouseContext = {
    open: false,
    pointerDown: false,
    moved: 0,
    startX: 0,
    startY: 0,
    targetId: "sun",
    suppressClick: false
  };
  const validationCheckpoints = {
    j2000: {
      key: "j2000",
      label: "J2000 Epoch",
      utcIso: "2000-01-01T11:58:55.816Z",
      focusId: "earth",
      note: "Reference epoch used by modern ephemerides."
    },
    apollo11: {
      key: "apollo11",
      label: "Apollo 11 Landing",
      utcIso: "1969-07-20T20:17:40Z",
      focusId: "moon",
      note: "First human lunar landing."
    },
    cassini_soi: {
      key: "cassini_soi",
      label: "Cassini SOI",
      utcIso: "2004-07-01T01:12:00Z",
      focusId: "saturn",
      note: "Cassini Saturn Orbit Insertion."
    },
    new_horizons_pluto: {
      key: "new_horizons_pluto",
      label: "New Horizons Pluto Flyby",
      utcIso: "2015-07-14T11:49:00Z",
      focusId: "pluto",
      note: "Closest approach to Pluto."
    },
    europa_clipper_launch: {
      key: "europa_clipper_launch",
      label: "Europa Clipper Launch",
      utcIso: "2024-10-14T16:00:00Z",
      focusId: "jupiter",
      note: "Recent mission era checkpoint."
    }
  };
  const FLIGHT_MODE_LABEL = AR_FLIGHT_MODE_LABEL;
  let perfFrameCounter = 0;
  const toJulianDateUtc = (utcIso) => (Date.parse(utcIso) / 86400000) + 2440587.5;

  const getSimDaysTt = () => simClock.getDaysSinceJ2000Tt();

  const syncTouchUiMode = () => {
    const isTouchLike = (
      !!coarsePointerQuery?.matches
      || (("ontouchstart" in window) && /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(userAgent))
    );
    document.body.classList.toggle("touch-ui", isTouchLike || forceMobileProfile);
    document.body.classList.toggle("mobile-simple", isTouchLike || mobileLiteMode);
    document.body.classList.toggle("mobile-profile", mobileLiteMode);
  };

  function getPixelRatioCap(quality) {
    if (mobileLiteMode) {
      if (isGalaxyF13 || ultraLowEndMobile) {
        if (quality === "high") return 0.76;
        if (quality === "balanced") return 0.68;
        if (quality === "low") return 0.60;
        return 0.68;
      }
      if (quality === "high") return lowEndMobile ? 0.82 : (midRangeMobile ? 1.05 : 1.25);
      if (quality === "balanced") return lowEndMobile ? 0.74 : (midRangeMobile ? 0.92 : 1.10);
      if (quality === "low") return lowEndMobile ? 0.66 : 0.82;
      return lowEndMobile ? 0.72 : (midRangeMobile ? 0.92 : 1.12);
    }
    if (isBudgetPc) {
      if (quality === "low") return 1.0;
      if (quality === "high" || quality === "ultra") return 1.5;
      return 1.25;
    }
    if (quality === "low") return 1.15;
    if (quality === "balanced") return 1.7;
    if (quality === "high") return 2.5;
    return 2.0;
  }

  const hash01 = (a, b, seed = 0) => {
    let h = (
      Math.imul(a + seed * 17 + 1, 374761393)
      ^ Math.imul(b + seed * 31 + 7, 668265263)
      ^ Math.imul(seed + 13, 2246822519)
    ) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const getStarColorFromBv = (bv, out = new THREE.Color()) => {
    const value = THREE.MathUtils.clamp(bv, STAR_COLOR_STOPS[0].bv, STAR_COLOR_STOPS[STAR_COLOR_STOPS.length - 1].bv);
    for (let i = 1; i < STAR_COLOR_STOPS.length; i += 1) {
      const prev = STAR_COLOR_STOPS[i - 1];
      const next = STAR_COLOR_STOPS[i];
      if (value <= next.bv) {
        const t = THREE.MathUtils.clamp((value - prev.bv) / Math.max(0.0001, next.bv - prev.bv), 0, 1);
        return out.setHex(prev.color).lerp(TMP_COLOR.setHex(next.color), t);
      }
    }
    return out.setHex(STAR_COLOR_STOPS[STAR_COLOR_STOPS.length - 1].color);
  };

  const getDirectionFromRaDec = (raDeg, decDeg, out = new THREE.Vector3()) => {
    const ra = raDeg * DEG;
    const dec = decDeg * DEG;
    const cosDec = Math.cos(dec);
    out.set(
      cosDec * Math.cos(ra),
      Math.sin(dec),
      cosDec * Math.sin(ra)
    );
    return out.normalize();
  };

  const getSolarActivityFactor = (simDays, sunClimate) => {
    const cycleDays = 11 * 365.25;
    const cyclePhase = (simDays % cycleDays) / cycleDays;
    const cycleWave = 0.5 + 0.5 * Math.sin(cyclePhase * Math.PI * 2 - 0.7);
    const windNorm = THREE.MathUtils.clamp((sunClimate?.windKmh || 0) / 7600, 0, 1.8);
    const pulse = 0.5 + 0.5 * Math.sin(simDays * 0.91 + 1.4);
    return THREE.MathUtils.clamp(0.24 + cycleWave * 0.48 + windNorm * 0.32 + pulse * 0.09, 0, 1.5);
  };

  const terrainRuntime = new Map();
  const bodyVisualRuntime = new Map();
  const getPreferredTextureTier = () => {
    if (mobileLiteMode) {
      return lowEndMobile ? "mobile" : "medium";
    }
    if (appSettings?.quality === "low") return "mobile";
    if (appSettings?.quality === "balanced" || isBudgetPc) return "medium";
    return "hd";
  };
  const texturePath = (name, tier = getPreferredTextureTier()) => {
    if (tier === "mobile") return `assets/textures/mobile/${name}.webp`;
    if (tier === "medium") return `assets/textures/medium/${name}.webp`;
    return `assets/textures/${name}.jpg`;
  };
  const BRIGHT_STAR_CATALOG = [
    { name: "Sirius", ra: 101.287, dec: -16.716, mag: -1.46, bv: 0.0 },
    { name: "Canopus", ra: 95.987, dec: -52.696, mag: -0.74, bv: 0.15 },
    { name: "Arcturus", ra: 213.915, dec: 19.182, mag: -0.05, bv: 1.23 },
    { name: "Vega", ra: 279.234, dec: 38.783, mag: 0.03, bv: 0.0 },
    { name: "Capella", ra: 79.172, dec: 45.998, mag: 0.08, bv: 0.8 },
    { name: "Rigel", ra: 78.634, dec: -8.202, mag: 0.13, bv: -0.03 },
    { name: "Procyon", ra: 114.825, dec: 5.225, mag: 0.38, bv: 0.42 },
    { name: "Achernar", ra: 24.428, dec: -57.236, mag: 0.46, bv: -0.16 },
    { name: "Betelgeuse", ra: 88.793, dec: 7.407, mag: 0.5, bv: 1.85 },
    { name: "Hadar", ra: 210.955, dec: -60.373, mag: 0.61, bv: -0.23 },
    { name: "Altair", ra: 297.695, dec: 8.868, mag: 0.76, bv: 0.22 },
    { name: "Acrux", ra: 186.65, dec: -63.099, mag: 0.76, bv: -0.24 },
    { name: "Aldebaran", ra: 68.98, dec: 16.509, mag: 0.87, bv: 1.54 },
    { name: "Spica", ra: 201.298, dec: -11.161, mag: 0.98, bv: -0.23 },
    { name: "Antares", ra: 247.351, dec: -26.432, mag: 1.06, bv: 1.83 },
    { name: "Pollux", ra: 116.329, dec: 28.026, mag: 1.14, bv: 1.0 },
    { name: "Fomalhaut", ra: 344.412, dec: -29.622, mag: 1.16, bv: 0.09 },
    { name: "Deneb", ra: 310.358, dec: 45.28, mag: 1.25, bv: 0.09 },
    { name: "Regulus", ra: 152.093, dec: 11.967, mag: 1.35, bv: -0.11 },
    { name: "Adhara", ra: 104.656, dec: -28.972, mag: 1.5, bv: -0.23 },
    { name: "Shaula", ra: 263.402, dec: -37.103, mag: 1.62, bv: -0.22 },
    { name: "Bellatrix", ra: 81.283, dec: 6.35, mag: 1.64, bv: -0.21 },
    { name: "Elnath", ra: 81.572, dec: 28.607, mag: 1.65, bv: -0.13 },
    { name: "Miaplacidus", ra: 138.301, dec: -69.717, mag: 1.67, bv: -0.08 },
    { name: "Alnilam", ra: 84.053, dec: -1.202, mag: 1.69, bv: -0.19 },
    { name: "Alnair", ra: 332.058, dec: -46.961, mag: 1.74, bv: -0.03 },
    { name: "Alioth", ra: 193.507, dec: 55.959, mag: 1.76, bv: 0.0 },
    { name: "Alnitak", ra: 85.19, dec: -1.943, mag: 1.77, bv: -0.19 },
    { name: "Dubhe", ra: 165.932, dec: 61.751, mag: 1.79, bv: 1.07 },
    { name: "Mirfak", ra: 51.081, dec: 49.861, mag: 1.79, bv: 0.48 },
    { name: "Wezen", ra: 104.657, dec: -26.393, mag: 1.83, bv: 0.67 },
    { name: "Sargas", ra: 263.734, dec: -42.997, mag: 1.86, bv: 0.11 },
    { name: "Avior", ra: 125.628, dec: -59.51, mag: 1.86, bv: 1.47 },
    { name: "Alkaid", ra: 206.885, dec: 49.313, mag: 1.86, bv: -0.02 },
    { name: "Menkent", ra: 211.671, dec: -36.37, mag: 2.06, bv: 1.6 },
    { name: "Atria", ra: 252.166, dec: -69.027, mag: 1.91, bv: 1.44 },
    { name: "Peacock", ra: 309.392, dec: -56.735, mag: 1.94, bv: -0.16 },
    { name: "Alhena", ra: 99.428, dec: 16.399, mag: 1.93, bv: 0.0 },
    { name: "Mirzam", ra: 95.675, dec: -17.955, mag: 1.98, bv: -0.15 },
    { name: "Polaris", ra: 37.955, dec: 89.264, mag: 1.98, bv: 0.6 },
    { name: "Hamal", ra: 31.793, dec: 23.462, mag: 2.01, bv: 1.15 },
    { name: "Nunki", ra: 283.816, dec: -26.297, mag: 2.05, bv: -0.1 },
    { name: "Alpheratz", ra: 2.097, dec: 29.09, mag: 2.06, bv: -0.03 },
    { name: "Kochab", ra: 222.676, dec: 74.155, mag: 2.07, bv: 1.47 },
    { name: "Algol", ra: 47.043, dec: 40.956, mag: 2.12, bv: -0.04 },
    { name: "Algieba", ra: 154.993, dec: 19.842, mag: 2.14, bv: 1.13 },
    { name: "Rasalhague", ra: 263.733, dec: 12.56, mag: 2.07, bv: 0.15 },
    { name: "Denebola", ra: 177.266, dec: 14.572, mag: 2.14, bv: 0.09 },
    { name: "Caph", ra: 2.294, dec: 59.15, mag: 2.28, bv: 0.38 },
    { name: "Mimosa", ra: 191.93, dec: -59.688, mag: 1.25, bv: -0.24 },
    { name: "Castor", ra: 113.65, dec: 31.888, mag: 1.58, bv: 0.03 },
    { name: "Saiph", ra: 86.939, dec: -9.67, mag: 2.09, bv: -0.17 },
    { name: "Mintaka", ra: 83.002, dec: -0.299, mag: 2.23, bv: -0.22 },
    { name: "Alnath", ra: 81.573, dec: 28.607, mag: 1.65, bv: -0.13 },
    { name: "Menkalinan", ra: 89.882, dec: 44.947, mag: 1.9, bv: 0.03 },
    { name: "Mirach", ra: 17.433, dec: 35.62, mag: 2.06, bv: 1.58 },
    { name: "Almach", ra: 30.975, dec: 42.33, mag: 2.1, bv: 1.2 },
    { name: "Schedar", ra: 10.127, dec: 56.537, mag: 2.23, bv: 1.17 },
    { name: "Diphda", ra: 10.897, dec: -17.987, mag: 2.04, bv: 1.02 },
    { name: "Markab", ra: 346.19, dec: 15.205, mag: 2.49, bv: -0.04 },
    { name: "Scheat", ra: 345.944, dec: 28.083, mag: 2.42, bv: 1.67 },
    { name: "Enif", ra: 326.046, dec: 9.875, mag: 2.38, bv: 1.52 },
    { name: "Sadalmelik", ra: 331.446, dec: -0.32, mag: 2.95, bv: 0.98 },
    { name: "Sadalsuud", ra: 322.89, dec: -5.571, mag: 2.9, bv: 0.84 },
    { name: "Alderamin", ra: 319.645, dec: 62.586, mag: 2.44, bv: 0.22 },
    { name: "Sadr", ra: 305.557, dec: 40.257, mag: 2.2, bv: 0.67 },
    { name: "Albireo", ra: 292.68, dec: 27.96, mag: 3.08, bv: 1.13 },
    { name: "Gienah", ra: 183.951, dec: -17.542, mag: 2.59, bv: -0.11 },
    { name: "Mizar", ra: 200.981, dec: 54.925, mag: 2.23, bv: 0.02 },
    { name: "Merak", ra: 165.46, dec: 56.382, mag: 2.37, bv: -0.02 },
    { name: "Phecda", ra: 178.458, dec: 53.695, mag: 2.44, bv: 0.0 },
    { name: "Thuban", ra: 211.097, dec: 64.376, mag: 3.65, bv: -0.05 },
    { name: "Eltanin", ra: 269.152, dec: 51.489, mag: 2.23, bv: 1.52 },
    { name: "Rastaban", ra: 262.608, dec: 52.301, mag: 2.79, bv: 0.98 },
    { name: "Alphecca", ra: 233.672, dec: 26.715, mag: 2.23, bv: -0.02 },
    { name: "Zubenelgenubi", ra: 222.72, dec: -16.042, mag: 2.75, bv: 0.15 },
    { name: "Zubeneschamali", ra: 229.252, dec: -9.383, mag: 2.61, bv: -0.11 },
    { name: "Kornephoros", ra: 247.555, dec: 21.49, mag: 2.77, bv: 0.94 },
    { name: "Rasalgethi", ra: 258.662, dec: 14.39, mag: 3.48, bv: 1.44 },
    { name: "Sabik", ra: 257.594, dec: -15.725, mag: 2.43, bv: 0.06 },
    { name: "Kaus Australis", ra: 276.043, dec: -34.385, mag: 1.85, bv: -0.03 },
    { name: "Gacrux", ra: 187.791, dec: -57.113, mag: 1.63, bv: 1.59 },
    { name: "Izar", ra: 221.247, dec: 27.074, mag: 2.37, bv: 0.97 },
    { name: "Menkar", ra: 45.57, dec: 4.09, mag: 2.53, bv: 1.64 }
  ];
  const STAR_COLOR_STOPS = [
    { bv: -0.35, color: 0x9bbcff },
    { bv: 0.0, color: 0xc8dcff },
    { bv: 0.35, color: 0xf6f7ff },
    { bv: 0.8, color: 0xffefcf },
    { bv: 1.3, color: 0xffd2a1 },
    { bv: 2.0, color: 0xffad76 }
  ];


  function showRendererFallback(message) {
    setValidationStatus(`Validation: ${message}`, true);
    if (ui.stats) {
      ui.stats.innerHTML = `${message}<br />جرّب وضع الأمان عبر الرابط:<br /><code>?safe=1</code>`;
    }
    const warn = document.createElement("div");
    warn.style.position = "absolute";
    warn.style.inset = "16px";
    warn.style.display = "grid";
    warn.style.placeItems = "center";
    warn.style.textAlign = "center";
    warn.style.padding = "14px";
    warn.style.border = "1px solid rgba(255,176,176,.5)";
    warn.style.borderRadius = "12px";
    warn.style.background = "rgba(18,8,16,.84)";
    warn.style.color = "#ffd7d7";
    warn.style.font = '600 13px/1.9 "Cairo","Segoe UI",Tahoma,sans-serif';
    warn.innerHTML = `${message}<br />الهاتف لا يدعم تشغيل المحاكاة الحالية بشكل مستقر.`;
    ui.viewportRoot?.appendChild(warn);
  }

  if (!hasWebGLSupport) {
    showRendererFallback("WebGL غير متاح على هذا الجهاز");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: ui.canvas,
      antialias: PERF.antialias,
      alpha: !mobileLiteMode,
      powerPreference: PERF.powerPreference
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("WebGL renderer init failed:", error);
    showRendererFallback("تعذّر تهيئة محرك الرسوم");
    return;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = !mobileLiteMode;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getPixelRatioCap(appSettings.quality)));
  if (!detectedGpuRenderer) {
    try {
      const glCtx = renderer.getContext();
      const dbg = glCtx?.getExtension("WEBGL_debug_renderer_info");
      if (dbg) detectedGpuRenderer = String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
    } catch {
      detectedGpuRenderer = "";
    }
  }
  if (!mobileLiteMode && detectedGpuRenderer) {
    const isWeakDesktopGpu = /Intel.*(HD|UHD)\s*Graphics|SwiftShader|llvmpipe|Microsoft Basic Render/i.test(detectedGpuRenderer)
      && !/Iris\s*Xe|Arc/i.test(detectedGpuRenderer);
    if (isWeakDesktopGpu) {
      isBudgetPc = true;
      renderer.shadowMap.enabled = false;
    }
  }

  const scene = new THREE.Scene();
  
  // Terrain LOD integration
  const terrainGroup = new THREE.Group();
  scene.add(terrainGroup);
  const activeTerrainMeshes = new Map();
  const terrainMaterials = new Map();

  const SPACE_BG_COLOR = new THREE.Color(0x02060f);
  const TMP_COLOR = new THREE.Color();
  const TMP_COLOR_B = new THREE.Color();
  scene.background = SPACE_BG_COLOR.clone();
  scene.fog = new THREE.FogExp2(0x01040a, 0.00042);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 9000);
  camera.position.set(0, 74, 190);
  scene.add(camera);
  const surfaceTransition = createSurfaceTransitionManager({
    camera,
    terrainLodController,
    terrainEngine,
    approachInner: 0.4,
    approachOuter: 16,
    velocityInfluence: 0.002,
    smoothing: 0.14
  });
  const reentryPlasma = createReentryPlasmaEngine(THREE, camera);

  const landingBeaconGroup = new THREE.Group();
  const beaconSpire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.002, 0.24, 10),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.88 })
  );
  beaconSpire.position.y = 0.13;
  const beaconRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  });
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.082, 24), beaconRingMat);
  beaconRing.rotation.x = -Math.PI * 0.5;
  beaconRing.position.y = 0.008;
  landingBeaconGroup.add(beaconSpire, beaconRing);
  landingBeaconGroup.visible = false;
  scene.add(landingBeaconGroup);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 18;
  controls.maxDistance = 7000;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN
  };
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN
  };

  const root = new THREE.Group();
  const groups = {
    stars: new THREE.Group(),
    orbits: new THREE.Group(),
    innerOrbits: new THREE.Group(),
    dust: new THREE.Group(),
    asteroids: new THREE.Group(),
    comets: new THREE.Group(),
    labels: new THREE.Group(),
    tech: new THREE.Group()
  };
  root.add(groups.orbits, groups.innerOrbits, groups.dust, groups.asteroids, groups.comets, groups.tech, groups.labels);
  scene.add(root, groups.stars);
  const ambientLight = new THREE.AmbientLight(0x7ca5e3, 0.26);
  const hemisphereLight = new THREE.HemisphereLight(0x9dc1ff, 0x060b19, 0.3);
  scene.add(ambientLight, hemisphereLight);
  const surfaceSunLight = new THREE.DirectionalLight(0xfff1d2, 0);
  surfaceSunLight.castShadow = false;
  surfaceSunLight.shadow.mapSize.set(1024, 1024);
  surfaceSunLight.shadow.bias = -0.0005;
  const surfaceRimLight = new THREE.DirectionalLight(0x8db8ff, 0);
  surfaceSunLight.position.set(0, 0, 1);
  surfaceRimLight.position.set(0, 0, -1);
  const evaHeadlamp = new THREE.SpotLight(0xfff4e0, 0, 2, Math.PI / 4.2, 0.65, 1.15);
  evaHeadlamp.castShadow = false;
  scene.add(surfaceSunLight, surfaceSunLight.target, surfaceRimLight, surfaceRimLight.target, evaHeadlamp, evaHeadlamp.target);
  const evaCharacter = createEvaCharacterController(THREE, scene);
  const roverCtrl = createRoverController(THREE, scene);
  const surfaceTracks = createSurfaceTracksController(THREE, scene, { maxMarks: mobileLiteMode ? 32 : 72 });
  const laserPositions = new Float32Array(6);
  const laserBeamGeo = new THREE.BufferGeometry();
  laserBeamGeo.setAttribute("position", new THREE.BufferAttribute(laserPositions, 3));
  const laserBeamMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.92, depthTest: false });
  const laserBeamLine = new THREE.Line(laserBeamGeo, laserBeamMat);
  laserBeamLine.frustumCulled = false;
  laserBeamLine.renderOrder = 14;
  const laserImpactDot = new THREE.Mesh(
    new THREE.SphereGeometry(1, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, depthTest: false })
  );
  laserImpactDot.frustumCulled = false;
  laserImpactDot.renderOrder = 15;
  const laserBeamState = { timer: 0, duration: 0.65, start: new THREE.Vector3(), end: new THREE.Vector3(), impactRadius: 0.004 };
  const laserBeamGroup = new THREE.Group();
  laserBeamGroup.visible = false;
  laserBeamGroup.add(laserBeamLine, laserImpactDot);
  scene.add(laserBeamGroup);
  const triggerSpectrometerLaser = (startWorld, hitWorld, worldRadius = 1) => {
    if (!startWorld || !hitWorld) return;
    laserBeamState.start.copy(startWorld);
    laserBeamState.end.copy(hitWorld);
    laserBeamState.duration = 0.65;
    laserBeamState.timer = 0.65;
    laserBeamState.impactRadius = THREE.MathUtils.clamp(worldRadius * 0.0028, 0.0014, 0.014);
    laserBeamGroup.visible = true;
    laserPositions[0] = startWorld.x;
    laserPositions[1] = startWorld.y;
    laserPositions[2] = startWorld.z;
    laserPositions[3] = hitWorld.x;
    laserPositions[4] = hitWorld.y;
    laserPositions[5] = hitWorld.z;
    laserBeamGeo.attributes.position.needsUpdate = true;
    laserImpactDot.position.copy(hitWorld);
    laserImpactDot.scale.setScalar(laserBeamState.impactRadius);
  };
  const updateSpectrometerLaser = (dt = 0.016) => {
    if (!laserBeamGroup.visible || laserBeamState.timer <= 0) return;
    laserBeamState.timer = Math.max(0, laserBeamState.timer - dt);
    const alpha = THREE.MathUtils.clamp(laserBeamState.timer / Math.max(0.01, laserBeamState.duration), 0, 1);
    laserBeamMat.opacity = 0.2 + alpha * 0.78;
    laserImpactDot.material.opacity = 0.25 + alpha * 0.72;
    const pulse = laserBeamState.impactRadius * (0.75 + 0.55 * Math.sin((1 - alpha) * Math.PI));
    laserImpactDot.scale.setScalar(pulse);
    if (laserBeamState.timer <= 0) laserBeamGroup.visible = false;
  };
  const interstellarEngine = createInterstellarEngine(scene, camera, { mobileLiteMode, lowEndMobile });
  trajectoryViz = createOrbitalTrajectoryVisualizer(THREE, scene, 96);
  postProcessor = mobileLiteMode ? null : createPostProcessor(renderer, scene, camera);
  phenomenaShadowViz = createPhenomenaShadowVisuals(THREE, scene, 4);
  navRadar = createNavigationRadar(worldUi.navRadarCanvas);
  const sandboxExtras = createOrbitalSandboxExtras(THREE, scene, root, { AU });
  const gravityWellsCache = [];

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const loader = new THREE.TextureLoader();
  let suitBadgeRequested = false;
  const ensureSuitBadgeLoaded = () => {
    if (suitBadgeRequested) return;
    suitBadgeRequested = true;
    loader.load("./assets/astronomy-dz-badge.jpg", (badgeTex) => {
      if ("SRGBColorSpace" in THREE) badgeTex.colorSpace = THREE.SRGBColorSpace;
      badgeTex.needsUpdate = true;
      evaCharacter.setBadgeTexture(badgeTex);
      roverCtrl.setBadgeTexture(badgeTex);
    });
  };
  if (!mobileLiteMode) ensureSuitBadgeLoaded();
  const bodyMap = new Map();
  const moonMap = new Map();
  const entityMap = new Map();
  const clickable = [];
  const starTwinkle = [];
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();
  const tmpV5 = new THREE.Vector3();
  const tmpV6 = new THREE.Vector3();
  const tmpV7 = new THREE.Vector3();
  const tmpV8 = new THREE.Vector3();
  const tmpPosA = new THREE.Vector3();
  const tmpPosB = new THREE.Vector3();
  const tmpPosC = new THREE.Vector3();
  const tmpQ1 = new THREE.Quaternion();
  const navForward = new THREE.Vector3();
  const navRight = new THREE.Vector3();
  const navUp = new THREE.Vector3();
  const navMove = new THREE.Vector3();
  const traverseForward = new THREE.Vector3();
  const traverseEast = new THREE.Vector3();
  const traverseNorth = new THREE.Vector3();

  let sunMesh = null;
  let sunGlow = null;
  let sunPointLight = null;

  function applyRendererQualityFromSettings() {
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      getPixelRatioCap(appSettings.quality) * adaptiveQuality.pixelRatioScale
    );
    renderer.setPixelRatio(pixelRatio);
  }

  function applyGlobalAudioSettingsToUi() {
    const desiredMode = typeof appSettings.soundMode === "string" ? appSettings.soundMode : "realism";
    const hasMode = Array.from(ui.audioMode.options).some((option) => option.value === desiredMode);
    ui.audioMode.value = hasMode ? desiredMode : "realism";

    const volume = Number(appSettings.soundVolume);
    const safeVolume = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.45;
    ui.audioVolume.value = safeVolume.toFixed(2);
    ui.audioVolumeValue.textContent = `${Math.round(safeVolume * 100)}%`;

    const enabled = appSettings.soundMode !== "off" && appSettings.soundEnabled !== false;
    ui.audioEnable.checked = enabled;
  }

  function persistGlobalAudioSettings() {
    if (!appSettingsApi?.update) return;
    appSettings = appSettingsApi.update({
      soundMode: ui.audioMode.value,
      soundVolume: Number(ui.audioVolume.value),
      soundEnabled: ui.audioEnable.checked
    });
  }

  function handleGlobalSettingsChange(nextSettings = null) {
    appSettings = nextSettings || (appSettingsApi?.load ? appSettingsApi.load() : appSettings);
    applyAdaptiveTier(adaptiveQuality.tier);
    applyGlobalAudioSettingsToUi();

    const shouldEnableAudio = ui.audioEnable.checked && ui.audioMode.value !== "off";
    if (!shouldEnableAudio && audio.enabled) setAudioEnabled(false);
    if (shouldEnableAudio) updateAudioFromSimulation();
  }

  const applyAdaptiveTier = (tier) => {
    const baseProfile = ADAPTIVE_QUALITY_PROFILES[tier] || ADAPTIVE_QUALITY_PROFILES.high;
    let profile = baseProfile;
    if (mobileLiteMode) {
      const mobileProfiles = lowEndMobile
        ? {
            high: { pixel: isGalaxyF13 ? 0.90 : 0.82, star: isGalaxyF13 ? 0.34 : 0.58, weather: 0.18, audioTick: 0.28, hideDust: true, hideLabels: true, hideTech: true },
            balanced: { pixel: isGalaxyF13 ? 0.82 : 0.72, star: isGalaxyF13 ? 0.28 : 0.46, weather: 0.12, audioTick: 0.34, hideDust: true, hideLabels: true, hideTech: true },
            eco: { pixel: isGalaxyF13 ? 0.72 : 0.62, star: isGalaxyF13 ? 0.18 : 0.34, weather: 0, audioTick: 0.42, hideDust: true, hideLabels: true, hideTech: true }
          }
        : {
            high: { pixel: flagshipMobile ? 1.0 : 0.92, star: flagshipMobile ? 0.96 : 0.8, weather: flagshipMobile ? 0.82 : 0.56, audioTick: flagshipMobile ? 0.16 : 0.24, hideDust: false, hideLabels: false, hideTech: false },
            balanced: { pixel: flagshipMobile ? 0.88 : 0.82, star: flagshipMobile ? 0.78 : 0.66, weather: flagshipMobile ? 0.6 : 0.42, audioTick: 0.26, hideDust: midRangeMobile, hideLabels: false, hideTech: midRangeMobile },
            eco: { pixel: 0.74, star: 0.5, weather: 0.28, audioTick: 0.32, hideDust: true, hideLabels: true, hideTech: true }
          };
      profile = mobileProfiles[tier] || mobileProfiles.balanced;
      if (mobilePerfGuard.emergency) {
        profile = {
          ...profile,
          pixel: Math.min(profile.pixel, lowEndMobile ? (isGalaxyF13 ? 0.82 : 0.6) : 0.7),
          star: Math.min(profile.star, isGalaxyF13 ? 0.18 : 0.32),
          weather: 0,
          audioTick: Math.max(profile.audioTick, 0.42),
          hideDust: true,
          hideLabels: true,
          hideTech: true
        };
      }
    }
    adaptiveQuality.tier = tier;
    adaptiveQuality.pixelRatioScale = profile.pixel;
    adaptiveQuality.starDrawRatio = profile.star;
    adaptiveQuality.weatherScale = profile.weather;
    adaptiveQuality.audioUpdateInterval = profile.audioTick;
    adaptiveQuality.hideDust = profile.hideDust;
    adaptiveQuality.hideLabels = profile.hideLabels;
    adaptiveQuality.hideTech = profile.hideTech;
    if (adaptiveQuality.weatherScale <= 0.01 && surface.weather) {
      const { points } = surface.weather;
      if (points && points.parent) points.parent.remove(points);
      points?.geometry?.dispose();
      points?.material?.dispose();
      surface.weather = null;
    }

    applyRendererQualityFromSettings();
    if (postProcessor) {
      const enableBloom = !mobileLiteMode && tier === "high" && !surface.active;
      postProcessor.setEnabled(enableBloom);
      const r = ui.canvas.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) postProcessor.resize(r.width, r.height);
    }
    if (starGeometry) {
      const minStars = mobileLiteMode
        ? (ultraLowEndMobile ? 120 : (lowEndMobile ? 180 : 260))
        : 400;
      const drawCount = Math.max(minStars, Math.floor(STAR_COUNT * adaptiveQuality.starDrawRatio));
      starGeometry.setDrawRange(0, drawCount);
    }
    if (dustPoints?.material) {
      dustPoints.material.opacity = adaptiveQuality.hideDust ? 0.12 : 0.26;
    }
    if (asteroidPoints?.material) {
      asteroidPoints.material.opacity = adaptiveQuality.hideDust ? 0.44 : 0.74;
    }
  };

  const updateAdaptiveQuality = (dt) => {
    adaptiveQuality.fpsSampleSec += dt;
    adaptiveQuality.fpsSampleFrames += 1;
    if (adaptiveQuality.fpsSampleSec < 2) return;
    const sampledFps = adaptiveQuality.fpsSampleFrames / adaptiveQuality.fpsSampleSec;
    adaptiveQuality.fpsSampleSec = 0;
    adaptiveQuality.fpsSampleFrames = 0;
    if (mobileLiteMode) {
      const lowFpsFloor = ultraLowEndMobile ? 18 : (lowEndMobile ? 21 : 26);
      if (sampledFps < lowFpsFloor) {
        mobilePerfGuard.lowFpsHits += 1;
      } else {
        mobilePerfGuard.lowFpsHits = Math.max(0, mobilePerfGuard.lowFpsHits - 1);
      }
      if (!mobilePerfGuard.emergency && mobilePerfGuard.lowFpsHits >= 2) {
        mobilePerfGuard.emergency = true;
        settings.showAsteroids = false;
        settings.showComets = false;
        settings.showDust = false;
        settings.showTech = false;
        settings.showLabels = false;
        ui.showAsteroids.checked = false;
        ui.showComets.checked = false;
        ui.showDust.checked = false;
        ui.showTech.checked = false;
        ui.showLabels.checked = false;
        if (surface.weather) {
          const { points } = surface.weather;
          if (points && points.parent) points.parent.remove(points);
          points?.geometry?.dispose();
          points?.material?.dispose();
          surface.weather = null;
        }
        setValidationStatus("وضع الأمان للهاتف: مفعل", true);
        applyAdaptiveTier("eco");
        return;
      }
      if (mobilePerfGuard.emergency) {
        if (adaptiveQuality.tier !== "eco") applyAdaptiveTier("eco");
        return;
      }
    }

    const nextTier = pickAdaptiveTier({
      mobileHint: adaptiveQuality.mobileHint,
      mobileTier,
      sampledFps,
      currentTier: adaptiveQuality.tier
    });
    if (nextTier !== adaptiveQuality.tier) applyAdaptiveTier(nextTier);
  };

  function getMotionScale() {
    if (appSettingsApi?.motionScale) return appSettingsApi.motionScale(appSettings.motion);
    if (appSettings.motion === "reduced") return 0.6;
    if (appSettings.motion === "minimal") return 0.25;
    return 1;
  }

  const downscaleTextureForDevice = (tex, maxW) => {
    const img = tex?.image;
    const srcW = img?.videoWidth || img?.naturalWidth || img?.width || 0;
    const srcH = img?.videoHeight || img?.naturalHeight || img?.height || 0;
    if (!img || srcW <= 0 || srcH <= 0 || srcW <= maxW) return tex;
    const scale = maxW / srcW;
    const outW = Math.max(256, Math.round(srcW * scale));
    const outH = Math.max(128, Math.round(srcH * scale));
    const downCanvas = document.createElement("canvas");
    downCanvas.width = outW;
    downCanvas.height = outH;
    const ctx = downCanvas.getContext("2d");
    if (!ctx) return tex;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, outW, outH);
    const scaled = new THREE.CanvasTexture(downCanvas);
    scaled.colorSpace = THREE.SRGBColorSpace;
    scaled.generateMipmaps = tex.generateMipmaps;
    scaled.minFilter = tex.minFilter;
    scaled.magFilter = tex.magFilter;
    scaled.anisotropy = tex.anisotropy;
    scaled.wrapS = tex.wrapS;
    scaled.wrapT = tex.wrapT;
    scaled.needsUpdate = true;
    tex.dispose();
    return scaled;
  };

  const texCacheMap = new Map();
  const texPendingMap = new Map();

  const loadTex = (name) => {
    if (!name) return Promise.resolve(null);
    if (texCacheMap.has(name)) return Promise.resolve(texCacheMap.get(name));
    if (texPendingMap.has(name)) return texPendingMap.get(name);
    const tier = getPreferredTextureTier();
    const primaryUrl = texturePath(name, tier);
    const fallbackUrl = texturePath(name, "hd");
    const handleLoadedTex = (tex, resolve) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      if (lowEndMobile) {
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 1;
      } else {
        tex.anisotropy = Math.min(PERF.maxAnisotropy, renderer.capabilities.getMaxAnisotropy());
      }
      const maxGpuTexSize = Math.max(1024, renderer.capabilities.maxTextureSize || 4096);
      const maxW = mobileLiteMode
        ? Math.min(
          maxGpuTexSize,
          (HIGH_PRIORITY_MOBILE_RELIEF.has(name) || name === "sun")
            ? (ultraLowEndMobile ? 1024 : (lowEndMobile ? 1536 : 2048))
            : (ultraLowEndMobile ? 768 : (lowEndMobile ? 1024 : 1536))
        )
        : maxGpuTexSize;
      const finalTex = downscaleTextureForDevice(tex, maxW);
      texCacheMap.set(name, finalTex);
      texPendingMap.delete(name);
      resolve(finalTex);
    };
    const p = new Promise((resolve) => {
      loader.load(
        primaryUrl,
        (tex) => handleLoadedTex(tex, resolve),
        undefined,
        () => {
          if (primaryUrl !== fallbackUrl) {
            loader.load(
              fallbackUrl,
              (tex) => handleLoadedTex(tex, resolve),
              undefined,
              () => {
                texPendingMap.delete(name);
                resolve(null);
              }
            );
            return;
          }
          texPendingMap.delete(name);
          resolve(null);
        }
      );
    });
    texPendingMap.set(name, p);
    return p;
  };

  // Localized relief accents to make iconic formations readable at landing scale.
  const LANDMARK_RELIEF_PRESETS = {
    mercury: [{ lat: 30, lon: 160, size: 16, amp: -0.16 }],
    venus: [{ lat: 66, lon: 4, size: 13, amp: 0.14 }],
    earth: [
      { lat: 28, lon: 86, size: 12, amp: 0.13 },
      { lat: -25, lon: -70, size: 15, amp: 0.1 },
      { lat: 64, lon: -42, size: 18, amp: 0.08 },
      { lat: 11, lon: 142, size: 11, amp: -0.14 }
    ],
    mars: [
      { lat: 18.5, lon: -133.8, size: 12, amp: 0.32 }, // Olympus Mons
      { lat: -14, lon: -59, size: 23, amp: -0.26, stretch: 2.9, angleDeg: -13 } // Valles Marineris
    ],
    moon: [{ lat: -53, lon: 169, size: 20, amp: -0.2 }],
    titan: [{ lat: -15, lon: 180, size: 20, amp: 0.08, stretch: 2.5 }],
    pluto: [{ lat: 20, lon: 180, size: 18, amp: -0.16 }],
    triton: [{ lat: -50, lon: 110, size: 15, amp: 0.08 }]
  };
  const fallbackLandmarkCache = new Map();

  const wrapLonDelta = (a, b) => {
    let d = a - b;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  };

  const getLandmarkReliefDelta = (id, latDeg, lonDeg) => {
    let marks = LANDMARK_RELIEF_PRESETS[id];
    if (!marks?.length) {
      const geo = geoProfiles[id];
      if (!geo?.solid) return 0;
      if (!fallbackLandmarkCache.has(id)) {
        const hash = Array.from(id).reduce((acc, ch) => ((acc * 131) + ch.charCodeAt(0)) >>> 0, 17);
        const lat = ((hash % 140) - 70);
        const lon = (((hash * 53) % 360) - 180);
        const size = 10 + ((hash >> 3) % 10);
        const amp = ((hash & 1) === 0 ? 1 : -1) * (0.08 + ((hash >> 5) % 5) * 0.02);
        fallbackLandmarkCache.set(id, [{ lat, lon, size, amp }]);
      }
      marks = fallbackLandmarkCache.get(id);
    }
    if (!marks?.length) return 0;
    const latCos = Math.max(0.22, Math.cos(latDeg * DEG));
    let delta = 0;
    for (const mark of marks) {
      const size = Math.max(2, mark.size || 10);
      const dLon = wrapLonDelta(lonDeg, mark.lon) * latCos;
      const dLat = latDeg - mark.lat;
      let nx = dLon / size;
      let ny = dLat / size;
      if (mark.angleDeg) {
        const a = mark.angleDeg * DEG;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const rx = nx * c - ny * s;
        const ry = nx * s + ny * c;
        nx = rx;
        ny = ry;
      }
      const stretch = Math.max(0.25, mark.stretch || 1);
      const r2 = (nx / stretch) * (nx / stretch) + ny * ny;
      delta += (mark.amp || 0) * Math.exp(-r2 * 2.4);
    }
    return delta;
  };

  const makeReliefFromTexture = (mapTex, id) => {
    if (!mapTex?.image) return null;
    const profile = geoProfiles[id];
    if (!profile) return null;

    const srcW = mapTex.image.width || 0;
    const srcH = mapTex.image.height || 0;
    if (srcW < 8 || srcH < 8) return null;

    const solid = profile.solid;
    const outW = solid ? PERF.reliefSolidW : PERF.reliefGasW;
    const outH = solid ? PERF.reliefSolidH : PERF.reliefGasH;

    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = outW;
    srcCanvas.height = outH;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    srcCtx.drawImage(mapTex.image, 0, 0, outW, outH);
    const src = srcCtx.getImageData(0, 0, outW, outH);
    const px = src.data;

    const luma = new Float32Array(outW * outH);
    for (let i = 0, p = 0; i < luma.length; i += 1, p += 4) {
      luma[i] = (px[p] * 0.2126 + px[p + 1] * 0.7152 + px[p + 2] * 0.0722) / 255;
    }

    const outCanvas = document.createElement("canvas");
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext("2d");
    const out = outCtx.createImageData(outW, outH);
    const outPx = out.data;
    const sampler = new Float32Array(outW * outH);

    for (let y = 0; y < outH; y += 1) {
      const yn = y > 0 ? y - 1 : y;
      const ys = y < outH - 1 ? y + 1 : y;
      const vNorm = outH > 1 ? y / (outH - 1) : 0;
      const latDeg = 90 - vNorm * 180;
      for (let x = 0; x < outW; x += 1) {
        const xl = x > 0 ? x - 1 : outW - 1;
        const xr = x < outW - 1 ? x + 1 : 0;
        const uNorm = outW > 1 ? x / (outW - 1) : 0;
        const lonDeg = uNorm * 360 - 180;
        const i = y * outW + x;
        const c = luma[i];
        const n = luma[yn * outW + x];
        const s = luma[ys * outW + x];
        const w = luma[y * outW + xl];
        const e = luma[y * outW + xr];
        const localVar = Math.abs(c - n) + Math.abs(c - s) + Math.abs(c - w) + Math.abs(c - e);
        let h;
        if (solid) {
          if (id === "mars") {
            // Mars MOLA-anchored heightmap: real crustal dichotomy + Tharsis/Olympus/Valles/Hellas + edge gradients (no albedo inversion or fake sine macro)
            const topoKm = sampleTopographicElevationKm("mars", latDeg, lonDeg, 3389.5);
            const molaNorm = THREE.MathUtils.clamp((topoKm + 8.5) / 30.5, 0, 1);
            h = THREE.MathUtils.clamp(molaNorm * 0.78 + localVar * 0.62 + c * 0.08, 0, 1);
          } else {
            const landmark = getLandmarkReliefDelta(id, latDeg, lonDeg);
            const topoKm = geoProfiles[id]?.radiusKm
              ? sampleTopographicElevationKm(id, latDeg, lonDeg, geoProfiles[id].radiusKm)
              : 0;
            const topoBias = THREE.MathUtils.clamp(topoKm / Math.max(2, profile.reliefKm || 10), -0.35, 0.35);
            h = THREE.MathUtils.clamp(c * 0.52 + localVar * 0.85 + landmark + topoBias, 0, 1);
          }
        } else {
          // Gas giants: derive subtle cloud-top undulation from band gradients.
          const band = Math.abs(n - s) * 1.2 + Math.abs(w - e) * 0.4;
          const macro = Math.sin(vNorm * Math.PI * 9.2 + uNorm * Math.PI * 2.1) * 0.018;
          h = THREE.MathUtils.clamp(c * 0.68 + band * 0.46 + macro, 0, 1);
        }
        sampler[i] = h;
        const v = Math.round(h * 255);
        const p = i * 4;
        outPx[p] = v;
        outPx[p + 1] = v;
        outPx[p + 2] = v;
        outPx[p + 3] = 255;
      }
    }
    outCtx.putImageData(out, 0, 0);

    const normalCanvas = document.createElement("canvas");
    normalCanvas.width = outW;
    normalCanvas.height = outH;
    const normalCtx = normalCanvas.getContext("2d");
    const normalImage = normalCtx.createImageData(outW, outH);
    const normalPx = normalImage.data;
    const normalStrength = solid ? 6.2 : 2.4;
    for (let y = 0; y < outH; y += 1) {
      const yn = y > 0 ? y - 1 : y;
      const ys = y < outH - 1 ? y + 1 : y;
      for (let x = 0; x < outW; x += 1) {
        const xl = x > 0 ? x - 1 : outW - 1;
        const xr = x < outW - 1 ? x + 1 : 0;
        const i = y * outW + x;
        const hL = sampler[y * outW + xl];
        const hR = sampler[y * outW + xr];
        const hN = sampler[yn * outW + x];
        const hS = sampler[ys * outW + x];
        const nx = -(hR - hL) * normalStrength;
        const ny = -(hS - hN) * normalStrength;
        const nz = 1;
        const invLen = 1 / Math.hypot(nx, ny, nz);
        const p = i * 4;
        normalPx[p] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
        normalPx[p + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
        normalPx[p + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
        normalPx[p + 3] = 255;
      }
    }
    normalCtx.putImageData(normalImage, 0, 0);

    const reliefTex = new THREE.CanvasTexture(outCanvas);
    reliefTex.colorSpace = THREE.NoColorSpace;
    reliefTex.anisotropy = Math.min(PERF.maxAnisotropy, renderer.capabilities.getMaxAnisotropy());
    reliefTex.minFilter = THREE.LinearMipmapLinearFilter;
    reliefTex.magFilter = THREE.LinearFilter;
    reliefTex.wrapS = THREE.RepeatWrapping;
    reliefTex.needsUpdate = true;

    const normalTex = new THREE.CanvasTexture(normalCanvas);
    normalTex.colorSpace = THREE.NoColorSpace;
    normalTex.anisotropy = Math.min(PERF.maxAnisotropy, renderer.capabilities.getMaxAnisotropy());
    normalTex.minFilter = THREE.LinearMipmapLinearFilter;
    normalTex.magFilter = THREE.LinearFilter;
    normalTex.wrapS = THREE.RepeatWrapping;
    normalTex.needsUpdate = true;
    return {
      texture: reliefTex,
      normalTexture: normalTex,
      sampler: { width: outW, height: outH, data: sampler },
      colorSampler: { width: outW, height: outH, data: px }
    };
  };

  const createMaskTextureFromCanvas = (canvas) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = Math.min(PERF.maxAnisotropy, renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  const ensureBodyVisualRecord = (id, hostMesh = null) => {
    const existing = bodyVisualRuntime.get(id) || {};
    if (hostMesh) existing.hostMesh = hostMesh;
    bodyVisualRuntime.set(id, existing);
    return existing;
  };

  // Build Earth-specific masks from the base albedo for water glint + cloud layer.
  const makeEarthDerivedMaps = (mapTex) => {
    if (!mapTex?.image) return null;
    const srcW = mapTex.image.width || 0;
    const srcH = mapTex.image.height || 0;
    if (srcW < 8 || srcH < 8) return null;

    const outW = mobileLiteMode
      ? PERF.earthMaskW
      : Math.max(PERF.earthMaskW, Math.min(PERF.earthMaskW * 2, srcW));
    const outH = mobileLiteMode
      ? PERF.earthMaskH
      : Math.max(PERF.earthMaskH, Math.min(PERF.earthMaskH * 2, srcH));
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = outW;
    srcCanvas.height = outH;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    if (!srcCtx) return null;
    srcCtx.drawImage(mapTex.image, 0, 0, outW, outH);
    const src = srcCtx.getImageData(0, 0, outW, outH).data;

    const roughCanvas = document.createElement("canvas");
    roughCanvas.width = outW;
    roughCanvas.height = outH;
    const roughCtx = roughCanvas.getContext("2d");
    if (!roughCtx) return null;
    const roughData = roughCtx.createImageData(outW, outH);

    const waterCanvas = document.createElement("canvas");
    waterCanvas.width = outW;
    waterCanvas.height = outH;
    const waterCtx = waterCanvas.getContext("2d");
    if (!waterCtx) return null;
    const waterData = waterCtx.createImageData(outW, outH);

    const cloudCanvas = document.createElement("canvas");
    cloudCanvas.width = outW;
    cloudCanvas.height = outH;
    const cloudCtx = cloudCanvas.getContext("2d");
    if (!cloudCtx) return null;
    const cloudData = cloudCtx.createImageData(outW, outH);

    const cityCanvas = document.createElement("canvas");
    cityCanvas.width = outW;
    cityCanvas.height = outH;
    const cityCtx = cityCanvas.getContext("2d");
    if (!cityCtx) return null;
    const cityData = cityCtx.createImageData(outW, outH);

    const roughPx = roughData.data;
    const waterPx = waterData.data;
    const cloudPx = cloudData.data;
    const cityPx = cityData.data;
    const waterMask = new Float32Array(outW * outH);
    const dryMask = new Float32Array(outW * outH);
    for (let i = 0, p = 0; p < src.length; i += 1, p += 4) {
      const r = src[p] / 255;
      const g = src[p + 1] / 255;
      const b = src[p + 2] / 255;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0.0001 ? (maxC - minC) / maxC : 0;
      const luma = r * 0.2126 + g * 0.7152 + b * 0.0722;

      const blueBias = b - Math.max(r, g * 0.98);
      let water = THREE.MathUtils.clamp(
        blueBias * 3.7 + (sat - 0.06) * 1.8 - Math.max(0, luma - 0.72) * 0.78,
        0,
        1
      );
      if (luma < 0.05) water = 0;
      waterMask[i] = water;
      dryMask[i] = THREE.MathUtils.clamp(
        (r - g) * 1.3 + (r - b) * 0.8 + Math.max(0, luma - 0.28) * 0.2 - sat * 0.45,
        0,
        1
      );

      const warmBias = r - b;
      let cloud = THREE.MathUtils.clamp(
        (luma - 0.62) * 2.2 + (0.22 - sat) * 1.4 - warmBias * 0.48,
        0,
        1
      );
      if (water > 0.72 && cloud < 0.2) cloud *= 0.25;

      const roughness = THREE.MathUtils.clamp(0.9 - water * 0.84, 0.04, 0.96);

      const roughByte = Math.round(roughness * 255);
      roughPx[p] = roughByte;
      roughPx[p + 1] = roughByte;
      roughPx[p + 2] = roughByte;
      roughPx[p + 3] = 255;

      const waterByte = Math.round(water * 255);
      waterPx[p] = waterByte;
      waterPx[p + 1] = waterByte;
      waterPx[p + 2] = waterByte;
      waterPx[p + 3] = 255;

      const cloudByte = Math.round(cloud * 255);
      cloudPx[p] = cloudByte;
      cloudPx[p + 1] = cloudByte;
      cloudPx[p + 2] = cloudByte;
      cloudPx[p + 3] = 255;
    }

    roughCtx.putImageData(roughData, 0, 0);
    waterCtx.putImageData(waterData, 0, 0);
    cloudCtx.putImageData(cloudData, 0, 0);

    for (let y = 0; y < outH; y += 1) {
      const yn = y > 0 ? y - 1 : y;
      const ys = y < outH - 1 ? y + 1 : y;
      const vNorm = outH > 1 ? y / (outH - 1) : 0;
      const absLat = Math.abs(90 - vNorm * 180);
      for (let x = 0; x < outW; x += 1) {
        const xl = x > 0 ? x - 1 : outW - 1;
        const xr = x < outW - 1 ? x + 1 : 0;
        const i = y * outW + x;
        const p = i * 4;
        const land = 1 - waterMask[i];
        if (land <= 0.1) {
          cityPx[p] = 0;
          cityPx[p + 1] = 0;
          cityPx[p + 2] = 0;
          cityPx[p + 3] = 255;
          continue;
        }

        const coast = THREE.MathUtils.clamp(
          Math.abs(
            (
              waterMask[y * outW + xl]
              + waterMask[y * outW + xr]
              + waterMask[yn * outW + x]
              + waterMask[ys * outW + x]
            ) * 0.25 - waterMask[i]
          ) * 3.2,
          0,
          1
        );
        const temperate = Math.exp(-((absLat - 32) * (absLat - 32)) / 540);
        const subtropic = Math.exp(-((absLat - 18) * (absLat - 18)) / 420);
        const polarPenalty = THREE.MathUtils.clamp((absLat - 62) / 22, 0, 1);
        const dryPenalty = dryMask[i] * 0.62;
        const n1 = hash01(x, y, 17);
        const n2 = hash01(x, y, 37);
        const cluster = Math.pow(n1, 4) * 1.15 + Math.pow(n2, 9) * 0.82;
        const infra = THREE.MathUtils.clamp(
          0.14 + temperate * 0.84 + subtropic * 0.22 + coast * 0.58 - dryPenalty - polarPenalty * 0.7,
          0,
          1.35
        );
        let city = THREE.MathUtils.clamp(land * infra * cluster * 1.45, 0, 1);
        city = Math.pow(city, 0.72);
        const cityByte = Math.round(city * 255);
        cityPx[p] = cityByte;
        cityPx[p + 1] = cityByte;
        cityPx[p + 2] = cityByte;
        cityPx[p + 3] = 255;
      }
    }
    cityCtx.putImageData(cityData, 0, 0);

    return {
      roughnessTexture: createMaskTextureFromCanvas(roughCanvas),
      waterMaskTexture: createMaskTextureFromCanvas(waterCanvas),
      cloudMaskTexture: createMaskTextureFromCanvas(cloudCanvas),
      cityLightsTexture: createMaskTextureFromCanvas(cityCanvas)
    };
  };

  const getOrbitalAtmosphereProfile = (id) => {
    const climate = climateProfiles[id];
    if (!climate) return null;
    const mode = getEnvMode(id);
    const pressure = Math.max(0, climate.pressureBar || 0);
    const hasAtmo = (
      pressure > 0.0005
      || mode === "gas_storm"
      || mode === "gas_ice_storm"
      || mode === "titan_haze"
      || mode === "rocky_dense"
      || mode === "rocky_sky"
      || mode === "rocky_dust"
    );
    if (!hasAtmo) return null;
    if (id === "earth") return null;

    if (mode === "gas_storm") {
      return { color: getAtmosphereTint(climate.kind), scale: 1.075, base: 0.2, day: 0.12, twilight: 0.16, night: 0.06, power: 2.15 };
    }
    if (mode === "gas_ice_storm") {
      return { color: getAtmosphereTint(climate.kind), scale: 1.072, base: 0.2, day: 0.1, twilight: 0.18, night: 0.06, power: 2.2 };
    }
    if (mode === "titan_haze") {
      return { color: getAtmosphereTint(climate.kind), scale: 1.05, base: 0.18, day: 0.1, twilight: 0.17, night: 0.07, power: 2.4 };
    }
    if (mode === "rocky_dense") {
      return { color: getAtmosphereTint(climate.kind), scale: 1.042, base: 0.14, day: 0.1, twilight: 0.15, night: 0.05, power: 2.55 };
    }
    if (mode === "rocky_dust") {
      return { color: getAtmosphereTint(climate.kind), scale: 1.024, base: 0.06, day: 0.06, twilight: 0.12, night: 0.03, power: 2.85 };
    }
    return { color: getAtmosphereTint(climate.kind), scale: 1.03, base: 0.08, day: 0.06, twilight: 0.11, night: 0.04, power: 2.75 };
  };

  const applyBodyOrbitalAtmosphereVisuals = (id, mesh) => {
    const atmoProfile = getOrbitalAtmosphereProfile(id);
    if (!atmoProfile || !mesh) return;
    const existingRecord = bodyVisualRuntime.get(id);
    if (existingRecord?.orbitalAtmosphereMesh) return;
    const radius = getEntityRadius(id);
    const segW = PERF.orbitalAtmoSegW;
    const segH = PERF.orbitalAtmoSegH;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uDayColor: { value: new THREE.Color(atmoProfile.color) },
        uNightColor: { value: new THREE.Color(0x243a5c) },
        uIntensity: { value: atmoProfile.base },
        uPower: { value: atmoProfile.power },
        uDayMix: { value: 1 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uDayColor;
        uniform vec3 uNightColor;
        uniform float uIntensity;
        uniform float uPower;
        uniform float uDayMix;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fres = pow(clamp(1.0 - max(dot(normalize(vWorldNormal), viewDir), 0.0), 0.0, 1.0), uPower);
          vec3 tint = mix(uNightColor, uDayColor, clamp(uDayMix, 0.0, 1.0));
          gl_FragColor = vec4(tint, fres * uIntensity);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * atmoProfile.scale, segW, segH),
      material
    );
    atmoMesh.renderOrder = 1;
    mesh.add(atmoMesh);

    const record = ensureBodyVisualRecord(id, mesh);
    record.orbitalAtmosphereMesh = atmoMesh;
    record.orbitalAtmosphereMaterial = material;
    record.orbitalAtmosphereProfile = atmoProfile;
  };

  const applyEarthOrbitalVisuals = (mesh, material, mapTex) => {
    const derived = makeEarthDerivedMaps(mapTex);
    if (!derived || !mesh || !material) return;

    const radius = getEntityRadius("earth");
    material.roughnessMap = derived.roughnessTexture;
    material.roughness = 1;
    material.bumpScale = Math.max(material.bumpScale * 0.7, radius * 0.0035);
    if (material.normalScale) material.normalScale.set(1.35, 1.35);

    const overlaySegments = PERF.earthOverlaySegments;

    const atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uDayColor: { value: new THREE.Color(0x7bc4ff) },
        uNightColor: { value: new THREE.Color(0x315a89) },
        uIntensity: { value: 0.22 },
        uPower: { value: 2.7 },
        uDayMix: { value: 1 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uDayColor;
        uniform vec3 uNightColor;
        uniform float uIntensity;
        uniform float uPower;
        uniform float uDayMix;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fres = pow(clamp(1.0 - max(dot(normalize(vWorldNormal), viewDir), 0.0), 0.0, 1.0), uPower);
          vec3 tint = mix(uNightColor, uDayColor, clamp(uDayMix, 0.0, 1.0));
          gl_FragColor = vec4(tint, fres * uIntensity);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const atmosphereMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.06, overlaySegments, Math.max(40, Math.floor(overlaySegments * 0.62))),
      atmosphereMaterial
    );
    atmosphereMesh.renderOrder = 1;

    const oceanMaterial = new THREE.MeshPhongMaterial({
      color: 0x9fcfff,
      emissive: 0x11355a,
      emissiveIntensity: 0.12,
      specular: 0xeaf6ff,
      shininess: 170,
      transparent: true,
      opacity: 0.28,
      alphaMap: derived.waterMaskTexture,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const oceanMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.004, overlaySegments, Math.max(40, Math.floor(overlaySegments * 0.62))),
      oceanMaterial
    );
    oceanMesh.renderOrder = 2;

    const cityMaterial = new THREE.MeshBasicMaterial({
      color: 0xffbf86,
      transparent: true,
      opacity: 0,
      alphaMap: derived.cityLightsTexture,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const cityMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.008, overlaySegments, Math.max(40, Math.floor(overlaySegments * 0.62))),
      cityMaterial
    );
    cityMesh.renderOrder = 3;

    const cloudMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.44,
      alphaMap: derived.cloudMaskTexture,
      roughness: 0.94,
      metalness: 0,
      depthWrite: false
    });
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.014, overlaySegments, Math.max(40, Math.floor(overlaySegments * 0.62))),
      cloudMaterial
    );
    cloudMesh.rotation.y = 1.3;
    cloudMesh.renderOrder = 4;

    const auroraMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uActivity: { value: 0 },
        uNorthColor: { value: new THREE.Color(0x52ffbf) },
        uSouthColor: { value: new THREE.Color(0x5d9bff) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uActivity;
        uniform vec3 uNorthColor;
        uniform vec3 uSouthColor;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 n = normalize(vWorldNormal);
          float polar = smoothstep(0.42, 0.92, abs(n.y));
          float lon = atan(n.z, n.x);
          float waveA = sin(lon * 24.0 + uTime * 1.9 + n.y * 18.0);
          float waveB = sin(lon * 59.0 - uTime * 2.7 + n.y * 34.0);
          float curtain = 0.5 + 0.5 * (waveA * 0.65 + waveB * 0.35);
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float limb = pow(clamp(1.0 - abs(dot(n, viewDir)), 0.0, 1.0), 1.45);
          float alpha = polar * limb * (0.15 + curtain * 0.85) * uActivity;
          vec3 tint = mix(uSouthColor, uNorthColor, step(0.0, n.y));
          gl_FragColor = vec4(tint, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const auroraMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.03, overlaySegments, Math.max(40, Math.floor(overlaySegments * 0.62))),
      auroraMaterial
    );
    auroraMesh.renderOrder = 5;
    auroraMesh.visible = false;

    mesh.add(atmosphereMesh, oceanMesh, cityMesh, cloudMesh, auroraMesh);
    const record = ensureBodyVisualRecord("earth", mesh);
    record.atmosphereMesh = atmosphereMesh;
    record.oceanMesh = oceanMesh;
    record.cityMesh = cityMesh;
    record.cloudMesh = cloudMesh;
    record.auroraMesh = auroraMesh;
    record.atmosphereMaterial = atmosphereMaterial;
    record.oceanMaterial = oceanMaterial;
    record.cityMaterial = cityMaterial;
    record.cloudMaterial = cloudMaterial;
    record.auroraMaterial = auroraMaterial;
  };

  const setupTerrainMaterial = (id, mesh, material, mapTex, forceRelief = false) => {
    const profile = geoProfiles[id];
    if (!profile || !mesh || !material) return;
    if (!mapTex) {
      material.roughness = profile.solid ? 0.95 : 0.9;
      material.metalness = profile.solid ? 0.01 : 0;
      applyBodyOrbitalAtmosphereVisuals(id, mesh);
      material.needsUpdate = true;
      return;
    }
    if (mobileLiteMode && !forceRelief) {
      material.roughness = profile.solid ? 0.95 : 0.9;
      material.metalness = profile.solid ? 0.01 : 0;
      if (!lowEndMobile && id === "earth") applyEarthOrbitalVisuals(mesh, material, mapTex);
      else if (!lowEndMobile) applyBodyOrbitalAtmosphereVisuals(id, mesh);
      material.needsUpdate = true;
      return;
    }
    const relief = makeReliefFromTexture(mapTex, id);
    if (!relief) return;
    const radius = getEntityRadius(id);
    const reliefRatio = profile.radiusKm > 0 ? profile.reliefKm / profile.radiusKm : 0;
    const landmarkBoost = id === "mars" ? 1.34 : (profile.solid ? 1.12 : 1);
    const exaggeration = profile.solid ? 3.15 * landmarkBoost : 1.2;
    const displacementScale = THREE.MathUtils.clamp(radius * reliefRatio * exaggeration, radius * 0.001, radius * 0.14);
    const displacementBias = -displacementScale * 0.5;

    material.displacementMap = relief.texture;
    material.displacementScale = displacementScale;
    material.displacementBias = displacementBias;
    material.bumpMap = relief.texture;
    material.bumpScale = profile.solid ? displacementScale * 0.84 : displacementScale * 0.28;
    material.normalMap = relief.normalTexture || null;
    if (material.normalScale) {
      const normalScale = profile.solid ? 1.8 : 0.9;
      material.normalScale.set(normalScale, normalScale);
    }
    material.roughness = profile.solid ? 0.93 : 0.88;
    material.metalness = profile.solid ? 0.02 : 0;
    if (id === "earth") applyEarthOrbitalVisuals(mesh, material, mapTex);
    else applyBodyOrbitalAtmosphereVisuals(id, mesh);
    material.needsUpdate = true;

    terrainRuntime.set(id, {
      sampler: relief.sampler,
      colorSampler: relief.colorSampler || null,
      solid: profile.solid,
      mesh,
      material,
      baseDisplacementScale: displacementScale,
      baseDisplacementBias: displacementBias,
      baseBumpScale: material.bumpScale,
      baseNormalScale: material.normalScale ? material.normalScale.x : 1,
      displacementScale,
      displacementBias
    });
  };

  let mobileMoonEffectsAttached = false;
  const ensureWorldVisualReady = (id, { withRelief = false, withEffects = false } = {}) => {
    if (!mobileLiteMode || !id) return;
    const bodyEntry = bodyMap.get(id);
    const moonEntry = moonMap.get(id);
    const entry = bodyEntry || moonEntry;
    if (entry?.mesh?.material) {
      if (!entry.mesh.material.map && moonPhenomenaEngine) {
        const procTex = moonPhenomenaEngine.getWorldTexture(id);
        if (procTex) {
          entry.mesh.material.map = procTex;
          entry.mesh.material.color.setHex(0xffffff);
          entry.mesh.material.needsUpdate = true;
        }
      }
      if (withRelief && !terrainRuntime.has(id) && entry.mesh.material.map) {
        setupTerrainMaterial(id, entry.mesh, entry.mesh.material, entry.mesh.material.map, true);
        if (surface.active && surface.targetId === id && !surface.terrainSampler) {
          surface.terrainSampler = terrainRuntime.get(id)?.sampler || null;
        }
      }
    }
    if (withEffects) {
      if ((id === "jupiter" || id === "neptune") && !stormEngine) {
        stormEngine = createPlanetaryStormEngine(scene);
        stormEngine.attachStormsToBodies(bodyMap);
      }
      if (!mobileMoonEffectsAttached && moonPhenomenaEngine && ["io", "enceladus", "triton", "titan"].includes(id)) {
        moonPhenomenaEngine.attachMoonEffects(moonMap);
        mobileMoonEffectsAttached = true;
      }
    }
  };

  const TMP_LANDMARK_QUAT = new THREE.Quaternion();
  const TMP_LANDMARK_DIR = new THREE.Vector3();

  const worldDirToBodyLocal = (id, worldDirNorm, out = TMP_LANDMARK_DIR) => {
    out.copy(worldDirNorm);
    const mesh = getEntityMeshById(id);
    if (mesh) {
      mesh.getWorldQuaternion(TMP_LANDMARK_QUAT).invert();
      out.applyQuaternion(TMP_LANDMARK_QUAT);
    }
    return out.normalize();
  };

  const sampleTerrainOffset = (id, dirNorm) => {
    if (!dirNorm) return 0;
    const localDir = worldDirToBodyLocal(id, dirNorm, TMP_LANDMARK_DIR);
    let texOffset = 0;
    const terrain = terrainRuntime.get(id);
    if (terrain?.sampler) {
      const { width, height, data } = terrain.sampler;
      let u = 0.5 + Math.atan2(-localDir.z, localDir.x) / (Math.PI * 2);
      u = ((u % 1) + 1) % 1;
      const y = THREE.MathUtils.clamp(localDir.y, -1, 1);
      const v = THREE.MathUtils.clamp(0.5 - Math.asin(y) / Math.PI, 0, 1);
      const x = u * (width - 1);
      const yy = v * (height - 1);
      const x0 = Math.floor(x);
      const y0 = Math.floor(yy);
      const x1 = (x0 + 1) % width;
      const y1 = Math.min(height - 1, y0 + 1);
      const tx = x - x0;
      const ty = yy - y0;
      const i00 = y0 * width + x0;
      const i10 = y0 * width + x1;
      const i01 = y1 * width + x0;
      const i11 = y1 * width + x1;
      const h0 = data[i00] * (1 - tx) + data[i10] * tx;
      const h1 = data[i01] * (1 - tx) + data[i11] * tx;
      const h = h0 * (1 - ty) + h1 * ty;
      texOffset = h * terrain.displacementScale + terrain.displacementBias;
      return texOffset;
    }
    const geo = geoProfiles[id];
    if (geo?.solid && geo.radiusKm > 0) {
      const { latDeg, lonDeg } = localDirToLatLon(localDir);
      const topoKm = sampleTopographicElevationKm(id, latDeg, lonDeg, geo.radiusKm);
      const radius = getEntityRadius(id);
      return THREE.MathUtils.clamp((topoKm / geo.radiusKm) * radius * 2.2, -radius * 0.05, radius * 0.07);
    }
    return texOffset;
  };

  const getGeoFromDirection = (dirNorm, id = null) => {
    const localDir = id ? worldDirToBodyLocal(id, dirNorm, TMP_LANDMARK_DIR) : dirNorm;
    const { latDeg, lonDeg } = localDirToLatLon(localDir);
    return { lat: latDeg, lon: lonDeg };
  };

  const makeLabel = (text, scale = [14, 3.6, 1], opts = {}) => {
    const { alwaysOnTop = false } = opts;
    const c = document.createElement("canvas");
    c.width = mobileLiteMode ? 256 : 512;
    c.height = mobileLiteMode ? 64 : 128;
    const x = c.getContext("2d");
    x.font = mobileLiteMode ? "bold 25px Cairo, Segoe UI" : "bold 50px Cairo, Segoe UI";
    x.fillStyle = "rgba(226,238,255,0.96)";
    x.shadowColor = "rgba(90,145,230,0.9)";
    x.shadowBlur = mobileLiteMode ? 7 : 14;
    x.fillText(text, mobileLiteMode ? 10 : 20, mobileLiteMode ? 41 : 82);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: t,
      transparent: true,
      depthWrite: false,
      depthTest: !alwaysOnTop
    }));
    s.scale.set(...scale);
    return s;
  };

  const makeSaturnRingTexture = () => {
    const c = document.createElement("canvas");
    c.width = mobileLiteMode ? 512 : 1024;
    c.height = 32;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, c.width, 0);
    // Authentic radial profile: inner C-ring -> dense B-ring -> Cassini Division gap -> A-ring -> Encke gap
    [
      [0.00, "rgba(210,192,155,0.00)"],
      [0.05, "rgba(185,168,136,0.22)"], // C Ring (faint dusky inner)
      [0.18, "rgba(195,178,144,0.34)"],
      [0.24, "rgba(232,214,174,0.88)"], // B Ring inner edge
      [0.36, "rgba(244,228,192,0.96)"],
      [0.50, "rgba(222,202,162,0.90)"],
      [0.58, "rgba(236,218,178,0.86)"],
      [0.61, "rgba(90,80,68,0.08)"],    // Cassini Division
      [0.65, "rgba(80,72,62,0.10)"],
      [0.68, "rgba(214,198,164,0.78)"], // A Ring
      [0.82, "rgba(204,188,154,0.72)"],
      [0.85, "rgba(120,110,95,0.22)"],  // Encke Gap
      [0.88, "rgba(202,186,152,0.68)"],
      [0.95, "rgba(190,174,142,0.35)"],
      [1.00, "rgba(210,192,155,0.00)"]
    ].forEach((v) => g.addColorStop(v[0], v[1]));
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, 32);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };

  const makeUranusRingTexture = () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 16;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, c.width, 0);
    [
      [0.00, "rgba(170,210,235,0.00)"],
      [0.22, "rgba(170,210,235,0.18)"],
      [0.28, "rgba(170,210,235,0.04)"],
      [0.52, "rgba(180,220,242,0.24)"],
      [0.58, "rgba(170,210,235,0.06)"],
      [0.86, "rgba(195,230,248,0.34)"], // Epsilon ring
      [0.92, "rgba(175,215,238,0.12)"],
      [1.00, "rgba(170,210,235,0.00)"]
    ].forEach((v) => g.addColorStop(v[0], v[1]));
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, 16);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };

  const createPlanetaryRingMaterial = ({ map, innerR, outerR, planetRadius, opacity = 0.9, tint = 0xf4e8ce }) => new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uTint: { value: new THREE.Color(tint) },
      uInnerR: { value: innerR },
      uOuterR: { value: outerR },
      uPlanetRadius: { value: planetRadius },
      uPlanetPos: { value: new THREE.Vector3() },
      uSunPos: { value: new THREE.Vector3() },
      uOpacity: { value: opacity }
    },
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uTint;
      uniform float uInnerR;
      uniform float uOuterR;
      uniform float uPlanetRadius;
      uniform vec3 uPlanetPos;
      uniform vec3 uSunPos;
      uniform float uOpacity;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        float dist = length(vLocalPos.xy);
        float rNorm = clamp((dist - uInnerR) / max(0.0001, uOuterR - uInnerR), 0.0, 1.0);
        vec4 tex = texture2D(uMap, vec2(rNorm, 0.5));
        if (tex.a < 0.01) discard;

        // Analytic ray-sphere intersection for planet shadow cast onto rings
        vec3 toSun = normalize(uSunPos - vWorldPos);
        vec3 oc = vWorldPos - uPlanetPos;
        float b = dot(oc, toSun);
        float rShadow = uPlanetRadius * 0.992;
        float shadow = 1.0;
        if (b < 0.0) {
          float c = dot(oc, oc) - rShadow * rShadow;
          float h = b * b - c;
          if (h > 0.0) {
            // Soft penumbra across shadow edge
            shadow = smoothstep(0.0, 0.14 * rShadow * rShadow, -h + 0.14 * rShadow * rShadow);
            shadow = mix(0.07, 1.0, shadow);
          }
        }

        // Subtle forward/back scattering phase
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float phase = 0.86 + 0.18 * abs(dot(viewDir, toSun));
        vec3 col = tex.rgb * uTint * shadow * phase;
        gl_FragColor = vec4(col, tex.a * uOpacity);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const makeOrbitLine = (d, color, opacity, dashed = false) => {
    const pts = [];
    for (let i = 0; i <= PERF.orbitSegments; i += 1) {
      const f = (i / PERF.orbitSegments) * Math.PI * 2;
      const r = (d.a * (1 - d.e * d.e)) / (1 + d.e * Math.cos(f));
      const arg = d.w * DEG + f;
      const O = d.O * DEG;
      const inc = d.i * DEG;
      pts.push(new THREE.Vector3(
        (r * (Math.cos(O) * Math.cos(arg) - Math.sin(O) * Math.sin(arg) * Math.cos(inc))) * AU,
        (r * Math.sin(arg) * Math.sin(inc)) * AU,
        (r * (Math.sin(O) * Math.cos(arg) + Math.cos(O) * Math.sin(arg) * Math.cos(inc))) * AU
      ));
    }
    const mat = dashed
      ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.95, gapSize: 0.48 })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
    if (dashed) line.computeLineDistances();
    return line;
  };

  const setCameraState = () => {

    if (surface.active && surface.targetId) {
      const entity = entityMap.get(surface.targetId) || getEntityById(surface.targetId);
      if (eva.active) {
        ui.cameraState.textContent = entity ? `الكاميرا: EVA FPS على ${entity.name}` : "الكاميرا: EVA FPS";
      } else if (surface.traverseMode) {
        ui.cameraState.textContent = entity ? `الكاميرا: تنقل كوكبي على ${entity.name}` : "الكاميرا: تنقل كوكبي";
      } else {
        ui.cameraState.textContent = entity ? `الكاميرا: هبوط على ${entity.name}` : "الكاميرا: هبوط سطحي";
      }
      if (flightComputer.mode !== "off") {
        ui.cameraState.textContent += ` | ${FLIGHT_MODE_LABEL[flightComputer.mode]}`;
      }
      updateSpaceNavHud();
      return;
    }
    if (!followId) {
      ui.cameraState.textContent = "الكاميرا: حر";
      if (flightComputer.mode !== "off") {
        ui.cameraState.textContent += ` | ${FLIGHT_MODE_LABEL[flightComputer.mode]}`;
      }
      updateSpaceNavHud();
      return;
    }
    const entity = entityMap.get(followId);
    ui.cameraState.textContent = entity ? `الكاميرا: تتبع ${entity.name}` : "الكاميرا: حر";
    if (flightComputer.mode !== "off") {
      ui.cameraState.textContent += ` | ${FLIGHT_MODE_LABEL[flightComputer.mode]}`;
    }
    updateSpaceNavHud();
  };

  const getSpaceNavSpeedMultiplier = () => Math.pow(1.8, spaceNav.speedStep);

  const updateSpaceNavToggleUi = () => {
    ui.navToggleBtn.textContent = spaceNav.enabled ? "ملاحة: نشط" : "ملاحة: إيقاف";
    ui.navToggleBtn.classList.toggle("active", spaceNav.enabled);
    ui.navToggleBtn.setAttribute("aria-pressed", spaceNav.enabled ? "true" : "false");
  };

  const MOBILE_SECTION_TITLES = {
    observatory: "🔭 المرصد والزمن والطبقات",
    planets: "🪐 الكواكب والبيانات العلمية",
    exploration: "🚀 الاستكشاف والمناخ والتضاريس",
    navigation: "🧭 الملاحة والكاميرا واللمس",
    tools: "🛠️ الأدوات والتصوير والصوت"
  };

  const setMobileNavSection = (section = "none") => {
    const validSections = ["observatory", "planets", "exploration", "navigation", "tools"];
    const nextSection = mobileLiteMode && validSections.includes(section) ? section : "none";
    const isOpen = nextSection !== "none";
    document.body.dataset.mobileSection = nextSection;
    document.body.classList.toggle("mobile-drawer-open", isOpen);
    if (worldUi.mobileDrawerBackdrop) worldUi.mobileDrawerBackdrop.hidden = !isOpen;
    if (worldUi.mobileDrawerTitle && isOpen) {
      worldUi.mobileDrawerTitle.textContent = MOBILE_SECTION_TITLES[nextSection] || "";
    }
    [
      worldUi.mobileNavObservatoryBtn,
      worldUi.mobileNavPlanetsBtn,
      worldUi.mobileNavExplorationBtn,
      worldUi.mobileNavNavigationBtn,
      worldUi.mobileNavToolsBtn
    ].forEach((btn) => {
      if (!btn) return;
      const active = btn.dataset.mobileNav === nextSection;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  };

  let lastMobileUiContext = "";
  function syncMobileUiContext() {
    if (!mobileLiteMode) return;
    let nextCtx = "orbital";
    if (photoModeActive) {
      nextCtx = "photo";
    } else if (flight.active) {
      nextCtx = "travel";
    } else if (surface.active && eva.active) {
      nextCtx = "eva";
    } else if (surface.active && (surface.skyAssist > 0 || isLookingAtSurfaceSky())) {
      nextCtx = "sky";
    } else if (surface.active && surface.isGasPlunge) {
      nextCtx = "gas_plunge";
    } else if (surface.active) {
      nextCtx = "surface";
    }
    if (nextCtx === lastMobileUiContext) return;
    lastMobileUiContext = nextCtx;
    document.body.dataset.mobileContext = nextCtx;
    if (nextCtx === "photo" || nextCtx === "travel") {
      setMobileNavSection("none");
    }
    if (nextCtx === "eva" && worldUi.worldSurvivalCard && !surface.hudCompact) {
      // Minimize survival readout in EVA so terrain and astronaut remain clear.
      surface.hudCompact = true;
      worldUi.worldSurvivalCard.hidden = true;
      if (worldUi.expeditionCompactBtn) worldUi.expeditionCompactBtn.textContent = "بيانات ▸";
    }
  }

  const setMobilePadsOpen = (open) => {
    const next = !!open && mobileLiteMode;
    document.body.classList.toggle("mobile-pads-open", next);
    if (worldUi.mobileNavPadsToggleBtn) {
      worldUi.mobileNavPadsToggleBtn.classList.toggle("active", next);
      worldUi.mobileNavPadsToggleBtn.textContent = next
        ? "🎮 إخفاء لوحات التحكم اللمسية"
        : "🎮 إظهار لوحات التحكم اللمسية";
    }
    if (next) {
      setMobileNavSection("none");
      if (worldUi.planetSheet && !worldUi.planetSheet.classList.contains("collapsed")) {
        worldUi.planetSheet.classList.add("collapsed");
        if (worldUi.sheetCloseBtn) worldUi.sheetCloseBtn.textContent = "فتح";
      }
    }
  };

  const setSpaceNavEnabled = (enabled) => {
    const next = !!enabled;
    if (spaceNav.enabled === next) {
      updateSpaceNavToggleUi();
      updateSpaceNavHud();
      return;
    }
    spaceNav.enabled = next;
    if (mobileLiteMode && next) {
      setMobilePadsOpen(true);
    }
    if (!spaceNav.enabled) {
      ["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ShiftLeft", "ControlLeft"].forEach((code) => {
        setVirtualKey(code, false);
      });
      touchControls.sprintHeld = false;
      touchControls.brakeHeld = false;
      touchControls.moveDelta.set(0, 0);
      touchControls.lookDelta.set(0, 0);
    }
    updateSpaceNavToggleUi();
    updateSpaceNavHud();
  };

  const setSpaceNavInertialMode = (enabled) => {
    const next = !!enabled;
    spaceNav.inertialMode = next;
    if (!next) {
      spaceNav.velocityVec.set(0, 0, 0);
      spaceNav.lastThrustAccel = 0;
    } else if (!spaceNav.enabled) {
      setSpaceNavEnabled(true);
    }
    if (ui.navInertialBtn) {
      ui.navInertialBtn.classList.toggle("active", spaceNav.inertialMode);
      ui.navInertialBtn.setAttribute("aria-pressed", spaceNav.inertialMode ? "true" : "false");
      ui.navInertialBtn.textContent = spaceNav.inertialMode ? "قصور: نشط" : "قصور ذاتي";
    }
    updateSpaceNavHud();
  };

  const updateSpaceNavHud = () => {
    const hud = formatSpaceNavHud({
      enabled: spaceNav.enabled,
      inertialMode: spaceNav.inertialMode,
      speedMul: getSpaceNavSpeedMultiplier(),
      speedUnits: spaceNav.velocityVec.length(),
      surfaceActive: surface.active,
      evaActive: eva.active,
      traverseMode: surface.traverseMode,
      followId,
      flightActive: flight.active
    });
    ui.seControlTag.textContent = hud.controlText;
    ui.seSpeedTag.textContent = hud.speedText;
  };

  const stepSpaceNavSpeed = (delta) => {
    if (!spaceNav.enabled) return;
    const next = THREE.MathUtils.clamp(spaceNav.speedStep + delta, spaceNav.minStep, spaceNav.maxStep);
    if (next === spaceNav.speedStep) return;
    spaceNav.speedStep = next;
    updateSpaceNavHud();
  };

  const updateSpaceEngineNavigation = (dt) => {
    if (!spaceNav.enabled || eva.active || surface.active) {
      if (spaceNav.velocityVec.lengthSq() > 0) spaceNav.velocityVec.set(0, 0, 0);
      return;
    }

    const inputForward = (isKeyPressed("KeyW") || isKeyPressed("ArrowUp") ? 1 : 0) - (isKeyPressed("KeyS") || isKeyPressed("ArrowDown") ? 1 : 0);
    const inputRight = (isKeyPressed("KeyD") || isKeyPressed("ArrowRight") ? 1 : 0) - (isKeyPressed("KeyA") || isKeyPressed("ArrowLeft") ? 1 : 0);
    const inputUp = (isKeyPressed("KeyE") ? 1 : 0) - (isKeyPressed("KeyQ") ? 1 : 0);
    const rollModifier = isKeyPressed("AltLeft") || isKeyPressed("AltRight");
    const inputRoll = rollModifier ? ((isKeyPressed("KeyX") ? 1 : 0) - (isKeyPressed("KeyZ") ? 1 : 0)) : 0;
    const hasTranslation = Math.abs(inputForward) + Math.abs(inputRight) + Math.abs(inputUp) > 0;
    const braking = isKeyPressed("ControlLeft") || isKeyPressed("ControlRight") || isKeyPressed("Space") || touchControls.brakeHeld;
    const boosting = isKeyPressed("ShiftLeft") || isKeyPressed("ShiftRight") || touchControls.sprintHeld;

    navForward.copy(controls.target).sub(camera.position);
    if (navForward.lengthSq() < 0.000001) navForward.set(0, 0, -1);
    else navForward.normalize();

    if (inputRoll !== 0) {
      const rollRate = 1.4 * dt * inputRoll;
      navUp.copy(camera.up);
      if (navUp.lengthSq() < 0.000001) navUp.set(0, 1, 0);
      navUp.applyAxisAngle(navForward, rollRate).normalize();
      camera.up.copy(navUp);
    }

    // Newtonian Inertial Mode: forces accumulate velocity, spacecraft coasts under microgravity
    if (spaceNav.inertialMode) {
      if (hasTranslation && (followId || flight.active)) {
        followId = null;
        flight.active = false;
        setCameraState();
      }
      navUp.copy(camera.up);
      if (navUp.lengthSq() < 0.000001 || Math.abs(navUp.dot(navForward)) > 0.98) {
        navUp.set(0, 1, 0);
        if (Math.abs(navUp.dot(navForward)) > 0.98) navUp.set(1, 0, 0);
      }
      navRight.crossVectors(navForward, navUp).normalize();
      navUp.crossVectors(navRight, navForward).normalize();

      let maxThrustAccel = spaceNav.baseVelocity * getSpaceNavSpeedMultiplier() * 0.95;
      if (boosting) maxThrustAccel *= spaceNav.boostMultiplier;

      // Burn aligned along flight computer vector when forward key is held in active FC mode
      const fcMode = flightComputer.mode;
      const fcDir = (fcMode !== "off" && inputForward !== 0)
        ? getFlightVector(fcMode, flightComputer.targetId || explorerTargetId || "earth")
        : null;

      navMove.set(0, 0, 0);
      if (fcDir) {
        navMove.addScaledVector(fcDir, inputForward);
      } else {
        navMove.addScaledVector(navForward, inputForward);
      }
      navMove.addScaledVector(navRight, inputRight).addScaledVector(navUp, inputUp);

      if (navMove.lengthSq() > 0.000001) {
        navMove.normalize();
        spaceNav.velocityVec.addScaledVector(navMove, maxThrustAccel * dt);
        spaceNav.lastThrustAccel = maxThrustAccel;
      } else {
        spaceNav.lastThrustAccel = 0;
      }

      // Subtle central gravitational pull around active primary so orbital trajectory curves physically
      const gravTargetId = spacecraftState.lastTelemetry?.primaryId || explorerTargetId || "sun";
      if (gravTargetId !== "sun") {
        const gPos = getEntityPosition(gravTargetId, tmpPosB);
        const toPrimary = tmpV4.copy(gPos).sub(camera.position);
        const dist = toPrimary.length();
        const bodyR = getEntityRadius(gravTargetId);
        if (dist > bodyR * 1.15 && dist < bodyR * 48) {
          const gAccel = Math.min(maxThrustAccel * 0.45, (bodyR * bodyR * 6.5) / (dist * dist));
          spaceNav.velocityVec.addScaledVector(toPrimary.normalize(), gAccel * dt);
        }
      }

      // RCS retro-braking or atmospheric drag damping
      const atmoDrag = spacecraftState.lastTelemetry?.physicsEffect?.dragDamping || 0;
      if (braking) {
        spaceNav.velocityVec.multiplyScalar(Math.exp(-4.2 * dt));
      } else if (atmoDrag > 0 && spacecraftState.lastTelemetry?.altitudeKm < 600) {
        spaceNav.velocityVec.multiplyScalar(Math.max(0.45, 1 - atmoDrag * dt * 1.8));
      }
      if (spaceNav.velocityVec.lengthSq() < 0.000004 && !hasTranslation) {
        spaceNav.velocityVec.set(0, 0, 0);
      }

      if (spaceNav.velocityVec.lengthSq() > 0) {
        const deltaPos = tmpV3.copy(spaceNav.velocityVec).multiplyScalar(dt);
        camera.position.add(deltaPos);
        controls.target.add(deltaPos);
      }
      updateSpaceNavHud();
      return;
    }

    if (!hasTranslation) return;
    if (followId || flight.active) {
      followId = null;
      flight.active = false;
      setCameraState();
    }

    navUp.copy(camera.up);
    if (navUp.lengthSq() < 0.000001 || Math.abs(navUp.dot(navForward)) > 0.98) {
      navUp.set(0, 1, 0);
      if (Math.abs(navUp.dot(navForward)) > 0.98) navUp.set(1, 0, 0);
    }
    navRight.crossVectors(navForward, navUp).normalize();
    navUp.crossVectors(navRight, navForward).normalize();

    let velocity = spaceNav.baseVelocity * getSpaceNavSpeedMultiplier();
    if (boosting) velocity *= spaceNav.boostMultiplier;
    if (braking) velocity *= spaceNav.brakeMultiplier;
    const atmoDrag = spacecraftState.lastTelemetry?.physicsEffect?.dragDamping || 0;
    if (atmoDrag > 0 && spacecraftState.lastTelemetry?.altitudeKm < 600) {
      velocity *= Math.max(0.45, 1 - atmoDrag);
    }

    navMove.set(0, 0, 0)
      .addScaledVector(navForward, inputForward)
      .addScaledVector(navRight, inputRight)
      .addScaledVector(navUp, inputUp);
    if (navMove.lengthSq() < 0.000001) return;

    navMove.normalize().multiplyScalar(velocity * dt);
    camera.position.add(navMove);
    controls.target.add(navMove);
  };

  const setAudioStatus = (text, active = false) => {
    ui.audioStatus.textContent = text;
    ui.audioStatus.style.color = active ? "#b9ecff" : "#a9d0ff";
    ui.audioStatus.style.borderColor = active ? "rgba(134, 226, 255, 0.44)" : "rgba(131, 188, 255, 0.22)";
    updateQuickAudioButton();
  };

  const setWalkStatus = (text, active = false) => {
    ui.walkStatus.textContent = text;
    ui.walkStatus.style.color = active ? "#b9ecff" : "#a9d0ff";
    ui.walkStatus.style.borderColor = active ? "rgba(134, 226, 255, 0.44)" : "rgba(131, 188, 255, 0.22)";
  };

  const setSkyStatus = (text, active = false) => {
    ui.skyStatus.textContent = text;
    ui.skyStatus.style.color = active ? "#b9ecff" : "#a9d0ff";
    ui.skyStatus.style.borderColor = active ? "rgba(134, 226, 255, 0.44)" : "rgba(131, 188, 255, 0.22)";
  };

  const setTraverseStatus = (text, active = false) => {
    ui.surfaceTraverseStatus.textContent = text;
    ui.surfaceTraverseStatus.style.color = active ? "#b9ecff" : "#a9d0ff";
    ui.surfaceTraverseStatus.style.borderColor = active ? "rgba(134, 226, 255, 0.44)" : "rgba(131, 188, 255, 0.22)";
  };

  const setUiModeTag = (compact) => {
    ui.uiModeTag.textContent = compact ? "وضع مبسط" : "وضع متقدم";
    ui.uiModeTag.style.color = compact ? "#b9ecff" : "#ffd7a3";
    ui.uiModeTag.style.borderColor = compact ? "rgba(134, 226, 255, 0.44)" : "rgba(255, 206, 148, 0.36)";
  };

  const applyUiDensity = (compact, persist = false) => {
    uiState.compact = !!compact;
    document.body.classList.toggle("ui-compact", uiState.compact);
    ui.uiDensityBtn.textContent = uiState.compact ? "إظهار الأدوات المتقدمة" : "إخفاء الأدوات المتقدمة";
    setUiModeTag(uiState.compact);
    if (!persist) return;
    try {
      localStorage.setItem(UI_MODE_KEY, uiState.compact ? "compact" : "advanced");
    } catch {
      // Ignore storage restrictions in privacy contexts.
    }
  };

  const restoreUiDensity = () => {
    let saved = null;
    try {
      saved = localStorage.getItem(UI_MODE_KEY);
    } catch {
      saved = null;
    }
    applyUiDensity(saved !== "advanced");
  };

  const applyMobileStartupProfile = () => {
    if (!mobileLiteMode && !document.body.classList.contains("touch-ui")) {
      ui.uiDensityBtn.disabled = false;
      ui.uiDensityBtn.title = "";
      mobileProfile.applied = false;
      return;
    }

    applyUiDensity(true);
    ui.uiDensityBtn.disabled = true;
    ui.uiDensityBtn.title = "وضع الهاتف المبسط مفعّل تلقائياً";
    if (mobileProfile.applied) return;

    if (worldUi.planetSheet) worldUi.planetSheet.classList.add("collapsed");
    if (worldUi.sheetCloseBtn) worldUi.sheetCloseBtn.textContent = "فتح";

    settings.showAsteroids = false;
    settings.showComets = false;
    settings.showDust = false;
    settings.showTech = false;
    settings.showLabels = false;

    if (!flagshipMobile && (appSettings.quality === "auto" || appSettings.quality === "high")) {
      appSettings = { ...appSettings, quality: ultraLowEndMobile ? "low" : "balanced" };
    } else if (flagshipMobile && appSettings.quality === "auto") {
      appSettings = { ...appSettings, quality: "high" };
    }
    applyRendererQualityFromSettings();
    if (landingRealismMode !== "assist") {
      landingRealismMode = "assist";
      ui.landingRealismSelect.value = "assist";
    }

    ui.showAsteroids.checked = false;
    ui.showComets.checked = false;
    ui.showDust.checked = false;
    ui.showTech.checked = false;
    ui.showLabels.checked = false;

    mobileProfile.applied = true;
  };

  const setEphemerisPreset = (key, persist = false) => {
    if (key === "research" && mobileLiteMode) {
      key = "precise";
    }
    const preset = ephemeris.setPreset(key);
    if (preset.key === "research" && !jplEphemeris.isLoaded()) {
      jplEphemeris.loadKernels().then(() => {
        // Kernels loaded silently in background
      });
    }
    if (ui.orbitPrecisionSelect.value !== preset.key) ui.orbitPrecisionSelect.value = preset.key;
    ui.orbitPrecisionTag.textContent = `Ephemeris: ${preset.label}`;
    ui.orbitPrecisionTag.style.borderColor = "rgba(131, 188, 255, 0.22)";
    ui.orbitPrecisionTag.style.color = "#a9d0ff";
    if (!persist) return;
    try {
      localStorage.setItem(ORBIT_EPH_KEY, preset.key);
    } catch {
      // Ignore storage restrictions in privacy contexts.
    }
  };

  const restoreEphemerisPreset = () => {
    let saved = null;
    try {
      saved = localStorage.getItem(ORBIT_EPH_KEY);
    } catch {
      saved = null;
    }
    const mobileDefault = lowEndMobile ? EPHEMERIS_PRESETS.fast.key : EPHEMERIS_PRESETS.precise.key;
    let safeSaved = saved;
    if (lowEndMobile) {
      safeSaved = EPHEMERIS_PRESETS.fast.key;
    } else if (mobileLiteMode && safeSaved === EPHEMERIS_PRESETS.research.key) {
      safeSaved = EPHEMERIS_PRESETS.precise.key;
    }
    setEphemerisPreset(safeSaved || mobileDefault);
  };

  const updateTimeScaleTag = () => {
    const delta = simClock.constants.TT_MINUS_UTC_SEC.toFixed(3);
    ui.timeScaleTag.textContent = `Time: TT-UTC +${delta}s`;
    ui.timeScaleTag.style.borderColor = "rgba(131, 188, 255, 0.22)";
    ui.timeScaleTag.style.color = "#a9d0ff";
  };

  const setSimTimeNow = () => {
    simClock.setNow();
    updateTimeScaleTag();
  };

  const setSimTimeJ2000 = () => {
    simClock.setDaysSinceJ2000Tt(0);
    updateTimeScaleTag();
  };

  const setValidationStatus = (text, active = false) => {
    ui.validationStatus.textContent = text;
    ui.validationStatus.style.color = active ? "#b9ecff" : "#a9d0ff";
    ui.validationStatus.style.borderColor = active ? "rgba(134, 226, 255, 0.44)" : "rgba(131, 188, 255, 0.22)";
  };

  const applyValidationCheckpoint = (key, shouldFocus = true) => {
    const cp = validationCheckpoints[key];
    if (!cp) {
      setValidationStatus("Validation: INVALID");
      return;
    }
    simClock.setUtcJd(toJulianDateUtc(cp.utcIso));
    updateTimeScaleTag();
    setValidationStatus(`Validation: ${cp.label}`, true);
    if (!shouldFocus) return;
    const targetId = cp.focusId || "sun";
    if (surface.active) exitSurfaceMode();
    explorerTargetId = targetId;
    setFocusValue(targetId);
    followId = targetId;
    setCameraState();
    beginExploreFlight(targetId);
    selected = getEntityById(targetId) || selected;
    if (selected) updateInfo(selected);
    updateExplorerInfo(targetId);
    renderScienceSources(targetId);
  };

  const updateFlightComputerUi = () => {
    const fcEntity = getEntityById(flightComputer.targetId || explorerTargetId || "sun");
    ui.fcModeTag.textContent = `${FLIGHT_MODE_LABEL[flightComputer.mode] || FLIGHT_MODE_LABEL.off} • ${fcEntity?.name || "—"}`;
    ui.fcModeTag.style.borderColor = flightComputer.mode === "off"
      ? "rgba(149, 210, 255, 0.3)"
      : "rgba(164, 226, 255, 0.46)";
    ui.fcModeTag.style.color = flightComputer.mode === "off" ? "#bfe3ff" : "#e2f5ff";

    const modeButtons = [
      [ui.fcTargetBtn, "target"],
      [ui.fcProgradeBtn, "prograde"],
      [ui.fcRetrogradeBtn, "retrograde"],
      [ui.fcNormalBtn, "normal"]
    ];
    modeButtons.forEach(([btn, mode]) => {
      btn.classList.toggle("active", flightComputer.mode === mode);
      btn.setAttribute("aria-pressed", flightComputer.mode === mode ? "true" : "false");
    });
  };

  const setFlightComputerMode = (mode, targetId = null) => {
    const allowed = new Set(["off", "target", "prograde", "retrograde", "normal"]);
    const nextMode = allowed.has(mode) ? mode : "off";
    let focusId = targetId || explorerTargetId || followId || "earth";
    if (nextMode !== "target" && focusId === "sun") focusId = "earth";
    if (nextMode === flightComputer.mode && flightComputer.targetId === focusId) {
      flightComputer.mode = "off";
    } else {
      flightComputer.mode = nextMode;
      flightComputer.targetId = focusId;
    }
    if (flightComputer.mode !== "off") {
      followId = focusId;
      setFocusValue(focusId);
    }
    setCameraState();
    updateFlightComputerUi();
  };

  const updateQuickAudioButton = () => {
    const on = ui.audioEnable.checked && audio.enabled;
    ui.quickAudioBtn.textContent = on ? "الصوت: ON" : "الصوت: OFF";
    ui.quickAudioBtn.classList.toggle("active", on);
  };

  const updateQuickLandButton = () => {
    const onSurface = surface.active;
    const targetId = ui.quickFocusSelect.value || ui.focusSelect.value || selected?.id || "sun";
    const isGas = isGasGiantWorld(targetId);
    ui.quickLandBtn.textContent = onSurface
      ? "خروج مداري"
      : (isGas ? "🤿 غوص جوي" : "🚀 زيارة الكوكب");
    ui.quickLandBtn.classList.toggle("active", onSurface);
    ui.quickLandBtn.disabled = !onSurface && !isWorldVisitable(targetId);
  };

  const updateImmersiveControlState = () => {
    const blocked = immersiveRestrictedMobile;
    ui.immersiveBtn.disabled = blocked;
    if (blocked) {
      ui.immersiveBtn.classList.remove("immersive-on");
      ui.immersiveBtn.textContent = "VR غير متاح";
      ui.immersiveBtn.title = "وضع الغمر مُعطّل على هذا الهاتف لتحسين الثبات";
    } else if (!immersion.enabled) {
      ui.immersiveBtn.textContent = "وضع الغمر VR";
      ui.immersiveBtn.title = "";
    }
    ui.onScreenControls?.querySelectorAll('[data-action="immersive"]').forEach((btn) => {
      btn.classList.toggle("active", !blocked && immersion.enabled);
      btn.setAttribute("aria-pressed", !blocked && immersion.enabled ? "true" : "false");
      if ("disabled" in btn) btn.disabled = blocked;
    });
  };

  const pickEntityAtClient = (clientX, clientY) => {
    const rect = ui.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(clickable, false)[0];
    return hit?.object?.userData?.entity || null;
  };

  const setSelectedEntity = (entity) => {
    if (!entity?.id) return;
    ensureWorldVisualReady(entity.id);
    selected = entity;
    explorerTargetId = entity.id;
    if (flightComputer.mode !== "off") {
      flightComputer.targetId = entity.id;
      updateFlightComputerUi();
    }
    updateInfo(entity);
    updateExplorerInfo(entity.id);
    renderScienceSources(entity.id);
    setFocusValue(entity.id);
  };

  const getMouseTargetId = () => selected?.id || ui.focusSelect.value || explorerTargetId || followId || "sun";

  const closeMouseMenu = (options = {}) => {
    if (!mouseContext.open) return;
    ui.mouseMenu.classList.remove("open");
    if (options.suppressClick) mouseContext.suppressClick = true;
    mouseContext.open = false;
  };

  const updateMouseMenuLabels = (targetId) => {
    const entity = getEntityById(targetId);
    ui.mouseMenuTitle.textContent = `هدف الفأرة: ${entity?.name || "الشمس"}`;
    const landBtn = ui.mouseMenu.querySelector('[data-menu-action="land"]');
    const traverseBtn = ui.mouseMenu.querySelector('[data-menu-action="traverse"]');
    const audioBtn = ui.mouseMenu.querySelector('[data-menu-action="audio"]');
    if (landBtn) {
      const canVisit = isWorldVisitable(targetId);
      const isGas = isGasGiantWorld(targetId);
      if (surface.active) {
        landBtn.textContent = "خروج مداري";
        landBtn.disabled = false;
      } else {
        landBtn.textContent = canVisit ? (isGas ? "غوص في الغلاف الجوي" : "هبوط على الهدف") : "غير متاح";
        landBtn.disabled = !canVisit;
      }
    }
    if (audioBtn) {
      const on = ui.audioEnable.checked && audio.enabled;
      audioBtn.textContent = on ? "إيقاف الصوت" : "تشغيل الصوت";
    }
    if (traverseBtn) {
      const canTraverseTarget = canUseEva(targetId);
      if (!surface.active) {
        traverseBtn.textContent = canTraverseTarget ? "تنقل كوكبي (بعد الهبوط)" : "تنقل كوكبي غير متاح";
        traverseBtn.disabled = !canTraverseTarget;
      } else if (!canUseEva(surface.targetId)) {
        traverseBtn.textContent = "تنقل كوكبي غير متاح";
        traverseBtn.disabled = true;
      } else {
        traverseBtn.textContent = surface.traverseMode ? "إيقاف التنقل الكوكبي" : "تشغيل التنقل الكوكبي";
        traverseBtn.disabled = false;
      }
    }
  };

  const openMouseMenu = (clientX, clientY, targetId) => {
    const nextTarget = targetId || getMouseTargetId();
    mouseContext.targetId = nextTarget;
    mouseContext.suppressClick = false;
    updateMouseMenuLabels(nextTarget);

    ui.mouseMenu.classList.add("open");
    const rootRect = ui.viewportRoot.getBoundingClientRect();
    const menuRect = ui.mouseMenu.getBoundingClientRect();
    const pad = 10;
    const localX = clientX - rootRect.left;
    const localY = clientY - rootRect.top;
    const x = Math.max(pad, Math.min(localX + 8, rootRect.width - menuRect.width - pad));
    const y = Math.max(pad, Math.min(localY + 8, rootRect.height - menuRect.height - pad));
    ui.mouseMenu.style.left = `${x}px`;
    ui.mouseMenu.style.top = `${y}px`;
    mouseContext.open = true;
  };

  const applyMouseMenuAction = (action) => {
    const targetId = mouseContext.targetId || getMouseTargetId();
    if (!action) return;
    if (action === "explore") {
      beginExploreFlight(targetId);
    } else if (action === "follow") {
      if (surface.active) exitSurfaceMode();
      followId = targetId;
      explorerTargetId = targetId;
      setFocusValue(targetId);
      if (flightComputer.mode !== "off") {
        flightComputer.targetId = explorerTargetId;
        updateFlightComputerUi();
      }
      setCameraState();
      updateExplorerInfo(targetId);
      renderScienceSources(targetId);
      selected = getEntityById(targetId) || selected;
      if (selected) updateInfo(selected);
    } else if (action === "land") {
      if (surface.active) {
        exitSurfaceMode();
        if (explorerTargetId) beginExploreFlight(explorerTargetId);
      } else if (isWorldVisitable(targetId)) {
        setFocusValue(targetId);
        enterSurfaceMode(targetId);
        if (audio.enabled) triggerLandingPulse(0.8);
      }
    } else if (action === "traverse") {
      if (surface.active) {
        setSurfaceTraverseMode(!surface.traverseMode);
      } else if (isSurfaceLandable(targetId) && canUseEva(targetId)) {
        setFocusValue(targetId);
        enterSurfaceMode(targetId);
        setSurfaceTraverseMode(true);
      }
    } else if (action === "fc_target") {
      setFlightComputerMode("target", targetId);
    } else if (action === "fc_prograde") {
      setFlightComputerMode("prograde", targetId);
    } else if (action === "fc_retrograde") {
      setFlightComputerMode("retrograde", targetId);
    } else if (action === "fc_normal") {
      setFlightComputerMode("normal", targetId);
    } else if (action === "fc_off") {
      setFlightComputerMode("off");
    } else if (action === "immersive") {
      setImmersiveMode(!immersion.enabled).catch(() => {
        // Ignore immersive toggle promise errors.
      });
    } else if (action === "audio") {
      const next = !ui.audioEnable.checked;
      if (next && ui.audioMode.value === "off") ui.audioMode.value = "realism";
      ui.audioEnable.checked = next;
      setAudioEnabled(next);
      persistGlobalAudioSettings();
      updateQuickAudioButton();
    } else if (action === "close") {
      // no-op
    }
    closeMouseMenu();
  };

  const setFocusValue = (id) => {
    const next = id || "sun";
    if (ui.focusSelect.value !== next) ui.focusSelect.value = next;
    if (ui.quickFocusSelect.value !== next) ui.quickFocusSelect.value = next;
    updateQuickLandButton();
  };

  const setVirtualKey = (code, pressed) => {
    virtualKeys[code] = pressed;
  };

  const isKeyPressed = (code) => !!(keys[code] || virtualKeys[code]);

  const applyHandedness = (mode = "right") => {
    controlPrefs.handedness = mode === "left" ? "left" : "right";
    document.body.classList.toggle("left-handed", controlPrefs.handedness === "left");
    ui.handednessSelect.value = controlPrefs.handedness;
  };

  const applyControlsFeel = (dtSec = 0) => {
    const isTouchViewport = mobileLiteMode || document.body.classList.contains("touch-ui");
    const sens = THREE.MathUtils.clamp(Number(controlPrefs.touchSensitivity) || 1, 0.4, 2.5);
    if (isTouchViewport) {
      const w = ui.canvas?.clientWidth || window.innerWidth || 360;
      const h = ui.canvas?.clientHeight || window.innerHeight || 780;
      // OrbitControls divides touch rotate delta by clientHeight, making tall portrait screens feel sluggish.
      const portraitBoost = THREE.MathUtils.clamp(h / Math.max(300, w), 1.35, 2.25);
      controls.rotateSpeed = portraitBoost * sens;
      controls.zoomSpeed = 1.35 * sens;
      controls.panSpeed = 1.25 * sens;
      const baseDamp60 = immersion.enabled ? 0.14 : 0.095;
      const cadenceSteps = dtSec > 0
        ? THREE.MathUtils.clamp(dtSec * 60, 1, 4.5)
        : (targetMobileFps === 30 ? 2 : 1.5);
      controls.dampingFactor = THREE.MathUtils.clamp(
        1 - Math.pow(1 - baseDamp60, cadenceSteps),
        0.09,
        0.42
      );
    } else {
      controls.rotateSpeed = sens === 1 ? 1 : sens;
      controls.zoomSpeed = sens === 1 ? 1 : (0.85 + 0.15 * sens);
      controls.panSpeed = sens === 1 ? 1 : sens;
      controls.dampingFactor = immersion.enabled ? 0.12 : 0.06;
    }
  };

  const updateTouchSensitivityLabel = () => {
    ui.touchSensitivityValue.textContent = `${controlPrefs.touchSensitivity.toFixed(2)}x`;
    ui.touchSensitivityRange.value = String(controlPrefs.touchSensitivity);
    ui.touchSensitivityRangeVr.value = String(controlPrefs.touchSensitivity);
    applyControlsFeel();
  };

  const bindPad = (pad, stateKey) => {
    if (!pad) return;
    const baseKey = stateKey.endsWith("Active") ? stateKey.slice(0, -6) : stateKey;
    const startKey = `${baseKey}Start`;
    const deltaKey = `${baseKey}Delta`;
    if (!touchControls[startKey] || !touchControls[deltaKey]) return;
    let activePointerId = null;

    const start = (ev) => {
      if (activePointerId !== null && ev.pointerId !== activePointerId) return;
      if (ev.pointerType === "mouse" && ev.button !== 0) return;
      activePointerId = typeof ev.pointerId === "number" ? ev.pointerId : -1;
      touchControls[stateKey] = true;
      touchControls[startKey].set(ev.clientX, ev.clientY);
      touchControls[deltaKey].set(0, 0);
      if (typeof ev.pointerId === "number" && pad.setPointerCapture) {
        try {
          pad.setPointerCapture(ev.pointerId);
        } catch {
          // Ignore unsupported pointer capture environments.
        }
      }
      ev.preventDefault();
    };
    const move = (ev) => {
      if (!touchControls[stateKey]) return;
      if (activePointerId !== null && typeof ev.pointerId === "number" && ev.pointerId !== activePointerId) return;
      touchControls[deltaKey].set(
        ev.clientX - touchControls[startKey].x,
        ev.clientY - touchControls[startKey].y
      );
      ev.preventDefault();
    };
    const end = (ev) => {
      if (ev && activePointerId !== null && typeof ev.pointerId === "number" && ev.pointerId !== activePointerId) return;
      if (typeof ev?.pointerId === "number" && pad.hasPointerCapture?.(ev.pointerId)) {
        try {
          pad.releasePointerCapture(ev.pointerId);
        } catch {
          // Ignore unsupported pointer capture release.
        }
      }
      activePointerId = null;
      touchControls[stateKey] = false;
      touchControls[deltaKey].set(0, 0);
    };
    pad.addEventListener("pointerdown", start);
    pad.addEventListener("pointermove", move);
    pad.addEventListener("pointerup", end);
    pad.addEventListener("pointercancel", end);
    pad.addEventListener("lostpointercapture", end);
  };

  const updateVirtualControls = () => {
    const move = touchControls.moveDelta;
    const look = touchControls.lookDelta;
    const moveX = THREE.MathUtils.clamp(move.x / 48, -1, 1);
    const moveY = THREE.MathUtils.clamp(move.y / 48, -1, 1);
    const lookX = THREE.MathUtils.clamp(look.x / 40, -1, 1);
    const lookY = THREE.MathUtils.clamp(look.y / 40, -1, 1);

    setVirtualKey("KeyW", moveY < -0.2);
    setVirtualKey("KeyS", moveY > 0.2);
    setVirtualKey("KeyA", moveX < -0.2);
    setVirtualKey("KeyD", moveX > 0.2);
    setVirtualKey("ShiftLeft", touchControls.sprintHeld);
    setVirtualKey("ControlLeft", touchControls.brakeHeld);
    if (touchControls.jumpHeld) {
      eva.jumpQueued = true;
    }

    if (touchControls.lookActive) {
      const scale = 0.0024 * controlPrefs.touchSensitivity;
      if (eva.active) {
        eva.yaw -= lookX * scale * 18;
        eva.pitch = THREE.MathUtils.clamp(eva.pitch - lookY * scale * 18, -1.45, 1.45);
      } else if (surface.traverseMode) {
        surface.traverseHeading -= lookX * scale * 16;
      } else {
        controls.rotateLeft(lookX * scale * 8);
        controls.rotateUp(lookY * scale * 8);
      }
    }
  };

  const setImmersiveMode = async (enabled, options = {}) => {
    if (enabled && immersiveRestrictedMobile && options.force !== true) {
      immersion.enabled = false;
      document.body.classList.remove("vr-mode");
      applyControlsFeel();
      ui.vrFx.style.opacity = "0";
      ui.vrReticle.style.opacity = "0";
      ui.vrTelemetry.style.opacity = "0";
      updateImmersiveControlState();
      setValidationStatus("IMMERSIVE: DISABLED (MOBILE SAFE)", true);
      return false;
    }
    const allowFullscreen = options.allowFullscreen !== false;
    immersion.enabled = enabled;
    document.body.classList.toggle("vr-mode", enabled);
    updateImmersiveControlState();
    if (enabled) {
      applyControlsFeel();
      ui.immersiveBtn.classList.add("immersive-on");
      ui.immersiveBtn.textContent = "إيقاف الغمر";
      ui.vrReticle.style.opacity = "0.92";
      ui.vrTelemetry.style.opacity = surface.active ? "1" : "0";
      if (allowFullscreen && ui.viewportRoot.requestFullscreen && !document.fullscreenElement) {
        try {
          await ui.viewportRoot.requestFullscreen();
        } catch {
          // Ignore fullscreen rejections to keep mode functional.
        }
      }
    } else {
      applyControlsFeel();
      ui.immersiveBtn.classList.remove("immersive-on");
      ui.immersiveBtn.textContent = "وضع الغمر VR";
      ui.vrFx.style.opacity = "0";
      ui.vrReticle.style.opacity = "0";
      ui.vrTelemetry.style.opacity = "0";
      if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore fullscreen exit failures.
        }
      }
      immersion.targetFov = 54;
      camera.fov += (54 - camera.fov) * 0.35;
      camera.updateProjectionMatrix();
    }
  };

  const updateInfo = (e) => {
    if (!e) {
      ui.objectInfo.textContent = "اختر جرمًا بالنقر عليه لعرض البيانات العلمية.";
      return;
    }
    const profile = climateProfiles[e.id];
    const planet = bodies.find((body) => body.id === e.id);
    const moon = moons.find((body) => body.id === e.id);
    const comet = comets.find((body) => body.id === e.id);
    const geo = geoProfiles[e.id];
    ui.selectedBodyName.textContent = e.name;
    ui.sheetTitle.textContent = e.name;
    ui.sheetMeta.textContent = `${e.type} • ${profile?.kind || "—"}`;
    ui.sheetType.textContent = e.type;
    ui.sheetDistance.textContent = geo?.radiusKm ? `${geo.radiusKm.toLocaleString()} km` : "—";
    ui.sheetOrbit.textContent = planet ? `${Math.abs(planet.period)} يوم` : moon ? `${Math.abs(moon.period)} يوم${moon.period < 0 ? " (تراجعي)" : ""}` : comet ? `${comet.period.toLocaleString()} يوم` : "—";
    ui.topSpeed.textContent = `${speed.toFixed(1)}x`;
    ui.sheetSpeed.textContent = ui.topSpeed.textContent;
    const isGas = isGasGiantWorld(e.id);
    const canVisit = isWorldVisitable(e.id);
    ui.sheetLandBtn.textContent = surface.active ? "خروج مداري" : (isGas ? "🤿 غوص جوي" : "🚀 زيارة الكوكب");
    ui.sheetLandBtn.disabled = surface.active ? false : !canVisit;
    ui.sheetLandBtn.title = canVisit
      ? (isGas ? "تجربة السقوط والغوص في طبقات الغلاف الجوي" : "هبوط واستكشاف البيئة والطقس")
      : "لا تتوفر تجربة سطحية لهذا الجرم";
    if (!profile) {
      ui.objectInfo.innerHTML = `<strong>${e.name}</strong><br />النوع: ${e.type}`;
      return;
    }
    const climate = getCurrentClimate(e.id);
    const solarDistAu = Number(planet?.a || (moon ? bodies.find((b) => b.id === moon.host)?.a : 1.0) || 1.0);
    const sciReport = getScientificBodyReport(e.id, {
      solarDistanceAu: solarDistAu,
      sceneRadius: getEntityRadius(e.id),
      climateModified: !!(
        Math.abs((climateAdjust.tempOffset || 0)) > 0.01
        || Math.abs((climateAdjust.pressure || 1) - 1) > 0.01
        || Math.abs((climateAdjust.wind || 1) - 1) > 0.01
      )
    });
    ui.objectInfo.innerHTML = formatObjectInfoHtml({
      entity: e,
      climate,
      sciReport,
      renderProvenanceBadgeHtml
    });
  };

  const renderScienceSources = (id = explorerTargetId) => {
    const entity = getEntityById(id);
    const items = getScienceSourcesForId(id);
    const rows = items
      .map((item) => `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.label}</a>`)
      .join("<br />");
    ui.scienceSources.innerHTML =
      `<strong>المصادر العلمية</strong><br />` +
      `الهدف: ${entity?.name || "الشمس"}<br />` +
      `المراجع:<br />${rows}`;
  };

  const getEntityById = (id) => {
    if (id === "sun") return { id: "sun", name: "الشمس", type: "نجم" };
    const b = bodies.find((x) => x.id === id);
    if (b) return { id: b.id, name: b.name, type: "كوكب" };
    const m = moons.find((x) => x.id === id);
    if (m) return { id: m.id, name: m.name, type: "قمر" };
    const c = comets.find((x) => x.id === id);
    if (c) return { id: c.id, name: c.name, type: "مذنب" };
    return null;
  };

  const getEntityRadius = (id) => {
    if (id === "sun") return 5.2;
    const b = bodies.find((x) => x.id === id);
    if (b) return b.r;
    const m = moons.find((x) => x.id === id);
    if (m) return m.r;
    const c = comets.find((x) => x.id === id);
    if (c) return Math.max(0.32, c.r);
    return 1;
  };

  const getMeshWorldPosition = (mesh, out = tmpPosA) => {
    if (!mesh) return out.set(0, 0, 0);
    return mesh.getWorldPosition(out);
  };

  const getEntityPosition = (id, out = new THREE.Vector3()) => {
    if (id === "sun") return getMeshWorldPosition(sunMesh, out);
    const b = bodyMap.get(id);
    if (b) return getMeshWorldPosition(b.mesh, out);
    const m = moonMap.get(id);
    if (m) return getMeshWorldPosition(m.mesh, out);
    const c = comets.find((x) => x.id === id);
    if (c?.mesh) return getMeshWorldPosition(c.mesh, out);
    return out.set(0, 0, 0);
  };

  const getEntityMeshById = (id) => {
    if (id === "sun") return sunMesh;
    const b = bodyMap.get(id);
    if (b) return b.mesh;
    const m = moonMap.get(id);
    if (m) return m.mesh;
    const c = comets.find((x) => x.id === id);
    if (c?.mesh) return c.mesh;
    return null;
  };

  const isKnownTargetId = (id) => (
    id === "sun"
    || bodyDefById.has(id)
    || moonDefById.has(id)
    || cometDefById.has(id)
  );

  const normalizeExternalOrbitCommand = (payload) => {
    if (!payload || typeof payload !== "object") return null;
    const action = typeof payload.action === "string" ? payload.action.trim().toLowerCase() : "";
    const targetId = typeof payload.targetId === "string" ? payload.targetId.trim().toLowerCase() : "";
    const issuedAt = Number(payload.issuedAt);
    if (!["focus", "follow", "land", "free", "traverse_on", "traverse_off"].includes(action)) return null;
    if (!Number.isFinite(issuedAt) || issuedAt <= 0) return null;
    return { action, targetId, issuedAt };
  };

  const applyExternalOrbitCommand = (cmd) => {
    if (!cmd) return false;
    const requiresTarget = ["focus", "follow", "land", "traverse_on"].includes(cmd.action);
    if (requiresTarget && !isKnownTargetId(cmd.targetId)) return false;

    if (cmd.action === "free") {
      if (surface.active) exitSurfaceMode();
      followId = null;
      flight.active = false;
      setFlightComputerMode("off");
      setCameraState();
      updateExplorerInfo(explorerTargetId || "sun");
      return true;
    }

    if (cmd.action === "time_speed") {
      speed = cmd.speed;
      if (ui.speedRange) ui.speedRange.value = speed.toString();
      if (ui.speedValue) ui.speedValue.textContent = `${speed.toFixed(1)}x`;
      ui.topSpeed.textContent = `${speed.toFixed(1)}x`;
      ui.sheetSpeed.textContent = ui.topSpeed.textContent;
      return true;
    }
    if (cmd.action === "focus") {
      if (surface.active) exitSurfaceMode();
      setFocusValue(cmd.targetId);
      beginExploreFlight(cmd.targetId);
      return true;
    }

    if (cmd.action === "follow") {
      if (surface.active) exitSurfaceMode();
      setFocusValue(cmd.targetId);
      followId = cmd.targetId;
      explorerTargetId = cmd.targetId;
      flight.active = false;
      if (flightComputer.mode !== "off") {
        flightComputer.targetId = cmd.targetId;
        updateFlightComputerUi();
      }
      setCameraState();
      updateExplorerInfo(cmd.targetId);
      return true;
    }

    if (cmd.action === "land") {
      if (!isWorldVisitable(cmd.targetId)) return false;
      setFocusValue(cmd.targetId);
      enterSurfaceMode(cmd.targetId);
      return true;
    }

    if (cmd.action === "traverse_on") {
      if (!isSurfaceLandable(cmd.targetId)) return false;
      if (!surface.active || surface.targetId !== cmd.targetId) enterSurfaceMode(cmd.targetId);
      if (surface.active && surface.targetId === cmd.targetId) setSurfaceTraverseMode(true);
      return true;
    }

    if (cmd.action === "traverse_off") {
      if (surface.active && surface.traverseMode) setSurfaceTraverseMode(false);
      return true;
    }
    return false;
  };

  const consumeOrbitCommandRaw = (raw) => {
    if (!raw) return false;
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return false;
    }
    const cmd = normalizeExternalOrbitCommand(parsed);
    if (!cmd || cmd.issuedAt <= lastOrbitCommandIssuedAt) return false;
    const applied = applyExternalOrbitCommand(cmd);
    if (applied) lastOrbitCommandIssuedAt = cmd.issuedAt;
    return applied;
  };

  const consumeOrbitCommandFromStorage = () => {
    try {
      const raw = localStorage.getItem(ORBIT_COMMAND_KEY);
      consumeOrbitCommandRaw(raw);
    } catch {
      // Ignore storage restrictions.
    }
  };

  const onOrbitCommandStorage = (event) => {
    if (!event || event.key !== ORBIT_COMMAND_KEY) return;
    if (!event.newValue) return;
    consumeOrbitCommandRaw(event.newValue);
  };

  const isSurfaceLandable = (id) => (bodyMap.has(id) || moonMap.has(id)) && geoProfiles[id]?.solid === true;
  const isWorldVisitable = (id) => bodyMap.has(id) || moonMap.has(id);
  const getEnvMode = (id) => envModeById[id] || "rocky_airless";
  const getAcousticClass = (id) => acousticClassById[id] || "vacuum";

  const getAtmosphereTint = (kind) => {
    if (kind === "habitable") return 0x7fb8ff;
    if (kind === "acidic") return 0xf4c385;
    if (kind === "dusty") return 0xe3b38a;
    if (kind === "gas") return 0xd7c4a5;
    if (kind === "ice" || kind === "ice-ocean" || kind === "ice-rock") return 0xaed6ff;
    if (kind === "methane") return 0xb9d4ff;
    if (kind === "nitrogen") return 0xc7dfff;
    if (kind === "volcanic") return 0xffa17a;
    return 0x9dc6ff;
  };

  const clearSurfaceAtmosphere = () => {
    if (surfaceSky) surfaceSky.deactivate();
    if (surfaceDetails) surfaceDetails.deactivate();
    if (weatherEngine) weatherEngine.deactivate();
    if (!surface.atmosphere) return;
    const { mesh, host } = surface.atmosphere;
    if (host && mesh) host.remove(mesh);
    if (mesh?.geometry) mesh.geometry.dispose();
    if (mesh?.material) mesh.material.dispose();
    surface.atmosphere = null;
  };

  const clearSurfaceEnvironment = () => {
    if (surface.skyDome) {
      const { mesh, host } = surface.skyDome;
      if (host && mesh) host.remove(mesh);
      if (mesh?.geometry) mesh.geometry.dispose();
      if (mesh?.material) mesh.material.dispose();
      surface.skyDome = null;
    }
    if (Array.isArray(surface.gasCloudDecks)) {
      surface.gasCloudDecks.forEach((deck) => {
        if (deck.host && deck.mesh) deck.host.remove(deck.mesh);
        deck.mesh?.geometry?.dispose();
        deck.mesh?.material?.dispose();
      });
      surface.gasCloudDecks = null;
    }
    if (surface.weather) {
      const { points } = surface.weather;
      if (points && points.parent) points.parent.remove(points);
      points?.geometry?.dispose();
      points?.material?.dispose();
      surface.weather = null;
    }
    surface.blockSpaceView = false;
    surface.mode = "orbital";
    surface.stormFlash = 0;
    surface.crackleLock = 0;
    surface.terrainSampler = null;
    surface.cycloneTime = 0;
    surface.landingSequence = null;
    surface.skyAssist = 0;
    surface.entryStabilizer = 0;
    surface.liftoffSequence = null;
    if (laserBeamGroup) laserBeamGroup.visible = false;
  };

  const getSkyPreset = (mode) => {
    if (mode === "rocky_airless") return { color: 0x020409, opacity: 0, blockStars: false };
    if (mode === "rocky_sky") return { color: 0x7da9d8, opacity: 0.52, blockStars: true };
    if (mode === "rocky_dense") return { color: 0xd5a56e, opacity: 0.74, blockStars: true };
    if (mode === "titan_haze") return { color: 0xd3a25d, opacity: 0.86, blockStars: true };
    if (mode === "rocky_dust") return { color: 0xc7956f, opacity: 0.22, blockStars: false };
    if (mode === "gas_storm") return { color: 0xc8b18f, opacity: 0.82, blockStars: true };
    if (mode === "gas_ice_storm") return { color: 0x8eb7d9, opacity: 0.78, blockStars: true };
    if (mode === "dwarf_ice") return { color: 0x020409, opacity: 0, blockStars: false };
    return { color: 0x0c1323, opacity: 0.08, blockStars: false };
  };

  const createSurfaceWeather = (mode, radius) => {
    if (mode !== "gas_storm" && mode !== "gas_ice_storm" && mode !== "rocky_dust" && mode !== "titan_haze") return;
    if (lowEndMobile || adaptiveQuality.weatherScale <= 0.01) return;
    const baseCount = mode === "gas_storm" || mode === "gas_ice_storm" ? 2200 : (mode === "titan_haze" ? 1800 : 1400);
    const count = mobileLiteMode ? Math.max(180, Math.round(baseCount * 0.32)) : baseCount;
    const bounds = mode === "titan_haze" ? 28 : 22;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const angle = new Float32Array(count);
    const radial = new Float32Array(count);
    const altitude = new Float32Array(count);
    const spin = new Float32Array(count);
    const drift = new Float32Array(count);
    const gasMode = mode === "gas_storm" || mode === "gas_ice_storm";
    for (let i = 0; i < count; i += 1) {
      const x = (Math.random() * 2 - 1) * bounds;
      const y = (Math.random() * 2 - 1) * bounds;
      const z = -2 - Math.random() * bounds * 2.2;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      if (gasMode) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.4 + (Math.random() ** 0.8) * bounds * 0.9;
        angle[i] = a;
        radial[i] = r;
        altitude[i] = (Math.random() * 2 - 1) * bounds * 0.85;
        spin[i] = 0.85 + Math.random() * 1.65;
        drift[i] = 1.8 + Math.random() * 3.2;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = altitude[i];
        pos[i * 3 + 2] = -2 - Math.random() * bounds * 2.2;
      } else if (mode === "dwarf_ice") {
        vel[i * 3] = (Math.random() * 2 - 1) * 0.22;
        vel[i * 3 + 1] = -0.6 - Math.random() * 0.9;
        vel[i * 3 + 2] = 0.6 + Math.random() * 0.8;
      } else if (mode === "titan_haze") {
        vel[i * 3] = 0.22 + Math.random() * 0.55;
        vel[i * 3 + 1] = (Math.random() * 2 - 1) * 0.12;
        vel[i * 3 + 2] = 0.46 + Math.random() * 0.5;
      } else if (mode === "rocky_dust") {
        vel[i * 3] = 0.5 + Math.random() * 1.2;
        vel[i * 3 + 1] = (Math.random() * 2 - 1) * 0.4;
        vel[i * 3 + 2] = 1.0 + Math.random() * 1.3;
      } else {
        vel[i * 3] = 1.4 + Math.random() * 2.1;
        vel[i * 3 + 1] = (Math.random() * 2 - 1) * 0.7;
        vel[i * 3 + 2] = 2.1 + Math.random() * 2.6;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const color = mode === "gas_ice_storm" ? 0xbdd8ee : (mode === "titan_haze" ? 0xe2bf86 : 0xe0ceb2);
    const m = new THREE.PointsMaterial({
      color,
      size: gasMode ? 0.11 + radius * 0.03 : (mode === "titan_haze" ? 0.16 + radius * 0.04 : 0.14 + radius * 0.035),
      transparent: true,
      opacity: gasMode ? 0.42 : (mode === "titan_haze" ? 0.48 : 0.34),
      depthWrite: false
    });
    const points = new THREE.Points(g, m);
    camera.add(points);
    surface.weather = {
      points,
      mode,
      count,
      bounds,
      positions: pos,
      velocities: vel,
      angle,
      radial,
      altitude,
      spin,
      drift,
      gasMode,
      baseSize: m.size,
      baseOpacity: m.opacity
    };
  };

  const restoreSurfaceTargetLod = () => {
    if (!surface.lodMesh || !surface.lodOriginalGeometry) return;
    const current = surface.lodMesh.geometry;
    if (current && current !== surface.lodOriginalGeometry) current.dispose();
    surface.lodMesh.geometry = surface.lodOriginalGeometry;
    surface.lodMesh = null;
    surface.lodOriginalGeometry = null;
    surface.lodTargetId = null;
  };

  const applySurfaceTargetLod = (id) => {
    if (surface.lodTargetId === id && surface.lodMesh) return;
    restoreSurfaceTargetLod();
    const mesh = getEntityMeshById(id);
    const geo = geoProfiles[id];
    if (!mesh || !geo?.solid || !mesh.geometry) return;
    const radius = getEntityRadius(id);
    const terrainPreset = getTerrainDetailPreset();
    const baseSeg = PERF.targetLodBase;
    const boost = terrainPreset.lodBoost ? PERF.targetLodBoost : 0;
    const reliefFactor = terrainPreset.lodBoost ? 3.4 : 2.2;
    const segCap = terrainPreset.lodBoost ? PERF.targetLodCapUltra : PERF.targetLodCapBalanced;
    const segW = THREE.MathUtils.clamp(baseSeg + boost + Math.round(geo.reliefKm * reliefFactor), PERF.targetLodBase, segCap);
    const segH = Math.max(Math.floor(PERF.targetLodBase * 0.55), Math.floor(segW * 0.55));
    const currSeg = mesh.geometry.parameters?.widthSegments || 0;
    if (currSeg >= segW) return;
    surface.lodMesh = mesh;
    surface.lodTargetId = id;
    surface.lodOriginalGeometry = mesh.geometry;
    const nextGeo = new THREE.SphereGeometry(radius, segW, segH);
    applyIrregularBodyGeometry(nextGeo, id);
    mesh.geometry = nextGeo;
  };

  const createSurfaceEnvironment = (id) => {
    clearSurfaceEnvironment();
    const host = getEntityMeshById(id);
    if (!host) return;
    const mode = getEnvMode(id);
    const radius = getEntityRadius(id);
    const preset = getSkyPreset(mode);
    const atmConfig = PLANET_ATMOSPHERE_PRESETS[id];
    const climate = getCurrentClimate(id);
    const hasAtmo = climate.pressureBar >= 0.0005
      || mode === "gas_storm"
      || mode === "gas_ice_storm"
      || mode === "titan_haze";
    if (hasAtmo && !surfaceSky) {
      let material;
      let isShader = false;
      if (atmConfig && !ultraLowEndMobile) {
        material = createAtmosphereMaterial({
          planetRadius: radius,
          atmosphereRadius: radius * 1.05,
          samples: mobileLiteMode ? 6 : 14,
          lightSamples: mobileLiteMode ? 3 : 6,
          ...atmConfig
        });
        isShader = true;
      } else {
        material = new THREE.MeshBasicMaterial({
          color: preset.color,
          transparent: true,
          opacity: preset.opacity,
          side: THREE.BackSide,
          depthWrite: false
        });
      }

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 58, PERF.skyDomeSegW, PERF.skyDomeSegH),
        material
      );
      host.add(dome);
      surface.skyDome = { mesh: dome, host, isShader };
    }
    surface.mode = mode;
    surface.blockSpaceView = preset.blockStars;
    createSurfaceWeather(mode, radius);
    if (isGasGiantWorld(id)) {
      const decks = getCloudDeckSpecs(id);
      if (decks.length) {
        surface.gasCloudDecks = decks.map((d) => {
          const deckMat = new THREE.MeshStandardMaterial({
            color: d.hex,
            transparent: true,
            opacity: d.opacity,
            side: THREE.DoubleSide,
            roughness: 0.92,
            metalness: 0.0,
            depthWrite: false
          });
          const deckMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * d.ratio, mobileLiteMode ? 20 : 32, mobileLiteMode ? 12 : 20),
            deckMat
          );
          host.add(deckMesh);
          return { mesh: deckMesh, host, ratio: d.ratio, speed: d.speed, baseOpacity: d.opacity };
        });
      }
    }
  };

  const updateSurfaceWeather = (dt) => {
    if (!surface.weather || !surface.active) return;
    if (adaptiveQuality.weatherScale <= 0.01) return;
    const weatherDt = dt * adaptiveQuality.weatherScale;
    const {
      points,
      positions,
      velocities,
      count,
      bounds,
      mode,
      gasMode,
      angle,
      radial,
      altitude,
      spin,
      drift
    } = surface.weather;
    const wind = Math.max(0.1, getCurrentClimate(surface.targetId).windKmh / 220);
    if (gasMode) {
      surface.cycloneTime += weatherDt;
      for (let i = 0; i < count; i += 1) {
        const ix = i * 3;
        const swirl = (0.34 + spin[i] * 0.27 + (bounds - radial[i]) * 0.012) * wind;
        angle[i] += weatherDt * swirl;
        radial[i] += Math.sin(surface.cycloneTime * 0.9 + i * 0.013) * weatherDt * 0.36 * spin[i];
        radial[i] = THREE.MathUtils.clamp(radial[i], 1.0, bounds * 0.98);
        const shear = Math.sin(surface.cycloneTime * 0.5 + altitude[i] * 0.13) * 0.28;
        positions[ix] = Math.cos(angle[i]) * radial[i] + shear;
        positions[ix + 1] = altitude[i] + Math.sin(surface.cycloneTime * 0.8 + i * 0.019) * 0.46;
        positions[ix + 2] += drift[i] * weatherDt * wind;
        if (positions[ix + 2] > 3.5) positions[ix + 2] = -bounds * 2.2;
      }
      const baseOpacity = surface.weather.baseOpacity ?? (mode === "gas_ice_storm" ? 0.36 : 0.4);
      const baseSize = surface.weather.baseSize ?? points.material.size;
      points.material.opacity = THREE.MathUtils.clamp(baseOpacity + Math.sin(surface.cycloneTime * 0.9) * 0.08, 0.22, 0.62);
      points.material.size = THREE.MathUtils.clamp(baseSize + Math.sin(surface.cycloneTime * 0.7) * 0.006, 0.05, 0.5);
    } else {
      for (let i = 0; i < count; i += 1) {
        const ix = i * 3;
        positions[ix] += velocities[ix] * weatherDt * wind;
        positions[ix + 1] += velocities[ix + 1] * weatherDt * wind;
        positions[ix + 2] += velocities[ix + 2] * weatherDt * wind;
        if (positions[ix] > bounds) positions[ix] = -bounds;
        if (positions[ix] < -bounds) positions[ix] = bounds;
        if (positions[ix + 1] > bounds) positions[ix + 1] = -bounds;
        if (positions[ix + 1] < -bounds) positions[ix + 1] = bounds;
        if (positions[ix + 2] > 2) positions[ix + 2] = -bounds * 2;
        if (positions[ix + 2] < -bounds * 2.1) positions[ix + 2] = 2;
      }
    }
    points.geometry.attributes.position.needsUpdate = true;

    if ((mode === "gas_storm" || mode === "gas_ice_storm") && Math.random() < weatherDt * 0.55) {
      surface.stormFlash = 0.85;
    }
  };

  const createSurfaceAtmosphere = (id) => {
    clearSurfaceAtmosphere();
    const host = getEntityMeshById(id);
    const profile = climateProfiles[id];
    if (!host || !profile) return;
    
    let parentBodyInfo = null;
    let parentId = null;
    const bodyDef = bodies.find(b => b.id === id) || moons.find(m => m.id === id);
    
    if (bodyDef && bodyDef.host) {
      parentId = bodyDef.host;
      const parentDef = bodies.find(b => b.id === parentId);
      if (parentDef) {
         const existingTex = bodyMap.get(parentId)?.mesh?.material?.map || null;
         const cachedTex = existingTex || (parentDef.tex ? texCacheMap.get(parentDef.tex) : null) || null;
         let tex = cachedTex;
         if (!tex) {
           const texBase = parentDef.tex || (parentDef.textures?.map || parentDef.map || "").replace(/\.(jpg|jpeg|png|webp)$/i, "");
           if (texBase) {
             tex = loader.load(texturePath(texBase), (loadedTex) => {
               loadedTex.colorSpace = THREE.SRGBColorSpace;
               if (!texCacheMap.has(texBase)) texCacheMap.set(texBase, loadedTex);
             });
           }
         }
         
         const parentVis = bodyVisualRuntime.get(parentId);
         parentBodyInfo = {
            texture: tex,
          cloudMap: parentVis?.cloudMaterial?.alphaMap || null,
          waterMap: parentVis?.oceanMaterial?.alphaMap || null,
          cityMap: parentVis?.cityMaterial?.alphaMap || null,
          distance: bodyDef.orbitKm || bodyDef.orbitR || bodyDef.distance || 10,
          radius: geoProfiles[parentId]?.radiusKm || parentDef.r || parentDef.radius || 1,
          worldPosition: getEntityPosition(parentId).clone(),
            hasRings: !!(parentDef.rings || parentDef.ringSystem || parentId === 'saturn'),
            parentId: parentId
         };
      }
    }
    
    if (surfaceSky) {
      const parentObj = parentId ? bodies.find((b) => b.id === parentId) : null;
      const solarDistanceAu = Number(bodyDef?.a || parentObj?.a || 1.0);
      surfaceSky.activate(id, getCurrentClimate(id), parentBodyInfo, surfaceSunLight.position, solarDistanceAu);
    }
    if (surfaceDetails) {
      if (!isGasGiantWorld(id) && geoProfiles[id]?.solid) {
        surfaceDetails.activate(id);
      }
    }
    if (weatherEngine) {
      const densityScale = mobileLiteMode ? (lowEndMobile ? 0.55 : 0.78) : 1.0;
      weatherEngine.activate(getCurrentClimate(id), getEntityRadius(id), densityScale);
    }
  };

  const setSurfaceButtonsState = () => {
    const targetId = ui.focusSelect.value || selected?.id || "sun";
    const isGas = isGasGiantWorld(targetId);
    ui.surfaceEnterBtn.disabled = surface.active || !isWorldVisitable(targetId);
    ui.surfaceEnterBtn.textContent = isGas ? "غوص جوي" : "هبوط/دخول";
    ui.surfaceExitBtn.disabled = !surface.active;
    ui.sheetLandBtn.textContent = surface.active ? "خروج مداري" : (isGas ? "🤿 غوص جوي" : "🚀 زيارة الكوكب");
    ui.sheetLandBtn.disabled = surface.active ? false : !isWorldVisitable(targetId);
    updateQuickLandButton();
    syncWalkUi();
    syncTraverseUi();
  };

  const updateSurfaceAltitudeLabel = () => {
    ui.surfaceAltitudeValue.textContent = `${Number(ui.surfaceAltitudeRange.value).toFixed(2)}xR`;
  };

  const getSurfaceGravity = (id) => Math.max(0.001, geoProfiles[id]?.gravity ?? 1.62);

  const canUseEva = (id) => {
    const geo = geoProfiles[id];
    if (!geo?.solid) return false;
    const mode = getEnvMode(id);
    return mode !== "gas_storm" && mode !== "gas_ice_storm";
  };

  const getEvaEyeHeight = (radius, gravity) => {
    return THREE.MathUtils.clamp(radius * 0.0042, 0.0022, 0.016);
  };

  const syncWalkUi = () => {
    const allowed = surface.active && !!surface.targetId && canUseEva(surface.targetId);
    ui.walkModeBtn.disabled = !allowed;
    if (worldUi.expRoverBtn) {
      worldUi.expRoverBtn.hidden = !allowed;
      worldUi.expRoverBtn.classList.toggle("is-active", eva.active && eva.roverMode);
      worldUi.expRoverBtn.textContent = (eva.active && eva.roverMode) ? "🧑‍🚀 ترجّل عن العربة (X)" : "🚗 قيادة العربة (X)";
    }
    if (worldUi.expCameraViewBtn) {
      worldUi.expCameraViewBtn.hidden = !(allowed && eva.active && !eva.roverMode);
      worldUi.expCameraViewBtn.classList.toggle("is-active", eva.thirdPerson);
      worldUi.expCameraViewBtn.textContent = eva.thirdPerson ? "📷 منظور أول (1st)" : "📷 منظور ثالث (C)";
    }
    if (!allowed) {
      if (worldUi.expPlantFlagBtn) worldUi.expPlantFlagBtn.hidden = true;
      if (worldUi.expOutpostBtn) worldUi.expOutpostBtn.hidden = true;
      ui.walkModeBtn.textContent = "FPS / EVA";
      setWalkStatus(surface.active ? "EVA: N/A" : "EVA: OFF");
      return;
    }
    if (worldUi.expPlantFlagBtn) worldUi.expPlantFlagBtn.hidden = false;
    if (worldUi.expOutpostBtn) worldUi.expOutpostBtn.hidden = false;
    ui.walkModeBtn.textContent = eva.active ? "Exit EVA" : "FPS / EVA";
    if (!eva.active) setWalkStatus("EVA: READY");
  };

  const syncTelescopeUi = () => {
    const z = sandboxExtras.getTelescopeZoom();
    const active = z > 1;
    if (worldUi.telescopeReticle) worldUi.telescopeReticle.hidden = !active;
    if (worldUi.telescopeReticleLabel) {
      const fovDeg = Math.max(0.6, Math.round((DEFAULT_CAMERA_FOV / z) * 10) / 10);
      worldUi.telescopeReticleLabel.textContent = `🔭 عدسة ${z}× • FOV ${fovDeg}°`;
    }
    if (worldUi.telescopeBtn) worldUi.telescopeBtn.textContent = active ? `🔭 عدسة ${z}×` : "🔭 عدسة (O)";
    if (worldUi.expTelescopeBtn) worldUi.expTelescopeBtn.textContent = active ? `🔭 تلسكوب ${z}×` : "🔭 تلسكوب (O)";
    if (!active && !photoModeActive && Math.abs(camera.fov - DEFAULT_CAMERA_FOV) > 0.1) {
      camera.fov = DEFAULT_CAMERA_FOV;
      camera.updateProjectionMatrix();
    }
  };

  const toggleOrCycleTelescope = () => {
    sandboxExtras.cycleTelescopeZoom();
    syncTelescopeUi();
  };

  const visitHistoricProbe = (probeId = "jwst") => {
    const meta = HISTORIC_PROBES[probeId];
    if (!meta) return;
    if (surface.active) exitSurfaceMode();
    if (flight.active) cancelInterplanetaryTravel();
    const sunPos = getEntityPosition("sun", tmpPosB);
    const earthPos = getEntityPosition("earth", tmpPosC);
    sandboxExtras.updateHistoricProbes(getSimDaysTt(), sunPos, earthPos);
    const probePos = sandboxExtras.getProbeWorldPos(probeId, tmpPosA);
    if (!probePos) return;
    followId = null;
    const viewDir = tmpV1.copy(probePos).sub(sunPos);
    if (viewDir.lengthSq() < 0.001) viewDir.set(0.6, 0.25, 0.8);
    viewDir.normalize();
    const camOffset = tmpV2.copy(viewDir).multiplyScalar(2.6).add(new THREE.Vector3(0.9, 0.95, 1.1));
    camera.position.copy(probePos).add(camOffset);
    controls.target.copy(probePos);
    controls.update();
    ui.selectedBodyName.textContent = meta.nameAr;
    ui.cameraState.textContent = `الكاميرا: قرب ${meta.nameAr}`;
    ui.objectInfo.innerHTML =
      `<strong>${meta.nameAr}</strong> ${renderProvenanceBadgeHtml(meta.provenance)}<br/>` +
      `الموقع: ${meta.stationAr}<br/>` +
      `التأخير الضوئي التقريبي: ${meta.lightDelaySec >= 3600 ? `${(meta.lightDelaySec / 3600).toFixed(1)} ساعة` : `${meta.lightDelaySec} ث`}<br/>` +
      `<span style="opacity:.9;">${meta.summaryAr}</span>`;
    if (worldUi.sandboxLiveStatus) worldUi.sandboxLiveStatus.textContent = `🛰️ وصلت إلى ${meta.nameAr} — انظر نحو الشمس لرؤية الكواكب!`;
  };

  const triggerSandboxSlingshot = () => {
    if (surface.active) exitSurfaceMode();
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    const launchSpeed = Math.max(8, Math.min(34, 12 * getSpaceNavSpeedMultiplier()));
    const txt = sandboxExtras.launchSlingshotProbe(camera.position, fwd, launchSpeed);
    if (worldUi.sandboxLiveStatus && txt) worldUi.sandboxLiveStatus.textContent = txt;
  };

  const triggerSandboxLightPing = () => {
    const activeSector = interstellarEngine.getCurrentId();
    const earthPos = getEntityPosition("earth", tmpPosB);
    let fromPos = camera.position;
    let toPos = earthPos;
    let tgtName = "الأرض (مركز القيادة)";
    let distKm = 225e6;
    let interLy = 0;
    if (activeSector !== "solar_system") {
      const dest = INTERSTELLAR_DESTINATIONS.find((d) => d.id === activeSector);
      interLy = dest?.distanceLy || 4.24;
      toPos = new THREE.Vector3(0, 0, 0);
      tgtName = "الأرض عبر الفضاء البينجمي";
    } else if (surface.active && surface.targetId === "earth") {
      toPos = getEntityPosition("mars", tmpPosC);
      tgtName = "المريخ";
      distKm = (toPos.distanceTo(fromPos) / AU) * 149597870.7;
    } else if (!surface.active && camera.position.distanceTo(earthPos) < 4.5) {
      toPos = getEntityPosition("jupiter", tmpPosC);
      tgtName = "المشتري";
      distKm = (toPos.distanceTo(fromPos) / AU) * 149597870.7;
    } else {
      distKm = (toPos.distanceTo(fromPos) / AU) * 149597870.7;
      if (surface.active && moonDefById.get(surface.targetId)?.host === "earth") {
        distKm = moonDefById.get(surface.targetId)?.orbitKm || 384400;
      }
    }
    const status = sandboxExtras.triggerLightPing({ fromWorld: fromPos, toWorld: toPos, distanceKm: distKm, interstellarLy: interLy, targetName: tgtName });
    if (worldUi.sandboxLiveStatus && status) worldUi.sandboxLiveStatus.textContent = status;
    if (surface.active && worldUi.expLandmarkReadout && status) {
      surface.geologyScanUntil = performance.now() + 4500;
      worldUi.expLandmarkReadout.hidden = false;
      worldUi.expLandmarkReadout.textContent = status;
    }
  };

  const deployOutpostHere = () => {
    if (!surface.active || !surface.targetId || !canUseEva(surface.targetId)) return false;
    if (!eva.active) {
      if (surface.traverseMode) setSurfaceTraverseMode(false);
      enterEvaMode();
    }
    const id = surface.targetId;
    const target = getEntityPosition(id, tmpPosA);
    const radius = Math.max(0.0001, getEntityRadius(id));
    const bodyMesh = getEntityMeshById(id);
    const bodyQuat = bodyMesh ? bodyMesh.getWorldQuaternion(tmpQ1) : null;
    tmpV1.copy(eva.radialDir).normalize();
    tmpV2.set(0, 1, 0);
    if (Math.abs(tmpV1.dot(tmpV2)) > 0.96) tmpV2.set(1, 0, 0);
    tmpV3.crossVectors(tmpV2, tmpV1).normalize();
    tmpV4.crossVectors(tmpV1, tmpV3).normalize();
    const outpostDir = tmpV1.clone().addScaledVector(tmpV3, -0.0038).normalize();
    const tOff = sampleTerrainOffset(id, outpostDir) + (surfaceDetails ? surfaceDetails.sampleLocalHeight(outpostDir, radius, bodyQuat) : 0);
    const groundR = Math.max(radius * 0.88, radius + Math.max(-radius * 0.12, tOff));
    const sunPos = getEntityPosition("sun", tmpPosB);
    const sunDir = tmpV5.copy(sunPos).sub(target).normalize();
    const scTel = spacecraftState.lastTelemetry;
    const cli = getCurrentClimate(id);
    const atmoTrans = cli.pressureBar > 50 ? 0.08 : (id === "titan" ? 0.12 : (id === "mars" ? 0.82 : 1.0));
    const watts = sandboxExtras.deploySolarOutpost({
      planetCenter: target,
      radialDir: outpostDir,
      surfaceRadius: groundR,
      sunDir,
      solarFluxWm2: scTel?.solarFluxWm2 ?? 589,
      atmoTrans
    });
    if (worldUi.expLandmarkReadout && watts !== null) {
      surface.geologyScanUntil = performance.now() + 4500;
      worldUi.expLandmarkReadout.hidden = false;
      worldUi.expLandmarkReadout.innerHTML =
        `⛺ <strong>تم إنشاء القاعدة الشمسية!</strong><br/>` +
        `التوليد الفعلي للألواح المتتبعة للشمس (18 م²): <strong style="color:#86efac;">${Math.round(watts).toLocaleString("en-US")} W</strong>`;
    }
    if (audio.enabled) triggerLandingPulse(0.5);
    return true;
  };

  const plantExpeditionFlag = () => {
    if (!surface.active || !surface.targetId || !canUseEva(surface.targetId)) return false;
    if (!eva.active) {
      if (surface.traverseMode) setSurfaceTraverseMode(false);
      enterEvaMode();
    }
    const id = surface.targetId;
    const target = getEntityPosition(id, tmpPosA);
    const radius = Math.max(0.0001, getEntityRadius(id));
    const bodyMesh = getEntityMeshById(id);
    const bodyQuat = bodyMesh ? bodyMesh.getWorldQuaternion(tmpQ1) : null;
    if (eva.active) {
      tmpV1.copy(eva.radialDir).normalize();
    } else {
      tmpV1.copy(camera.position).sub(target);
      if (tmpV1.lengthSq() < 0.000001) tmpV1.set(0, 1, 0);
      else tmpV1.normalize();
    }
    const tOff = sampleTerrainOffset(id, tmpV1) + (surfaceDetails ? surfaceDetails.sampleLocalHeight(tmpV1, radius, bodyQuat) : 0);
    const groundR = Math.max(radius * 0.88, radius + Math.max(-radius * 0.12, tOff));
    tmpV2.set(0, 1, 0);
    if (Math.abs(tmpV1.dot(tmpV2)) > 0.96) tmpV2.set(1, 0, 0);
    tmpV3.crossVectors(tmpV2, tmpV1).normalize();
    tmpV4.crossVectors(tmpV1, tmpV3).normalize();
    const fwd = eva.active
      ? tmpV2.copy(tmpV4).multiplyScalar(Math.cos(eva.yaw)).addScaledVector(tmpV3, Math.sin(eva.yaw)).normalize()
      : tmpV4;
    evaCharacter?.plantFlag(target, tmpV1, groundR, fwd);
    const { lat, lon } = getGeoFromDirection(tmpV1, id);
    if (worldUi.expLandmarkReadout) {
      surface.geologyScanUntil = performance.now() + 4200;
      worldUi.expLandmarkReadout.hidden = false;
      worldUi.expLandmarkReadout.innerHTML =
        `🚩 <strong>تم غرس راية Astronomy DZ بنجاح!</strong><br/>` +
        `الإحداثيات السطحية: <bdi dir="ltr">${lat.toFixed(2)}°, ${lon.toFixed(2)}°</bdi> — الراية مثبتة في تربة الكوكب.`;
    }
    if (audio.enabled) triggerLandingPulse(0.42);
    refreshMissionHud(missionTracker.recordFlagPlant(id));
    speakMissionCallout(`flag_${id}`, `تم غرس راية Astronomy DZ على ${getEntityById(id)?.name || id}.`);
    return true;
  };

  const toggleEvaCameraView = () => {
    if (!eva.active || eva.roverMode) return;
    eva.thirdPerson = !eva.thirdPerson;
    syncWalkUi();
  };

  const toggleRoverMode = () => {
    if (!surface.active || !surface.targetId || !canUseEva(surface.targetId)) return;
    if (!eva.active) {
      if (surface.traverseMode) setSurfaceTraverseMode(false);
      enterEvaMode();
    }
    eva.roverMode = !eva.roverMode;
    eva.roverSpeed = 0;
    eva.roverSteer = 0;
    if (eva.roverMode) {
      eva.thirdPerson = true;
      eva.grounded = true;
      eva.hover = 0;
      eva.verticalVel = 0;
      refreshMissionHud(missionTracker.recordEvaOrRover(surface.targetId, true));
    }
    syncWalkUi();
  };

  const syncTraverseUi = () => {
    const allowed = surface.active && !!surface.targetId && canUseEva(surface.targetId);
    ui.surfaceTraverseBtn.disabled = !allowed;
    if (!allowed) {
      ui.surfaceTraverseBtn.textContent = "تنقل كوكبي كامل";
      setTraverseStatus(surface.active ? "TRAVERSE: N/A" : "TRAVERSE: OFF");
      return;
    }
    ui.surfaceTraverseBtn.textContent = surface.traverseMode ? "إيقاف التنقل الكوكبي" : "تنقل كوكبي كامل";
    setTraverseStatus(surface.traverseMode ? "TRAVERSE: ON" : "TRAVERSE: READY", surface.traverseMode);
  };

  const getSurfaceSkyFocusId = () => {
    if (!surface.targetId) return "sun";
    const origin = getEntityPosition(surface.targetId);
    const up = camera.position.clone().sub(origin).normalize();
    const hostId = moonDefById.get(surface.targetId)?.host;
    const ownMoons = moons.filter((moon) => moon.host === surface.targetId).map((moon) => moon.id);
    const siblingMoons = hostId ? moons.filter((moon) => moon.host === hostId).map((moon) => moon.id) : [];
    const candidates = [...new Set([hostId, ...ownMoons, "sun", ...siblingMoons])]
      .filter((id) => id && id !== surface.targetId);
    let bestId = null;
    let bestElevation = -Infinity;
    for (const id of candidates) {
      const direction = getEntityPosition(id).sub(origin);
      if (direction.lengthSq() < 0.000001) continue;
      const elevation = direction.normalize().dot(up);
      if (id === hostId && elevation > 0.04) return id;
      if (ownMoons.includes(id) && elevation > 0.05) return id;
      if (elevation > bestElevation) {
        bestId = id;
        bestElevation = elevation;
      }
    }
    return bestId || hostId || ownMoons[0] || "sun";
  };

  const triggerSkyLook = () => {
    if (!surface.active || !surface.targetId) {
      setSkyStatus("SKY: ORBIT MODE");
      return;
    }
    if (surface.traverseMode) {
      setSkyStatus("SKY: TRAVERSE");
      return;
    }
    if (eva.active) {
      const skyId = getSurfaceSkyFocusId();
      const skyTarget = getEntityPosition(skyId, tmpPosA);
      const upDir = tmpV1.copy(eva.radialDir).normalize();
      const aimDir = tmpV5.copy(skyTarget).sub(camera.position);
      if (aimDir.lengthSq() > 0.000001) {
        aimDir.normalize();
        const refUp = tmpV2.set(0, 1, 0);
        if (Math.abs(upDir.dot(refUp)) > 0.96) refUp.set(1, 0, 0);
        const tEast = tmpV3.crossVectors(refUp, upDir).normalize();
        const tNorth = tmpV4.crossVectors(upDir, tEast).normalize();
        eva.yaw = Math.atan2(aimDir.dot(tEast), aimDir.dot(tNorth));
        eva.pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(aimDir.dot(upDir), -1, 1)), 0.08, 1.45);
      } else {
        eva.pitch = THREE.MathUtils.clamp(Math.max(eva.pitch, 0.72), -1.45, 1.45);
      }
      surface.skyAssist = 1.25;
      setSkyStatus(`SKY: ${skyId.toUpperCase()}`, true);
      refreshMissionHud(missionTracker.recordSkyLook(surface.targetId));
      return;
    }
    const skyTarget = getEntityPosition(getSurfaceSkyFocusId());
    tmpV1.copy(skyTarget).sub(camera.position);
    if (tmpV1.lengthSq() < 0.000001) tmpV1.set(0, 1, 0);
    const surfR = Math.max(0.0001, getEntityRadius(surface.targetId));
    const skyLookDist = THREE.MathUtils.clamp(surfR * 0.65, Math.max(0.04, controls.minDistance * 1.4), Math.max(0.18, controls.maxDistance * 0.7));
    controls.target.copy(camera.position).addScaledVector(tmpV1.normalize(), skyLookDist);
    camera.lookAt(controls.target);
    surface.skyAssist = 1.3;
    setSkyStatus("SKY: LOCKED", true);
    if (mobileLiteMode) syncMobileUiContext();
    refreshMissionHud(missionTracker.recordSkyLook(surface.targetId));
  };

  const requestEvaPointerLock = () => {
    if (!eva.active) return;
    if (document.pointerLockElement === ui.canvas) return;
    if (ui.canvas.requestPointerLock) {
      try {
        ui.canvas.requestPointerLock();
      } catch {
        // Keep EVA mode usable even if pointer lock is denied.
      }
    }
  };

  const exitEvaMode = (unlockPointer = true) => {
    if (!eva.active) {
      eva.roverMode = false;
      eva.roverSpeed = 0;
      roverCtrl?.update({ visible: false });
      evaCharacter?.hide();
      syncWalkUi();
      return;
    }
    eva.active = false;
    eva.thirdPerson = false;
    eva.roverMode = false;
    eva.roverSpeed = 0;
    eva.pointerLocked = false;
    eva.dragActive = false;
    eva.hover = 0;
    eva.verticalVel = 0;
    eva.thruster = 0;
    eva.sinkRate = 0;
    roverCtrl?.update({ visible: false });
    evaCharacter?.hide();
    controls.enabled = true;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = !surface.active;
    if (unlockPointer && document.pointerLockElement === ui.canvas && document.exitPointerLock) {
      try {
        document.exitPointerLock();
      } catch {
        // Ignore pointer lock exit failures.
      }
    }
    setCameraState();
    syncWalkUi();
    if (mobileLiteMode) {
      if (!spaceNav.enabled) setMobilePadsOpen(false);
      syncMobileUiContext();
    }
  };

  const enterEvaMode = () => {
    if (!surface.active || !surface.targetId || !canUseEva(surface.targetId)) {
      syncWalkUi();
      return;
    }
    surface.landingSequence = null;
    const target = getEntityPosition(surface.targetId);
    tmpV1.copy(camera.position).sub(target);
    if (tmpV1.lengthSq() < 0.000001) tmpV1.set(0.35, 0.62, 0.48);
    eva.radialDir.copy(tmpV1.normalize());
    tmpV2.set(0, 1, 0);
    if (Math.abs(tmpV2.dot(eva.radialDir)) > 0.96) tmpV2.set(1, 0, 0);
    tmpV3.crossVectors(tmpV2, eva.radialDir).normalize(); // east
    tmpV4.crossVectors(eva.radialDir, tmpV3).normalize(); // north
    tmpV2.copy(controls.target).sub(camera.position);
    if (tmpV2.lengthSq() < 0.000001) tmpV2.copy(tmpV4);
    tmpV2.normalize();
    eva.pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(tmpV2.dot(eva.radialDir), -1, 1)), -1.2, 1.2);
    tmpV1.copy(tmpV2).addScaledVector(eva.radialDir, -tmpV2.dot(eva.radialDir));
    if (tmpV1.lengthSq() < 0.000001) tmpV1.copy(tmpV4);
    tmpV1.normalize();
    eva.yaw = Math.atan2(tmpV1.dot(tmpV3), tmpV1.dot(tmpV4));
    eva.active = true;
    ensureSuitBadgeLoaded();
    if (mobileLiteMode) {
      setMobilePadsOpen(true);
      syncMobileUiContext();
    }
    eva.thirdPerson = true;
    eva.windClock = 0;
    eva.hover = 0;
    eva.verticalVel = 0;
    eva.grounded = true;
    eva.jumpQueued = false;
    eva.thruster = 0;
    eva.sinkRate = 0;
    const evaR = getEntityRadius(surface.targetId);
    const evaBodyMesh = getEntityMeshById(surface.targetId);
    const evaBodyQuat = evaBodyMesh ? evaBodyMesh.getWorldQuaternion(tmpQ1) : null;
    const evaGroundOffset = sampleTerrainOffset(surface.targetId, eva.radialDir)
      + (surfaceDetails ? surfaceDetails.sampleLocalHeight(eva.radialDir, evaR, evaBodyQuat) : 0);
    evaCharacter?.setLandingSiteAnchor(target, eva.radialDir, evaR + evaGroundOffset);
    controls.enabled = false;
    controls.enableRotate = false;
    controls.enableZoom = false;
    controls.enablePan = false;
    requestEvaPointerLock();
    setCameraState();
    syncWalkUi();
    refreshMissionHud(missionTracker.recordEvaOrRover(surface.targetId, false));
  };

  const toggleEvaMode = () => {
    if (eva.active) {
      surface.solarManualActive = false;
    surface.solarCyclePlaying = false;
    if (worldUi.expSunCycleBtn) worldUi.expSunCycleBtn.textContent = "▶ دورة شروق/غروب";
    if (worldUi.expSunTimeLabel) worldUi.expSunTimeLabel.textContent = "طبيعي";
    exitEvaMode();
    } else {
      if (surface.traverseMode) setSurfaceTraverseMode(false);
      enterEvaMode();
    }
  };

  const setSurfaceTraverseMode = (enabled) => {
    if (!surface.active || !surface.targetId || !canUseEva(surface.targetId)) {
      surface.traverseMode = false;
      syncTraverseUi();
      return;
    }
    const next = !!enabled;
    if (surface.traverseMode === next) {
      syncTraverseUi();
      return;
    }
    surface.traverseMode = next;
    if (surface.traverseMode) {
      if (eva.active) exitEvaMode();
      surface.landingSequence = null;
      followId = surface.targetId;
      surface.skyAssist = 0;
      controls.enableRotate = false;
      controls.enablePan = false;
      controls.enableZoom = false;
      const target = getEntityPosition(surface.targetId);
      const radius = getEntityRadius(surface.targetId);
      tmpV1.copy(camera.position).sub(target);
      if (tmpV1.lengthSq() < 0.000001) tmpV1.set(0.32, 0.84, 0.42);
      surface.traverseDir.copy(tmpV1.normalize());
      const viewDir = controls.target.clone().sub(camera.position);
      if (viewDir.lengthSq() < 0.000001) viewDir.set(0, 0, -1);
      else viewDir.normalize();
      const ref = Math.abs(surface.traverseDir.y) > 0.92 ? tmpV2.set(1, 0, 0) : tmpV2.set(0, 1, 0);
      tmpV3.crossVectors(ref, surface.traverseDir).normalize();
      tmpV4.crossVectors(surface.traverseDir, tmpV3).normalize();
      tmpV1.copy(viewDir).addScaledVector(surface.traverseDir, -viewDir.dot(surface.traverseDir));
      if (tmpV1.lengthSq() < 0.000001) tmpV1.copy(tmpV4);
      tmpV1.normalize();
      surface.traverseHeading = Math.atan2(tmpV1.dot(tmpV3), tmpV1.dot(tmpV4));
      surface.traverseTargetAltitude = THREE.MathUtils.clamp(radius * 0.02, radius * 0.006, radius * 0.08);
    } else {
      controls.enableRotate = true;
      controls.enablePan = false;
      controls.enableZoom = true;
      surface.skyAssist = 0;
      if (!eva.active) applySurfaceDistance();
    }
    setCameraState();
    syncTraverseUi();
    updateExplorerInfo(surface.targetId);
  };

  const updateSurfaceTraverse = (dt) => {
    if (!surface.active || !surface.targetId || !surface.traverseMode || eva.active) return;
    const target = getEntityPosition(surface.targetId);
    const radius = Math.max(0.0001, getEntityRadius(surface.targetId));
    const normal = surface.traverseDir;
    if (normal.lengthSq() < 0.000001) normal.set(0, 1, 0);
    normal.normalize();

    traverseEast.set(0, 1, 0);
    if (Math.abs(traverseEast.dot(normal)) > 0.96) traverseEast.set(1, 0, 0);
    traverseEast.crossVectors(traverseEast, normal).normalize();
    traverseNorth.crossVectors(normal, traverseEast).normalize();

    const inputForward = (isKeyPressed("KeyW") || isKeyPressed("ArrowUp") ? 1 : 0) - (isKeyPressed("KeyS") || isKeyPressed("ArrowDown") ? 1 : 0);
    const inputSide = (isKeyPressed("KeyD") || isKeyPressed("ArrowRight") ? 1 : 0) - (isKeyPressed("KeyA") || isKeyPressed("ArrowLeft") ? 1 : 0);
    const inputTurn = (isKeyPressed("KeyQ") ? 1 : 0) - (isKeyPressed("KeyE") ? 1 : 0);

    if (inputTurn !== 0) {
      surface.traverseHeading += inputTurn * dt * 1.4;
    }

    const inputLen = Math.hypot(inputForward, inputSide);
    if (inputLen > 0.001) {
      const boost = (isKeyPressed("ShiftLeft") || isKeyPressed("ShiftRight")) ? 2.4 : 1;
      const baseSpeed = radius * 0.11 * boost;
      const arc = baseSpeed * dt / radius;
      traverseForward.copy(traverseNorth).multiplyScalar(inputForward / inputLen)
        .addScaledVector(traverseEast, inputSide / inputLen).normalize();
      normal.addScaledVector(traverseForward, arc).normalize();
      surface.traverseDir.copy(normal);
    }

    traverseEast.set(0, 1, 0);
    if (Math.abs(traverseEast.dot(normal)) > 0.96) traverseEast.set(1, 0, 0);
    traverseEast.crossVectors(traverseEast, normal).normalize();
    traverseNorth.crossVectors(normal, traverseEast).normalize();

    const heightMul = Number(ui.surfaceAltitudeRange.value);
    const desiredAbove = THREE.MathUtils.clamp(
      radius * Math.max(0.0016, (heightMul - 1) * 0.045),
      radius * 0.0016,
      radius * 0.075
    );
    surface.traverseTargetAltitude += (desiredAbove - surface.traverseTargetAltitude) * Math.min(1, dt * 2.2);

    const traverseBodyMesh = getEntityMeshById(surface.targetId);
    const traverseBodyQuat = traverseBodyMesh ? traverseBodyMesh.getWorldQuaternion(tmpQ1) : null;
    const terrainOffset = sampleTerrainOffset(surface.targetId, normal)
      + (surfaceDetails ? surfaceDetails.sampleLocalHeight(normal, radius, traverseBodyQuat) : 0);
    const dist = radius + Math.max(-radius * 0.12, terrainOffset) + surface.traverseTargetAltitude;
    camera.position.copy(target).addScaledVector(normal, dist);

    traverseForward.copy(traverseNorth).multiplyScalar(Math.cos(surface.traverseHeading))
      .addScaledVector(traverseEast, Math.sin(surface.traverseHeading)).normalize();
    const lookDist = Math.max(radius * 1.25, 1.8);
    controls.target.copy(camera.position)
      .addScaledVector(traverseForward, lookDist)
      .addScaledVector(normal, -surface.traverseTargetAltitude * 0.5);
    camera.up.copy(normal);
  };

  const onEvaPointerLockChange = () => {
    eva.pointerLocked = document.pointerLockElement === ui.canvas;
    if (!eva.active) return;
    if (eva.pointerLocked) setWalkStatus("EVA: ON", true);
    else setWalkStatus("EVA: ON (Click Canvas)", true);
  };

  const onEvaMouseMove = (event) => {
    if (!eva.active || !eva.pointerLocked) return;
    const sensitivity = 0.0019;
    eva.yaw -= event.movementX * sensitivity;
    eva.pitch = THREE.MathUtils.clamp(eva.pitch - event.movementY * sensitivity, -1.45, 1.45);
  };

  const onSimKeyDown = (event) => {
    if (event.code === "Escape" && photoModeActive) {
      event.preventDefault();
      setPhotoModeEnabled(false);
      return;
    }
    if (event.code === "KeyK" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const kTag = (event.target?.tagName || "").toLowerCase();
      if (kTag !== "input" && kTag !== "select" && kTag !== "textarea") {
        event.preventDefault();
        setPhotoModeEnabled(!photoModeActive);
        return;
      }
    }
    if (event.code === "Escape" && mouseContext.open) {
      event.preventDefault();
      closeMouseMenu();
      return;
    }
    if (event.code === "KeyM") {
      event.preventDefault();
      setSpaceNavEnabled(!spaceNav.enabled);
      return;
    }
    if (event.code === "KeyB" && spaceNav.enabled && !surface.active && spacecraftState.lastTelemetry?.primaryId) {
      event.preventDefault();
      const targetPos = getEntityPosition(spacecraftState.lastTelemetry.primaryId, tmpPosA);
      const radial = tmpV1.copy(camera.position).sub(targetPos);
      const dist = radial.length();
      if (dist > 0.001) {
        radial.divideScalar(dist);
        const tangent = tmpV2.set(-radial.z, 0, radial.x);
        if (tangent.lengthSq() < 0.0001) tangent.set(1, 0, 0);
        tangent.normalize();
        const step = Math.max(0.05, dist * 0.08);
        camera.position.addScaledVector(tangent, step);
        controls.target.copy(targetPos);
        setValidationStatus("Δv BURN: CIRCULARIZE", true);
        if (worldUi.expContextTag) worldUi.expContextTag.textContent = "MODE: مناورة Δv مدارية";
      }
      return;
    }
    if (event.code === "KeyG" && surface.active) {
      event.preventDefault();
      setSurfaceTraverseMode(!surface.traverseMode);
      return;
    }
    if (event.code === "Digit1" || event.code === "Digit2" || event.code === "Digit3") {
      const mode = event.code === "Digit1" ? "assist" : (event.code === "Digit2" ? "realistic" : "hardcore");
      landingRealismMode = mode;
      updateLandingRealismUi();
      if (surface.active && !eva.active && !surface.traverseMode) startSurfaceLandingSequence();
      updateExplorerInfo(surface.targetId || explorerTargetId);
      return;
    }
    const tag = (event.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea" || event.target?.isContentEditable) return;
    if ((event.code === "PageUp" || event.code === "Equal") && spaceNav.enabled) {
      event.preventDefault();
      stepSpaceNavSpeed(1);
      return;
    }
    if ((event.code === "PageDown" || event.code === "Minus") && spaceNav.enabled) {
      event.preventDefault();
      stepSpaceNavSpeed(-1);
      return;
    }
    if (event.code === "Home" && spaceNav.enabled) {
      event.preventDefault();
      spaceNav.speedStep = 0;
      updateSpaceNavHud();
      return;
    }
    if (event.repeat && event.code === "KeyV") return;
    keys[event.code] = true;
    if (event.code === "Space") eva.jumpQueued = true;
    if (event.code === "KeyV" && surface.active) {
      event.preventDefault();
      toggleEvaMode();
    }
    if (event.code === "KeyH" && surface.active) {
      event.preventDefault();
      triggerSkyLook();
    }
    if (event.code === "KeyT") {
      event.preventDefault();
      setFlightComputerMode("target", explorerTargetId || followId || "earth");
    }
    if (event.code === "KeyP" && !surface.active) {
      event.preventDefault();
      setFlightComputerMode("prograde", explorerTargetId || followId || "earth");
    }
    if (event.code === "KeyR") {
      event.preventDefault();
      setFlightComputerMode("retrograde", explorerTargetId || followId || "earth");
    }
    if (event.code === "KeyN") {
      event.preventDefault();
      setFlightComputerMode("normal", explorerTargetId || followId || "earth");
    }
    if (event.code === "KeyF") {
      event.preventDefault();
      setFlightComputerMode("off");
    }
    if (event.code === "KeyI" && !surface.active && !eva.active) {
      event.preventDefault();
      setSpaceNavInertialMode(!spaceNav.inertialMode);
    }
    if (event.code === "KeyL" && surface.active) {
      event.preventDefault();
      const solarNow = surface.targetId ? getSurfaceSolarState(surface.targetId) : null;
      const autoOn = solarNow ? solarNow.dayView < 0.54 : false;
      const currentlyOn = eva.headlampOverride === null ? autoOn : eva.headlampOverride;
      eva.headlampOverride = !currentlyOn;
    }
    if (surface.active && event.code === "KeyP" && canUseEva(surface.targetId)) {
      event.preventDefault();
      plantExpeditionFlag();
      return;
    }
    if (event.code === "KeyO" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const oTag = (event.target?.tagName || "").toLowerCase();
      if (oTag !== "input" && oTag !== "select" && oTag !== "textarea") {
        event.preventDefault();
        toggleOrCycleTelescope();
        return;
      }
    }
    if (eva.active && event.code === "KeyC") {
      event.preventDefault();
      toggleEvaCameraView();
    }
    if (surface.active && event.code === "KeyX" && !event.altKey) {
      event.preventDefault();
      toggleRoverMode();
    }
    if (spaceNav.enabled && !eva.active && (
      event.code === "Space"
      || event.code === "KeyW"
      || event.code === "KeyA"
      || event.code === "KeyS"
      || event.code === "KeyD"
      || event.code === "KeyQ"
      || event.code === "KeyE"
      || event.code === "KeyZ"
      || event.code === "KeyX"
      || event.code === "ArrowUp"
      || event.code === "ArrowLeft"
      || event.code === "ArrowDown"
      || event.code === "ArrowRight"
    )) {
      event.preventDefault();
    }
    if (surface.traverseMode && !eva.active && (
      event.code === "Space"
      || event.code === "KeyW"
      || event.code === "KeyA"
      || event.code === "KeyS"
      || event.code === "KeyD"
      || event.code === "KeyQ"
      || event.code === "KeyE"
      || event.code === "ArrowUp"
      || event.code === "ArrowLeft"
      || event.code === "ArrowDown"
      || event.code === "ArrowRight"
      || event.code === "ShiftLeft"
      || event.code === "ShiftRight"
    )) {
      event.preventDefault();
    }
    if (eva.active && (
      event.code === "Space"
      || event.code === "KeyW"
      || event.code === "KeyA"
      || event.code === "KeyS"
      || event.code === "KeyD"
      || event.code === "ArrowUp"
      || event.code === "ArrowLeft"
      || event.code === "ArrowDown"
      || event.code === "ArrowRight"
      || event.code === "ShiftLeft"
      || event.code === "ShiftRight"
    )) {
      event.preventDefault();
    }
  };

  const onSimKeyUp = (event) => {
    keys[event.code] = false;
  };

  const onWindowBlur = () => {
    closeMouseMenu();
    Object.keys(keys).forEach((code) => {
      keys[code] = false;
    });
    touchControls.sprintHeld = false;
    touchControls.brakeHeld = false;
    touchControls.jumpHeld = false;
    touchControls.moveActive = false;
    touchControls.lookActive = false;
    touchControls.moveDelta.set(0, 0);
    touchControls.lookDelta.set(0, 0);
    eva.dragActive = false;
    eva.dragPointerId = null;
    if (typeof canvasTouchState !== "undefined") {
      canvasTouchState.activePointers.clear();
      canvasTouchState.primaryId = null;
      canvasTouchState.moved = 0;
      canvasTouchState.hadMultiTouch = false;
    }
    if (surface.traverseMode) setSurfaceTraverseMode(false);
  };

  const onVisibilityChange = () => {
    runtimeState.pageHidden = document.visibilityState === "hidden";
    if (runtimeState.pageHidden) {
      onWindowBlur();
      frameScheduler.suspend();
    } else if (!runtimeState.contextLost) {
      lastT = performance.now();
      frameScheduler.resume(lastT);
    }
  };

  const onWebGlContextLost = (event) => {
    event?.preventDefault?.();
    runtimeState.contextLost = true;
    onWindowBlur();
    frameScheduler.suspend();
    setValidationStatus("WEBGL: CONTEXT LOST", true);
  };

  const onWebGlContextRestored = () => {
    runtimeState.contextLost = false;
    setValidationStatus("WEBGL: RESTORING", true);
    lastT = performance.now();
    frameScheduler.resume(lastT);
    window.setTimeout(() => window.location.reload(), 120);
  };

  const updateEvaMotion = (dt) => {
    if (!eva.active || !surface.active || !surface.targetId) return;
    const id = surface.targetId;
    if (!canUseEva(id)) {
      surface.solarManualActive = false;
    surface.solarCyclePlaying = false;
    if (worldUi.expSunCycleBtn) worldUi.expSunCycleBtn.textContent = "▶ دورة شروق/غروب";
    if (worldUi.expSunTimeLabel) worldUi.expSunTimeLabel.textContent = "طبيعي";
    exitEvaMode();
      return;
    }

    const gravity = getSurfaceGravity(id);
    const target = getEntityPosition(id);
    const radius = Math.max(0.0001, getEntityRadius(id));
    const gravityNorm = gravity / 9.81;
    const climate = getCurrentClimate(id);
    const pressureBar = Number(climate?.pressureBar || 0);
    const windKmh = Number(climate?.windKmh || 0);
    eva.windClock += dt;
    const suitEnv = computeSuitEnvironmentalPhysics({
      pressureBar,
      tempC: Number(climate?.tempC ?? -63),
      windKmh,
      gravityMs2: gravity,
      gustPhase: eva.windClock
    });
    eva.lastSuitEnv = suitEnv;

    tmpV1.copy(eva.radialDir).normalize();
    if (tmpV1.lengthSq() < 0.000001) tmpV1.set(0, 1, 0);
    eva.radialDir.copy(tmpV1);

    tmpV2.set(0, 1, 0);
    if (Math.abs(tmpV1.dot(tmpV2)) > 0.96) tmpV2.set(1, 0, 0);
    tmpV3.crossVectors(tmpV2, tmpV1).normalize(); // east
    tmpV4.crossVectors(tmpV1, tmpV3).normalize(); // north
    const yawCos = Math.cos(eva.yaw);
    const yawSin = Math.sin(eva.yaw);
    tmpV2.copy(tmpV4).multiplyScalar(yawCos).addScaledVector(tmpV3, yawSin).normalize(); // forward on tangent
    tmpV3.crossVectors(tmpV2, tmpV1).normalize(); // right on tangent

    // Lateral physical wind gust push when wind force overcomes local gravity friction
    if (suitEnv.windDriftRatio > 0.01) {
      const gustEast = (Math.sin(eva.windClock * 1.4) * 0.5 + 0.5) * suitEnv.windDriftRatio * 0.012 * dt;
      eva.radialDir.addScaledVector(tmpV3, gustEast).normalize();
    }

    const moveZ = (isKeyPressed("KeyW") || isKeyPressed("ArrowUp") ? 1 : 0) - (isKeyPressed("KeyS") || isKeyPressed("ArrowDown") ? 1 : 0);
    const moveX = (isKeyPressed("KeyD") || isKeyPressed("ArrowRight") ? 1 : 0) - (isKeyPressed("KeyA") || isKeyPressed("ArrowLeft") ? 1 : 0);
    const inputLen = Math.hypot(moveX, moveZ);
    const boostKey = isKeyPressed("ShiftLeft") || isKeyPressed("ShiftRight");

    if (eva.roverMode) {
      const rDyn = computeRoverDynamicsStep({
        currentSpeed: eva.roverSpeed,
        steerAngle: eva.roverSteer,
        throttleInput: moveZ,
        steerInput: -moveX,
        boost: boostKey,
        gravityMs2: gravity,
        mediumDragMul: suitEnv.mediumDragMul,
        dt
      });
      eva.roverSpeed = rDyn.speed;
      eva.roverSteer = rDyn.steerAngle;
      if (Math.abs(eva.roverSpeed) > 0.005) {
        eva.yaw -= eva.roverSteer * eva.roverSpeed * dt * 2.2;
        const fwdUnit = tmpV4.copy(tmpV2).normalize();
        const arc = (eva.roverSpeed * radius * 0.048 * dt) / Math.max(0.0001, radius);
        eva.radialDir.addScaledVector(fwdUnit, arc).normalize();
      }
      eva.stridePhase = 0;
    } else if (inputLen > 0.001) {
      const sprint = boostKey ? 1.45 : 1;
      const speed = radius * THREE.MathUtils.clamp(0.022 + Math.sqrt(9.81 / gravity) * 0.006, 0.016, 0.052) * sprint * suitEnv.mediumDragMul;
      const arc = speed * dt / Math.max(0.0001, radius);
      tmpV4.copy(tmpV2).multiplyScalar(moveZ / inputLen).addScaledVector(tmpV3, moveX / inputLen).normalize();
      eva.radialDir.addScaledVector(tmpV4, arc).normalize();
      if (eva.grounded) {
        const cadence = THREE.MathUtils.clamp(6.8 * Math.sqrt(gravityNorm), 3.6, 11.5) * sprint * Math.max(0.45, suitEnv.mediumDragMul);
        eva.stridePhase += dt * cadence;
      }
    } else if (eva.grounded) {
      eva.stridePhase = 0;
    }

    if (!eva.roverMode && eva.jumpQueued && eva.grounded) {
      const jumpImpulse = radius * THREE.MathUtils.clamp(0.42 + Math.sqrt(9.81 / gravity) * 0.22, 0.34, 1.35) * Math.max(0.5, suitEnv.mediumDragMul);
      eva.verticalVel = jumpImpulse;
      eva.grounded = false;
      eva.freeFall = false;
      eva.chuteOpen = false;
    }
    eva.jumpQueued = false;

    const gravityScene = radius * THREE.MathUtils.clamp(gravityNorm, 0.05, 2.8) * 0.9;
    let accel = -gravityScene;
    // True aerodynamic drag + parachute/thruster braking during high-altitude free fall
    if (!eva.grounded && eva.verticalVel < 0) {
      const altRatio = eva.hover / Math.max(0.0001, radius);
      const localPressure = pressureBar * Math.exp(-altRatio * 4.5);
      const dragCoeff = eva.chuteOpen ? (pressureBar >= 0.04 ? 9.5 : 0.4) : 1.1;
      const dragDecel = Math.min(Math.abs(eva.verticalVel) * 4.2, localPressure * dragCoeff * (eva.verticalVel * eva.verticalVel) / Math.max(0.01, radius));
      accel += dragDecel;
      // Retro-thrusters on airless worlds when player activates brake/chute
      if (eva.chuteOpen && pressureBar < 0.04) {
        accel += Math.max(gravityScene * 1.45, Math.abs(eva.verticalVel) * 2.2);
      }
    } else if (!eva.grounded && isKeyPressed("Space")) {
      // Gentle EVA low-g micro-thruster assist while airborne
      accel += gravityScene * 0.55;
    }

    const prevFall = -eva.verticalVel;
    eva.verticalVel += accel * dt;
    eva.hover += eva.verticalVel * dt;
    if (eva.hover <= 0) {
      if (!eva.grounded && prevFall > radius * 0.14) {
        eva.landingDip = THREE.MathUtils.clamp((prevFall / Math.max(0.001, radius)) * 0.08, 0.015, 0.09);
        if (audio.enabled) triggerLandingPulse(THREE.MathUtils.clamp(prevFall / Math.max(0.001, radius), 0.25, 0.95));
      }
      eva.hover = 0;
      eva.verticalVel = 0;
      eva.grounded = true;
      eva.freeFall = false;
      eva.chuteOpen = false;
    } else {
      eva.grounded = false;
    }
    eva.landingDip = Math.max(0, eva.landingDip - dt * 0.24);
    eva.sinkRate = -eva.verticalVel;
    eva.dropAltM = Math.round((eva.hover / Math.max(0.0001, radius)) * 4500);
    eva.fallSpeedMs = Math.max(0, Math.round((eva.sinkRate / Math.max(0.0001, radius)) * 185));

    tmpV1.copy(eva.radialDir).normalize();
    const evaBodyMesh = getEntityMeshById(id);
    const evaBodyQuat = evaBodyMesh ? evaBodyMesh.getWorldQuaternion(tmpQ1) : null;
    const terrainOffset = sampleTerrainOffset(id, tmpV1);
    const localBump = surfaceDetails ? surfaceDetails.sampleLocalHeight(tmpV1, radius, evaBodyQuat) : 0;
    const eyeHeight = getEvaEyeHeight(radius, gravity);
    const bobOffset = eva.grounded && inputLen > 0.001 ? Math.sin(eva.stridePhase) * (eyeHeight * 0.085) : 0;
    const groundRadius = Math.max(radius * 0.88, radius + Math.max(-radius * 0.12, terrainOffset) + localBump);

    tmpV2.set(0, 1, 0);
    if (Math.abs(tmpV1.dot(tmpV2)) > 0.96) tmpV2.set(1, 0, 0);
    tmpV3.crossVectors(tmpV2, tmpV1).normalize();
    tmpV4.crossVectors(tmpV1, tmpV3).normalize();
    const forwardFlat = tmpV2.copy(tmpV4).multiplyScalar(Math.cos(eva.yaw)).addScaledVector(tmpV3, Math.sin(eva.yaw)).normalize();
    const rightTangent = tmpV5.crossVectors(forwardFlat, tmpV1).normalize();

    const visorTintHex = id === "mars" ? 0x6b2814 : (id === "venus" ? 0x92400e : (id === "titan" ? 0x78350f : 0x1a0c00));
    const jetActive = (!eva.roverMode && !eva.grounded && (isKeyPressed("Space") || (eva.chuteOpen && pressureBar < 0.04))) ? 1.0 : 0.0;
    evaCharacter?.update({
      active: true,
      thirdPerson: eva.thirdPerson && !eva.roverMode,
      planetCenter: target,
      radialUp: tmpV1,
      forwardFlat,
      groundRadius,
      eyeHeight,
      hover: eva.hover,
      stridePhase: eva.stridePhase,
      windDynamicPa: suitEnv.windDynamicPa,
      windLeanRad: suitEnv.windDriftRatio * 0.45,
      visorColorHex: visorTintHex,
      jetpackThrust: jetActive,
      dt
    });

    let roverPitchRad = 0;
    let roverRollRad = 0;
    if (eva.roverMode) {
      const roverProbeSpan = Math.max(0.0005, (eyeHeight * 1.4) / radius);
      const sampleSlopeHeight = (dirVec, sign) => {
        tmpPosB.copy(tmpV1).addScaledVector(dirVec, sign * roverProbeSpan).normalize();
        return sampleTerrainOffset(id, tmpPosB) + (surfaceDetails ? surfaceDetails.sampleLocalHeight(tmpPosB, radius, evaBodyQuat) : 0);
      };
      const slopeOut = computeRoverSlopeAngles({
        hFront: sampleSlopeHeight(forwardFlat, 1),
        hBack: sampleSlopeHeight(forwardFlat, -1),
        hLeft: sampleSlopeHeight(rightTangent, -1),
        hRight: sampleSlopeHeight(rightTangent, 1),
        wheelBase: roverProbeSpan * 2 * radius,
        trackWidth: roverProbeSpan * 2 * radius
      });
      roverPitchRad = slopeOut.pitchRad;
      roverRollRad = slopeOut.rollRad;
    }
    const roverDustColor = id === "mars"
      ? 0xc86e46
      : (id === "titan" ? 0xa36426 : (id === "io" ? 0xc2a23a : (id === "europa" || id === "enceladus" ? 0xdbf0ff : 0x8d939e)));
    roverCtrl?.update({
      visible: eva.roverMode,
      planetCenter: target,
      radialUp: tmpV1,
      forwardFlat,
      groundRadius,
      unitScale: eyeHeight * 1.35,
      speed: eva.roverSpeed,
      steerAngle: eva.roverSteer,
      pitchRad: roverPitchRad,
      rollRad: roverRollRad,
      headlightOn: Boolean(evaHeadlamp && evaHeadlamp.intensity > 0.1),
      dustColorHex: roverDustColor,
      dt
    });

    // Leave persistent ground boot footprints or 6x6 rover tire tracks on soft planetary dust/frost
    if (eva.grounded && (eva.roverMode ? Math.abs(eva.roverSpeed) > 0.04 : inputLen > 0.001)) {
      const groundWorld = tmpPosB.copy(target).addScaledVector(tmpV1, groundRadius);
      surfaceTracks?.stampTrack({
        position: groundWorld,
        normal: tmpV1,
        forward: forwardFlat,
        width: eyeHeight * (eva.roverMode ? 4.8 : 1.45),
        length: eyeHeight * (eva.roverMode ? 2.4 : 1.15),
        strideSep: eyeHeight * (eva.roverMode ? 1.55 : 0.72)
      });
    }

    if (eva.roverMode) {
      camera.position
        .copy(target)
        .addScaledVector(tmpV1, groundRadius + eyeHeight * 2.75)
        .addScaledVector(forwardFlat, -eyeHeight * 5.2)
        .addScaledVector(rightTangent, eyeHeight * 0.35);
    } else if (eva.thirdPerson) {
      camera.position
        .copy(target)
        .addScaledVector(tmpV1, groundRadius + eva.hover + eyeHeight * 1.58)
        .addScaledVector(forwardFlat, -eyeHeight * 2.85)
        .addScaledVector(rightTangent, eyeHeight * 0.45);
    } else {
      const dist = Math.max(radius * 1.0005, groundRadius + eyeHeight + eva.hover + bobOffset - eyeHeight * eva.landingDip * 3.5);
      camera.position.copy(target).addScaledVector(tmpV1, dist);
    }

    // Lock local surface zenith to camera.up every step so walking around moons/spheres never tilts the horizon upside-down!
    camera.up.copy(tmpV1);
    const pitchCos = Math.cos(eva.pitch);
    const pitchSin = Math.sin(eva.pitch);
    tmpV3.copy(forwardFlat).multiplyScalar(pitchCos).addScaledVector(tmpV1, pitchSin).normalize();
    controls.target.copy(camera.position).addScaledVector(tmpV3, Math.max(4.2, radius * 2.2));
    camera.lookAt(controls.target);

    if (eva.freeFall && !eva.grounded) {
      setWalkStatus(`سقوط حر • ${eva.dropAltM}م (${eva.fallSpeedMs} م/ث)`, true);
    } else if (eva.active && !eva.pointerLocked) {
      setWalkStatus(`EVA: ON (${gravity.toFixed(2)} m/s²)`, true);
    } else {
      setWalkStatus(`EVA: ON • ${gravity.toFixed(2)} m/s²`, true);
    }
  };

  const startFreeFallDrop = () => {
    if (!surface.active || !surface.targetId) return;
    const id = surface.targetId;
    if (!canUseEva(id)) return;
    if (!eva.active) enterEvaMode();
    const radius = Math.max(0.0001, getEntityRadius(id));
    eva.hover = radius * 0.42;
    eva.verticalVel = 0;
    eva.grounded = false;
    eva.freeFall = true;
    eva.chuteOpen = false;
    eva.pitch = -0.62;
    surface.telemetryTick = 1;
    refreshMissionHud(missionTracker.recordEvaOrRover(id, false));
  };

  const toggleDropChute = () => {
    if (!eva.active || eva.grounded) return;
    eva.chuteOpen = !eva.chuteOpen;
    surface.telemetryTick = 1;
    if (surface.targetId) refreshMissionHud(missionTracker.recordEvaOrRover(surface.targetId, false));
  };

  const applyAtmosphereLayers = (altitudeR) => {
    if (!surface.active || !surface.targetId) return;
    const id = surface.targetId;
    const mode = getEnvMode(id);
    const sky = surface.skyDome?.mesh;
    const atmo = surface.atmosphere?.mesh;
    const layerFade = THREE.MathUtils.clamp(1 - altitudeR * 1.6, 0.08, 1);
    if (sky?.material) {
      const base = getSkyPreset(mode).opacity;
      sky.material.opacity = base * layerFade;
    }
    if (atmo?.material) {
      const pressure = getCurrentClimate(id).pressureBar;
      const gasMode = mode === "gas_storm" || mode === "gas_ice_storm";
      const titanMode = mode === "titan_haze";
      const cap = gasMode ? 0.68 : (titanMode ? 0.74 : 0.42);
      const base = gasMode ? 0.14 : (titanMode ? 0.18 : 0.08);
      atmo.material.opacity = Math.min(cap, (base + pressure * 0.03) * layerFade);
    }
  };

  const enforceSurfaceClearance = (clearanceMul = 0.012) => {
    if (!surface.active || !surface.targetId || eva.active) return;
    const target = getEntityPosition(surface.targetId);
    const radius = getEntityRadius(surface.targetId);
    const mode = getEnvMode(surface.targetId);
    const dir = camera.position.clone().sub(target);
    if (dir.lengthSq() < 0.0000001) dir.set(0.3, 0.22, 1);
    dir.normalize();
    const clrBodyMesh = getEntityMeshById(surface.targetId);
    const clrBodyQuat = clrBodyMesh ? clrBodyMesh.getWorldQuaternion(tmpQ1) : null;
    const terrainOffset = sampleTerrainOffset(surface.targetId, dir)
      + (surfaceDetails ? surfaceDetails.sampleLocalHeight(dir, radius, clrBodyQuat) : 0);
    const atmosphericPad = (mode === "gas_storm" || mode === "gas_ice_storm")
      ? (surface.isGasPlunge ? radius * 0.02 : radius * 0.16)
      : radius * clearanceMul;
    const minDist = radius + Math.max(-radius * 0.16, terrainOffset) + atmosphericPad;
    const currentDist = camera.position.distanceTo(target);
    if (currentDist < minDist) {
      const correction = target.clone().add(dir.multiplyScalar(minDist));
      camera.position.lerp(correction, 0.42);
      if (camera.position.distanceTo(correction) < radius * 0.0008) {
        camera.position.copy(correction);
      }
    }
  };

  const DEFAULT_LANDING_PROFILE = {
    maxSinkMul: 1,
    thrustMul: 1,
    dragMul: 1,
    driftMul: 1,
    lateralMul: 1,
    hoverBrakeMul: 1,
    touchdownSoftness: 1,
    stageSink: {
      entry: 1,
      retro: 1,
      approach: 1,
      flare: 1,
      hover: 1,
      touchdown: 1
    },
    pid: { p: 1, i: 1, d: 1 }
  };

  const LANDING_REALISM_MODELS = {
    assist: {
      key: "assist",
      label: "ASSIST",
      sink: 0.82,
      thrust: 1.16,
      drag: 1.2,
      drift: 0.78,
      pid: 1.12,
      chuteDrag: 1.3,
      chuteDeploy: 1.28,
      heat: 0.76,
      touchdownTolerance: 1.25
    },
    realistic: {
      key: "realistic",
      label: "REALISTIC",
      sink: 1,
      thrust: 1,
      drag: 1,
      drift: 1,
      pid: 1,
      chuteDrag: 1.15,
      chuteDeploy: 1,
      heat: 1,
      touchdownTolerance: 1
    },
    hardcore: {
      key: "hardcore",
      label: "HARDCORE",
      sink: 1.18,
      thrust: 0.9,
      drag: 0.88,
      drift: 1.22,
      pid: 0.9,
      chuteDrag: 1.04,
      chuteDeploy: 0.9,
      heat: 1.24,
      touchdownTolerance: 0.82
    }
  };

  const getLandingRealismModel = (mode = landingRealismMode) => LANDING_REALISM_MODELS[mode] || LANDING_REALISM_MODELS.realistic;

  const updateLandingRealismUi = () => {
    const model = getLandingRealismModel();
    landingRealismMode = model.key;
    ui.landingRealismSelect.value = model.key;
    ui.landingRealismTag.textContent = `نموذج الهبوط: ${model.label}`;
  };

  const TERRAIN_DETAIL_PRESETS = {
    balanced: {
      key: "balanced",
      label: "BALANCED",
      displacementSolidMul: 1,
      displacementGasMul: 1,
      bumpMul: 1,
      normalMul: 1,
      lodBoost: 0
    },
    ultra: {
      key: "ultra",
      label: "ULTRA",
      displacementSolidMul: 1.28,
      displacementGasMul: 1.12,
      bumpMul: 1.18,
      normalMul: 1.28,
      lodBoost: 1
    }
  };

  const getTerrainDetailPreset = (key = terrainDetailPreset) => TERRAIN_DETAIL_PRESETS[key] || TERRAIN_DETAIL_PRESETS.balanced;

  const updateTerrainDetailUi = () => {
    const preset = getTerrainDetailPreset();
    terrainDetailPreset = preset.key;
    ui.terrainDetailSelect.value = preset.key;
    ui.terrainDetailTag.textContent = `التضاريس: ${preset.key === "ultra" ? "فائقة" : "متوازنة"}`;
    const ultra = preset.key === "ultra";
    ui.terrainDetailTag.style.color = ultra ? "#ffd9a6" : "#a9d0ff";
    ui.terrainDetailTag.style.borderColor = ultra ? "rgba(255, 196, 120, 0.38)" : "rgba(131, 188, 255, 0.22)";
  };

  const applyTerrainDetailRuntime = () => {
    const preset = getTerrainDetailPreset();
    terrainRuntime.forEach((runtime) => {
      if (!runtime?.material) return;
      const dispBase = runtime.baseDisplacementScale || runtime.displacementScale || 0;
      const dispMul = runtime.solid ? preset.displacementSolidMul : preset.displacementGasMul;
      const disp = dispBase * dispMul;
      runtime.displacementScale = disp;
      runtime.displacementBias = -(Math.abs(runtime.baseDisplacementBias ?? dispBase * 0.5)) * dispMul;

      runtime.material.displacementScale = runtime.displacementScale;
      runtime.material.displacementBias = runtime.displacementBias;
      runtime.material.bumpScale = (runtime.baseBumpScale || runtime.material.bumpScale || 0) * preset.bumpMul;
      if (runtime.material.normalScale) {
        const n = (runtime.baseNormalScale || 1) * preset.normalMul;
        runtime.material.normalScale.set(n, n);
      }
      runtime.material.needsUpdate = true;
    });
    if (surface.active && surface.targetId && canUseEva(surface.targetId)) {
      applySurfaceTargetLod(surface.targetId);
    }
    updateExplorerInfo(surface.targetId || explorerTargetId);
  };

  const setTerrainDetailPreset = (key, persist = false) => {
    const preset = getTerrainDetailPreset(lowEndMobile ? "balanced" : key);
    terrainDetailPreset = preset.key;
    updateTerrainDetailUi();
    applyTerrainDetailRuntime();
    if (!persist) return;
    try {
      localStorage.setItem(ORBIT_TERRAIN_DETAIL_KEY, preset.key);
    } catch {
      // Ignore storage restrictions in privacy contexts.
    }
  };

  const restoreTerrainDetailPreset = () => {
    let saved = null;
    try {
      saved = localStorage.getItem(ORBIT_TERRAIN_DETAIL_KEY);
    } catch {
      saved = null;
    }
    const key = (!lowEndMobile && saved === "ultra") ? "ultra" : "balanced";
    setTerrainDetailPreset(key);
  };

  const mergeLandingProfile = (base, override = null) => {
    if (!override) return base;
    return {
      ...base,
      ...override,
      stageSink: { ...base.stageSink, ...(override.stageSink || {}) },
      pid: { ...base.pid, ...(override.pid || {}) }
    };
  };

  const getLandingProfile = (id, mode) => {
    const modeProfile = landingProfileByMode[mode] || null;
    const idProfile = landingProfileById[id] || null;
    const merged = mergeLandingProfile(mergeLandingProfile(DEFAULT_LANDING_PROFILE, modeProfile), idProfile);
    return {
      ...merged,
      tag: idProfile ? id.toUpperCase() : mode.toUpperCase().replace(/_/g, "-")
    };
  };

  const LANDING_STAGE_LABEL = {
    entry: "ENTRY",
    retro: "RETRO",
    chute: "CHUTE",
    approach: "APPROACH",
    flare: "FLARE",
    hover: "HOVER",
    touchdown: "TOUCHDOWN",
    landed: "LANDED"
  };

  const getLandingStageLabel = (stage) => LANDING_STAGE_LABEL[stage] || "DESCENT";

  const getLandingStage = (seq, alt) => {
    const radius = Math.max(0.0001, seq.radius);
    const initAlt = Math.max(0.0001, seq.initialAltitude);
    if (alt > Math.max(radius * 0.42, initAlt * 0.58)) return "entry";
    if (alt > Math.max(radius * 0.18, initAlt * 0.26)) return "retro";
    if (seq.parachuteEligible && alt > Math.max(radius * 0.09 * (seq.realism?.chuteDeploy ?? 1), initAlt * 0.14 * (seq.realism?.chuteDeploy ?? 1))) return "chute";
    if (alt > Math.max(radius * 0.06, initAlt * 0.09)) return "approach";
    if (alt > Math.max(radius * 0.02, initAlt * 0.028)) return "flare";
    if (alt > Math.max(radius * 0.006, initAlt * 0.01)) return "hover";
    return "touchdown";
  };

  const getLandingTargetSink = (seq, stage, alt) => {
    const radius = Math.max(0.0001, seq.radius);
    const initAlt = Math.max(0.0001, seq.initialAltitude);
    const altRatio = THREE.MathUtils.clamp(alt / initAlt, 0, 1.8);
    const gasMode = seq.mode === "gas_storm" || seq.mode === "gas_ice_storm";
    const gasMul = gasMode ? 1.18 : 1;
    const stageMul = seq.profile?.stageSink?.[stage] ?? 1;
    if (stage === "entry") {
      return THREE.MathUtils.clamp(seq.maxSink * (0.82 + altRatio * 0.22) * gasMul * stageMul, radius * 0.02, seq.maxSink * 1.1);
    }
    if (stage === "retro") {
      return THREE.MathUtils.clamp(seq.maxSink * (0.58 + altRatio * 0.2) * gasMul * stageMul, radius * 0.012, seq.maxSink * 0.92);
    }
    if (stage === "chute") {
      return THREE.MathUtils.clamp(seq.maxSink * (0.24 + altRatio * 0.12) * gasMul * stageMul, radius * 0.004, seq.maxSink * 0.42);
    }
    if (stage === "approach") {
      return THREE.MathUtils.clamp(seq.maxSink * (0.34 + altRatio * 0.14) * stageMul, radius * 0.005, seq.maxSink * 0.56);
    }
    if (stage === "flare") {
      return THREE.MathUtils.clamp(seq.maxSink * (0.16 + altRatio * 0.06) * stageMul, radius * 0.0022, seq.maxSink * 0.28);
    }
    if (stage === "hover") {
      return THREE.MathUtils.clamp((radius * 0.0011 + alt * 0.055) * stageMul, radius * 0.0007, radius * 0.02);
    }
    return THREE.MathUtils.clamp(alt * 0.48 * stageMul, radius * 0.00042, radius * 0.009);
  };

  const getLandingControlProfile = (stage, profile, realism = null) => {
    const pid = profile?.pid || DEFAULT_LANDING_PROFILE.pid;
    const pidScale = realism?.pid ?? 1;
    const lateralMul = profile?.lateralMul ?? 1;
    const base = (
      stage === "entry" ? { p: 1.25, i: 0.02, d: 0.12, lateral: 0.42, floor: 0.05 }
        : stage === "retro" ? { p: 1.9, i: 0.03, d: 0.2, lateral: 0.54, floor: 0.12 }
          : stage === "chute" ? { p: 2.2, i: 0.033, d: 0.23, lateral: 0.6, floor: 0.14 }
          : stage === "approach" ? { p: 2.5, i: 0.04, d: 0.3, lateral: 0.72, floor: 0.2 }
            : stage === "flare" ? { p: 3.1, i: 0.045, d: 0.43, lateral: 0.84, floor: 0.28 }
              : stage === "hover" ? { p: 3.9, i: 0.05, d: 0.55, lateral: 0.96, floor: 0.34 }
                : { p: 4.4, i: 0.05, d: 0.62, lateral: 1.05, floor: 0.38 }
    );
    return {
      p: base.p * (pid.p ?? 1) * pidScale,
      i: base.i * (pid.i ?? 1) * pidScale,
      d: base.d * (pid.d ?? 1) * pidScale,
      lateral: base.lateral * lateralMul,
      floor: base.floor
    };
  };

  const startSurfaceLandingSequence = () => {
    if (!surface.active || !surface.targetId) return;
    if (surface.traverseMode) setSurfaceTraverseMode(false);
    if (eva.active) exitEvaMode();
    surface.entryStabilizer = Math.max(surface.entryStabilizer, 0.95);
    const target = getEntityPosition(surface.targetId);
    const radius = getEntityRadius(surface.targetId);
    const mode = getEnvMode(surface.targetId);
    const gravity = getSurfaceGravity(surface.targetId);
    const climate = getCurrentClimate(surface.targetId);
    const profile = getLandingProfile(surface.targetId, mode);
    const realism = getLandingRealismModel();
    const minMul = (mode === "gas_storm" || mode === "gas_ice_storm")
      ? (surface.isGasPlunge ? 1.02 : 1.12)
      : 1.006;
    const rawDesiredMul = Number(ui.surfaceAltitudeRange.value);
    const desiredMul = (!surface.isGasPlunge && Math.abs(rawDesiredMul - 1.03) < 0.002) ? 1.009 : rawDesiredMul;
    const desiredDist = Math.max(radius * minMul, radius * desiredMul);
    const currentDist = camera.position.distanceTo(target);
    const maxStartMul = mode === "gas_storm" || mode === "gas_ice_storm" ? 1.92 : 1.58;
    const startDist = THREE.MathUtils.clamp(currentDist, desiredDist + 0.001, radius * maxStartMul);
    const parentId = moonDefById.get(surface.targetId)?.host;
    const primaryChildMoonId = moons.find((m) => m.host === surface.targetId)?.id || null;
    const skyBodyId = parentId || primaryChildMoonId || "sun";
    const skyDirection = getEntityPosition(skyBodyId).sub(target);
    if (skyDirection.lengthSq() < 0.0000001) skyDirection.set(0.3, 0.2, 1);
    skyDirection.normalize();
    const landingReference = Math.abs(skyDirection.y) > 0.92
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0);
    const landingOffset = new THREE.Vector3().crossVectors(landingReference, skyDirection).normalize();
    const landingAngle = parentId ? 58 * DEG : (primaryChildMoonId ? 44 * DEG : 35 * DEG);
    const startDir = skyDirection.clone()
      .multiplyScalar(Math.cos(landingAngle))
      .addScaledVector(landingOffset, Math.sin(landingAngle))
      .normalize();
    const skyTarget = getEntityPosition(skyBodyId).sub(target);
    const elevation = skyTarget.dot(startDir);
    const viewDirection = skyTarget.addScaledVector(startDir, -elevation);
    if (viewDirection.lengthSq() < 0.000001) {
      const reference = Math.abs(startDir.y) > 0.92
        ? new THREE.Vector3(1, 0, 0)
        : new THREE.Vector3(0, 1, 0);
      viewDirection.crossVectors(reference, startDir);
    }
    viewDirection.normalize();
    if (elevation > 0.08) viewDirection.addScaledVector(startDir, parentId ? 0.36 : 0.68).normalize();
    const tangentRef = Math.abs(startDir.y) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const tangentA = new THREE.Vector3().crossVectors(tangentRef, startDir).normalize();
    const tangentB = new THREE.Vector3().crossVectors(startDir, tangentA).normalize();
    const initialAltitude = Math.max(0.0002, startDist - desiredDist);
    const pressureNorm = THREE.MathUtils.clamp(climate.pressureBar / 30, 0, 3.2);
    const windNorm = THREE.MathUtils.clamp(climate.windKmh / 1100, 0, 3.4);
    const initialDriftScale = THREE.MathUtils.clamp(
      (0.012 + pressureNorm * 0.008 + windNorm * 0.014) * profile.driftMul * realism.drift,
      0.004,
      0.14
    );
    const initialDrift = radius * (mode === "gas_storm" || mode === "gas_ice_storm" ? initialDriftScale * 1.28 : initialDriftScale);
    const gravityScene = radius * THREE.MathUtils.clamp(gravity / 9.81, 0.05, 2.9) * 0.82;
    const maxSink = Math.max(
      radius * (mode === "gas_storm" || mode === "gas_ice_storm" ? 0.12 : 0.075) * profile.maxSinkMul * realism.sink,
      initialAltitude * 0.72 * profile.maxSinkMul * realism.sink
    );
    const maxThrust = gravityScene * (mode === "gas_storm" || mode === "gas_ice_storm" ? 2.12 : 2.72) * profile.thrustMul * realism.thrust;
    const dragCoefficient = THREE.MathUtils.clamp(
      (0.006 + climate.pressureBar * 0.011 + windNorm * 0.02) * profile.dragMul * realism.drag,
      0.0018,
      0.42
    );
    const parachuteEligible = climate.pressureBar >= 0.12
      && !(mode === "gas_storm" || mode === "gas_ice_storm")
      && !!geoProfiles[surface.targetId]?.solid;
    const stage = getLandingStage({
      radius,
      initialAltitude,
      parachuteEligible,
      realism
    }, initialAltitude);
    surface.landingSequence = {
      active: true,
      currentDist: startDist,
      targetDist: desiredDist,
      initialAltitude,
      radius,
      mode,
      profile,
      realism,
      realismLabel: realism.label,
      profileTag: profile.tag,
      dir: startDir,
      tangentA,
      tangentB,
      lateralOffset: new THREE.Vector2((Math.random() * 2 - 1) * initialDrift, (Math.random() * 2 - 1) * initialDrift),
      lateralVel: new THREE.Vector2(
        (Math.random() * 2 - 1) * radius * 0.015 * profile.driftMul * realism.drift,
        (Math.random() * 2 - 1) * radius * 0.015 * profile.driftMul * realism.drift
      ),
      windBias: new THREE.Vector2((Math.random() * 2 - 1) * initialDriftScale, (Math.random() * 2 - 1) * initialDriftScale),
      windPhaseA: Math.random() * Math.PI * 2,
      windPhaseB: Math.random() * Math.PI * 2,
      parachuteEligible,
      parachuteDeployed: false,
      gravityScene,
      maxThrust,
      dragCoefficient,
      verticalSpeed: 0,
      maxSink,
      thruster: 0,
      correction: 0,
      targetSink: 0,
      etaSec: Math.max(0, initialAltitude / Math.max(0.0001, maxSink * 0.6)),
      stage,
      stageTime: 0,
      elapsed: 0,
      verticalErrPrev: 0,
      verticalErrInt: 0,
      impactSpeed: 0,
      dynamicPressure: 0,
      maxDynamicPressure: 0,
      heatLoad: 0,
      peakHeatLoad: 0,
      currentG: 1,
      peakG: 1,
      touchdownScore: null,
      telemetryTick: 0,
      viewDirection: viewDirection.clone()
    };
    camera.position.copy(target).addScaledVector(startDir, startDist);
    camera.up.copy(startDir);
    controls.target.copy(target)
      .addScaledVector(startDir, radius * 0.96)
      .addScaledVector(viewDirection, radius * 0.14);
    camera.lookAt(controls.target);
    controls.enableRotate = false;
  };

  const updateSurfaceLandingSequence = (dt) => {
    if (!surface.landingSequence?.active || !surface.targetId) return;
    const seq = surface.landingSequence;
    const target = getEntityPosition(surface.targetId);
    const climate = getCurrentClimate(surface.targetId);
    const alt = Math.max(0, seq.currentDist - seq.targetDist);
    const pressureNorm = THREE.MathUtils.clamp(climate.pressureBar / 36, 0, 3.2);
    const windNorm = THREE.MathUtils.clamp(climate.windKmh / 980, 0, 3.6);
    const stage = getLandingStage(seq, alt);
    if (stage !== seq.stage) {
      seq.stage = stage;
      seq.stageTime = 0;
      if (stage === "chute" && seq.parachuteEligible) {
        seq.parachuteDeployed = true;
      }
      if (audio.enabled && (stage === "flare" || stage === "touchdown")) {
        triggerLandingPulse(stage === "flare" ? 0.9 : 1.05);
      }
      if (audio.enabled && stage === "chute" && seq.parachuteDeployed) {
        triggerLandingPulse(0.62);
      }
    }
    seq.stageTime += dt;
    seq.elapsed += dt;

    const atmoScaleH = Math.max(seq.radius * 0.12, seq.initialAltitude * 0.22);
    const atmoDensity = pressureNorm * Math.exp(-alt / Math.max(0.0001, atmoScaleH));
    const qTarget = atmoDensity
      * Math.pow(Math.abs(seq.verticalSpeed) + seq.maxSink * 0.08, 2)
      * (1.8 + windNorm * 0.22)
      * (seq.realism?.heat ?? 1)
      * 2.3;
    seq.dynamicPressure += (qTarget - seq.dynamicPressure) * Math.min(1, dt * 2.2);
    seq.maxDynamicPressure = Math.max(seq.maxDynamicPressure, seq.dynamicPressure);
    const heatTarget = seq.dynamicPressure * (0.42 + windNorm * 0.16) * (seq.realism?.heat ?? 1);
    seq.heatLoad += (heatTarget - seq.heatLoad) * Math.min(1, dt * 1.8);
    if (seq.parachuteDeployed) seq.heatLoad *= Math.max(0.74, 1 - dt * 0.86);
    seq.peakHeatLoad = Math.max(seq.peakHeatLoad, seq.heatLoad);

    const control = getLandingControlProfile(seq.stage, seq.profile, seq.realism);
    const targetSink = getLandingTargetSink(seq, seq.stage, alt);
    seq.targetSink = targetSink;
    seq.etaSec = alt > 0.0001 ? alt / Math.max(0.0001, Math.abs(seq.verticalSpeed) + targetSink * 0.38) : 0;

    const speedErr = targetSink - seq.verticalSpeed;
    seq.verticalErrInt = THREE.MathUtils.clamp(seq.verticalErrInt + speedErr * dt, -seq.maxSink * 0.35, seq.maxSink * 0.35);
    const deriv = (speedErr - seq.verticalErrPrev) / Math.max(0.0001, dt);
    seq.verticalErrPrev = speedErr;

    let throttleCmd = (
      seq.gravityScene +
      speedErr * control.p +
      seq.verticalErrInt * control.i +
      deriv * control.d +
      seq.correction * seq.gravityScene * 0.14
    ) / Math.max(0.0001, seq.maxThrust);
    const floorMul = THREE.MathUtils.clamp(alt / Math.max(0.0001, seq.initialAltitude * 0.24 + seq.radius * 0.025), 0, 1);
    throttleCmd = Math.max(throttleCmd, control.floor * floorMul);
    if (seq.parachuteDeployed && (seq.stage === "chute" || seq.stage === "approach")) {
      throttleCmd = Math.min(throttleCmd, 0.72);
    }
    throttleCmd = THREE.MathUtils.clamp(throttleCmd, 0, 1);
    seq.thruster += (throttleCmd - seq.thruster) * Math.min(1, dt * (2.8 + control.p * 0.45));

    seq.windPhaseA += dt * (0.6 + windNorm * 1.1 + pressureNorm * 0.24);
    seq.windPhaseB += dt * (0.94 + windNorm * 0.82 + pressureNorm * 0.2);
    const gustA = Math.sin(seq.windPhaseA * 1.8 + seq.elapsed * 0.34);
    const gustB = Math.cos(seq.windPhaseB * 1.6 - seq.elapsed * 0.28);
    const windAmp = seq.radius * (0.0009 + windNorm * 0.0018 + pressureNorm * 0.0011) * (seq.profile?.driftMul ?? 1);
    const windTargetX = seq.windBias.x * seq.radius * 0.12 + gustA * windAmp;
    const windTargetY = seq.windBias.y * seq.radius * 0.12 + gustB * windAmp;

    const lateralGoalX = windTargetX * (0.38 + pressureNorm * 0.12);
    const lateralGoalY = windTargetY * (0.38 + pressureNorm * 0.12);
    const lateralErrX = seq.lateralOffset.x - lateralGoalX;
    const lateralErrY = seq.lateralOffset.y - lateralGoalY;
    const maxCorridor = Math.max(
      seq.radius * (seq.stage === "touchdown" ? 0.0028 : (seq.stage === "hover" ? 0.006 : 0.014)),
      seq.initialAltitude * (seq.stage === "entry" ? 0.22 : 0.14)
    );
    const correctionX = -lateralErrX * (0.85 + control.lateral * 1.35) - seq.lateralVel.x * (1.15 + control.lateral * 1.8);
    const correctionY = -lateralErrY * (0.85 + control.lateral * 1.35) - seq.lateralVel.y * (1.15 + control.lateral * 1.8);
    seq.lateralVel.x += (correctionX + windTargetX * 0.8) * dt;
    seq.lateralVel.y += (correctionY + windTargetY * 0.8) * dt;
    const chuteBoost = seq.parachuteDeployed ? (0.08 + pressureNorm * 0.2) * (seq.realism?.chuteDrag ?? 1) : 0;
    const dynamicDragBoost = THREE.MathUtils.clamp(seq.dynamicPressure * 0.012, 0, 0.44);
    const runtimeDrag = THREE.MathUtils.clamp(seq.dragCoefficient + chuteBoost + dynamicDragBoost, 0.0018, 0.92);
    const lateralDamping = Math.max(
      0,
      1 - dt * (0.2 + runtimeDrag * 0.42 + control.lateral * 0.26 + (seq.stage === "touchdown" ? 0.95 : 0))
    );
    seq.lateralVel.multiplyScalar(lateralDamping);
    seq.lateralOffset.addScaledVector(seq.lateralVel, dt);

    const offsetLen = seq.lateralOffset.length();
    if (offsetLen > maxCorridor) {
      seq.lateralOffset.multiplyScalar(maxCorridor / offsetLen);
      seq.lateralVel.multiplyScalar(0.62);
    }
    seq.correction = THREE.MathUtils.clamp(offsetLen / Math.max(0.0001, maxCorridor), 0, 1);

    const prevVerticalSpeed = seq.verticalSpeed;
    seq.verticalSpeed += seq.gravityScene * dt;
    seq.verticalSpeed -= seq.maxThrust * seq.thruster * dt;
    const verticalDamping = Math.max(0.36, 1 - runtimeDrag * (0.18 + pressureNorm * 0.14) * dt);
    seq.verticalSpeed *= verticalDamping;
    const maxRise = seq.maxSink * 0.42;
    seq.verticalSpeed = THREE.MathUtils.clamp(seq.verticalSpeed, -maxRise, seq.maxSink * 1.2);
    const verticalAccel = Math.abs(seq.verticalSpeed - prevVerticalSpeed) / Math.max(0.0001, dt);
    seq.currentG = THREE.MathUtils.clamp(
      1 + verticalAccel / Math.max(0.0001, seq.gravityScene * 0.9) + seq.dynamicPressure * 0.02,
      0.8,
      8.4
    );
    seq.peakG = Math.max(seq.peakG, seq.currentG);

    if (seq.stage === "hover" || seq.stage === "touchdown") {
      const hoverBrake = Math.max(0, 1 - dt * (1.2 + seq.thruster * 1.8) * (seq.profile?.hoverBrakeMul ?? 1));
      seq.verticalSpeed *= hoverBrake;
    }
    if (surface.isGasPlunge && surface.targetId) {
      const buoyancy = computePlungeBuoyancyPhysics({
        id: surface.targetId,
        altRatio: seq.currentDist / Math.max(0.0001, seq.radius),
        verticalVelScene: seq.verticalSpeed
      });
      seq.verticalSpeed *= Math.pow(buoyancy.verticalSpeedScale, Math.min(1, dt * 6));
    }

    const preStepSpeed = seq.verticalSpeed;
    seq.currentDist = Math.max(seq.targetDist, seq.currentDist - seq.verticalSpeed * dt);
    if (seq.currentDist <= seq.targetDist + 0.0006 && preStepSpeed > 0) {
      seq.impactSpeed = Math.max(seq.impactSpeed, preStepSpeed);
      seq.verticalSpeed *= 0.22;
      seq.lateralVel.multiplyScalar(0.5);
    }

    const visualLateralGain = immersion.enabled ? 0.34 : 0.24;
    camera.position.copy(target)
      .addScaledVector(seq.dir, seq.currentDist)
      .addScaledVector(seq.tangentA, seq.lateralOffset.x * visualLateralGain)
      .addScaledVector(seq.tangentB, seq.lateralOffset.y * visualLateralGain);
    enforceSurfaceClearance(0.006);

    // Smooth spacecraft attitude: align horizon level (camera.up -> seq.dir) and pitch-over smoothly toward horizon at flare/touchdown
    camera.up.lerp(seq.dir, Math.min(1, dt * 4.2)).normalize();
    if (seq.viewDirection) {
      const descentProgress = THREE.MathUtils.clamp(1 - alt / Math.max(0.0001, seq.initialAltitude), 0, 1);
      const pitchCurve = THREE.MathUtils.smoothstep(descentProgress, 0.25, 0.96);
      const horizonDist = seq.radius * THREE.MathUtils.lerp(0.14, 0.55, pitchCurve);
      const radialLook = seq.radius * THREE.MathUtils.lerp(0.92, 1.005, pitchCurve);
      controls.target.copy(target)
        .addScaledVector(seq.dir, radialLook)
        .addScaledVector(seq.viewDirection, horizonDist);
      camera.lookAt(controls.target);
    }

    const softMul = (seq.profile?.touchdownSoftness ?? 1) * (seq.realism?.touchdownTolerance ?? 1);
    const settleAltitude = Math.max(0.0009, seq.radius * 0.00045 * softMul);
    const settleSink = Math.max(0.0022, seq.radius * 0.00075 * softMul);
    const settleOffset = Math.max(0.0015, seq.radius * 0.0024 * softMul);
    const settled = alt <= settleAltitude
      && Math.abs(seq.verticalSpeed) <= settleSink
      && seq.lateralOffset.length() <= settleOffset
      && seq.stage === "touchdown";
    if (settled) {
      const touchdownIntensity = THREE.MathUtils.clamp(
        (seq.impactSpeed / Math.max(0.0001, seq.maxSink * 0.7)) * (1.1 - Math.min(0.5, (softMul - 1) * 0.4)),
        0.25,
        1.45
      );
      const impactPenalty = THREE.MathUtils.clamp(seq.impactSpeed / Math.max(0.0001, seq.maxSink) * 54, 0, 54);
      const lateralPenalty = THREE.MathUtils.clamp(seq.correction * 22, 0, 22);
      const heatPenalty = THREE.MathUtils.clamp(seq.peakHeatLoad * 18, 0, 18);
      const gPenalty = THREE.MathUtils.clamp((seq.peakG - 1) * 8, 0, 16);
      seq.touchdownScore = Math.round(THREE.MathUtils.clamp(100 - impactPenalty - lateralPenalty - heatPenalty - gPenalty, 0, 100));
      seq.active = false;
      seq.stage = "landed";
      seq.thruster = 0;
      seq.verticalSpeed = 0;
      seq.targetSink = 0;
      seq.correction = 0;
      seq.etaSec = 0;
      controls.enableRotate = true;
      if (audio.enabled) triggerLandingPulse(touchdownIntensity);
      const landedName = getEntityById(surface.targetId)?.name || surface.targetId;
      speakMissionCallout(`land_${surface.targetId}`, `تم تأكيد الهبوط السطحي على ${landedName} بنجاح.`);
    }
    seq.telemetryTick += dt;
    if (seq.telemetryTick > 0.24) {
      seq.telemetryTick = 0;
      updateExplorerInfo(surface.targetId);
    }
  };

  const applySurfaceDistance = () => {
    if (!surface.active || !surface.targetId || eva.active) return;
    const radius = getEntityRadius(surface.targetId);
    const mult = Number(ui.surfaceAltitudeRange.value);
    const mode = getEnvMode(surface.targetId);
    const minMul = (mode === "gas_storm" || mode === "gas_ice_storm")
      ? (surface.isGasPlunge ? 1.02 : 1.12)
      : 1.01;
    const dist = Math.max(radius * minMul, radius * mult);
    const target = getEntityPosition(surface.targetId);
    const dir = camera.position.clone().sub(target);
    if (dir.lengthSq() < 0.0001) dir.set(0.3, 0.22, 1);
    dir.normalize();
    camera.position.copy(target.clone().add(dir.multiplyScalar(dist)));
    controls.minDistance = radius * 0.06;
    controls.maxDistance = Math.max(radius * 6.2, dist * 2.2);
    enforceSurfaceClearance(0.012);
    updateSurfaceAltitudeLabel();
  };

  const renderPlungeControlButtons = (id) => {
    if (!worldUi.jupiterDiveControl || !worldUi.diveButtonsRow) return;
    const layers = getPlungeLayers(id);
    if (!layers) {
      worldUi.jupiterDiveControl.hidden = true;
      return;
    }
    const entity = getEntityById(id);
    if (worldUi.diveTitleText) {
      worldUi.diveTitleText.textContent = `🤿 محاكي الغوص والسقوط في ${entity?.name || id}`;
    }
    worldUi.diveButtonsRow.innerHTML = layers.map((layer, idx) => `
      <button type="button" class="dive-btn${idx === surface.diveLayerIndex ? " is-active" : ""}" data-layer="${idx}" title="${layer.summary}">
        <span class="dive-btn-dot" style="background:${layer.dotColor};"></span>
        <span class="dive-btn-name">${layer.name}</span>
        <span class="dive-btn-bar"><bdi dir="ltr">${layer.pressureBar} bar</bdi></span>
      </button>
    `).join("");
    worldUi.jupiterDiveControl.hidden = false;
  };

  const selectGasPlungeLayer = (layerIdx) => {
    if (!surface.active || !surface.targetId || !surface.isGasPlunge) return;
    const layers = getPlungeLayers(surface.targetId);
    if (!layers || !layers.length) return;
    const safeIdx = THREE.MathUtils.clamp(Math.round(layerIdx), 0, layers.length - 1);
    const layer = layers[safeIdx];
    surface.diveLayerIndex = safeIdx;
    surface.diveTargetRadiusMul = layer.altMul;
    ui.surfaceAltitudeRange.value = String(layer.altMul);
    updateSurfaceAltitudeLabel();

    if (surface.landingSequence?.active) {
      surface.landingSequence.targetDist = getEntityRadius(surface.targetId) * layer.altMul;
    }

    if (weatherEngine) {
      const densityScale = mobileLiteMode ? (lowEndMobile ? 0.55 : 0.78) : 1.0;
      weatherEngine.activate(getCurrentClimate(surface.targetId), getEntityRadius(surface.targetId), densityScale);
      weatherEngine.setStormBoost(layer.stormBoost);
    }
    if (stormEngine) stormEngine.setStormDiveLayer(surface.targetId, safeIdx);

    if (worldUi.diveButtonsRow) {
      worldUi.diveButtonsRow.querySelectorAll(".dive-btn").forEach((btn) => {
        btn.classList.toggle("is-active", Number(btn.dataset.layer) === safeIdx);
      });
    }
    if (worldUi.diveCurrentStats) {
      worldUi.diveCurrentStats.innerHTML = `<bdi dir="ltr">${layer.depthKm} km • ${layer.pressureBar.toFixed(1)} bar • ${layer.tempC}°C</bdi>`;
    }
    if (audio.enabled) {
      triggerLandingPulse(0.45 + safeIdx * 0.22);
      updateAudioFromSimulation();
    }
    surface.telemetryTick = 1;
    refreshMissionHud(missionTracker.recordGasDivePressure(surface.targetId, layer.pressureBar));
  };

  const syncWorldExperienceHud = (snapshot) => {
    if (!worldUi.expeditionHud || !surface.active || !surface.targetId) return;
    const entity = getEntityById(surface.targetId);
    if (worldUi.expeditionTitle) {
      worldUi.expeditionTitle.textContent = surface.isGasPlunge
        ? `${entity?.name || surface.targetId} • غوص جوي (${snapshot.layer?.name || ""})`
        : `${entity?.name || surface.targetId} • استكشاف السطح المباشر`;
    }
    if (worldUi.expeditionSubtitle) {
      worldUi.expeditionSubtitle.textContent = surface.isGasPlunge
        ? `العمق ${snapshot.depthKm ?? snapshot.layer?.depthKm ?? 0} كم • تحرّك 360° عبر تيارات الغلاف الجوي`
        : "استكشاف حر 360° • قياسات بيئية وبقاء حية";
    }
    if (worldUi.expTempVal) worldUi.expTempVal.textContent = `${Math.round(snapshot.tempC)}°C`;
    if (worldUi.expPressVal) {
      worldUi.expPressVal.textContent = snapshot.pressureBar >= 1
        ? `${snapshot.pressureBar.toFixed(1)} bar`
        : `${formatPressure(snapshot.pressureBar)} bar`;
    }
    if (worldUi.expWindVal) worldUi.expWindVal.textContent = `${Math.round(snapshot.windKmh)} كم/س`;
    if (worldUi.expGravVal) worldUi.expGravVal.textContent = `${snapshot.gravityG.toFixed(2)} g`;

    if (worldUi.expHumanBadge) {
      worldUi.expHumanBadge.textContent = snapshot.badge;
      worldUi.expHumanBadge.className = `survival-badge level-${snapshot.level}`;
    }
    const hullPct = Math.max(0, Math.min(100, Math.round(surface.hullIntegrity)));
    if (worldUi.expHullText) worldUi.expHullText.textContent = `المسبار: ${hullPct}%`;
    if (worldUi.expHullBar) {
      worldUi.expHullBar.style.width = `${hullPct}%`;
      worldUi.expHullBar.style.background = hullPct > 60
        ? "linear-gradient(90deg, #34d399, #38bdf8)"
        : (hullPct > 25
          ? "linear-gradient(90deg, #fbbf24, #f97316)"
          : "linear-gradient(90deg, #f87171, #dc2626)");
    }
    if (worldUi.expHazardText) worldUi.expHazardText.textContent = snapshot.summary;
    refreshMissionHud(missionTracker.recordGasDivePressure(surface.targetId, snapshot.pressureBar));
    if (worldUi.expSuitSensoryReadout) {
      const gravMs2 = getSurfaceGravity(surface.targetId);
      const envNow = (eva.active && eva.lastSuitEnv)
        ? eva.lastSuitEnv
        : computeSuitEnvironmentalPhysics({
          pressureBar: snapshot.pressureBar,
          tempC: snapshot.tempC,
          windKmh: snapshot.windKmh,
          gravityMs2: gravMs2,
          gustPhase: performance.now() * 0.001
        });
      worldUi.expSuitSensoryReadout.hidden = false;
      const moveDesc = envNow.mediumDragMul < 0.72
        ? "مقاومة كثيفة جداً (كالغوص)"
        : (envNow.jumpHeightMeters > 4 ? `وثب فائق (~${envNow.jumpHeightMeters.toFixed(1)} م)` : `وثب ~${envNow.jumpHeightMeters.toFixed(1)} م`);
      worldUi.expSuitSensoryReadout.innerHTML =
        `🧑‍🚀 <strong>استشعار بدلة Astronomy DZ:</strong> ضغط السحق: ${Math.round(envNow.pressureStrainPct)}% • ` +
        `الجهد الحراري: ${Math.round(envNow.thermalLoadPct)}% • دفع الرياح: ${envNow.windForceN.toFixed(1)} ن • الحركة: ${moveDesc}`;
    }
    if (worldUi.expLandmarkReadout && performance.now() > (surface.geologyScanUntil || 0)) {
      const geoInfo = geoProfiles[surface.targetId];
      if (!surface.isGasPlunge && geoInfo?.radiusKm > 0) {
        const targetPos = getEntityPosition(surface.targetId, tmpPosA);
        const dirNow = tmpV7.copy(camera.position).sub(targetPos).normalize();
        const { lat, lon } = getGeoFromDirection(dirNow, surface.targetId);
        const scTel = spacecraftState.lastTelemetry;
        const briefing = computeScientificFieldBriefing({
          worldId: surface.targetId,
          latDeg: lat,
          lonDeg: lon,
          bodyRadiusKm: geoInfo.radiusKm,
          gravityMs2: getSurfaceGravity(surface.targetId),
          solarFluxWm2: scTel?.solarFluxWm2 ?? 1361,
          selectedLandmarkId: surface.selectedLandingSiteId
        });
        if (briefing) {
          const lm = briefing.landmark;
          worldUi.expLandmarkReadout.hidden = false;
          const distLabel = briefing.insideFeature
            ? "📍 داخل نطاق المعلم (انقر على الصخور للفحص)"
            : `🧭 البعد: ${Math.round(briefing.distanceKm).toLocaleString("en-US")} كم (${briefing.bearingAr})`;
          const measBadge = renderProvenanceBadgeHtml(lm.provenance || "measured");
          const derBadge = renderProvenanceBadgeHtml("derived");
          const benchParts = [
            briefing.benchmarks.elevBenchmarkAr,
            briefing.benchmarks.weightBenchmarkAr,
            briefing.benchmarks.solarBenchmarkAr
          ].filter(Boolean).join(" • ");
          worldUi.expLandmarkReadout.innerHTML =
            `🛰️ <strong>${lm.nameAr}</strong> ${measBadge}<br />` +
            `${distLabel} • الارتفاع: ${briefing.localElevationKm.toFixed(2)} كم (${lat.toFixed(1)}°, ${lon.toFixed(1)}°)<br />` +
            `<span style="opacity:.9;">${lm.summaryAr} <em>(${lm.source})</em></span><br />` +
            `<span style="color:#93c5fd;">⚖️ مقارنة أرضية ${derBadge}: ${benchParts}</span>`;
          if (surfaceDetails?.setBiome) {
            surfaceDetails.setBiome(briefing.insideFeature ? (lm.biome || "default") : "default");
          }
        } else {
          worldUi.expLandmarkReadout.hidden = true;
          if (surfaceDetails?.setBiome) surfaceDetails.setBiome("default");
        }
      } else if (surface.isGasPlunge) {
        const depthBench = computeAtmosphericDepthBenchmark({
          pressureBar: snapshot.pressureBar,
          densityKgM3: snapshot.densityKgM3 || 0,
          windKmh: snapshot.windKmh
        });
        const derBadge = renderProvenanceBadgeHtml(depthBench.provenance);
        worldUi.expLandmarkReadout.hidden = false;
        worldUi.expLandmarkReadout.innerHTML =
          `🌊 <strong>مقياس الضغط الهيدروستاتيكي</strong> ${derBadge}<br />` +
          `${depthBench.summaryAr}`;
      } else {
        worldUi.expLandmarkReadout.hidden = true;
      }
    }
    if (worldUi.expRepairProbeBtn) worldUi.expRepairProbeBtn.hidden = hullPct > 0;
    if (worldUi.expEvaBtn) {
      const evaAllowed = canUseEva(surface.targetId);
      worldUi.expEvaBtn.hidden = !evaAllowed;
      worldUi.expEvaBtn.classList.toggle("is-active", eva.active);
      worldUi.expEvaBtn.textContent = eva.active ? "🛰️ إنهاء المشي EVA" : "🧑‍🚀 مشي على السطح";
      if (worldUi.expDropBtn) {
        worldUi.expDropBtn.hidden = !evaAllowed;
        worldUi.expDropBtn.classList.toggle("is-active", eva.freeFall && !eva.grounded);
      }
      if (worldUi.expChuteBtn) {
        const falling = eva.active && !eva.grounded;
        worldUi.expChuteBtn.hidden = !falling;
        const pBar = Number(snapshot.pressureBar || 0);
        worldUi.expChuteBtn.textContent = eva.chuteOpen
          ? (pBar >= 0.04 ? "🛟 المظلة مفتوحة (إغلاق)" : "🔥 الكابح الصاروخي نشط")
          : (pBar >= 0.04 ? "🛟 فتح المظلة الهوائية" : "🔥 تشغيل كابح الهبوط");
      }
      if (worldUi.expDropReadout) {
        const showDrop = eva.active && (!eva.grounded || eva.freeFall);
        worldUi.expDropReadout.hidden = !showDrop;
        if (showDrop) {
          const pBar = Number(snapshot.pressureBar || 0);
          const dragState = pBar < 0.01 ? "فراغ تام (بلا مقاومة هواء)" : (eva.chuteOpen ? "كبح جوي نشط" : "مقاومة غلاف جوي");
          worldUi.expDropReadout.textContent = `🪂 الارتفاع: ${eva.dropAltM} م • السرعة العمودية: ${eva.fallSpeedMs} م/ث • ${dragState}`;
        }
      }
    }
    if (worldUi.expeditionIndicator) {
      worldUi.expeditionIndicator.style.background = hullPct <= 0
        ? "#ef4444"
        : (snapshot.level === "safe" ? "#34d399" : (snapshot.level === "caution" ? "#fbbf24" : "#fb923c"));
    }

    if (worldUi.worldVisorOverlay) {
      const lost = hullPct <= 0;
      worldUi.worldVisorOverlay.classList.toggle("is-lost", lost);
      if (!lost) {
        const gravMs2 = getSurfaceGravity(surface.targetId);
        const envFx = computeSuitEnvironmentalPhysics({
          pressureBar: snapshot.pressureBar,
          tempC: snapshot.tempC,
          windKmh: snapshot.windKmh,
          gravityMs2: gravMs2,
          gustPhase: performance.now() * 0.001
        });
        const heat = Math.max(snapshot.visorHeat || 0, envFx.heatShimmer);
        const frost = Math.max(snapshot.visorFrost || 0, envFx.frostCreep);
        const dust = Math.max(snapshot.visorDust || 0, envFx.dustStreak);
        const condense = envFx.condensation || 0;
        const maxFx = Math.max(heat, frost, dust * 0.85, envFx.pressureStrainPct * 0.008, condense * 0.7);
        worldUi.worldVisorOverlay.style.opacity = maxFx > 0.04 ? String(Math.min(0.92, 0.22 + maxFx * 0.65)) : "0";
        if (heat >= frost && heat > 0.08) {
          worldUi.worldVisorOverlay.style.background =
            `radial-gradient(circle at center, rgba(0,0,0,0) 62%, rgba(255,88,24,${(0.18 + heat * 0.34).toFixed(2)}) 100%)`;
        } else if (frost > 0.08) {
          worldUi.worldVisorOverlay.style.background =
            `radial-gradient(circle at center, rgba(0,0,0,0) 46%, rgba(165,232,255,${(0.24 + frost * 0.44).toFixed(2)}) 100%), ` +
            `radial-gradient(circle at 20% 20%, rgba(224,247,255,${(frost * 0.16).toFixed(2)}), transparent 42%)`;
        } else if (dust > 0.08) {
          worldUi.worldVisorOverlay.style.background =
            `radial-gradient(circle at center, rgba(0,0,0,0) 50%, rgba(210,125,65,${(0.2 + dust * 0.36).toFixed(2)}) 100%)`;
        } else if (condense > 0.08) {
          worldUi.worldVisorOverlay.style.background =
            `radial-gradient(circle at center, rgba(255,255,255,0) 56%, rgba(226,232,240,${(condense * 0.32).toFixed(2)}) 100%)`;
        } else {
          worldUi.worldVisorOverlay.style.background = "none";
        }
      }
    }
  };

  const enterSurfaceMode = (id) => {
    try { window.ADZPassport?.recordWorldVisit?.(id); } catch { /* ignore */ }
    if (flight.active) cancelInterplanetaryTravel();
    if (!isWorldVisitable(id)) {
      ui.explorerInfo.innerHTML = "الزيارة المباشرة متاحة للكواكب والأقمار فقط. اختر هدفًا مناسبًا.";
      return;
    }
    ensureWorldVisualReady(id, { withRelief: true, withEffects: true });
    if (eva.active) exitEvaMode();
    const isGas = isGasGiantWorld(id);
    surface.active = true;
    surface.targetId = id;
    surface.isGasPlunge = isGas;
    surface.diveLayerIndex = 0;
    surface.hullIntegrity = 100;
    surface.hudCompact = false;
    surface.telemetryTick = 1;
    surface.lightningCooldown = 1.8;
    surface.traverseMode = false;
    explorerTargetId = id;
    selected = getEntityById(id) || selected;
    followId = id;
    flight.active = false;
    surface.lastTarget.copy(getEntityPosition(id, tmpPosA));
    const enterHostId = moonDefById.get(id)?.host;
    if (enterHostId) {
      surface.lastHostRelDir.copy(surface.lastTarget).sub(getEntityPosition(enterHostId, tmpPosB));
      if (surface.lastHostRelDir.lengthSq() > 0.000001) {
        surface.lastHostRelDir.normalize();
        surface.hasLastHostRelDir = true;
      } else {
        surface.hasLastHostRelDir = false;
      }
    } else {
      surface.hasLastHostRelDir = false;
    }
    surface.terrainSampler = terrainRuntime.get(id)?.sampler || null;
    controls.enablePan = false;
    const radius = getEntityRadius(id);
    controls.minDistance = radius * 0.06;
    controls.maxDistance = Math.max(radius * 6.5, radius * 2.8);

    if (isGas) {
      const firstLayer = getPlungeLayers(id)?.[0];
      surface.diveTargetRadiusMul = firstLayer?.altMul ?? 1.18;
      ui.surfaceAltitudeRange.value = String(surface.diveTargetRadiusMul);
    }

    applySurfaceTargetLod(id);
    updateSurfaceAltitudeLabel();
    startSurfaceLandingSequence();
    createSurfaceEnvironment(id);
    createSurfaceAtmosphere(id);
    setCameraState();
    setSurfaceButtonsState();
    syncTraverseUi();
    updateExplorerInfo(id);
    immersion.lastAltitudeR = null;
    immersion.descentRps = 0;
    immersion.lastDescentRps = 0;
    immersion.gForce = 1;
    immersion.landingPulseLock = 0;
    surface.entryStabilizer = 1;
    eva.yaw = 0;
    refreshMissionHud(missionTracker.recordLanding(id));
    eva.pitch = 0;
    surface.skyAssist = 0;
    syncWalkUi();
    setSkyStatus("SKY: READY");
    document.body.classList.add("in-world-experience");
    if (worldUi.expeditionHud) worldUi.expeditionHud.hidden = false;
    if (worldUi.worldSurvivalCard) worldUi.worldSurvivalCard.hidden = false;
    if (worldUi.expeditionCompactBtn) worldUi.expeditionCompactBtn.textContent = "بيانات ▾";
    renderPlungeControlButtons(id);
    if (worldUi.expLandingSiteWrap && worldUi.expLandingSiteSelect) {
      const lmList = !isGas ? getLandmarksForWorld(id) : [];
      if (lmList.length) {
        worldUi.expLandingSiteWrap.hidden = false;
        worldUi.expLandingSiteSelect.innerHTML = `<option value="">موقع هبوط تلقائي (إضاءة شمسية)</option>` +
          lmList.map((lm) => `<option value="${lm.id}">${lm.nameAr} (${lm.elevationKm >= 0 ? "+" : ""}${lm.elevationKm} km)</option>`).join("");
      } else {
        worldUi.expLandingSiteWrap.hidden = true;
        worldUi.expLandingSiteSelect.innerHTML = "";
      }
    }
    if (isGas) selectGasPlungeLayer(0);
    if (immersion.enabled) ui.vrTelemetry.style.opacity = "1";
    if (selected) updateInfo(selected);
    if (mobileLiteMode) syncMobileUiContext();
  };

  const startSurfaceLiftoffSequence = (exploreAfter = true) => {
    if (!surface.active || !surface.targetId) return;
    if (surface.liftoffSequence?.active) {
      const quickBackId = surface.liftoffSequence.targetId || explorerTargetId;
      exitSurfaceMode();
      if (exploreAfter && quickBackId) {
        followId = quickBackId;
        followLastId = null;
        camera.up.copy(WORLD_UP_VEC);
        setCameraState();
      }
      return;
    }
    const id = surface.targetId;
    const target = getEntityPosition(id, tmpPosA);
    const radius = Math.max(0.0001, getEntityRadius(id));
    if (surface.traverseMode) setSurfaceTraverseMode(false);
    if (eva.active) exitEvaMode();
    surface.landingSequence = null;
    surface.solarCyclePlaying = false;
    const startVec = tmpV1.copy(camera.position).sub(target);
    const startDist = Math.max(radius * 1.004, startVec.length());
    const dir = startVec.lengthSq() > 1e-6 ? startVec.normalize().clone() : new THREE.Vector3(0.3, 0.85, 0.42).normalize();
    const endDist = THREE.MathUtils.clamp(radius * 4.4 + 0.65, 1.5, 24);
    surface.liftoffSequence = {
      active: true,
      targetId: id,
      exploreAfter,
      dir,
      startDist,
      endDist,
      startUp: camera.up.clone().normalize(),
      startLookOffset: controls.target.clone().sub(target),
      elapsed: 0,
      duration: 2.05
    };
    controls.enableRotate = false;
    setValidationStatus("LIFTOFF: ASCENT TO ORBIT", true);
    if (audio.enabled) triggerLandingPulse(0.75);
    speakMissionCallout(`liftoff_${id}`, `بدء الإقلاع والعودة إلى مدار ${getEntityById(id)?.name || id}.`);
  };

  const updateSurfaceLiftoffSequence = (dt) => {
    const lo = surface.liftoffSequence;
    if (!lo?.active || !surface.active || !surface.targetId) return;
    lo.elapsed += dt;
    const t = THREE.MathUtils.clamp(lo.elapsed / Math.max(0.1, lo.duration), 0, 1);
    const ease = t * t * (3 - 2 * t);
    const target = getEntityPosition(surface.targetId, tmpPosA);
    const currentDist = THREE.MathUtils.lerp(lo.startDist, lo.endDist, ease);
    camera.position.copy(target).addScaledVector(lo.dir, currentDist);
    // Smoothly pitch gaze down onto the receding globe and roll up-vector to clean orbital north (0,1,0)
    controls.target.copy(target).addScaledVector(lo.startLookOffset, 1 - ease);
    camera.up.copy(lo.startUp).lerp(WORLD_UP_VEC, ease).normalize();
    if (Math.abs(camera.up.dot(lo.dir)) > 0.995) {
      camera.up.set(0, 0, 1);
    }
    camera.lookAt(controls.target);
    if (immersion.enabled) {
      const r = Math.max(0.0001, getEntityRadius(surface.targetId));
      immersion.descentRps = -(lo.endDist - lo.startDist) / (lo.duration * r);
    }
    if (t >= 1) {
      const doneTarget = lo.targetId;
      exitSurfaceMode();
      followId = doneTarget;
      followLastId = doneTarget;
      followLastPos.copy(getEntityPosition(doneTarget, tmpPosA));
      camera.up.copy(WORLD_UP_VEC);
      controls.target.copy(followLastPos);
      controls.update();
      setCameraState();
    }
  };

  const exitSurfaceMode = () => {
    if (!surface.active) return;
    if (surface.traverseMode) setSurfaceTraverseMode(false);
    eva.freeFall = false;
    eva.chuteOpen = false;
    surface.solarManualActive = false;
    surface.solarCyclePlaying = false;
    if (worldUi.expSunCycleBtn) worldUi.expSunCycleBtn.textContent = "▶ دورة شروق/غروب";
    if (worldUi.expSunTimeLabel) worldUi.expSunTimeLabel.textContent = "طبيعي";
    exitEvaMode();
    surface.active = false;
    surface.targetId = null;
    surface.isGasPlunge = false;
    surface.diveLayerIndex = 0;
    surface.hullIntegrity = 100;
    surface.traverseMode = false;
    surface.lastTarget.set(0, 0, 0);
    restoreSurfaceTargetLod();
    clearSurfaceEnvironment();
    clearSurfaceAtmosphere();
    roverCtrl?.update({ visible: false });
    surfaceTracks?.clear();
    evaCharacter?.hide();
    sandboxExtras.clearSolarOutpost();
    sandboxExtras.resetTelescopeZoom();
    syncTelescopeUi();
    surfaceSunLight.castShadow = false;
    scene.fog.color.setHex(0x01040a);
    controls.enablePan = true;
    controls.enableRotate = true;
    controls.minDistance = surface.baseMinDistance;
    controls.maxDistance = surface.baseMaxDistance;
    document.body.classList.remove("in-world-experience");
    if (mobileLiteMode) {
      setMobilePadsOpen(false);
      syncMobileUiContext();
    }
    if (worldUi.expeditionHud) worldUi.expeditionHud.hidden = true;
    if (worldUi.jupiterDiveControl) worldUi.jupiterDiveControl.hidden = true;
    if (worldUi.expLandingSiteWrap) worldUi.expLandingSiteWrap.hidden = true;
    if (worldUi.expLandingSiteSelect) worldUi.expLandingSiteSelect.innerHTML = "";
    if (worldUi.expLandmarkReadout) worldUi.expLandmarkReadout.hidden = true;
    if (worldUi.expSuitSensoryReadout) worldUi.expSuitSensoryReadout.hidden = true;
    if (worldUi.expSkyReadout) worldUi.expSkyReadout.hidden = true;
    if (surfaceDetails?.setBiome) surfaceDetails.setBiome("default");
    if (surfaceDetails?.resetPatch) surfaceDetails.resetPatch();
    if (worldUi.worldVisorOverlay) {
      worldUi.worldVisorOverlay.classList.remove("is-lost");
      worldUi.worldVisorOverlay.style.opacity = "0";
      worldUi.worldVisorOverlay.style.background = "none";
    }
    setSurfaceButtonsState();
    setCameraState();
    updateExplorerInfo(explorerTargetId);
    immersion.lastAltitudeR = null;
    immersion.descentRps = 0;
    immersion.lastDescentRps = 0;
    immersion.gForce = 1;
    surface.entryStabilizer = 0;
    if (immersion.enabled) {
      ui.vrFx.style.opacity = "0";
      ui.vrTelemetry.style.opacity = "0";
    }
    syncWalkUi();
    syncTraverseUi();
    setSkyStatus("SKY: ORBIT MODE");
  };

  const getCurrentClimate = (id) => {
    const base = climateProfiles[id] || { tempC: -80, pressureBar: 0, windKmh: 0, note: "لا توجد بيانات." };
    if (surface.active && surface.targetId === id && surface.isGasPlunge) {
      const layer = getPlungeLayers(id)?.[surface.diveLayerIndex];
      if (layer) {
        return {
          ...base,
          tempC: layer.tempC + climateAdjust.tempOffset,
          pressureBar: Math.max(0.05, layer.pressureBar * climateAdjust.pressure),
          windKmh: Math.max(0, layer.windKmh * climateAdjust.wind),
          pressureScale: climateAdjust.pressure,
          windScale: climateAdjust.wind,
          tempOffset: climateAdjust.tempOffset
        };
      }
    }
    return {
      ...base,
      tempC: base.tempC + climateAdjust.tempOffset,
      pressureBar: Math.max(0, base.pressureBar * climateAdjust.pressure),
      windKmh: Math.max(0, base.windKmh * climateAdjust.wind),
      pressureScale: climateAdjust.pressure,
      windScale: climateAdjust.wind,
      tempOffset: climateAdjust.tempOffset
    };
  };

  const formatPressure = (pressureBar) => {
    if (pressureBar === 0) return "0";
    return pressureBar < 0.001 ? pressureBar.toExponential(2) : pressureBar.toFixed(3);
  };

  const updateClimateLabels = () => {
    ui.tempOffsetValue.textContent = `${climateAdjust.tempOffset.toFixed(0)}°`;
    ui.pressureValue.textContent = `${climateAdjust.pressure.toFixed(2)}x`;
    ui.windValue.textContent = `${climateAdjust.wind.toFixed(2)}x`;
  };

  const updateExplorerInfo = (id = explorerTargetId) => {
    try { localStorage.setItem("adz_orbit_context_v1", JSON.stringify({ target: id, mode: surface.active ? "surface" : (flight.active ? "flight" : "space") })); } catch {}
    const entity = getEntityById(id);
    if (!entity) {
      ui.explorerInfo.textContent = "اختر جرمًا صالحًا للاستكشاف.";
      return;
    }
    const climate = getCurrentClimate(id);
    const geo = geoProfiles[id] || null;
    const envMode = getEnvMode(id);
    const hasAtmo = (
      climate.pressureBar > 0.0005
      || envMode === "gas_storm"
      || envMode === "gas_ice_storm"
      || envMode === "titan_haze"
      || envMode === "rocky_dense"
      || envMode === "rocky_sky"
      || envMode === "rocky_dust"
    );
    const modeText = surface.active && surface.targetId === id
      ? "Surface Mode"
      : (hasAtmo ? "Orbit Mode + Atmospheric Rim" : "Orbit Mode");
    const terrainMode = geo ? (geo.solid ? "Solid terrain landing" : "No solid surface; atmospheric descent unavailable") : "Unknown mode";
    const terrainLine = geo
      ? `Relief: ~${geo.reliefKm.toFixed(1)} km | gravity: ${geo.gravity.toFixed(2)} m/s2`
      : "Relief: N/A";
    const landmarkLine = geo?.landmark ? `Landmark focus: ${geo.landmark}` : "Landmark focus: N/A";
    const opticalDepth = getSurfaceOpticalDepth(id, climate);
    const skyLine = canSurfaceSkyShowNearbyBodies(id)
      ? `Sky visibility model: thin-to-clear | optical depth=${opticalDepth.toFixed(2)}`
      : `Sky visibility model: dense-occluded | optical depth=${opticalDepth.toFixed(2)}`;
    const atmoPhaseLine = !hasAtmo
      ? "Atmosphere phase: none"
      : (
        surface.active && surface.targetId === id
          ? "Atmosphere phase: entry/inside atmosphere (full scattering active)"
          : "Atmosphere phase: orbital limb view from space"
      );
    const evaLine = canUseEva(id)
      ? "EVA: First-person walk enabled"
      : "EVA: unavailable (no solid walkable surface)";
    const seq = surface.active && surface.targetId === id ? surface.landingSequence : null;
    let surfacePositionLine = "";
    if (surface.active && surface.targetId === id) {
      const targetPos = getEntityPosition(id);
      const dir = surface.traverseMode
        ? surface.traverseDir.clone()
        : camera.position.clone().sub(targetPos);
      if (dir.lengthSq() < 0.000001) dir.set(0, 1, 0);
      dir.normalize();
      const geoPos = getGeoFromDirection(dir, id);
      const navTag = surface.traverseMode ? "GLOBAL TRAVERSE" : "LANDER";
      surfacePositionLine = `الإحداثيات: LAT ${geoPos.lat.toFixed(2)}° | LON ${geoPos.lon.toFixed(2)}° | ${navTag}`;
    }
    const descentLine = seq?.active
      ? `Descent: ${getLandingStageLabel(seq.stage)} | sink=${seq.verticalSpeed.toFixed(3)} u/s | target=${seq.targetSink.toFixed(3)} u/s | thruster=${Math.round(seq.thruster * 100)}% | correction=${Math.round(seq.correction * 100)}% | ETA=${seq.etaSec.toFixed(1)}s | profile=${seq.profileTag} | model=${seq.realismLabel} | Q=${seq.dynamicPressure.toFixed(2)} | heat=${seq.heatLoad.toFixed(2)} | G=${seq.currentG.toFixed(2)}g`
      : (seq?.stage === "landed"
        ? `Descent: landed and stabilized | score=${seq.touchdownScore ?? "--"}/100 | peakG=${seq.peakG?.toFixed(2) ?? "--"}g | maxQ=${seq.maxDynamicPressure?.toFixed(2) ?? "--"} | peakHeat=${seq.peakHeatLoad?.toFixed(2) ?? "--"} | model=${seq.realismLabel || getLandingRealismModel().label}`
        : `Descent: stabilized | model=${getLandingRealismModel().label}`);
    const surfaceNote =
      envMode === "gas_storm" || envMode === "gas_ice_storm"
        ? "ملاحظة هامة: لا يوجد سطح صلب، ومحاكاة الهبوط داخل الغلاف غير متاحة بعد."
        : climate.note || "بدون ملاحظة.";
    const dynamicAtmoNote = hasAtmo
      ? (
        surface.active && surface.targetId === id
          ? "أنت الآن داخل طبقات الغلاف الجوي (تشتت/ضباب/تأثيرات دخول فعالة)."
          : "من المدار يظهر توهج الحافة الجوية؛ التأثيرات الداخلية تتفعل بعد الدخول."
      )
      : "";
    ui.explorerInfo.innerHTML =
      `Landing profile: ${terrainMode}<br />` +
      `${terrainLine}<br />` +
      `${landmarkLine}<br />` +
      `${skyLine}<br />` +
      `${atmoPhaseLine}<br />` +
      `${evaLine}<br />` +
      `${descentLine}<br />` +
      (surfacePositionLine ? `${surfacePositionLine}<br />` : "") +
      `<strong>وضع الاستكشاف: ${entity.name}</strong><br />` +
      `النمط: ${modeText}<br />` +
      `النوع: ${entity.type}<br />` +
      `حرارة السطح/الطبقة: ${climate.tempC.toFixed(1)}°C<br />` +
      `الضغط: ${formatPressure(climate.pressureBar)} bar<br />` +
      `الرياح: ${climate.windKmh.toFixed(0)} كم/س<br />` +
      `ملحوظة: ${surfaceNote}${dynamicAtmoNote ? ` ${dynamicAtmoNote}` : ""}`;
  };

  const applyClimatePreset = (name) => {
    if (name === "calm") {
      climateAdjust.tempOffset = 0;
      climateAdjust.pressure = 1;
      climateAdjust.wind = 1;
    } else if (name === "storm") {
      climateAdjust.tempOffset = 12;
      climateAdjust.pressure = 1.35;
      climateAdjust.wind = 2.8;
    } else if (name === "freeze") {
      climateAdjust.tempOffset = -120;
      climateAdjust.pressure = 0.85;
      climateAdjust.wind = 0.7;
    } else if (name === "heat") {
      climateAdjust.tempOffset = 140;
      climateAdjust.pressure = 1.15;
      climateAdjust.wind = 1.4;
    }
    ui.tempOffsetRange.value = String(climateAdjust.tempOffset);
    ui.pressureRange.value = climateAdjust.pressure.toFixed(2);
    ui.windRange.value = climateAdjust.wind.toFixed(2);
    updateClimateLabels();
    updateExplorerInfo();
    if (surface.active && surface.targetId) createSurfaceAtmosphere(surface.targetId);
    if (selected) updateInfo(selected);
    updateAudioFromSimulation();
  };

  const beginExploreFlight = (id) => {
    if (!getEntityById(id)) return;
    ensureWorldVisualReady(id, { withRelief: true, withEffects: true });
    if (surface.active) exitSurfaceMode();
    if (flight.hideTimer) clearTimeout(flight.hideTimer);
    const fromId = followId || "sun";
    const sourcePosition = getEntityPosition(fromId);
    const targetPosition = getEntityPosition(id);
    const sunPosition = getEntityPosition("sun", tmpPosB);
    const routeLength = sourcePosition.distanceTo(targetPosition);
    flight.fromId = fromId;
    flight.startOffset.copy(camera.position).sub(sourcePosition);
    if (flight.startOffset.lengthSq() < 0.001) flight.startOffset.set(0, 0, 1);

    // Approach toward the lit daylight crescent rather than plunging blindly into the dark side
    const sunToTarget = id === "sun"
      ? new THREE.Vector3(0.4, 0.25, 1)
      : tmpV1.copy(sunPosition).sub(targetPosition).normalize();
    const tangentHorizon = new THREE.Vector3().crossVectors(WORLD_UP_VEC, sunToTarget);
    if (tangentHorizon.lengthSq() < 0.001) tangentHorizon.set(1, 0, 0);
    tangentHorizon.normalize();
    flight.arrivalDirection
      .copy(sunToTarget).multiplyScalar(0.68)
      .addScaledVector(tangentHorizon, 0.56)
      .addScaledVector(WORLD_UP_VEC, 0.28)
      .normalize();

    flight.arcDirection.crossVectors(
      targetPosition.clone().sub(sourcePosition).normalize(),
      WORLD_UP_VEC
    );
    if (flight.arcDirection.lengthSq() < 0.001) flight.arcDirection.set(1, 0, 0);
    flight.arcDirection.normalize();
    flight.elapsed = 0;
    flight.progress = 0;
    flight.duration = THREE.MathUtils.clamp(3.2 + Math.sqrt(routeLength) * 0.58, 3.4, 8.2);
    flight.arcHeight = THREE.MathUtils.clamp(routeLength * 0.14, 0.8, 18);
    flight.uiTick = 1;
    flight.completedUntil = 0;
    const radius = getEntityRadius(id);
    const targetDistance = THREE.MathUtils.clamp(radius * 4.4 + 0.65, 1.35, 65);
    explorerTargetId = id;
    selected = getEntityById(id) || selected;
    followId = id;
    flight.active = true;
    flight.targetId = id;
    flight.distance = targetDistance;
    if (ui.travelHud) {
      ui.travelHud.hidden = false;
      ui.travelHud.classList.remove("is-arrived");
    }
    setCameraState();
    setFocusValue(id);
    updateExplorerInfo(id);
    renderScienceSources(id);
    if (selected) updateInfo(selected);
    updateInterplanetaryTravel(0);
  };

  const updateInterplanetaryTravel = (dt) => {
    if (!flight.active || !flight.targetId) return;
    flight.elapsed = Math.min(flight.duration, flight.elapsed + dt);
    flight.progress = THREE.MathUtils.clamp(flight.elapsed / flight.duration, 0, 1);
    const progress = flight.progress;
    const eased = progress * progress * (3 - 2 * progress);
    const sourcePosition = getEntityPosition(flight.fromId || "sun");
    const targetPosition = getEntityPosition(flight.targetId);
    flight.startPosition.copy(sourcePosition).add(flight.startOffset);
    flight.destinationPosition.copy(targetPosition).addScaledVector(flight.arrivalDirection, flight.distance);
    flight.currentPosition.copy(flight.startPosition).lerp(flight.destinationPosition, eased)
      .addScaledVector(flight.arcDirection, Math.sin(Math.PI * progress) * flight.arcHeight);
    flight.focusPosition.copy(sourcePosition).lerp(targetPosition, eased);
    camera.position.copy(flight.currentPosition);
    controls.target.copy(flight.focusPosition);
    camera.up.lerp(WORLD_UP_VEC, Math.min(1, eased * 0.35 + dt * 3.0)).normalize();
    camera.lookAt(controls.target);

    flight.uiTick += dt;
    if (flight.uiTick >= 0.1 || progress >= 1) {
      flight.uiTick = 0;
      const stage = progress < 0.16
        ? "مغادرة المدار"
        : progress < 0.82
          ? "عبور بين الكواكب"
          : `اقتراب من ${getEntityById(flight.targetId)?.name || "الهدف"}`;
      ui.travelRoute.textContent = `${getEntityById(flight.fromId)?.name || "الفضاء"}  →  ${getEntityById(flight.targetId)?.name || "الهدف"}`;
      ui.travelPhase.textContent = stage;
      ui.travelEta.textContent = `الوصول خلال ${Math.max(0, flight.duration - flight.elapsed).toFixed(1)} ث`;
      ui.travelProgress.style.width = `${Math.round(progress * 100)}%`;
      ui.travelProgress.parentElement.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    }

    if (progress >= 1) {
      flight.active = false;
      flight.completedUntil = performance.now() + 1800;
      ui.travelHud.classList.add("is-arrived");
      ui.travelPhase.textContent = `وصلت إلى ${getEntityById(flight.targetId)?.name || "الهدف"}`;
      ui.travelEta.textContent = "اكتمل الوصول";
      ui.travelProgress.style.width = "100%";
      setCameraState();
      flight.hideTimer = setTimeout(() => {
        if (!flight.active) ui.travelHud.hidden = true;
      }, 1800);
    }
  };

  const cancelInterplanetaryTravel = () => {
    if (!flight.active) return;
    flight.active = false;
    flight.completedUntil = 0;
    if (flight.hideTimer) clearTimeout(flight.hideTimer);
    ui.travelHud.hidden = true;
    followId = null;
    setCameraState();
  };

  const createImpulseResponse = (ctx, seconds, decay, brightness = 0.5) => {
    const len = Math.max(32, Math.floor(ctx.sampleRate * seconds));
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i += 1) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        const shimmer = Math.sin((i / ctx.sampleRate) * (180 + brightness * 620 + ch * 31)) * 0.16;
        data[i] = (white * (0.62 + brightness * 0.3) + shimmer) * env;
      }
    }
    return impulse;
  };

  const getImpulseKey = (acousticClass, mode, pressureBar) => {
    const map = {
      vacuum: "vacuum",
      mars_thin: "thin",
      earthlike: "habitable",
      dense_atmo: "dense",
      titan_dense: "dense",
      gas_storm: "gas",
      ice_giant: "ice",
      dwarf_ice: "ice"
    };
    let key = map[acousticClass] || "vacuum";
    if (mode === "realism" && pressureBar > 8) key = "dense";
    return key;
  };

  const planetAudioSignatures = PLANET_AUDIO_SIGNATURES;

  const loadAudioBuffer = async (ctx, url) => {
    try {
      const res = await fetch(url, { cache: "force-cache" });
      if (!res.ok) return null;
      const ab = await res.arrayBuffer();
      return await ctx.decodeAudioData(ab);
    } catch {
      return null;
    }
  };

  const startBufferedLoop = (ctx, buffer, gain) => {
    if (!ctx || !buffer || !gain) return null;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(gain);
    src.start();
    return src;
  };

  const ensureAudio = async () => {
    if (audio.ctx) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      setAudioStatus("المتصفح لا يدعم WebAudio");
      return false;
    }

    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 20;
    comp.ratio.value = 5;
    comp.attack.value = 0.01;
    comp.release.value = 0.28;
    const dryGain = ctx.createGain();
    dryGain.gain.value = 1;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.08;
    const convolver = ctx.createConvolver();
    const envFilter = ctx.createBiquadFilter();
    envFilter.type = "lowpass";
    envFilter.frequency.value = 18000;
    envFilter.Q.value = 0.4;
    const stereoPan = ctx.createStereoPanner();
    stereoPan.pan.value = 0;
    const impulseBank = {
      vacuum: createImpulseResponse(ctx, 0.22, 1.2, 0.2),
      thin: createImpulseResponse(ctx, 0.66, 1.7, 0.42),
      habitable: createImpulseResponse(ctx, 1.2, 2.4, 0.62),
      dense: createImpulseResponse(ctx, 1.9, 3.0, 0.46),
      gas: createImpulseResponse(ctx, 2.3, 3.4, 0.35),
      ice: createImpulseResponse(ctx, 1.5, 2.8, 0.76)
    };
    convolver.buffer = impulseBank.vacuum;

    master.connect(stereoPan);
    stereoPan.connect(envFilter);
    envFilter.connect(dryGain);
    envFilter.connect(convolver);
    convolver.connect(wetGain);
    dryGain.connect(comp);
    wetGain.connect(comp);
    comp.connect(ctx.destination);

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.35;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.28;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.2;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.18;
    const sampleMaster = ctx.createGain();
    sampleMaster.gain.value = 0.54;
    const marsMicGain = ctx.createGain();
    marsMicGain.gain.value = 0;
    const marsWindGain = ctx.createGain();
    marsWindGain.gain.value = 0;
    const marsRotorGain = ctx.createGain();
    marsRotorGain.gain.value = 0;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "highpass";
    hissFilter.frequency.value = 1600;
    hissFilter.Q.value = 0.4;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.03;
    const resonanceOsc = ctx.createOscillator();
    resonanceOsc.type = "sine";
    resonanceOsc.frequency.value = 126;
    const resonanceGain = ctx.createGain();
    resonanceGain.gain.value = 0.0001;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 620;
    noiseFilter.Q.value = 0.8;
    const cinemaFilter = ctx.createBiquadFilter();
    cinemaFilter.type = "bandpass";
    cinemaFilter.frequency.value = 240;
    cinemaFilter.Q.value = 0.6;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.7;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.value = 118;
    rumbleFilter.Q.value = 0.5;
    const cinemaGain = ctx.createGain();
    cinemaGain.gain.value = 0.0;

    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.82;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const oscA = ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.value = 58;
    const oscB = ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.value = 87;
    const rumbleOsc = ctx.createOscillator();
    rumbleOsc.type = "sawtooth";
    rumbleOsc.frequency.value = 32;
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.16;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 18;
    const cinemaLfo = ctx.createOscillator();
    cinemaLfo.type = "sine";
    cinemaLfo.frequency.value = 0.05;
    const cinemaLfoGain = ctx.createGain();
    cinemaLfoGain.gain.value = 32;

    lfo.connect(lfoGain);
    lfoGain.connect(noiseFilter.frequency);
    cinemaLfo.connect(cinemaLfoGain);
    cinemaLfoGain.connect(cinemaFilter.frequency);

    src.connect(noiseFilter);
    src.connect(windFilter);
    src.connect(rumbleFilter);
    src.connect(cinemaFilter);
    src.connect(hissFilter);
    noiseFilter.connect(bedGain);
    windFilter.connect(windGain);
    rumbleFilter.connect(rumbleGain);
    cinemaFilter.connect(cinemaGain);
    hissFilter.connect(hissGain);
    cinemaGain.connect(master);
    hissGain.connect(master);
    bedGain.connect(master);
    windGain.connect(master);
    rumbleGain.connect(master);
    marsMicGain.connect(sampleMaster);
    marsWindGain.connect(sampleMaster);
    marsRotorGain.connect(sampleMaster);
    sampleMaster.connect(master);

    oscA.connect(oscGain);
    oscB.connect(oscGain);
    rumbleOsc.connect(rumbleGain);
    oscGain.connect(master);
    resonanceOsc.connect(resonanceGain);
    resonanceGain.connect(master);

    src.start();
    oscA.start();
    oscB.start();
    rumbleOsc.start();
    resonanceOsc.start();
    lfo.start();
    cinemaLfo.start();

    const [marsMicBuf, marsWindBuf, marsRotorBuf] = await Promise.all([
      loadAudioBuffer(ctx, nasaAudioSamples.marsMic),
      loadAudioBuffer(ctx, nasaAudioSamples.marsWind),
      loadAudioBuffer(ctx, nasaAudioSamples.marsRotor)
    ]);
    const marsMicSrc = startBufferedLoop(ctx, marsMicBuf, marsMicGain);
    const marsWindSrc = startBufferedLoop(ctx, marsWindBuf, marsWindGain);
    const marsRotorSrc = startBufferedLoop(ctx, marsRotorBuf, marsRotorGain);

    audio.ctx = ctx;
    audio.master = master;
    audio.comp = comp;
    audio.dryGain = dryGain;
    audio.wetGain = wetGain;
    audio.convolver = convolver;
    audio.envFilter = envFilter;
    audio.stereoPan = stereoPan;
    audio.impulseBank = impulseBank;
    audio.impulseKey = "vacuum";
    audio.hissFilter = hissFilter;
    audio.hissGain = hissGain;
    audio.resonanceOsc = resonanceOsc;
    audio.resonanceGain = resonanceGain;
    audio.bedGain = bedGain;
    audio.windGain = windGain;
    audio.rumbleGain = rumbleGain;
    audio.oscGain = oscGain;
    audio.noiseFilter = noiseFilter;
    audio.windFilter = windFilter;
    audio.rumbleFilter = rumbleFilter;
    audio.cinemaFilter = cinemaFilter;
    audio.cinemaGain = cinemaGain;
    audio.cinemaLfo = cinemaLfo;
    audio.cinemaLfoGain = cinemaLfoGain;
    audio.lfo = lfo;
    audio.lfoGain = lfoGain;
    audio.source = src;
    audio.oscA = oscA;
    audio.oscB = oscB;
    audio.rumbleOsc = rumbleOsc;
    audio.sampleMaster = sampleMaster;
    audio.marsMicGain = marsMicGain;
    audio.marsWindGain = marsWindGain;
    audio.marsRotorGain = marsRotorGain;
    audio.marsMicSrc = marsMicSrc;
    audio.marsWindSrc = marsWindSrc;
    audio.marsRotorSrc = marsRotorSrc;
    audio.sampleBuffers = { marsMicBuf, marsWindBuf, marsRotorBuf };
    setAudioStatus("جاهز للصوت - اضغط أي مكان");
    return true;
  };

  const triggerLandingPulse = (strength = 1) => {
    if (!audio.ctx || !audio.enabled || !audio.master) return;
    const now = audio.ctx.currentTime;
    const gain = audio.ctx.createGain();
    const osc = audio.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.33);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08 * Math.min(1.2, Math.max(0.25, strength)), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(now);
    osc.stop(now + 0.38);
  };

  const triggerAcousticCrackle = (strength = 1, icy = false) => {
    if (!audio.ctx || !audio.enabled || !audio.master) return;
    const now = audio.ctx.currentTime;
    const dur = icy ? 0.08 : 0.11;
    const frameCount = Math.floor(audio.ctx.sampleRate * dur);
    const buf = audio.ctx.createBuffer(1, frameCount, audio.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frameCount; i += 1) {
      const env = 1 - i / frameCount;
      data[i] = (Math.random() * 2 - 1) * env * (icy ? 0.6 : 0.85);
    }
    const src = audio.ctx.createBufferSource();
    src.buffer = buf;
    const filt = audio.ctx.createBiquadFilter();
    filt.type = icy ? "highpass" : "bandpass";
    filt.frequency.value = icy ? 1800 : 720;
    filt.Q.value = icy ? 0.9 : 1.4;
    const g = audio.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11 * Math.min(1.6, Math.max(0.25, strength)), now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(audio.master);
    src.start(now);
    src.stop(now + dur + 0.02);
  };

  const updateAudioFromSimulation = () => {
    if (!audio.ctx || !audio.enabled) return;
    const targetId = surface.active && surface.targetId ? surface.targetId : explorerTargetId;
    const climate = getCurrentClimate(targetId);
    const acousticClass = getAcousticClass(targetId);
    const now = audio.ctx.currentTime;
    const mode = ui.audioMode.value;

    const presetMap = {
      vacuum: { base: 38, bed: 0.05, osc: 0.07, wind: 0.01, rumble: 0.07, hf: 260, plasma: 0.16, cinema: 0.16, wet: 0.02, cutoff: 17800 },
      mars_thin: { base: 48, bed: 0.14, osc: 0.1, wind: 0.18, rumble: 0.09, hf: 420, plasma: 0.08, cinema: 0.18, wet: 0.08, cutoff: 6900 },
      earthlike: { base: 56, bed: 0.2, osc: 0.13, wind: 0.22, rumble: 0.1, hf: 840, plasma: 0.08, cinema: 0.16, wet: 0.16, cutoff: 8200 },
      dense_atmo: { base: 44, bed: 0.24, osc: 0.11, wind: 0.28, rumble: 0.15, hf: 520, plasma: 0.05, cinema: 0.2, wet: 0.24, cutoff: 5200 },
      titan_dense: { base: 41, bed: 0.2, osc: 0.1, wind: 0.2, rumble: 0.11, hf: 360, plasma: 0.07, cinema: 0.22, wet: 0.3, cutoff: 3900 },
      gas_storm: { base: 37, bed: 0.28, osc: 0.2, wind: 0.34, rumble: 0.28, hf: 300, plasma: 0.32, cinema: 0.24, wet: 0.28, cutoff: 3500 },
      ice_giant: { base: 35, bed: 0.24, osc: 0.19, wind: 0.3, rumble: 0.23, hf: 280, plasma: 0.36, cinema: 0.22, wet: 0.25, cutoff: 4200 },
      dwarf_ice: { base: 34, bed: 0.09, osc: 0.09, wind: 0.12, rumble: 0.11, hf: 340, plasma: 0.12, cinema: 0.14, wet: 0.14, cutoff: 5600 }
    };

    const p = presetMap[acousticClass] || presetMap.vacuum;
    let base = p.base;
    let bed = p.bed;
    let osc = p.osc;
    let cinema = p.cinema;
    let wet = p.wet;
    let cutoff = p.cutoff;
    if (mode === "deep") {
      base *= 0.8;
      bed *= 1.18;
      osc *= 0.74;
      cinema *= 0.6;
      wet *= 1.14;
      cutoff *= 0.86;
    } else if (mode === "nasa") {
      base *= 0.9;
      bed *= 1.06;
      osc *= 0.82;
      cinema *= 0.7;
      wet *= 1.06;
    } else if (mode === "orbital") {
      base *= 1.22;
      bed *= 0.86;
      osc *= 1.2;
      cinema *= 0.4;
      wet *= 0.72;
      cutoff *= 1.18;
    } else if (mode === "cinematic") {
      base *= 1.05;
      bed *= 1.08;
      osc *= 1.02;
      cinema *= 1.4;
      wet *= 0.95;
    } else if (mode === "realism") {
      base *= 0.84;
      bed *= 0.98;
      osc *= 0.55;
      cinema *= 0.32;
      wet *= 1.34;
      cutoff *= 0.8;
    }

    const signature = planetAudioSignatures[targetId] || planetAudioSignatures.default;
    base *= signature.baseMul;
    bed *= signature.bedMul;
    osc *= signature.oscMul;
    wet *= signature.wetMul;
    cutoff *= signature.cutoffMul;

    const windFactor = Math.min(3.6, 1 + climate.windKmh / 780);
    const tempFactor = Math.max(0.68, Math.min(2.6, 1 + climate.tempC / 720));
    const pressureFactor = Math.max(0.35, Math.min(3.1, 1 + climate.pressureBar / 25));
    const altitudeFactor = surface.active ? Math.max(0, Math.min(1.45, 1.35 - immersion.altitudeR * 1.2)) : 0.05;
    const descentFactor = Math.min(2.1, Math.abs(immersion.descentRps) * 7.5);
    const turbulence = Math.min(2.6, immersion.turbulence * 3.4 + descentFactor * 0.5);
    const plasmaFactor = p.plasma * (surface.active ? 1.22 : 1);
    const seq = surface.active ? surface.landingSequence : null;
    const thrusterFactor = seq?.active ? seq.thruster : 0;
    const rcsFactor = seq?.active ? seq.correction : 0;
    const stageAudioMul = seq?.active
      ? (
        seq.stage === "entry" ? 0.66
          : seq.stage === "retro" ? 0.82
            : seq.stage === "approach" ? 1
              : seq.stage === "flare" ? 1.16
                : seq.stage === "hover" ? 1.22
                  : 1.08
      )
      : 0.38;
    const landingEnergy = THREE.MathUtils.clamp(thrusterFactor * stageAudioMul + rcsFactor * 0.34, 0, 1.8);

    if (audio.convolver && audio.impulseBank) {
      const nextImpulseKey = getImpulseKey(acousticClass, mode, climate.pressureBar);
      if (audio.impulseKey !== nextImpulseKey && audio.impulseBank[nextImpulseKey]) {
        audio.convolver.buffer = audio.impulseBank[nextImpulseKey];
        audio.impulseKey = nextImpulseKey;
      }
    }
    if (audio.wetGain) {
      const wetTarget = THREE.MathUtils.clamp(
        wet * (surface.active ? 1.18 : 0.82) * (immersion.enabled ? 1.08 : 1) + turbulence * 0.015 + landingEnergy * 0.02,
        0.02,
        0.65
      );
      audio.wetGain.gain.setTargetAtTime(wetTarget, now, 0.2);
    }
    if (audio.dryGain) {
      const dryTarget = THREE.MathUtils.clamp(1 - wet * 0.45, 0.52, 1);
      audio.dryGain.gain.setTargetAtTime(dryTarget, now, 0.2);
    }
    if (audio.envFilter) {
      const envCutoff = THREE.MathUtils.clamp(cutoff + windFactor * 260 + pressureFactor * 96 + turbulence * 120, 1300, 18000);
      audio.envFilter.frequency.setTargetAtTime(envCutoff, now, 0.18);
    }
    if (audio.stereoPan) {
      const panRange = Math.min(0.36, 0.04 + turbulence * 0.14 + rcsFactor * 0.06 + (immersion.enabled ? 0.06 : 0));
      const panValue = Math.sin(now * 0.43 + immersion.phase * 0.25) * panRange;
      audio.stereoPan.pan.setTargetAtTime(panValue, now, 0.2);
    }
    if (audio.hissFilter && audio.hissGain) {
      const hissCut = THREE.MathUtils.clamp(1100 + windFactor * 900 + pressureFactor * 240 + landingEnergy * 380, 900, 5600);
      audio.hissFilter.frequency.setTargetAtTime(hissCut, now, 0.18);
      const hissAmt = THREE.MathUtils.clamp(
        0.01 + 0.02 * signature.hissMul + windFactor * 0.012 + turbulence * 0.008 + landingEnergy * 0.018,
        0.004,
        0.18
      );
      audio.hissGain.gain.setTargetAtTime(hissAmt, now, 0.16);
    }
    if (audio.resonanceOsc && audio.resonanceGain) {
      const resHz = THREE.MathUtils.clamp(
        signature.resonanceHz * (0.8 + tempFactor * 0.25 + pressureFactor * 0.08),
        38,
        380
      );
      const resGain = THREE.MathUtils.clamp(
        signature.resonanceGain * (0.65 + pressureFactor * 0.34 + turbulence * 0.14 + landingEnergy * 0.3),
        0.0002,
        0.22
      );
      audio.resonanceOsc.frequency.setTargetAtTime(resHz, now, 0.18);
      audio.resonanceGain.gain.setTargetAtTime(resGain, now, 0.22);
    }

    audio.noiseFilter.frequency.setTargetAtTime(p.hf + windFactor * 330 + altitudeFactor * 210, now, 0.11);
    audio.windFilter.frequency.setTargetAtTime(220 + windFactor * 520 + turbulence * 95, now, 0.11);
    audio.rumbleFilter.frequency.setTargetAtTime(62 + pressureFactor * 76 + descentFactor * 52 + landingEnergy * 86, now, 0.11);
    audio.oscA.frequency.setTargetAtTime(base * tempFactor * (1 + thrusterFactor * 0.08), now, 0.12);
    audio.oscB.frequency.setTargetAtTime(base * (1.42 + plasmaFactor) * pressureFactor * (1 + thrusterFactor * 0.15), now, 0.12);
    audio.rumbleOsc.frequency.setTargetAtTime(23 + altitudeFactor * 14 + descentFactor * 24 + landingEnergy * 18, now, 0.12);

    audio.bedGain.gain.setTargetAtTime(bed * (0.7 + altitudeFactor * 0.5 + landingEnergy * 0.08), now, 0.12);
    audio.windGain.gain.setTargetAtTime((p.wind * signature.windMul) * windFactor + 0.1 * turbulence + rcsFactor * 0.07, now, 0.12);
    audio.rumbleGain.gain.setTargetAtTime(
      (p.rumble * signature.rumbleMul) * pressureFactor + 0.09 * descentFactor + landingEnergy * 0.18,
      now,
      0.12
    );
    audio.oscGain.gain.setTargetAtTime(osc * pressureFactor * (0.7 + plasmaFactor + thrusterFactor * 0.2), now, 0.12);
    if (audio.cinemaGain) {
      const cinemaBoost = (surface.active ? 1.1 : 0.9) * (immersion.enabled ? 1.2 : 1);
      audio.cinemaGain.gain.setTargetAtTime(cinema * cinemaBoost, now, 0.2);
    }

    const nasaBoost = mode === "nasa" ? 1.32 : 1;
    const marsFocus = targetId === "mars" ? (surface.active ? 1 : 0.55) * nasaBoost : 0;
    const rotorKick = targetId === "mars"
      ? Math.min(1.2, descentFactor * 0.7 + Math.abs(immersion.descentRps) * 1.4 + landingEnergy * 0.36)
      : 0;
    if (audio.sampleMaster) {
      audio.sampleMaster.gain.setTargetAtTime(0.45 + (surface.active ? 0.1 : 0), now, 0.18);
    }
    if (audio.marsMicGain) {
      audio.marsMicGain.gain.setTargetAtTime(0.14 * marsFocus * (0.7 + altitudeFactor * 0.45), now, 0.18);
    }
    if (audio.marsWindGain) {
      audio.marsWindGain.gain.setTargetAtTime(0.22 * marsFocus * Math.min(1.35, windFactor * 0.62), now, 0.18);
    }
    if (audio.marsRotorGain) {
      audio.marsRotorGain.gain.setTargetAtTime(0.12 * marsFocus * rotorKick, now, 0.14);
    }
    if (audio.marsMicSrc?.playbackRate) {
      const rate = THREE.MathUtils.clamp(0.9 + pressureFactor * 0.02 + turbulence * 0.01, 0.82, 1.25);
      audio.marsMicSrc.playbackRate.setTargetAtTime(rate, now, 0.2);
    }
    if (audio.marsWindSrc?.playbackRate) {
      const rate = THREE.MathUtils.clamp(0.92 + windFactor * 0.05 + turbulence * 0.02, 0.8, 1.4);
      audio.marsWindSrc.playbackRate.setTargetAtTime(rate, now, 0.2);
    }
    if (audio.marsRotorSrc?.playbackRate) {
      const rate = THREE.MathUtils.clamp(0.9 + rotorKick * 0.22 + descentFactor * 0.06, 0.75, 1.45);
      audio.marsRotorSrc.playbackRate.setTargetAtTime(rate, now, 0.16);
    }

    const baseVol = Number(ui.audioVolume.value);
    const immersiveBoost = immersion.enabled && surface.active ? 1.14 : 1;
    audio.master.gain.setTargetAtTime(Math.min(1, baseVol * immersiveBoost), now, 0.18);
  };

  const setAudioEnabled = async (enabled) => {
    const ok = await ensureAudio();
    if (!ok || !audio.ctx) {
      ui.audioEnable.checked = false;
      setAudioStatus("الصوت غير متاح");
      return;
    }
    if (audio.ctx.state === "suspended") await audio.ctx.resume();
    audio.enabled = enabled;
    const v = Number(ui.audioVolume.value);
    const now = audio.ctx.currentTime;
    audio.master.gain.setTargetAtTime(enabled ? v : 0, now, 0.12);
    if (audio.cinemaGain) audio.cinemaGain.gain.setTargetAtTime(enabled ? audio.cinemaGain.gain.value : 0, now, 0.12);
    if (enabled) {
      setAudioStatus(`الصوت الغامر نشط (${ui.audioMode.value})`, true);
      updateAudioFromSimulation();
    } else {
      if (audio.marsMicGain) audio.marsMicGain.gain.setTargetAtTime(0, now, 0.08);
      if (audio.marsWindGain) audio.marsWindGain.gain.setTargetAtTime(0, now, 0.08);
      if (audio.marsRotorGain) audio.marsRotorGain.gain.setTargetAtTime(0, now, 0.08);
      setAudioStatus("الصوت متوقف");
    }
  };

  const armAudioUnlock = () => {
    const unlock = async () => {
      const ok = await ensureAudio();
      if (!ok || !audio.ctx) return;
      if (audio.ctx.state === "suspended") await audio.ctx.resume();
      if (ui.audioEnable.checked) {
        await setAudioEnabled(true);
      } else {
        setAudioStatus("الصوت جاهز - فعّل مفتاح الصوت");
      }
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
  };

  function buildStarfield() {
    const pos = new Float32Array(STAR_COUNT * 3);
    const col = new Float32Array(STAR_COUNT * 3);
    const c = new THREE.Color();
    const dir = new THREE.Vector3();
    const mergedByName = new Map();
    BRIGHT_STAR_CATALOG.forEach((s) => mergedByName.set(String(s.name || "").toLowerCase(), s));
    if (Array.isArray(window.ADZCatalog?.BRIGHT_STARS)) {
      window.ADZCatalog.BRIGHT_STARS.forEach((s) => {
        const key = String(s.en || "").toLowerCase();
        if (key && !mergedByName.has(key)) {
          mergedByName.set(key, { name: s.en, ra: Number(s.ra) * 15, dec: Number(s.dec), mag: Number(s.mag), bv: Number(s.bv ?? 0.4) });
        }
      });
    }
    const catalog = [...mergedByName.values()].sort((a, b) => a.mag - b.mag);
    let cursor = 0;

    catalog.forEach((s) => {
      if (cursor >= STAR_COUNT) return;
      getDirectionFromRaDec(s.ra, s.dec, dir);
      const magNorm = THREE.MathUtils.clamp((s.mag + 1.5) / 8, 0, 1);
      const radius = 1700 + magNorm * 2500 + (1 - magNorm) * 140;
      pos[cursor * 3] = dir.x * radius;
      pos[cursor * 3 + 1] = dir.y * radius;
      pos[cursor * 3 + 2] = dir.z * radius;
      getStarColorFromBv(s.bv, c);
      const brightness = THREE.MathUtils.clamp(1.28 - magNorm * 0.92, 0.28, 1.35);
      col[cursor * 3] = c.r * brightness;
      col[cursor * 3 + 1] = c.g * brightness;
      col[cursor * 3 + 2] = c.b * brightness;
      cursor += 1;
    });

    // True Galactic plane tilt (~62.87 deg to celestial equator) for realistic 3D Milky Way arc
    const galQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(62.87 * DEG, 0.35, -0.42, "YXZ"));
    for (let i = cursor; i < STAR_COUNT; i += 1) {
      const seed = i - cursor + 1;
      const bandChance = hash01(seed, 11, 3);
      let lon;
      let lat;
      if (bandChance < 0.72) {
        lon = hash01(seed, 13, 5) * Math.PI * 2;
        lat = (hash01(seed, 17, 7) - 0.5) * 0.38 + Math.sin(lon * 2.9 + 0.7) * 0.045;
      } else {
        lon = hash01(seed, 19, 11) * Math.PI * 2;
        const n = hash01(seed, 23, 13) * 2 - 1;
        lat = Math.asin(THREE.MathUtils.clamp(n, -1, 1));
      }
      const radius = 1650 + hash01(seed, 29, 17) * 2850;
      const cosLat = Math.cos(lat);
      dir.set(cosLat * Math.cos(lon), Math.sin(lat), cosLat * Math.sin(lon));
      if (bandChance < 0.72) dir.applyQuaternion(galQuat);
      pos[i * 3] = dir.x * radius;
      pos[i * 3 + 1] = dir.y * radius;
      pos[i * 3 + 2] = dir.z * radius;
      const bv = -0.2 + hash01(seed, 31, 19) * 2.1;
      getStarColorFromBv(bv, c);
      const brightness = 0.14 + Math.pow(hash01(seed, 37, 23), 2.8) * 0.36;
      col[i * 3] = c.r * brightness;
      col[i * 3 + 1] = c.g * brightness;
      col[i * 3 + 2] = c.b * brightness;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m1 = new THREE.PointsMaterial({ size: 1.25, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false });
    const m2 = new THREE.PointsMaterial({ size: 2.4, transparent: true, opacity: 0.56, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false });
    const layerA = new THREE.Points(g, m1);
    const layerB = new THREE.Points(g, m2);
    layerA.renderOrder = -1000;
    layerB.renderOrder = -1000;
    groups.stars.add(layerA);
    if (!mobileLiteMode) groups.stars.add(layerB);
    starGeometry = g;
    if (mobileLiteMode) starTwinkle.push(m1);
    else starTwinkle.push(m1, m2);

    // Faint Milky-Way style band for a more natural night sky look.
    const mwCount = PERF.milkyWayCount;
    const mwPos = new Float32Array(mwCount * 3);
    const mwCol = new Float32Array(mwCount * 3);
    const mwColor = new THREE.Color();
    for (let i = 0; i < mwCount; i += 1) {
      const lon = hash01(i + 1, 41, 3) * Math.PI * 2;
      const lat = (hash01(i + 1, 43, 7) - 0.5) * 0.3 + Math.sin(lon * 2.9) * 0.05;
      const radius = 1600 + hash01(i + 1, 47, 11) * 2600;
      mwPos[i * 3] = radius * Math.cos(lat) * Math.cos(lon);
      mwPos[i * 3 + 1] = radius * Math.sin(lat);
      mwPos[i * 3 + 2] = radius * Math.cos(lat) * Math.sin(lon);
      const t = hash01(i + 1, 53, 13);
      if (t < 0.22) mwColor.setRGB(0.75, 0.84, 1.0);
      else if (t < 0.86) mwColor.setRGB(0.93, 0.95, 1.0);
      else mwColor.setRGB(1.0, 0.9, 0.8);
      mwCol[i * 3] = mwColor.r;
      mwCol[i * 3 + 1] = mwColor.g;
      mwCol[i * 3 + 2] = mwColor.b;
    }
    const mwGeo = new THREE.BufferGeometry();
    mwGeo.setAttribute("position", new THREE.BufferAttribute(mwPos, 3));
    mwGeo.setAttribute("color", new THREE.BufferAttribute(mwCol, 3));
    const mwMat = new THREE.PointsMaterial({
      size: mobileLiteMode ? 1.1 : 1.45,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      fog: false
    });
    const mwLayer = new THREE.Points(mwGeo, mwMat);
    mwLayer.renderOrder = -1000;
    groups.stars.add(mwLayer);
    starTwinkle.push(mwMat);

    const labeledStars = catalog.filter((s) => s.mag <= 1.25).slice(0, PERF.starLabelCount);
    labeledStars.forEach((s) => {
      getDirectionFromRaDec(s.ra, s.dec, dir);
      const labelRadius = 1280;
      getStarColorFromBv(s.bv, c);
      const size = THREE.MathUtils.clamp(3.4 - (s.mag + 1.6) * 0.52, 1.8, 3.4);
      const star = new THREE.Mesh(
        new THREE.SphereGeometry(size, mobileLiteMode ? 10 : 16, mobileLiteMode ? 10 : 16),
        new THREE.MeshBasicMaterial({ color: c })
      );
      star.position.set(dir.x * labelRadius, dir.y * labelRadius, dir.z * labelRadius);
      groups.stars.add(star);
      const l = makeLabel(s.name, [17, 4, 1], { alwaysOnTop: true });
      l.position.set(0, 7.8, 0);
      star.add(l);
    });
  }

  let dustAndAsteroidsBuilt = false;
  function buildDustAndAsteroids() {
    if (dustAndAsteroidsBuilt) return;
    dustAndAsteroidsBuilt = true;
    const dustCount = PERF.dustCount;
    const dustArr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const ring = 0.6 + Math.random() * 9.3;
      const t = Math.random() * Math.PI * 2;
      dustArr[i * 3] = Math.cos(t) * ring * AU;
      dustArr[i * 3 + 1] = (Math.random() - 0.5) * 2.8 + Math.sin(t * 1.7) * 0.2;
      dustArr[i * 3 + 2] = Math.sin(t) * ring * AU;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dustArr, 3));
    dustPoints = new THREE.Points(
      dg,
      new THREE.PointsMaterial({ color: 0xb8c5db, size: 0.32, transparent: true, opacity: 0.26, depthWrite: false })
    );
    groups.dust.add(dustPoints);

    const asteroidCount = PERF.asteroidCount;
    const astArr = new Float32Array(asteroidCount * 3);
    for (let i = 0; i < asteroidCount; i += 1) {
      const r = 1.95 + Math.random() * 1.7;
      const t = Math.random() * Math.PI * 2;
      astArr[i * 3] = Math.cos(t) * r * AU;
      astArr[i * 3 + 1] = (Math.random() - 0.5) * 2.7;
      astArr[i * 3 + 2] = Math.sin(t) * r * AU;
    }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute("position", new THREE.BufferAttribute(astArr, 3));
    asteroidPoints = new THREE.Points(
      ag,
      new THREE.PointsMaterial({ color: 0xd2d7df, size: 0.38, transparent: true, opacity: 0.74, depthWrite: false })
    );
    groups.asteroids.add(asteroidPoints);
  }

  let cometsBuilt = false;
  function ensureCometsBuilt() {
    if (cometsBuilt) return;
    cometsBuilt = true;
    comets.forEach((c) => {
      const cometGeo = new THREE.SphereGeometry(c.r, mobileLiteMode ? 14 : 20, mobileLiteMode ? 14 : 20);
      applyIrregularBodyGeometry(cometGeo, c.id);
      const mesh = new THREE.Mesh(
        cometGeo,
        new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.94, metalness: 0 })
      );
      mesh.userData.entity = { id: c.id, name: c.name, type: "مذنب" };
      groups.comets.add(mesh);
      clickable.push(mesh);
      entityMap.set(c.id, mesh.userData.entity);
      c.mesh = mesh;
      const tailGeometry = new THREE.BufferGeometry();
      tailGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      c.tail = new THREE.Line(
        tailGeometry,
        new THREE.LineBasicMaterial({ color: 0xdcefff, transparent: true, opacity: 0.74 })
      );
      groups.comets.add(c.tail);
      c.label = makeLabel(c.name, [8.6, 2.1, 1]);
      groups.comets.add(c.label);
      groups.orbits.add(makeOrbitLine(c, 0xa8ddff, 0.26));
    });
  }

  let progressiveSceneComplete = false;
  async function runProgressiveSceneStages() {
    if (progressiveSceneComplete) return;
    await nextFrameYield();
    if (lowEndMobile) {
      // Weak phones defer comets, planetary storms, and moon plumes until explicitly enabled or visited.
      progressiveSceneComplete = true;
      return;
    }
    if (!cometsBuilt) {
      ensureCometsBuilt();
      await nextFrameYield();
    }
    if (!stormEngine) {
      stormEngine = createPlanetaryStormEngine(scene);
      stormEngine.attachStormsToBodies(bodyMap);
      await nextFrameYield();
    }
    if (!mobileMoonEffectsAttached && moonPhenomenaEngine?.attachMoonEffects) {
      moonPhenomenaEngine.attachMoonEffects(moonMap);
      mobileMoonEffectsAttached = true;
    }
    progressiveSceneComplete = true;
  }

  function buildScene() {
    if (!surfaceSky) surfaceSky = new SurfaceSkyEngine(scene, camera, renderer);
    if (!surfaceDetails) {
      surfaceDetails = new SurfaceDetailsEngine(scene, {
        mobileLiteMode,
        lowEndMobile,
        ultraLowEndMobile
      });
    }
    if (!weatherEngine) weatherEngine = new WeatherEngine(scene, { maxParticles: mobileLiteMode ? 150 : 350 });
    const textures = {};
    const PROCEDURAL_ONLY_TEX = new Set(["ceres", "vesta"]);
    const textureQueue = mobileLiteMode
      ? ["sun", "moon", ...new Set(bodies.map((b) => b.tex).filter((t) => MOBILE_TEXTURE_PRIORITY.has(t) && !PROCEDURAL_ONLY_TEX.has(t)))]
      : ["sun", "moon", ...new Set(bodies.map((b) => b.tex).filter((t) => t && !PROCEDURAL_ONLY_TEX.has(t)))];
    const planetSegW = PERF.planetSegW;
    const planetSegH = PERF.planetSegH;
    const moonSegW = PERF.moonSegW;
    const moonSegH = PERF.moonSegH;

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, mobileLiteMode ? 56 : 96, mobileLiteMode ? 40 : 96),
      new THREE.MeshStandardMaterial({ map: textures.sun || null, emissiveMap: textures.sun || null, emissive: 0xffcb83, emissiveIntensity: 1.2, roughness: 1, metalness: 0 })
    );
    sun.userData.entity = { id: "sun", name: "الشمس", type: "نجم" };
    root.add(sun);
    clickable.push(sun);
    entityMap.set("sun", sun.userData.entity);
    sunMesh = sun;

    const glow = document.createElement("canvas");
    glow.width = 256;
    glow.height = 256;
    const gx = glow.getContext("2d");
    const gg = gx.createRadialGradient(128, 128, 14, 128, 128, 128);
    gg.addColorStop(0, "rgba(255,245,210,1)");
    gg.addColorStop(0.35, "rgba(255,188,94,0.8)");
    gg.addColorStop(1, "rgba(255,150,70,0)");
    gx.fillStyle = gg;
    gx.fillRect(0, 0, 256, 256);
    sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glow), color: 0xffcd8c, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.85, depthWrite: false, depthTest: true }));
    sunGlow.scale.set(26, 26, 1);
    sun.add(sunGlow);
    // Physically readable solar directional terminator across the whole solar system (decay = 0)
    sunPointLight = new THREE.PointLight(0xfff1d6, 3.35, 0, 0);
    root.add(sunPointLight);
    if (!mobileLiteMode) {
      const sunLabel = makeLabel("الشمس");
      sunLabel.position.set(0, 7.7, 0);
      sun.add(sunLabel);
    }

    const satRingTex = makeSaturnRingTexture();
    const uranusRingTex = makeUranusRingTexture();
    if (!moonPhenomenaEngine) {
      moonPhenomenaEngine = createMoonPhenomenaEngine(THREE, { mobileLiteMode });
    }
    bodies.forEach((b) => {
      const resolvedTex = textures[b.tex] || (!mobileLiteMode ? moonPhenomenaEngine.getWorldTexture(b.id) : null) || null;
      const bodyMat = new THREE.MeshStandardMaterial({
        map: resolvedTex,
        roughness: 0.9,
        metalness: 0,
        color: resolvedTex ? 0xffffff : b.color
      });
      if (b.id === "saturn") {
        const ringShadowUniforms = {
          uSunPos: { value: new THREE.Vector3() },
          uSaturnPos: { value: new THREE.Vector3() },
          uRingNormal: { value: new THREE.Vector3(0, 1, 0) },
          uRingInner: { value: b.r * 1.32 },
          uRingOuter: { value: b.r * 2.46 },
          uRingTex: { value: satRingTex }
        };
        bodyMat.userData.ringShadowUniforms = ringShadowUniforms;
        bodyMat.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, ringShadowUniforms);
          shader.vertexShader = shader.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vSaturnWorldPos;")
            .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvSaturnWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform vec3 uSunPos;\nuniform vec3 uSaturnPos;\nuniform vec3 uRingNormal;\nuniform float uRingInner;\nuniform float uRingOuter;\nuniform sampler2D uRingTex;\nvarying vec3 vSaturnWorldPos;")
            .replace(
              "#include <dithering_fragment>",
              `
              vec3 rayToSunS = normalize(uSunPos - vSaturnWorldPos);
              float denomS = dot(rayToSunS, uRingNormal);
              if (abs(denomS) > 0.002) {
                float tPlaneS = dot(uSaturnPos - vSaturnWorldPos, uRingNormal) / denomS;
                if (tPlaneS > 0.0) {
                  vec3 hitRing = vSaturnWorldPos + rayToSunS * tPlaneS - uSaturnPos;
                  float rRing = length(hitRing);
                  if (rRing > uRingInner && rRing < uRingOuter) {
                    float rn = (rRing - uRingInner) / (uRingOuter - uRingInner);
                    float rAlpha = texture2D(uRingTex, vec2(rn, 0.5)).a;
                    gl_FragColor.rgb *= mix(1.0, 0.28, clamp(rAlpha * 1.15, 0.0, 0.85));
                  }
                }
              }
              #include <dithering_fragment>
              `
            );
        };
      }
      const bodyGeo = new THREE.SphereGeometry(b.r, planetSegW, planetSegH);
      applyIrregularBodyGeometry(bodyGeo, b.id);
      const mesh = new THREE.Mesh(bodyGeo, bodyMat);
      setupTerrainMaterial(b.id, mesh, bodyMat, resolvedTex);
      const visualRecord = ensureBodyVisualRecord(b.id, mesh);

      // Sun-aware Orbital Atmospheric Halos (disabled on low-end mobile to avoid duplicate transparent overdraw)
      const haloConfig = PLANET_HALO_PRESETS[b.id];
      if (haloConfig && !lowEndMobile) {
        const haloMat = createHaloMaterial(haloConfig);
        const haloSegW = mobileLiteMode ? PERF.orbitalAtmoSegW : planetSegW;
        const haloSegH = mobileLiteMode ? PERF.orbitalAtmoSegH : planetSegH;
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(b.r * haloConfig.scale, haloSegW, haloSegH),
          haloMat
        );
        mesh.add(halo);
        visualRecord.haloMesh = halo;
        visualRecord.haloMaterial = haloMat;
      }

      // Authentic axial tilt (obliquity) with ZXY Euler order so Y spin rotates around tilted pole
      mesh.rotation.order = "ZXY";
      mesh.rotation.z = (b.obliquity || 0) * DEG;
      mesh.userData.entity = { id: b.id, name: b.name, type: "كوكب" };
      root.add(mesh);
      clickable.push(mesh);
      bodyMap.set(b.id, { def: b, mesh, spinAngle: 0 });
      entityMap.set(b.id, mesh.userData.entity);

      if (b.id === "saturn") {
        const innerR = b.r * 1.32;
        const outerR = b.r * 2.46;
        const ringMat = createPlanetaryRingMaterial({
          map: satRingTex,
          innerR,
          outerR,
          planetRadius: b.r,
          opacity: 0.92,
          tint: 0xf6ebd4
        });
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(innerR, outerR, mobileLiteMode ? 64 : 120, 1),
          ringMat
        );
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
        visualRecord.ringMesh = ring;
        visualRecord.ringMaterial = ringMat;
      } else if (b.id === "uranus") {
        const innerR = b.r * 1.46;
        const outerR = b.r * 1.94;
        const ringMat = createPlanetaryRingMaterial({
          map: uranusRingTex,
          innerR,
          outerR,
          planetRadius: b.r,
          opacity: 0.55,
          tint: 0xc8e7fa
        });
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(innerR, outerR, mobileLiteMode ? 48 : 88, 1),
          ringMat
        );
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
        visualRecord.ringMesh = ring;
        visualRecord.ringMaterial = ringMat;
      }

      const l = mobileLiteMode ? null : makeLabel(b.name);
      if (l) {
        l.position.set(0, b.r + 1.9, 0);
        mesh.add(l);
      }
      bodyMap.get(b.id).label = l;

      groups.orbits.add(makeOrbitLine(b, 0x7eb4f3, b.a <= 1.6 ? 0.46 : 0.24));
      if (b.a <= 1.6) groups.innerOrbits.add(makeOrbitLine(b, 0xd8f4ff, 0.86, true));
    });

    moons.forEach((m) => {
      const moonTex = m.id === "moon"
        ? (textures.moon || null)
        : ((!mobileLiteMode ? moonPhenomenaEngine.getWorldTexture(m.id) : null) || textures.moon || null);
      const moonMat = new THREE.MeshStandardMaterial({
        map: moonTex,
        color: moonTex ? 0xffffff : 0xc9ced9,
        roughness: 0.95,
        metalness: 0
      });
      if (m.id === "moon") {
        const eclipseUniforms = {
          uSunPos: { value: new THREE.Vector3() },
          uEarthPos: { value: new THREE.Vector3() },
          uEarthRadius: { value: getEntityRadius("earth") },
          uEclipseActive: { value: 0.0 }
        };
        moonMat.userData.eclipseUniforms = eclipseUniforms;
        moonMat.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, eclipseUniforms);
          shader.vertexShader = shader.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vMoonWorldPos;")
            .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvMoonWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform vec3 uSunPos;\nuniform vec3 uEarthPos;\nuniform float uEarthRadius;\nuniform float uEclipseActive;\nvarying vec3 vMoonWorldPos;")
            .replace(
              "#include <dithering_fragment>",
              `
              if (uEclipseActive > 0.5) {
                vec3 toSunM = normalize(uSunPos - vMoonWorldPos);
                vec3 ocM = vMoonWorldPos - uEarthPos;
                float projM = dot(ocM, toSunM);
                if (projM < 0.0) {
                  float perpSqM = dot(ocM, ocM) - projM * projM;
                  float perpM = sqrt(max(0.0, perpSqM));
                  float umbraR = uEarthRadius * 0.92;
                  float penumbraR = uEarthRadius * 1.24;
                  float umbraMix = 1.0 - smoothstep(umbraR, penumbraR, perpM);
                  vec3 copperTint = vec3(0.46, 0.11, 0.05);
                  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * copperTint + vec3(0.11, 0.02, 0.01), umbraMix * 0.88);
                }
              }
              #include <dithering_fragment>
              `
            );
        };
      }
      const moonGeo = new THREE.SphereGeometry(m.r, moonSegW, moonSegH);
      applyIrregularBodyGeometry(moonGeo, m.id);
      const moonMesh = new THREE.Mesh(moonGeo, moonMat);
      setupTerrainMaterial(m.id, moonMesh, moonMat, moonTex);
      moonMesh.userData.entity = { id: m.id, name: m.name, type: "قمر" };
      root.add(moonMesh);
      clickable.push(moonMesh);
      entityMap.set(m.id, moonMesh.userData.entity);
      const ml = mobileLiteMode ? null : makeLabel(m.name, [9, 2.2, 1]);
      if (ml) {
        ml.position.set(0, m.r + 0.85, 0);
        moonMesh.add(ml);
      }
      moonMap.set(m.id, {
        def: { ...m, phase: m.id === "moon" ? 1.05 : Math.random() * Math.PI * 2 },
        mesh: moonMesh,
        label: ml,
        lastHostDir: new THREE.Vector3(),
        hasLastHostDir: false,
        lastStepQuat: new THREE.Quaternion()
      });
    });

    buildStarfield();
    if (!mobileLiteMode || settings.showDust || settings.showAsteroids) {
      buildDustAndAsteroids();
    }
    if (!mobileLiteMode) {
      ensureCometsBuilt();
      if (!stormEngine) {
        stormEngine = createPlanetaryStormEngine(scene);
        stormEngine.attachStormsToBodies(bodyMap);
      }
      moonPhenomenaEngine.attachMoonEffects(moonMap);
      progressiveSceneComplete = true;
    }
    return { textureQueue };
  }

  const nextFrameYield = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

  async function hydrateSceneTexturesProgressive(textureQueue = [], priorityBodyId = "earth") {
    if (!Array.isArray(textureQueue) || !textureQueue.length) return;
    const pill = document.getElementById("texStreamPill");
    if (pill) pill.hidden = false;

    const priorityTex = bodyDefById.get(priorityBodyId)?.tex || "";
    const ordered = [...new Set([
      "sun",
      priorityTex,
      "moon",
      "earth",
      "mars",
      ...textureQueue
    ].filter((t) => t && textureQueue.includes(t)))];

    const processTextureItem = async (texName) => {
      const tex = await loadTex(texName);
      if (!tex) return;
      await nextFrameYield();

      if (texName === "sun" && sunMesh?.material) {
        sunMesh.material.map = tex;
        sunMesh.material.emissiveMap = tex;
        sunMesh.material.needsUpdate = true;
        return;
      }

      if (texName === "moon") {
        moonMap.forEach((entry, mId) => {
          if (!entry?.mesh?.material) return;
          if (mobileLiteMode && mId !== "moon") return;
          if (mId === "moon" || !entry.mesh.material.map) {
            entry.mesh.material.map = tex;
            entry.mesh.material.color.setHex(0xffffff);
            setupTerrainMaterial(mId, entry.mesh, entry.mesh.material, tex);
            if (surface.active && surface.targetId === mId && !surface.terrainSampler) {
              surface.terrainSampler = terrainRuntime.get(mId)?.sampler || null;
            }
          }
        });
        return;
      }

      for (const b of bodies) {
        if (b.tex !== texName) continue;
        const entry = bodyMap.get(b.id);
        if (!entry?.mesh?.material) continue;
        entry.mesh.material.map = tex;
        entry.mesh.material.color.setHex(0xffffff);
        setupTerrainMaterial(b.id, entry.mesh, entry.mesh.material, tex);
        if (surface.active && surface.targetId === b.id && !surface.terrainSampler) {
          surface.terrainSampler = terrainRuntime.get(b.id)?.sampler || null;
        }
        await nextFrameYield();
      }
    };

    if (mobileLiteMode) {
      // Bound concurrent network/image decode + canvas downscale work on mobile RAM/CPU.
      const concurrency = lowEndMobile ? 1 : 2;
      let cursor = 0;
      const runWorker = async () => {
        while (cursor < ordered.length) {
          const idx = cursor;
          cursor += 1;
          await processTextureItem(ordered[idx]);
          await nextFrameYield();
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, ordered.length) }, runWorker));
    } else {
      await Promise.allSettled(ordered.map((texName) => processTextureItem(texName)));
    }
    if (pill) pill.hidden = true;
  }

  const updateEntityKinematics = (id, mesh, dt) => {
    if (!mesh) return;
    getMeshWorldPosition(mesh, tmpV3);
    const prev = previousWorldPosMap.get(id);
    if (prev && dt > 0) {
      const vel = velocityMap.get(id) || new THREE.Vector3();
      vel.copy(tmpV3).sub(prev).divideScalar(dt);
      velocityMap.set(id, vel);
      prev.copy(tmpV3);
    } else {
      previousWorldPosMap.set(id, tmpV3.clone());
    }
  };

  const galMoonScratch = ["io", "europa", "ganymede", "callisto"].map((id) => ({
    id,
    name: id,
    radius: 0.25,
    pos: new THREE.Vector3()
  }));
  const planetListScratch = [];

  function updatePositions(dt = 0.016, runPhenomenaCheck = true) {
    const simDays = getSimDaysTt();
    updateEntityKinematics("sun", sunMesh, dt);
    if (running && sunMesh && !(surface.active && surface.targetId === "sun")) {
      sunMesh.rotation.y += dt * 0.045 * timeDirection * Math.min(speed, 6);
    }

    const useJpl = ephemeris.getPreset().key === "research" && jplEphemeris.isLoaded();
    const spinBase = running ? dt * 0.28 * timeDirection * Math.min(speed, 5) : 0;
    const nBodyStepDays = running ? dt * timeDirection * 9 * speed : 0;
    const nBodyCoords = (nBodyEngine?.isEnabled() && Math.abs(nBodyStepDays) > 0)
      ? nBodyEngine.update(nBodyStepDays)
      : null;

    if (nBodyCoords?.sun && sunMesh) {
      sunMesh.position.set(nBodyCoords.sun.x * AU, nBodyCoords.sun.y * AU, nBodyCoords.sun.z * AU);
    }

    bodyMap.forEach((entry) => {
      let p;
      if (nBodyCoords && nBodyCoords[entry.def.id]) {
        const np = nBodyCoords[entry.def.id];
        p = { x: np.x * AU, y: np.y * AU, z: np.z * AU };
      } else if (useJpl && entry.def.id !== "sun") {
        p = jplEphemeris.getBodyPosition(entry.def, simDays) || ephemeris.getBodyPosition(entry.def, simDays);
      } else {
        p = ephemeris.getBodyPosition(entry.def, simDays);
      }
      entry.mesh.position.set(p.x, p.y, p.z);
      if (running && entry.def.rotHours && !(surface.active && surface.targetId === entry.def.id)) {
        if (surface.active) {
          // Strict 1:1 sidereal rotation locked to simClock in surface exploration (23.934h on clock = 1 full 360° Earth spin)
          const simDayStep = dt * timeDirection * 0.015 * speed;
          const daysPerSpin = entry.def.rotHours / 24;
          if (Math.abs(daysPerSpin) > 1e-6) {
            entry.mesh.rotation.y += (simDayStep / daysPerSpin) * Math.PI * 2;
          }
        } else if (spinBase !== 0) {
          // Keep authentic relative sidereal spin direction & speed ratios without blurring at high orbital time speeds
          const relRate = 23.934 / entry.def.rotHours;
          entry.mesh.rotation.y += spinBase * THREE.MathUtils.clamp(relRate, -3.5, 3.5);
        }
      }
      updateEntityKinematics(entry.def.id, entry.mesh, dt);
    });

    // Keep ring shadow & Saturn globe ring-band shadow uniforms exact every frame
    const sunWorld = getEntityPosition("sun", tmpPosB);
    ["saturn", "uranus"].forEach((ringId) => {
      const fx = bodyVisualRuntime.get(ringId);
      if (fx?.ringMaterial?.uniforms && fx.hostMesh?.visible) {
        getMeshWorldPosition(fx.hostMesh, tmpPosC);
        fx.ringMaterial.uniforms.uSunPos.value.copy(sunWorld);
        fx.ringMaterial.uniforms.uPlanetPos.value.copy(tmpPosC);
      }
      if (ringId === "saturn" && fx?.hostMesh?.material?.userData?.ringShadowUniforms) {
        const u = fx.hostMesh.material.userData.ringShadowUniforms;
        getMeshWorldPosition(fx.hostMesh, tmpPosC);
        u.uSunPos.value.copy(sunWorld);
        u.uSaturnPos.value.copy(tmpPosC);
        u.uRingNormal.value.set(0, 1, 0).applyQuaternion(fx.hostMesh.getWorldQuaternion(tmpQ1)).normalize();
      }
    });
    moonMap.forEach((entry) => {
      const host = bodyMap.get(entry.def.host);
      if (!host) return;
      let p;
      if (useJpl) {
        p = jplEphemeris.getMoonPosition(entry.def, simDays, host.mesh.position) || ephemeris.getMoonPosition(entry.def, simDays, host.mesh.position);
      } else {
        p = ephemeris.getMoonPosition(entry.def, simDays, host.mesh.position);
      }
      entry.mesh.position.set(p.x, p.y, p.z);
      // Synchronous 3D 1:1 tidal lock quaternion so moon mesh and observer horizon stay 100% locked
      tmpV5.set(p.x - host.mesh.position.x, p.y - host.mesh.position.y, p.z - host.mesh.position.z);
      if (tmpV5.lengthSq() > 0.000001) {
        tmpV5.normalize();
        if (!entry.hasLastHostDir) {
          entry.mesh.rotation.y = Math.atan2(-tmpV5.x, -tmpV5.z);
          entry.lastHostDir.copy(tmpV5);
          entry.hasLastHostDir = true;
          entry.lastStepQuat.identity();
        } else {
          entry.lastStepQuat.setFromUnitVectors(entry.lastHostDir, tmpV5);
          if (1 - Math.abs(entry.lastStepQuat.w) > 1e-12) {
            entry.mesh.quaternion.premultiply(entry.lastStepQuat);
          } else {
            entry.lastStepQuat.identity();
          }
          entry.lastHostDir.copy(tmpV5);
        }
      } else {
        entry.lastStepQuat.identity();
      }
      updateEntityKinematics(entry.def.id, entry.mesh, dt);
    });
    const cometFocusId = (
      (selected && cometDefById.has(selected.id) && selected.id)
      || (followId && cometDefById.has(followId) && followId)
      || (surface.targetId && cometDefById.has(surface.targetId) && surface.targetId)
      || (explorerTargetId && cometDefById.has(explorerTargetId) && explorerTargetId)
      || null
    );
    const shouldUpdateComets = settings.showComets && !surface.active;
    comets.forEach((c) => {
      if (!c.mesh) return;
      const forceUpdate = cometFocusId === c.id;
      if (!forceUpdate && !shouldUpdateComets) {
        if (c.tail) c.tail.visible = false;
        if (c.label) c.label.visible = false;
        return;
      }
      if (c.tail) c.tail.visible = true;
      if (c.label) c.label.visible = true;
      const p = ephemeris.getCometPosition(c, simDays);
      c.mesh.position.set(p.x, p.y, p.z);
      updateEntityKinematics(c.id, c.mesh, dt);
      const d = Math.max(1, Math.hypot(p.x, p.y, p.z));
      const len = ephemeris.getCometTailLength(d);
      tmpV1.set(p.x, p.y, p.z).normalize();
      tmpV2.set(p.x, p.y, p.z).add(tmpV1.multiplyScalar(len));
      const tailPos = c.tail.geometry.attributes.position.array;
      tailPos[0] = p.x;
      tailPos[1] = p.y;
      tailPos[2] = p.z;
      tailPos[3] = tmpV2.x;
      tailPos[4] = tmpV2.y;
      tailPos[5] = tmpV2.z;
      c.tail.geometry.attributes.position.needsUpdate = true;
      c.label.position.set(p.x + 1.3, p.y + 1, p.z);
    });

    if (phenomenaShadowViz && runPhenomenaCheck) {
      const sunPosNow = getEntityPosition("sun", tmpPosA);
      const earthPosNow = getEntityPosition("earth", tmpPosB);
      const moonPosNow = getEntityPosition("moon", tmpPosC);
      const jupPosNow = getEntityPosition("jupiter", tmpV4);
      const galMoons = [];
      for (let gi = 0; gi < galMoonScratch.length; gi += 1) {
        const slot = galMoonScratch[gi];
        const gm = moonMap.get(slot.id);
        if (gm?.mesh) {
          slot.name = gm.def.name;
          slot.radius = gm.def.r;
          getMeshWorldPosition(gm.mesh, slot.pos);
          galMoons.push(slot);
        }
      }
      if (planetListScratch.length === 0) {
        bodyMap.forEach((bEntry, bId) => {
          planetListScratch.push({ id: bId, name: bEntry.def.name, pos: bEntry.mesh.position });
        });
      }
      latestPhenomena = evaluateLivePhenomena({
        sunPos: sunPosNow,
        earthPos: earthPosNow,
        earthRadius: getEntityRadius("earth"),
        moonPos: moonPosNow,
        moonRadius: getEntityRadius("moon"),
        jupiterPos: jupPosNow,
        jupiterRadius: getEntityRadius("jupiter"),
        galileanMoons: galMoons,
        planetPositions: planetListScratch
      });
      if (!surface.active) {
        phenomenaShadowViz.update(latestPhenomena);
      } else {
        phenomenaShadowViz.update(null);
      }
      const moonEntry = moonMap.get("moon");
      if (moonEntry?.mesh?.material?.userData?.eclipseUniforms) {
        const eu = moonEntry.mesh.material.userData.eclipseUniforms;
        eu.uSunPos.value.copy(sunPosNow);
        eu.uEarthPos.value.copy(earthPosNow);
        eu.uEclipseActive.value = latestPhenomena.lunarEclipse?.active ? 1.0 : 0.0;
      } else if (moonEntry?.mesh?.material?.color) {
        if (latestPhenomena.lunarEclipse?.active) {
          const cov = Math.min(1, latestPhenomena.lunarEclipse.coverage * 1.4);
          moonEntry.mesh.material.color.setHex(0xffffff).lerp(TMP_COLOR.setHex(0x8e2e1c), cov);
        } else {
          moonEntry.mesh.material.color.setHex(0xffffff);
        }
      }
      if (worldUi.phenomenaLiveStatus && latestPhenomena.moonPhase) {
        const tags = [`القمر: ${latestPhenomena.moonPhase.phaseNameAr} (${Math.round(latestPhenomena.moonPhase.illumination * 100)}%)`];
        if (latestPhenomena.solarEclipse?.active) tags.push("كسوف شمسي نشط!");
        if (latestPhenomena.lunarEclipse?.active) tags.push("خسوف قمري نشط!");
        if (latestPhenomena.jupiterTransits?.length) tags.push(`عبور على المشتري: ${latestPhenomena.jupiterTransits[0].moonName}`);
        if (latestPhenomena.conjunctions?.length) {
          const conj = latestPhenomena.conjunctions[0];
          tags.push(`اقتران ${conj.aName}-${conj.bName} (${conj.separationDeg.toFixed(1)}°)`);
        }
        worldUi.phenomenaLiveStatus.textContent = tags.join(" | ");
      }
    }
  }

  function updateBodyOrbitalVisuals(dt) {
    const sunPos = getEntityPosition("sun", tmpPosB);
    const simDays = getSimDaysTt();
    bodyVisualRuntime.forEach((fx, id) => {
      if (!fx?.hostMesh) return;
      const hostVisible = fx.hostMesh.visible && !(surface.active && surface.targetId === id);
      if (fx.atmosphereMesh) fx.atmosphereMesh.visible = hostVisible;
      if (fx.haloMesh) fx.haloMesh.visible = hostVisible;
      if (fx.ringMesh) fx.ringMesh.visible = hostVisible;
      if (fx.oceanMesh) fx.oceanMesh.visible = hostVisible;
      if (fx.cityMesh) fx.cityMesh.visible = hostVisible;
      if (fx.cloudMesh) fx.cloudMesh.visible = hostVisible;
      if (fx.orbitalAtmosphereMesh) fx.orbitalAtmosphereMesh.visible = hostVisible;
      if (fx.auroraMesh) fx.auroraMesh.visible = hostVisible && !!fx.auroraMaterial;
      if (!hostVisible) return;

      const hostPos = getMeshWorldPosition(fx.hostMesh, tmpV1);
      tmpV2.copy(sunPos).sub(hostPos);
      if (tmpV2.lengthSq() < 0.000001) tmpV2.set(1, 0, 0);
      tmpV2.normalize();

      if (fx.haloMaterial?.uniforms?.sunDirection) {
        fx.haloMaterial.uniforms.sunDirection.value.copy(tmpV2);
      }

      tmpV3.copy(camera.position).sub(hostPos);
      if (tmpV3.lengthSq() < 0.000001) tmpV3.set(0, 1, 0);
      tmpV3.normalize();

      const align = THREE.MathUtils.clamp(tmpV2.dot(tmpV3), -1, 1);
      const dayView = THREE.MathUtils.clamp(align * 0.5 + 0.5, 0, 1);
      const twilight = 1 - Math.abs(align);
      const night = THREE.MathUtils.clamp(-align, 0, 1);

      if (fx.orbitalAtmosphereMaterial?.uniforms && fx.orbitalAtmosphereProfile) {
        const profile = fx.orbitalAtmosphereProfile;
        fx.orbitalAtmosphereMaterial.uniforms.uDayMix.value = dayView;
        fx.orbitalAtmosphereMaterial.uniforms.uIntensity.value = THREE.MathUtils.clamp(
          profile.base + dayView * profile.day + twilight * profile.twilight + (1 - dayView) * profile.night,
          0.02,
          0.72
        );
      }

      if (id !== "earth") return;
      const sunglint = Math.pow(Math.max(0, align), 4.5);
      if (fx.cloudMesh) fx.cloudMesh.rotation.y += dt * 0.016;
      if (fx.cloudMaterial) {
        fx.cloudMaterial.opacity = THREE.MathUtils.clamp(
          0.2 + dayView * 0.34 + twilight * 0.11 + night * 0.08,
          0.18,
          0.62
        );
        const nightTint = THREE.MathUtils.clamp(night * 0.82 + twilight * 0.24, 0, 1);
        fx.cloudMaterial.color.setRGB(
          THREE.MathUtils.lerp(1, 0.69, nightTint),
          THREE.MathUtils.lerp(1, 0.77, nightTint),
          THREE.MathUtils.lerp(1, 0.9, nightTint)
        );
      }
      if (fx.oceanMaterial) {
        fx.oceanMaterial.opacity = THREE.MathUtils.clamp(
          0.15 + dayView * 0.16 + sunglint * 0.34,
          0.12,
          0.68
        );
        fx.oceanMaterial.shininess = 140 + sunglint * 220;
        fx.oceanMaterial.emissiveIntensity = THREE.MathUtils.clamp(
          0.07 + twilight * 0.15,
          0.05,
          0.24
        );
      }
      if (fx.cityMaterial) {
        const cloudOcclusion = fx.cloudMaterial
          ? THREE.MathUtils.clamp(1 - fx.cloudMaterial.opacity * 0.34, 0.58, 1)
          : 1;
        const cityPulse = 0.96 + Math.sin(simDays * 2.9 + 1.1) * 0.04;
        const cityNight = Math.pow(night, 1.25);
        const cityTwilight = Math.pow(twilight, 3.2) * 0.12;
        fx.cityMaterial.opacity = THREE.MathUtils.clamp(
          (cityNight * 0.86 + cityTwilight) * cloudOcclusion * cityPulse,
          0,
          0.94
        );
        fx.cityMaterial.color.setRGB(
          1,
          0.72 + cityNight * 0.12,
          0.45 + cityNight * 0.1
        );
      }
      if (fx.auroraMaterial?.uniforms) {
        let solarActivity = getSolarActivityFactor(simDays, getCurrentClimate("sun"));
        try {
          const liveSwRaw = localStorage.getItem("adz_live_space_weather_v1");
          if (liveSwRaw) {
            const parsedSw = JSON.parse(liveSwRaw);
            if (parsedSw && Number.isFinite(parsedSw.auroraLevel) && (Date.now() - (parsedSw.savedAt || 0) < 3600000)) {
              solarActivity = Math.max(solarActivity, parsedSw.auroraLevel * 1.25);
            }
          }
        } catch { /* ignore */ }
        const auroraActivity = THREE.MathUtils.clamp(
          (night * 0.95 + twilight * 0.18) * solarActivity,
          0,
          1.4
        );
        fx.auroraMaterial.uniforms.uTime.value += dt * (0.55 + solarActivity * 1.8);
        fx.auroraMaterial.uniforms.uActivity.value = auroraActivity;
        if (fx.auroraMesh) fx.auroraMesh.visible = auroraActivity > 0.04;
      }
      if (fx.atmosphereMaterial?.uniforms) {
        fx.atmosphereMaterial.uniforms.uDayMix.value = dayView;
        fx.atmosphereMaterial.uniforms.uIntensity.value = THREE.MathUtils.clamp(
          0.16 + dayView * 0.08 + twilight * 0.19,
          0.14,
          0.46
        );
      }
    });
  }

  function updateFollow(dt = 1 / 60) {
    let target = null;
    if (surface.active && surface.targetId) {
      target = getEntityPosition(surface.targetId, tmpPosA);
      tmpV4.copy(target).sub(surface.lastTarget);
      if (tmpV4.lengthSq() > 0) {
        camera.position.add(tmpV4);
        controls.target.add(tmpV4);
      }
      const activeMoonEntry = moonMap.get(surface.targetId);
      if (activeMoonEntry?.lastStepQuat) {
        const dq = activeMoonEntry.lastStepQuat;
        if (1 - Math.abs(dq.w) > 1e-12) {
          camera.position.sub(target).applyQuaternion(dq).add(target);
          controls.target.sub(target).applyQuaternion(dq).add(target);
          camera.up.applyQuaternion(dq).normalize();
          if (eva.active) {
            eva.radialDir.applyQuaternion(dq).normalize();
            evaCharacter?.rotateAnchor(dq);
          }
          sandboxExtras.rotateOutpostAnchor(dq);
          surfaceTracks?.rotateAround(target, dq);
          if (surface.traverseMode) {
            surface.traverseDir.applyQuaternion(dq).normalize();
          }
          if (surface.landingSequence) {
            surface.landingSequence.dir.applyQuaternion(dq).normalize();
            surface.landingSequence.tangentA.applyQuaternion(dq).normalize();
            surface.landingSequence.tangentB.applyQuaternion(dq).normalize();
          }
        }
      }
      surface.lastTarget.copy(target);
    } else if (followId === "sun") {
      target = getEntityPosition("sun", tmpPosA);
    } else if (followId && followId !== "sun") {
      const body = bodyMap.get(followId);
      const moon = moonMap.get(followId);
      const comet = comets.find((c) => c.id === followId);
      if (body) target = getMeshWorldPosition(body.mesh, tmpPosA);
      else if (moon) target = getMeshWorldPosition(moon.mesh, tmpPosA);
      else if (comet?.mesh) target = getMeshWorldPosition(comet.mesh, tmpPosA);
    }
    if (!surface.active && !eva.active && target) {
      if (followLastId === followId) {
        tmpV4.copy(target).sub(followLastPos);
        if (tmpV4.lengthSq() > 0 && !flight.active) {
          camera.position.add(tmpV4);
          controls.target.add(tmpV4);
        }
      } else {
        followLastId = followId;
      }
      followLastPos.copy(target);
      if (!flight.active) controls.target.lerp(target, 0.14);
    } else if (!followId) {
      followLastId = null;
    }
    if (surface.active && surface.targetId && surface.skyAssist > 0 && !eva.active) {
      const skyTarget = getEntityPosition(getSurfaceSkyFocusId(), tmpPosB);
      const localZenith = tmpV2.copy(camera.position).sub(target);
      if (localZenith.lengthSq() > 1e-6) {
        camera.up.lerp(localZenith.normalize(), 0.25).normalize();
      }
      tmpV1.copy(skyTarget).sub(camera.position);
      if (tmpV1.lengthSq() > 0.000001) {
        const surfR = Math.max(0.0001, getEntityRadius(surface.targetId));
        const skyLookDist = THREE.MathUtils.clamp(surfR * 0.65, Math.max(0.04, controls.minDistance * 1.4), Math.max(0.18, controls.maxDistance * 0.7));
        tmpV4.copy(camera.position).addScaledVector(tmpV1.normalize(), skyLookDist);
        controls.target.lerp(tmpV4, 0.34);
      }
    }

    if (flight.active) updateInterplanetaryTravel(dt);
  }

  const getFlightVector = (mode, targetId) => {
    const vel = velocityMap.get(targetId);
    if (mode === "target") {
      const target = getEntityPosition(targetId);
      const dir = target.sub(camera.position);
      if (dir.lengthSq() < 0.000001) return null;
      return dir.normalize();
    }
    if (!vel || vel.lengthSq() < 0.0000001) return null;
    if (mode === "prograde") return vel.clone().normalize();
    if (mode === "retrograde") return vel.clone().normalize().multiplyScalar(-1);
    if (mode === "normal") {
      const moonDef = moonDefById.get(targetId);
      const centerId = moonDef?.host || "sun";
      const center = getEntityPosition(centerId);
      const body = getEntityPosition(targetId);
      const radial = body.sub(center);
      if (radial.lengthSq() < 0.0000001) return null;
      const normal = new THREE.Vector3().crossVectors(radial, vel).normalize();
      if (normal.lengthSq() < 0.0000001) return null;
      return normal;
    }
    return null;
  };

  function updateFlightComputer() {
    if (flight.active || flightComputer.mode === "off" || eva.active || surface.active) return;
    const targetId = flightComputer.targetId || explorerTargetId || followId || "earth";
    if (!bodyDefById.has(targetId) && !moonDefById.has(targetId) && !cometDefById.has(targetId) && targetId !== "sun") return;

    const dir = getFlightVector(flightComputer.mode, targetId);
    if (!dir) return;
    const lead = Math.max(10, getEntityRadius(targetId) * flightComputer.vectorLead);
    const desiredTarget = camera.position.clone().addScaledVector(dir, lead);
    controls.target.lerp(desiredTarget, flightComputer.lockStrength);
  }

  function applyFloatingOrigin() {
    if (!settings.floatingOrigin || !floatingOrigin.enabled) return;
    const threshold = floatingOrigin.threshold;
    const targetLenSq = controls.target.lengthSq();
    if (targetLenSq < threshold * threshold) return;
    const shiftX = Math.round(controls.target.x / threshold) * threshold;
    const shiftY = Math.round(controls.target.y / threshold) * threshold;
    const shiftZ = Math.round(controls.target.z / threshold) * threshold;
    tmpV1.set(shiftX, shiftY, shiftZ);
    if (tmpV1.lengthSq() < 0.0000001) return;

    root.position.sub(tmpV1);
    camera.position.sub(tmpV1);
    controls.target.sub(tmpV1);
    surface.lastTarget.sub(tmpV1);
    surfaceTracks?.shiftOrigin(tmpV1);
    previousWorldPosMap.forEach((value) => value.sub(tmpV1));
    floatingOrigin.offset.add(tmpV1);
  }

  let labelsLazyBuilt = !mobileLiteMode;
  function ensureLabelsBuilt() {
    if (labelsLazyBuilt) return;
    labelsLazyBuilt = true;
    if (sunMesh) {
      const sl = makeLabel("الشمس");
      sl.position.set(0, 7.7, 0);
      sunMesh.add(sl);
    }
    bodyMap.forEach((entry) => {
      if (entry.label || !entry.mesh) return;
      const l = makeLabel(entry.def.name);
      l.position.set(0, entry.def.r + 1.9, 0);
      entry.mesh.add(l);
      entry.label = l;
    });
    moonMap.forEach((entry) => {
      if (entry.label || !entry.mesh) return;
      const ml = makeLabel(entry.def.name, [9, 2.2, 1]);
      ml.position.set(0, entry.def.r + 0.85, 0);
      entry.mesh.add(ml);
      entry.label = ml;
    });
  }

  let labelsHiddenApplied = false;
  function updateLabelReadability() {
    const visible = settings.showLabels && !adaptiveQuality.hideLabels;
    if (visible && !labelsLazyBuilt) ensureLabelsBuilt();
    if (!visible) {
      if (labelsHiddenApplied) return;
      bodyMap.forEach((entry) => { if (entry.label) entry.label.material.opacity = 0; });
      moonMap.forEach((entry) => { if (entry.label) entry.label.material.opacity = 0; });
      comets.forEach((c) => { if (c.label) c.label.material.opacity = 0; });
      labelsHiddenApplied = true;
      return;
    }
    labelsHiddenApplied = false;
    bodyMap.forEach((entry) => {
      if (!entry.label) return;
      const d = camera.position.distanceTo(getMeshWorldPosition(entry.mesh, tmpPosA));
      const s = Math.max(9, Math.min(18, d * 0.045));
      entry.label.scale.set(s, s * 0.26, 1);
      let labelOpacity = visible ? 0.98 : 0;
      const hideNear = getEntityRadius(entry.def.id) * 7.5;
      if (d < hideNear) labelOpacity *= THREE.MathUtils.clamp((d - hideNear * 0.4) / Math.max(0.0001, hideNear * 0.6), 0, 1);
      if (surface.active && surface.targetId === entry.def.id) labelOpacity = 0;
      entry.label.material.opacity = labelOpacity;
      if (labelOpacity > 0.01) {
        tmpQ1.copy(entry.mesh.quaternion).invert();
        entry.label.position.set(0, entry.def.r + 1.9, 0).applyQuaternion(tmpQ1);
      }
    });
    moonMap.forEach((entry) => {
      if (!entry.label) return;
      const d = camera.position.distanceTo(getMeshWorldPosition(entry.mesh, tmpPosA));
      const s = Math.max(6, Math.min(11, d * 0.03));
      entry.label.scale.set(s, s * 0.24, 1);
      let labelOpacity = visible ? 0.9 : 0;
      const hideNear = getEntityRadius(entry.def.id) * 7.8;
      if (d < hideNear) labelOpacity *= THREE.MathUtils.clamp((d - hideNear * 0.35) / Math.max(0.0001, hideNear * 0.65), 0, 1);
      if (surface.active && surface.targetId === entry.def.id) labelOpacity = 0;
      entry.label.material.opacity = labelOpacity;
    });
    comets.forEach((c) => {
      if (!c.mesh || !c.label) return;
      const d = camera.position.distanceTo(getMeshWorldPosition(c.mesh, tmpPosA));
      const s = Math.max(6, Math.min(13, d * 0.035));
      c.label.scale.set(s, s * 0.24, 1);
      let labelOpacity = visible ? 0.88 : 0;
      const hideNear = getEntityRadius(c.id) * 16;
      if (d < hideNear) labelOpacity *= THREE.MathUtils.clamp((d - hideNear * 0.45) / Math.max(0.0001, hideNear * 0.55), 0, 1);
      c.label.material.opacity = labelOpacity;
    });
  }

  const sunDirTmpTarget = new THREE.Vector3();
  const sunDirTmpUp = new THREE.Vector3();
  const sunDirTmpRef = new THREE.Vector3();
  const sunDirTmpEast = new THREE.Vector3();
  const sunDirTmpSun = new THREE.Vector3();
  const getEffectiveSurfaceSunDir = (id, out = tmpV1) => {
    const target = getEntityPosition(id, sunDirTmpTarget);
    if (surface.active && surface.solarManualActive) {
      const up = sunDirTmpUp.copy(camera.position).sub(target);
      if (up.lengthSq() < 0.000001) up.set(0, 1, 0);
      up.normalize();
      sunDirTmpRef.set(Math.abs(up.y) > 0.94 ? 1 : 0, Math.abs(up.y) > 0.94 ? 0 : 1, 0);
      const east = sunDirTmpEast.crossVectors(sunDirTmpRef, up).normalize();
      const angleRad = THREE.MathUtils.degToRad(surface.solarAngleDeg);
      return out.copy(east).multiplyScalar(Math.cos(angleRad)).addScaledVector(up, Math.sin(angleRad)).normalize();
    }
    const sun = getEntityPosition("sun", sunDirTmpSun);
    out.copy(sun).sub(target);
    if (out.lengthSq() < 0.000001) out.set(1, 0, 0);
    return out.normalize();
  };

  const getSurfaceSolarState = (id) => {
    if (!id) return { align: 1, dayView: 1, twilight: 0, night: 0 };
    const target = getEntityPosition(id, tmpPosA);
    getEffectiveSurfaceSunDir(id, tmpV1);
    tmpV2.copy(camera.position).sub(target);
    if (tmpV2.lengthSq() < 0.000001) tmpV2.set(0, 1, 0);
    tmpV2.normalize();
    const align = THREE.MathUtils.clamp(tmpV2.dot(tmpV1), -1, 1);
    const dayView = THREE.MathUtils.clamp(align * 0.5 + 0.5, 0, 1);
    const twilight = 1 - Math.abs(align);
    const night = THREE.MathUtils.clamp(-align, 0, 1);
    return { align, dayView, twilight, night };
  };

  const getSurfaceOpticalDepth = (id, climate) => {
    const mode = getEnvMode(id);
    const pressure = climate.pressureBar;
    const wind = climate.windKmh;
    if (mode === "gas_storm" || mode === "gas_ice_storm") return 3.2 + pressure * 0.45;
    if (mode === "titan_haze") return 2.6 + pressure * 0.38 + wind / 1800;
    if (mode === "rocky_dense") return 1.55 + pressure * 0.22 + wind / 2200;
    if (mode === "rocky_sky") return 0.74 + pressure * 0.14 + wind / 3000;
    if (mode === "rocky_dust") return 0.26 + pressure * 0.08 + wind / 1400;
    if (mode === "dwarf_ice") return pressure < 0.0005 ? Math.min(0.01, pressure * 100) : 0.16 + pressure * 0.05 + wind / 2600;
    return 0.02 + pressure * 0.02;
  };

  const canSurfaceSkyShowNearbyBodies = (id) => {
    if (!id) return false;
    if (id === "venus") return false;
    const mode = getEnvMode(id);
    return mode !== "gas_storm" && mode !== "gas_ice_storm";
  };

  const isLookingAtSurfaceSky = () => {
    if (!surface.active || !surface.targetId) return false;
    const target = getEntityPosition(surface.targetId);
    tmpV1.copy(camera.position).sub(target);
    if (tmpV1.lengthSq() < 0.000001) return false;
    tmpV1.normalize(); // surface radial up
    tmpV2.copy(controls.target).sub(camera.position);
    if (tmpV2.lengthSq() < 0.000001) return false;
    tmpV2.normalize(); // camera look dir
    const skyDot = tmpV2.dot(tmpV1);
    return skyDot > 0.14 || surface.skyAssist > 0.06;
  };

  const getSurfaceSkyContextIds = (id) => {
    const ids = new Set();
    if (!id) return ids;
    if (moonDefById.has(id)) {
      const moonDef = moonDefById.get(id);
      const hostId = moonDef?.host;
      if (hostId) ids.add(hostId);
      if (hostId) {
        moons.forEach((m) => {
          if (m.host === hostId && m.id !== id) ids.add(m.id);
        });
      }
    } else if (bodyDefById.has(id)) {
      moons.forEach((m) => {
        if (m.host === id) ids.add(m.id);
      });
    }
    if (id !== "sun") ids.add("sun");
    return ids;
  };

  function updateSceneVisibility() {
    const inSurfaceMode = surface.active && !!surface.targetId;
    const orbitalLayerVisible = !inSurfaceMode;
    if (!dustAndAsteroidsBuilt && orbitalLayerVisible && (settings.showAsteroids || (settings.showDust && !adaptiveQuality.hideDust))) {
      buildDustAndAsteroids();
    }
    groups.orbits.visible = settings.showOrbits && orbitalLayerVisible;
    groups.innerOrbits.visible = settings.showOrbits && settings.showInnerOrbits && orbitalLayerVisible;
    groups.asteroids.visible = settings.showAsteroids && orbitalLayerVisible;
    groups.comets.visible = settings.showComets && orbitalLayerVisible;
    groups.dust.visible = settings.showDust && orbitalLayerVisible && !adaptiveQuality.hideDust;
    groups.tech.visible = settings.showTech && orbitalLayerVisible && !adaptiveQuality.hideTech;
    groups.labels.visible = settings.showLabels && orbitalLayerVisible && !adaptiveQuality.hideLabels;

    let skyContextIds = null;
    let showSkyContextBodies = false;
    if (inSurfaceMode) {
      const climate = getCurrentClimate(surface.targetId);
      const pressure = climate.pressureBar;
      const opticalDepth = getSurfaceOpticalDepth(surface.targetId, climate);
      const { dayView, twilight } = getSurfaceSolarState(surface.targetId);
      const denseSky = (
        surface.mode === "rocky_dense"
        || surface.mode === "titan_haze"
        || surface.mode === "gas_storm"
        || surface.mode === "gas_ice_storm"
      );
      let starVis = 0;
      if (!denseSky) {
        const darkness = THREE.MathUtils.clamp((0.62 - dayView) / 0.62, 0, 1);
        const extinction = Math.exp(-opticalDepth * 0.92);
        if (surface.mode === "rocky_sky") {
          const twilightBoost = twilight * 0.06;
          const atmosphericScatter = Math.exp(-opticalDepth * 0.58);
          const hazePenalty = THREE.MathUtils.clamp((pressure - 0.8) * 0.1, 0, 0.15);
          starVis = THREE.MathUtils.clamp(
            darkness * (0.14 + atmosphericScatter * 1.22) + twilightBoost - hazePenalty,
            0,
            1
          );
        } else if (surface.mode === "rocky_airless" || pressure < 0.001) {
          // Airless bodies have no atmospheric scattering, so stars are visible even during the day!
          starVis = 1;
        } else {
          const twilightBoost = surface.mode === "rocky_dust" ? twilight * 0.12 : 0;
          starVis = THREE.MathUtils.clamp(darkness * (0.16 + extinction * 0.96) + twilightBoost, 0, 1);
        }
      }
      groups.stars.visible = surface.starVisibility > 0.02;

      if (canSurfaceSkyShowNearbyBodies(surface.targetId) && isLookingAtSurfaceSky()) {
        const externalClarity = THREE.MathUtils.clamp(Math.exp(-opticalDepth * 0.72), 0, 1);
        showSkyContextBodies = externalClarity > 0.2;
        if (showSkyContextBodies) skyContextIds = getSurfaceSkyContextIds(surface.targetId);
      }
    } else {
      surface.starVisibility = 1;
      groups.stars.visible = true;
    }

    const surfaceTargetId = inSurfaceMode ? surface.targetId : null;
    const skyParentId = inSurfaceMode ? moonDefById.get(surfaceTargetId)?.host : null;
    const allowRawOrbitSkyMesh = !surfaceSky?.isActive;
    if (sunMesh) sunMesh.visible = !inSurfaceMode || surfaceTargetId === "sun" || (allowRawOrbitSkyMesh && showSkyContextBodies && skyContextIds?.has("sun"));
    bodyMap.forEach((entry) => {
      const contextVisible = !!(showSkyContextBodies && skyContextIds?.has(entry.def.id));
      entry.mesh.visible = !inSurfaceMode || entry.def.id === surfaceTargetId || (allowRawOrbitSkyMesh && contextVisible && entry.def.id !== skyParentId);
    });
    moonMap.forEach((entry) => {
      const contextVisible = !!(showSkyContextBodies && skyContextIds?.has(entry.def.id));
      entry.mesh.visible = !inSurfaceMode || entry.def.id === surfaceTargetId || (allowRawOrbitSkyMesh && contextVisible);
    });
  }

  function updateSurfaceLighting() {
    if (!surface.active || !surface.targetId) {
      // Crisp space lighting: deep night hemispheres + sculpted solar terminators
      if (sunPointLight) sunPointLight.intensity += (3.35 - sunPointLight.intensity) * 0.16;
      ambientLight.intensity += (0.09 - ambientLight.intensity) * 0.08;
      hemisphereLight.intensity += (0.11 - hemisphereLight.intensity) * 0.08;
      ambientLight.color.lerp(TMP_COLOR.setHex(0x7ca5e3), 0.08);
      hemisphereLight.color.lerp(TMP_COLOR_B.setHex(0x9dc1ff), 0.08);
      surfaceSunLight.intensity += (0 - surfaceSunLight.intensity) * 0.16;
      surfaceSunLight.castShadow = false;
      surfaceRimLight.intensity += (0 - surfaceRimLight.intensity) * 0.16;
      evaHeadlamp.intensity += (0 - evaHeadlamp.intensity) * 0.22;
      return;
    }
    // Disable omnidirectional orbital sun light during close-up surface/EVA mode so night sides and solar sliders stay truly dark!
    if (sunPointLight) sunPointLight.intensity = 0;
    const target = getEntityPosition(surface.targetId, tmpPosA);
    getEffectiveSurfaceSunDir(surface.targetId, tmpV1);
    tmpV2.copy(camera.position).sub(target);
    const camDist = tmpV2.length();
    if (camDist < 0.000001) tmpV2.set(0, 1, 0);
    else tmpV2.divideScalar(camDist); // surface-to-camera direction
    const alignment = THREE.MathUtils.clamp(tmpV2.dot(tmpV1), -1, 1);

    // alignment = 1 (noon), 0 (sunset), -1 (midnight)
    const sunElevation = alignment;
    const dayView = THREE.MathUtils.clamp(alignment * 0.5 + 0.5, 0, 1);
    const twilight = 1 - Math.abs(alignment);
    const pressure = getCurrentClimate(surface.targetId).pressureBar;
    const haze = THREE.MathUtils.clamp(Math.log10(pressure + 1) * 0.95, 0, 1.3);
    const radius = getEntityRadius(surface.targetId);
    const lightDist = Math.max(22, radius * 16);

    // Hyper-Realistic Sun Colors based on atmospheric scattering
    if (surface.targetId === "earth") {
      if (sunElevation > 0.1) {
        TMP_COLOR.setHex(0xffffff).lerp(TMP_COLOR_B.setHex(0xffebd6), 1.0 - sunElevation);
      } else if (sunElevation > -0.05) {
        const f = (sunElevation + 0.05) / 0.15;
        TMP_COLOR.setHex(0xff4d00).lerp(TMP_COLOR_B.setHex(0xffebd6), f);
      } else {
        TMP_COLOR.setHex(0x0b1020);
      }
      surfaceSunLight.color.lerp(TMP_COLOR, 0.12);
      TMP_COLOR.setHex(0x070d1c).lerp(TMP_COLOR_B.setHex(0x5a7ca6), Math.max(0, sunElevation));
      ambientLight.color.lerp(TMP_COLOR, 0.12);
      hemisphereLight.color.lerp(TMP_COLOR_B.setHex(0x8cb6ff), 0.12);
    } else if (surface.targetId === "mars") {
      // Mars has a dusty butterscotch day sky, but steel-blue sunsets due to fine forward-scattering dust
      if (sunElevation > 0.15) {
        TMP_COLOR.setHex(0xffbfa6).lerp(TMP_COLOR_B.setHex(0xffcba6), 1.0 - sunElevation);
      } else if (sunElevation > -0.08) {
        const f = (sunElevation + 0.08) / 0.23;
        TMP_COLOR.setHex(0x66aaff).lerp(TMP_COLOR_B.setHex(0xffbfa6), f);
      } else {
        TMP_COLOR.setHex(0x060a14);
      }
      surfaceSunLight.color.lerp(TMP_COLOR, 0.12);
      TMP_COLOR.setHex(0x0b080a).lerp(TMP_COLOR_B.setHex(0xc47e5a), Math.max(0, sunElevation));
      ambientLight.color.lerp(TMP_COLOR, 0.12);
      hemisphereLight.color.lerp(TMP_COLOR_B.setHex(sunElevation > -0.04 ? 0xffb894 : 0x3b4d70), 0.12);
      hemisphereLight.groundColor.lerp(TMP_COLOR_B.setHex(sunElevation > 0 ? 0x4b2415 : 0x050811), 0.12);
    } else if (pressure > 0.01) {
      const isWarmAtmo = surface.mode === "rocky_dense" || surface.mode === "titan_haze";
      TMP_COLOR.setHex(isWarmAtmo ? 0xffaa55 : 0xffebd6);
      surfaceSunLight.color.lerp(TMP_COLOR, 0.12);
      TMP_COLOR.setHex(isWarmAtmo ? 0x2a1407 : 0x0b1220).lerp(TMP_COLOR_B.setHex(isWarmAtmo ? 0xff8844 : 0x6688aa), Math.max(0, sunElevation));
      ambientLight.color.lerp(TMP_COLOR, 0.12);
    } else {
      // Airless (Moon, Mercury): stark black night shadows and faint earthshine/starlight rim
      surfaceSunLight.color.lerp(TMP_COLOR.setHex(0xffffff), 0.2);
      ambientLight.color.lerp(TMP_COLOR.setHex(0x06080e), 0.2);
      hemisphereLight.color.lerp(TMP_COLOR.setHex(0x0c111c), 0.2);
    }

    let eclipseOcc = 0;
    const lightMoonDef = moonDefById.get(surface.targetId);
    if (lightMoonDef?.host) {
      const lHostId = lightMoonDef.host;
      const lHostPos = getEntityPosition(lHostId, tmpPosB);
      const lSunPos = surface.solarManualActive
        ? tmpPosC.copy(target).addScaledVector(tmpV1, 500)
        : getEntityPosition("sun", tmpPosC);
      const lHostBody = bodyDefById.get(lHostId);
      const lHostRadiusKm = PHYSICAL_DATA_BY_ID[lHostId]?.radiusKm || geoProfiles[lHostId]?.radiusKm || 1;
      const ecl = computeSurfaceSolarEclipseOcclusion({
        observerPos: camera.position,
        hostPos: lHostPos,
        sunPos: lSunPos,
        hostRadiusScene: getEntityRadius(lHostId),
        hostRadiusKm: lHostRadiusKm,
        hostDistanceKm: lightMoonDef.orbitKm || null,
        solarDistanceAu: Number(lHostBody?.a || 1.0)
      });
      eclipseOcc = ecl.occlusion;
      if (eclipseOcc > 0.85) {
        speakMissionCallout(`eclipse_${surface.targetId}`, `رصد كسوف شمسي كلي على سطح ${getEntityById(surface.targetId)?.name || ""}، الكوكب المضيف يحجب الشمس.`);
      }
    }
    surface.solarEclipseFactor += (eclipseOcc - (surface.solarEclipseFactor || 0)) * 0.2;
    const eclSunScale = 1 - (surface.solarEclipseFactor || 0) * 0.94;

    const climateNow = getCurrentClimate(surface.targetId);
    const marsDustTau = surface.targetId === "mars"
      ? THREE.MathUtils.clamp((Number(climateNow?.windKmh || 60) - 55) / 145, 0, 0.78)
      : 0;
    const dustExtinction = Math.exp(-marsDustTau * 1.45);
    const dayLight = THREE.MathUtils.clamp((sunElevation + 0.08) * 1.4, 0, 1) * (1 - (surface.solarEclipseFactor || 0) * 0.86) * (0.52 + 0.48 * dustExtinction);
    const sunPower = THREE.MathUtils.clamp((sunElevation + 0.04) * 4.5, 0, 1) * eclSunScale * dustExtinction;
    const dayDustFill = surface.targetId === "mars" ? dayLight * 0.08 : 0;
    ambientLight.intensity += ((0.008 + dayLight * 0.165 + dayDustFill + haze * 0.03 * dayLight) - ambientLight.intensity) * 0.14;
    hemisphereLight.intensity += ((0.012 + dayLight * 0.24 + dayDustFill * 1.3 + haze * 0.045 * dayLight) - hemisphereLight.intensity) * 0.14;

    // Direct sun intensity restores crisp bright daylight while falling cleanly to 0 after sunset
    const peakSun = pressure > 0.5 ? 2.95 : 3.45;
    if (!surface.isGasPlunge && !mobileLiteMode && sunPower > 0.06) {
      const shadowSpan = Math.max(0.045, radius * 0.11);
      const shadowDist = Math.max(2.0, radius * 1.45);
      surfaceSunLight.position.copy(camera.position).addScaledVector(tmpV1, shadowDist);
      surfaceSunLight.target.position.copy(camera.position);
      surfaceSunLight.castShadow = true;
      const sc = surfaceSunLight.shadow.camera;
      if (Math.abs(sc.right - shadowSpan) > 0.001) {
        sc.left = -shadowSpan;
        sc.right = shadowSpan;
        sc.top = shadowSpan;
        sc.bottom = -shadowSpan;
        sc.near = 0.02;
        sc.far = shadowDist * 2.5;
        sc.updateProjectionMatrix();
      }
    } else {
      surfaceSunLight.castShadow = false;
      surfaceSunLight.position.copy(target).addScaledVector(tmpV1, lightDist);
      surfaceSunLight.target.position.copy(target);
    }
    surfaceSunLight.intensity += ((sunPower * peakSun) - surfaceSunLight.intensity) * 0.22;

    const isWarmAtmo = surface.mode === "rocky_dense" || surface.mode === "titan_haze";
    surfaceRimLight.color.setHex(isWarmAtmo ? 0x96b7ff : 0x7da4f0);
    surfaceRimLight.position.copy(target)
      .addScaledVector(tmpV1, -lightDist * 0.66)
      .addScaledVector(tmpV3.set(0, 1, 0), lightDist * 0.18);
    surfaceRimLight.target.position.copy(target);
    surfaceRimLight.intensity += ((0.008 + twilight * 0.22 + haze * 0.04 * dayLight) - surfaceRimLight.intensity) * 0.18;

    // EVA helmet headlamp: turns on automatically near ground after sunset or during solar eclipse (toggle with L)
    const nearSurface = !surface.isGasPlunge && (eva.active || camDist < radius * 1.2);
    const nightBeam = Math.max(THREE.MathUtils.clamp((0.1 - sunElevation) * 4.2, 0, 1), THREE.MathUtils.clamp(((surface.solarEclipseFactor || 0) - 0.45) * 2.2, 0, 1));
    let targetHeadlamp = 0;
    if (nearSurface) {
      if (eva.headlampOverride === true) targetHeadlamp = 2.4;
      else if (eva.headlampOverride === false) targetHeadlamp = 0;
      else targetHeadlamp = nightBeam * 2.4;
    }
    evaHeadlamp.distance = Math.max(0.28, radius * 0.52);
    camera.getWorldDirection(tmpV3);
    evaHeadlamp.position.copy(camera.position);
    evaHeadlamp.target.position.copy(camera.position).addScaledVector(tmpV3, Math.max(0.08, radius * 0.18));
    evaHeadlamp.intensity += (targetHeadlamp - evaHeadlamp.intensity) * 0.2;
  }

  function updateCameraClipRange() {
    let near = 0.1;
    let far = 9000;
    if (surface.active && surface.targetId) {
      const target = getEntityPosition(surface.targetId);
      const radius = Math.max(0.0001, getEntityRadius(surface.targetId));
      const dist = camera.position.distanceTo(target);
      near = eva.active ? Math.max(0.00025, radius * 0.00025) : Math.max(0.002, radius * 0.0015);
      far = Math.max(5000, radius * 140, dist + radius * 90);
    }
    if (Math.abs(camera.near - near) > 0.00005 || Math.abs(camera.far - far) > 0.05) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  function updateClimateVisuals() {
    const targetId = surface.active && surface.targetId ? surface.targetId : explorerTargetId;
    const climate = getCurrentClimate(targetId);
    const mode = surface.active ? surface.mode : "orbital";
    updateSurfaceLighting();
    let baseFog = 0.00022;
    let minExp = 0.86;
    let maxExp = 1.35;
    if (mode === "gas_storm" || mode === "gas_ice_storm") {
      baseFog = 0.00072;
      minExp = 0.72;
      maxExp = 1.3;
    } else if (mode === "titan_haze") {
      baseFog = 0.00066;
      minExp = 0.68;
      maxExp = 1.08;
    } else if (mode === "dwarf_ice") {
      baseFog = 0.0003;
      minExp = 0.78;
      maxExp = 1.22;
    } else if (mode === "rocky_dense") {
      baseFog = 0.00052;
      minExp = 0.74;
      maxExp = 1.24;
    } else if (mode === "rocky_dust") {
      const marsStormTau = THREE.MathUtils.clamp((Number(climate?.windKmh || 60) - 55) / 145, 0, 0.85);
      baseFog = 0.00028 + marsStormTau * 0.00145;
      minExp = 0.74 - marsStormTau * 0.14;
      maxExp = 1.18 - marsStormTau * 0.16;
    } else if (mode === "rocky_airless") {
      baseFog = 0.00015;
      minExp = 0.86;
      maxExp = 1.36;
    } else if (mode === "rocky_sky") {
      baseFog = 0.00034;
      minExp = 0.8;
      maxExp = 1.32;
    }

    let fogDensity = Math.min(0.00155, Math.max(0.00012, baseFog + climate.pressureBar * 0.000016 + climate.windKmh * 0.00000009));
    if (surface.active && climate.pressureBar < 0.0005 && (mode === "rocky_airless" || mode === "dwarf_ice")) {
      fogDensity = 0;
    }
    let exposure = Math.min(maxExp, Math.max(minExp, 1.04 + climate.tempC / 4200));
    const solarState = (surface.active && surface.targetId) ? getSurfaceSolarState(surface.targetId) : null;
    if (solarState) {
      const sunUpFactor = THREE.MathUtils.clamp((solarState.align + 0.08) * 1.4, 0, 1);
      if (mode === "rocky_dust") {
        fogDensity *= (0.04 + solarState.dayView * 0.96);
        exposure = THREE.MathUtils.clamp(exposure - Math.pow(solarState.night, 1.1) * 0.34 + sunUpFactor * 0.16, minExp - 0.24, maxExp);
      } else if (mode === "rocky_sky") {
        fogDensity *= (0.04 + solarState.dayView * 0.92 + solarState.twilight * 0.2);
        exposure = THREE.MathUtils.clamp(exposure - Math.pow(solarState.night, 1.1) * 0.32 + sunUpFactor * 0.12, minExp - 0.24, maxExp);
      } else if (mode === "rocky_airless") {
        fogDensity *= 0.2;
        exposure = THREE.MathUtils.clamp(exposure - Math.pow(solarState.night, 1.2) * 0.25 + sunUpFactor * 0.08, minExp - 0.22, maxExp);
      } else if (mode === "titan_haze" || mode === "rocky_dense") {
        fogDensity *= (0.15 + solarState.dayView * 0.85);
        exposure = THREE.MathUtils.clamp(exposure - Math.pow(solarState.night, 1.2) * 0.26, minExp - 0.18, maxExp);
      }
    }
    if (surface.isGasPlunge && surface.targetId) {
      const targetPos = getEntityPosition(surface.targetId, tmpPosA);
      const radius = Math.max(0.0001, getEntityRadius(surface.targetId));
      const altMul = camera.position.distanceTo(targetPos) / radius;
      const dirCam = tmpV4.copy(camera.position).sub(targetPos).normalize();
      const { lat } = getGeoFromDirection(dirCam, surface.targetId);
      const continuousAtmo = sampleContinuousAtmosphere({
        id: surface.targetId,
        depthKm: altitudeRatioToDepthKm(surface.targetId, altMul),
        latDeg: lat,
        climateOverride: climate
      });
      const plungeLayer = getPlungeLayers(surface.targetId)?.[surface.diveLayerIndex];
      if (continuousAtmo) {
        fogDensity = continuousAtmo.fogDensity;
        scene.fog.color.lerp(TMP_COLOR.setHex(continuousAtmo.fogHex), 0.1);
        exposure = THREE.MathUtils.clamp(exposure * continuousAtmo.lightTransmission + surface.stormFlash * 0.65, 0.2, 1.5);
      } else if (plungeLayer) {
        fogDensity = plungeLayer.fogDensity;
        scene.fog.color.lerp(TMP_COLOR.setHex(plungeLayer.fogColor), 0.08);
        exposure = THREE.MathUtils.clamp(exposure * plungeLayer.lightMul + surface.stormFlash * 0.65, 0.22, 1.5);
      }
    } else if (surface.active && solarState) {
      if (mode === "rocky_dust") {
        TMP_COLOR.setHex(0x9c5b3b)
          .lerp(TMP_COLOR_B.setHex(0x466b99), THREE.MathUtils.clamp(solarState.twilight * 0.72, 0, 1))
          .lerp(TMP_COLOR_B.setHex(0x02040a), THREE.MathUtils.clamp(solarState.night * 1.15, 0, 1));
      } else if (mode === "rocky_sky") {
        TMP_COLOR.setHex(0x6c9bd2)
          .lerp(TMP_COLOR_B.setHex(0xc26134), THREE.MathUtils.clamp(solarState.twilight * 0.72, 0, 1))
          .lerp(TMP_COLOR_B.setHex(0x02040a), THREE.MathUtils.clamp(solarState.night * 1.15, 0, 1));
      } else if (mode === "titan_haze" || mode === "rocky_dense") {
        TMP_COLOR.setHex(0xb87638).lerp(TMP_COLOR_B.setHex(0x0a0704), THREE.MathUtils.clamp(solarState.night * 1.1, 0, 1));
      } else {
        TMP_COLOR.setHex(0x01040a);
      }
      scene.fog.color.lerp(TMP_COLOR, 0.1);
    } else {
      scene.fog.color.lerp(TMP_COLOR.setHex(0x01040a), 0.1);
    }
    scene.fog.density = fogDensity;
    renderer.toneMappingExposure += (exposure - renderer.toneMappingExposure) * 0.05;

    if (surface.active) {
      const domeMat = surface.skyDome?.mesh?.material;
      if (surface.skyDome?.isShader && domeMat?.uniforms) {
        tmpV4.copy(camera.position);
        surface.skyDome.host.worldToLocal(tmpV4);
        domeMat.uniforms.cameraPos.value.copy(tmpV4);

        tmpV5.subVectors(sunMesh.position, surface.skyDome.host.position).normalize();
        domeMat.uniforms.sunDirection.value.copy(tmpV5);
        
        // Still fade scene background to dark
        if (solarState) {
           TMP_COLOR.setHex(0x02060f).lerp(TMP_COLOR_B.setHex(0x040814), solarState.night);
           scene.background.lerp(TMP_COLOR, 0.08);
           
           // Phase 3: Sun Glare adjustments
           if (typeof sunGlow !== "undefined" && sunGlow) {
              if (surface.targetId === "earth") {
                 TMP_COLOR.setHex(0xffffff).lerp(TMP_COLOR_B.setHex(0xff6a00), 1 - solarState.dayView);
              } else if (surface.targetId === "mars") {
                 TMP_COLOR.setHex(0xffaa66).lerp(TMP_COLOR_B.setHex(0x88ccff), 1 - Math.pow(solarState.dayView, 0.5));
              } else {
                 TMP_COLOR.setHex(0xfff1d5);
              }
              sunGlow.material.color.copy(TMP_COLOR);
              sunGlow.material.opacity = 0.85 * (solarState.dayView + 0.1);
              sunGlow.scale.setScalar(26 + solarState.dayView * 10);
           }
        }
      } else if (mode === "rocky_sky" && solarState) {
        const dayBgWeight = THREE.MathUtils.clamp((solarState.align + 0.06) * 2.4, 0, 1);
        TMP_COLOR.setHex(0x010308).lerp(TMP_COLOR_B.setHex(0x28568e), dayBgWeight);
        scene.background.lerp(TMP_COLOR, 0.14);
        if (domeMat?.color) {
          TMP_COLOR.setHex(0x7eb4e8)
            .lerp(TMP_COLOR_B.setHex(0xf0a35f), THREE.MathUtils.clamp(solarState.twilight * 0.64, 0, 1))
            .lerp(TMP_COLOR_B.setHex(0x040814), solarState.night * 0.94);
          domeMat.color.copy(TMP_COLOR);
          domeMat.opacity = THREE.MathUtils.clamp(
            0.012 + solarState.dayView * 0.16 + solarState.twilight * 0.06 + solarState.night * 0.018,
            0.01,
            0.22
          );
        }
      } else if (mode === "rocky_dust" && solarState) {
        // Mars-like atmosphere: warm dusty butterscotch daytime backdrop, steel-blue twilight, crisp dark night sky.
        const dayBgWeight = THREE.MathUtils.clamp((solarState.align + 0.06) * 2.4, 0, 1);
        TMP_COLOR.setHex(0x010308).lerp(TMP_COLOR_B.setHex(0x6b3a22), dayBgWeight);
        scene.background.lerp(TMP_COLOR, 0.14);
        const domeMat = surface.skyDome?.mesh?.material;
        if (domeMat?.color) {
          const dustActivity = THREE.MathUtils.clamp(climate.windKmh / 140, 0, 1.4);
          TMP_COLOR.setHex(0xc9956f)
            .lerp(TMP_COLOR_B.setHex(0x615a6f), THREE.MathUtils.clamp(solarState.twilight * 0.82 + solarState.night * 0.24, 0, 1))
            .lerp(TMP_COLOR_B.setHex(0x050915), solarState.night * 0.92);
          domeMat.color.copy(TMP_COLOR);
          domeMat.opacity = THREE.MathUtils.clamp(
            0.025 + solarState.dayView * 0.13 + dustActivity * 0.035 + solarState.twilight * 0.03,
            0.018,
            0.21
          );
        }
      } else {
        const bg = getSkyPreset(mode).color;
        scene.background.lerp(TMP_COLOR.setHex(0x010308), 0.14);
        const domeMat = surface.skyDome?.mesh?.material;
        if (domeMat && solarState) {
          if (mode === "rocky_airless") {
            domeMat.opacity = THREE.MathUtils.clamp(0.012 + solarState.dayView * 0.042, 0.01, 0.065);
          }
        }
      }
    if (surface.isGasPlunge && surface.targetId) {
      const plungeLayer = getPlungeLayers(surface.targetId)?.[surface.diveLayerIndex];
      if (plungeLayer) {
        scene.background.lerp(TMP_COLOR.setHex(plungeLayer.skyColor), 0.09);
        if (surface.stormFlash > 0.04) {
          scene.background.lerp(TMP_COLOR.setHex(0xd6e8ff), Math.min(0.45, surface.stormFlash * 0.35));
        }
      }
    }
    surface.stormFlash = Math.max(0, surface.stormFlash - 0.06);
    if (surface.stormFlash > 0.01) renderer.toneMappingExposure += surface.stormFlash * 0.28;
      if (
        surface.targetId === "jupiter"
        && (surface.mode === "gas_storm" || surface.mode === "gas_ice_storm")
      ) {
        renderer.toneMappingExposure += (Math.random() - 0.5) * 0.012;
      }
    } else {
      scene.background.lerp(SPACE_BG_COLOR, 0.08);
    }

    if (surface.active && surface.atmosphere?.mesh && surface.targetId) {
      const pressure = climate.pressureBar;
      const gasMode = surface.mode === "gas_storm" || surface.mode === "gas_ice_storm";
      const titanMode = surface.mode === "titan_haze";
      let cap = gasMode ? 0.68 : (titanMode ? 0.74 : 0.42);
      let base = gasMode ? 0.14 : (titanMode ? 0.18 : 0.08);
      let limbMul = 0.12;
      let nightMul = 0.05;
      if (surface.mode === "rocky_dust") {
        cap = Math.min(cap, 0.16);
        base = Math.min(base, 0.022);
        limbMul = 0.045;
        nightMul = 0.012;
      } else if (pressure <= 0.02 && !gasMode) {
        cap = Math.min(cap, 0.2);
        base = Math.min(base, 0.03);
        limbMul = 0.07;
        nightMul = 0.02;
      }
      const solar = solarState || getSurfaceSolarState(surface.targetId);
      const align = solar.align;
      const limb = 1 - Math.abs(align);
      const night = solar.night;
      const atmoMat = surface.atmosphere.mesh.material;
      atmoMat.opacity = Math.min(cap, base + pressure * 0.02 + limb * limbMul + night * nightMul);
      if (surface.atmosphere.baseTint && atmoMat.color) {
        const duskColor = (
          surface.mode === "rocky_dust" ? 0xe8b083
            : surface.mode === "rocky_dense" ? 0xffb57a
              : surface.mode === "titan_haze" ? 0xf0bc79
                : 0xffc795
        );
        const tintMix = surface.mode === "rocky_dust"
          ? Math.min(0.42, limb * 0.32 + night * 0.08)
          : Math.min(0.72, limb * 0.6 + night * 0.2);
        atmoMat.color.copy(surface.atmosphere.baseTint).lerp(TMP_COLOR.setHex(duskColor), tintMix);
      }
    }
  }

  function updateImmersiveFlight(dt) {
    if (!surface.active || !surface.targetId) {
      reentryPlasma?.hide();
      immersion.altitudeR = 0;
      immersion.descentRps *= 0.9;
      immersion.gForce += (1 - immersion.gForce) * 0.09;
      immersion.turbulence *= 0.9;
      immersion.lastAltitudeR = null;
      surface.entryStabilizer = 0;
      if (immersion.enabled && !photoModeActive && sandboxExtras.getTelescopeZoom() <= 1) {
        ui.vrFx.style.opacity = "0";
        ui.vrTelemetry.style.opacity = "0";
        camera.fov += (58 - camera.fov) * 0.08;
        camera.updateProjectionMatrix();
      }
      return;
    }

    if (surface.entryStabilizer > 0) {
      surface.entryStabilizer = Math.max(0, surface.entryStabilizer - dt * 0.46);
    }

    updateSurfaceWeather(dt);
    if (surface.liftoffSequence?.active) {
      updateSurfaceLiftoffSequence(dt);
    } else if (eva.active) {
      updateEvaMotion(dt);
    } else if (surface.traverseMode) {
      updateSurfaceTraverse(dt);
      enforceSurfaceClearance(0.009);
    } else {
      updateSurfaceLandingSequence(dt);
      enforceSurfaceClearance(0.011);
    }

    const target = getEntityPosition(surface.targetId, tmpPosA);
    const radius = Math.max(0.0001, getEntityRadius(surface.targetId));
    const dist = camera.position.distanceTo(target);
    tmpV4.copy(camera.position).sub(target).normalize();
    const terrainOffset = sampleTerrainOffset(surface.targetId, tmpV4);
    const effectiveRadius = Math.max(0.0001, radius + terrainOffset);
    const altitudeR = Math.max(0, dist / effectiveRadius - 1);
    const altitudeUnits = Math.max(0, dist - effectiveRadius);
    if (immersion.lastAltitudeR === null) immersion.lastAltitudeR = altitudeR;
    const rawDescent = eva.active
      ? (eva.sinkRate / Math.max(0.0001, radius))
      : (immersion.lastAltitudeR - altitudeR) / Math.max(0.0001, dt);
    immersion.descentRps += (rawDescent - immersion.descentRps) * 0.18;
    const accelR = Math.abs(immersion.descentRps - immersion.lastDescentRps) / Math.max(0.0001, dt);
    immersion.lastDescentRps = immersion.descentRps;
    immersion.lastAltitudeR = altitudeR;
    immersion.altitudeR = altitudeR;
    applyAtmosphereLayers(altitudeR);
    if (Array.isArray(surface.gasCloudDecks)) {
      const camRatio = dist / Math.max(0.0001, radius);
      surface.gasCloudDecks.forEach((deck) => {
        if (!deck.mesh) return;
        deck.mesh.rotation.y += deck.speed * dt;
        const deltaR = Math.abs(camRatio - deck.ratio);
        const proximityFade = THREE.MathUtils.clamp(1.25 - deltaR * 3.8, 0.06, 1.0);
        deck.mesh.material.opacity = deck.baseOpacity * proximityFade;
      });
    }

    const climate = getCurrentClimate(surface.targetId);
    const opticalDepth = getSurfaceOpticalDepth(surface.targetId, climate);
    const pressureTerm = Math.min(2.6, climate.pressureBar / 2.2 + 0.08);
    const windTerm = Math.min(2.9, climate.windKmh / 840 + 0.06);
    const proximity = Math.max(0, 1.15 - altitudeR * 1.3);
    immersion.turbulence = Math.min(1.35, windTerm * 0.28 + pressureTerm * 0.24 + Math.abs(immersion.descentRps) * 0.9 + proximity * 0.2 + opticalDepth * 0.06);
    if (eva.active) immersion.turbulence *= 0.45;
    immersion.gForce = Math.max(0.8, Math.min(5.8, 1 + accelR * 0.42 + immersion.turbulence * 0.35));

    const heatEntry = Math.min(1.4, pressureTerm * 0.4 + windTerm * 0.2 + Math.abs(immersion.descentRps) * 0.8 + proximity * 0.45);
    const scNow = spacecraftState.lastTelemetry;
    reentryPlasma?.update({
      worldId: surface.targetId,
      heatLoad: Math.max(surface.landingSequence?.heatLoad || 0, heatEntry * (surface.landingSequence?.active ? 1.3 : 0.35)),
      dynamicPressureKpa: scNow?.atmosphere?.dynamicPressureKpa || surface.landingSequence?.dynamicPressure || 0,
      descentRps: immersion.descentRps,
      pressureBar: Number(climate?.pressureBar || 0),
      dt
    });
    if (immersion.enabled) {
      const motionScale = getMotionScale();
      const seq = surface.landingSequence;
      const isLiftoffActive = !!surface.liftoffSequence?.active;
      const activeDescent = !!(seq?.active && seq.stage !== "landed") || surface.isGasPlunge;
      const isDrivingFast = eva.active && eva.roverMode && Math.abs(eva.roverSpeed) > 0.08;
      const isFreeFalling = eva.active && !eva.grounded && eva.freeFall;
      const hasWindBuffet = climate.windKmh > 90 && climate.pressureBar > 0.02;
      const shouldShake = activeDescent || isLiftoffActive || isDrivingFast || isFreeFalling || hasWindBuffet;

      if (shouldShake) {
        immersion.phase += dt * (2 + windTerm * 1.2 + Math.abs(immersion.descentRps) * 3.2);
        const landingStable = !seq?.active || seq?.stage === "touchdown" || seq?.stage === "landed";
        const entryDamp = 0.34 + (1 - surface.entryStabilizer) * 0.66;
        const baseShake = isLiftoffActive ? 0.38 : (surface.traverseMode ? 0.14 : (landingStable ? 0.18 : 0.33));
        const descentEnergy = THREE.MathUtils.clamp(Math.abs(immersion.descentRps) * 0.46, 0, 0.42);
        const mobileShakeDamp = mobileLiteMode ? (lowEndMobile ? 0.34 : 0.55) : 1;
        const driveEnergy = isDrivingFast ? Math.abs(eva.roverSpeed) * 0.18 : 0;
        const amp = Math.max(
          0.0004,
          radius * (0.0005 + immersion.turbulence * 0.0026 + descentEnergy * 0.8 + driveEnergy)
        ) * motionScale * baseShake * entryDamp * mobileShakeDamp;
        tmpV5.copy(controls.target).sub(camera.position).normalize();
        tmpV6.crossVectors(tmpV5, camera.up).normalize();
        tmpV7.crossVectors(tmpV6, tmpV5).normalize();
        const shakeRight = (
          Math.sin(immersion.phase * 6.2)
          + Math.sin(immersion.phase * 2.7 + 1.3) * 0.4
        ) * amp * 0.2;
        const shakeUp = (
          Math.cos(immersion.phase * 5.3 + 0.4)
          + Math.cos(immersion.phase * 3.1) * 0.35
        ) * amp * 0.16;
        camera.position.addScaledVector(tmpV6, shakeRight).addScaledVector(tmpV7, shakeUp);
      }

      if (sandboxExtras.getTelescopeZoom() <= 1 && !photoModeActive) {
        immersion.targetFov = Math.max(48, Math.min(72, 52 + proximity * 4 + Math.abs(immersion.descentRps) * 8));
        camera.fov += (immersion.targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }

      const showDescentVignette = !!(seq?.active && seq.stage !== "landed") || surface.isGasPlunge;
      if (showDescentVignette) {
        const heat = Math.min(1.4, pressureTerm * 0.4 + windTerm * 0.2 + Math.abs(immersion.descentRps) * 0.8 + proximity * 0.45);
        const opacity = Math.min(0.68, (0.06 + heat * 0.40) * motionScale);
        ui.vrFx.style.opacity = `${opacity.toFixed(2)}`;
        ui.vrFx.style.background =
          `radial-gradient(circle at 50% 54%, rgba(0,0,0,0) 56%, rgba(12,18,32,${(0.28 + heat * 0.22).toFixed(2)}) 100%)`;
      } else {
        ui.vrFx.style.opacity = "0";
      }
      ui.vrTelemetry.style.opacity = "1";
      const descentStage = seq?.active ? getLandingStageLabel(seq.stage) : (seq?.stage === "landed" ? "تم الهبوط" : "مستقر");
      const sc = spacecraftState.lastTelemetry;
      ui.vrTelemetry.textContent = formatVrTelemetryText({
        altitudeUnits,
        altitudeKm: sc?.altitudeKm,
        altitudeR,
        localGravityMs2: sc?.localGravityMs2,
        descentRps: immersion.descentRps,
        gForce: immersion.gForce,
        windKmh: climate.windKmh,
        sunElevationDeg: sc?.sunElevationDeg,
        solarFluxWm2: sc?.solarFluxWm2,
        descentStage,
        thrusterPct: seq?.active ? Math.round(seq.thruster * 100) : null,
        rcsPct: seq?.active ? Math.round(seq.correction * 100) : null,
        dynamicPressureKpa: sc?.atmosphere?.dynamicPressureKpa,
        realismLabel: seq?.realismLabel || getLandingRealismModel().label
      });
    }

    immersion.landingPulseLock = Math.max(0, immersion.landingPulseLock - dt);
    if (!eva.active && altitudeR < 0.085 && Math.abs(immersion.descentRps) > 0.08 && immersion.landingPulseLock <= 0) {
      triggerLandingPulse(1 + Math.abs(immersion.descentRps) * 2.4);
      immersion.landingPulseLock = 0.58;
    }

    // Smoothly transition camera depth when switching Gas Giant plunge layers after arrival
    if (surface.isGasPlunge && !surface.landingSequence?.active && !eva.active && surface.diveTargetRadiusMul) {
      const goalDist = radius * surface.diveTargetRadiusMul;
      const diff = goalDist - dist;
      if (Math.abs(diff) > radius * 0.002) {
        tmpV5.copy(camera.position).sub(target).normalize();
        const nextDist = dist + diff * Math.min(1, dt * 3.2);
        camera.position.copy(target).addScaledVector(tmpV5, nextDist);
      }
    }

    // Atmospheric lightning bursts in storm layers
    if (surface.isGasPlunge) {
      const plungeLayer = getPlungeLayers(surface.targetId)?.[surface.diveLayerIndex];
      if (plungeLayer?.lightningRate > 0) {
        surface.lightningCooldown -= dt;
        if (surface.lightningCooldown <= 0) {
          surface.lightningCooldown = (0.45 + Math.random() * 1.4) / Math.max(0.15, plungeLayer.lightningRate);
          if (Math.random() < 0.72) {
            surface.stormFlash = 0.85;
            if (audio.enabled) triggerLandingPulse(0.35);
          }
        }
      }
    }

    // Update Probe Hull Integrity & throttled World Survival HUD (~5Hz)
    const snapSolar = getSurfaceSolarState(surface.targetId);
    const altMulNow = dist / Math.max(0.0001, radius);
    const { lat: curLatDeg, lon: curLonDeg } = getGeoFromDirection(tmpV4, surface.targetId);
    const bodyRadiusKmNow = geoProfiles[surface.targetId]?.radiusKm || 1000;
    const curElevKm = sampleTopographicElevationKm(surface.targetId, curLatDeg, curLonDeg, bodyRadiusKmNow);
    const nearestLm = findNearestLandmark(surface.targetId, curLatDeg, curLonDeg, bodyRadiusKmNow);
    const snap = getWorldSurvivalSnapshot({
      id: surface.targetId,
      climate,
      gravity: getSurfaceGravity(surface.targetId),
      solarState: snapSolar,
      diveLayerIndex: surface.diveLayerIndex,
      hullIntegrity: surface.hullIntegrity,
      altMul: surface.isGasPlunge ? altMulNow : null,
      latDeg: curLatDeg,
      localGeoState: surface.isGasPlunge ? null : {
        latDeg: curLatDeg,
        lonDeg: curLonDeg,
        elevationKm: curElevKm,
        anomalyDistanceKm: nearestLm?.distanceKm ?? Infinity,
        featureRadiusKm: nearestLm?.landmark?.radiusKm ?? 50
      }
    });
    surface.envWeights.polarFrostFrac = snap.polarFrostFrac || 0;
    surface.envWeights.volcanicHeatFrac = snap.volcanicHeatFrac || 0;
    if (surface.isGasPlunge && !surface.landingSequence?.active && snap.windKmh > 50) {
      // Apply real zonal jet drift along local east around giant planets during free atmospheric hover
      const eastVec = tmpV6.set(0, 1, 0).cross(tmpV4);
      if (eastVec.lengthSq() > 0.0001) {
        eastVec.normalize();
        const windDriftScene = (snap.windKmh / 2400) * radius * 0.008 * dt;
        camera.position.addScaledVector(eastVec, windDriftScene);
        controls.target.addScaledVector(eastVec, windDriftScene);
      }
    }
    if (snap.damagePerSec > 0 && surface.hullIntegrity > 0) {
      surface.hullIntegrity = Math.max(0, surface.hullIntegrity - snap.damagePerSec * dt);
    }
    surface.telemetryTick += dt;
    if (surface.telemetryTick >= 0.2) {
      surface.telemetryTick = 0;
      syncWorldExperienceHud(snap);
    }

    // Crackle SFX disabled to keep immersion audio calm and non-fatiguing.
    surface.crackleLock = 0;
  }

  let lastZoomUiStr = "";
  let lastZoomUiMs = 0;
  function syncZoomUi() {
    if (mobileLiteMode) {
      const nowMs = performance.now();
      if (nowMs - lastZoomUiMs < 64) return;
      lastZoomUiMs = nowMs;
    }
    const d = camera.position.distanceTo(controls.target);
    const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, ZOOM_BASE_DISTANCE / d));
    const zStr = z.toFixed(2);
    if (zStr === lastZoomUiStr) return;
    lastZoomUiStr = zStr;
    ui.zoomValue.textContent = `${zStr}x`;
    ui.zoomRange.value = zStr;
  }

  function applyZoom(value) {
    if (eva.active) return;
    const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));
    const d = ZOOM_BASE_DISTANCE / z;
    const dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target.clone().add(dir.multiplyScalar(d)));
    const zStr = z.toFixed(2);
    lastZoomUiStr = zStr;
    ui.zoomValue.textContent = `${zStr}x`;
    ui.zoomRange.value = zStr;
  }

  let lastStatsUpdateMs = 0;
  function updateStats() {
    if (mobileLiteMode) {
      if (ui.stats && ui.stats.offsetParent === null) return;
      const nowMs = performance.now();
      if (nowMs - lastStatsUpdateMs < 450) return;
      lastStatsUpdateMs = nowMs;
    }
    const seq = surface.landingSequence;
    const simDays = getSimDaysTt();
    const focusId = surface.active && surface.targetId ? surface.targetId : explorerTargetId;
    const focusEntity = getEntityById(focusId);
    const climate = getCurrentClimate(focusId);
    const geo = geoProfiles[focusId] || null;
    const acousticClass = getAcousticClass(focusId);
    const utcIso = simClock.getFormattedUtc();
    const ttIso = simClock.getFormattedTt();
    const originShift = floatingOrigin.offset.length();
    const fcEntity = getEntityById(flightComputer.targetId || explorerTargetId || "sun");
    const scTel = spacecraftState.lastTelemetry;
    const phenoText = latestPhenomena?.moonPhase
      ? `${latestPhenomena.moonPhase.phaseNameAr} (${Math.round(latestPhenomena.moonPhase.illumination * 100)}%)`
        + (latestPhenomena.jupiterTransits?.length ? ` | عبور ${latestPhenomena.jupiterTransits[0].moonName}` : "")
        + (latestPhenomena.lunarEclipse?.active ? " | خسوف!" : "")
        + (latestPhenomena.solarEclipse?.active ? " | كسوف!" : "")
      : "—";
    ui.stats.innerHTML = formatContextAwareSimStatsHtml({
      contextKey: scTel?.context?.key || "ORBITAL",
      contextLabelAr: scTel?.context?.labelAr || "الملاحة المدارية",
      simDays,
      utcIso,
      ttIso,
      timeDirection,
      speed,
      zoom: ui.zoomRange.value,
      fps,
      focusName: focusEntity?.name || "الشمس",
      scTel,
      climate,
      formatPressure,
      geo,
      phenoText,
      surface,
      evaActive: eva.active,
      gForce: immersion.gForce,
      seq,
      landingStageLabel: seq ? getLandingStageLabel(seq.stage) : "مستقر",
      realismLabel: getLandingRealismModel().label,
      acousticClass,
      audioMode: ui.audioMode.value,
      terrainLabel: getTerrainDetailPreset().label,
      ephemerisLabel: ephemeris.getPreset().label,
      fcLabel: (FLIGHT_MODE_LABEL[flightComputer.mode] || FLIGHT_MODE_LABEL.off).replace("الحاسوب: ", ""),
      fcTargetName: fcEntity?.name || "—",
      originShift,
      renderTier: adaptiveQuality.tier,
      vrEnabled: immersion.enabled
    });
  }

  const inspectSurfaceGeology = (clientX, clientY) => {
    if (!surface.active || surface.isGasPlunge || !surface.targetId || !surfaceDetails) return false;
    const rect = ui.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    if (eva.pointerLocked) {
      mouse.set(0, 0);
    } else {
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }
    raycaster.setFromCamera(mouse, camera);
    const hit = surfaceDetails.raycastSurfaceObjects(raycaster);
    if (!hit || !hit.point) return false;

    const target = getEntityPosition(surface.targetId, tmpPosA);
    const sceneRadius = Math.max(0.0001, getEntityRadius(surface.targetId));
    const profileKm = geoProfiles[surface.targetId]?.radiusKm || 1737;
    const hitRadial = hit.point.clone().sub(target);
    const hitLen = hitRadial.length() || sceneRadius;
    const up = hitRadial.normalize();
    const elevKm = ((hitLen - sceneRadius) / sceneRadius) * profileKm;

    let slopeDeg = 4;
    if (hit.faceNormal) {
      const n = hit.faceNormal.clone().normalize();
      slopeDeg = Math.round(THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(Math.abs(n.dot(up)), 0, 1))));
    }

    const sample = classifyGeologicalSample({
      worldId: surface.targetId,
      objectKind: hit.objectKind,
      elevationKm: Number.isFinite(elevKm) ? Number(elevKm.toFixed(2)) : 0,
      slopeDeg
    });

    const beamOrigin = eva.active && (eva.thirdPerson || eva.roverMode)
      ? tmpPosB.copy(target).addScaledVector(tmpV1.copy(eva.radialDir).normalize(), sceneRadius + getEvaEyeHeight(sceneRadius, getSurfaceGravity(surface.targetId)) * 0.8)
      : tmpPosB.copy(camera.position).addScaledVector(new THREE.Vector3(0, -1, 0), Math.max(0.002, sceneRadius * 0.004));
    triggerSpectrometerLaser(beamOrigin, hit.point, sceneRadius);
    if (audio.enabled) triggerLandingPulse(0.28);

    if (worldUi.expLandmarkReadout) {
      surface.geologyScanUntil = performance.now() + 4500;
      const badge = renderProvenanceBadgeHtml(sample.provenance);
      worldUi.expLandmarkReadout.hidden = false;
      worldUi.expLandmarkReadout.innerHTML =
        `🔬 <strong>فحص جيولوجي (${sample.sampleLabel})</strong> ${badge}<br/>` +
        `التركيب: ${sample.mineralDescription}<br/>` +
        `الارتفاع التقديري: <bdi dir="ltr">${sample.elevationKm >= 0 ? "+" : ""}${sample.elevationKm} km</bdi> • الميل: ${sample.slopeDeg}° — ${sample.hazardNote}`;
    }
    refreshMissionHud(missionTracker.recordGeologyScan(surface.targetId));
    speakMissionCallout(`scan_${surface.targetId}_${sample.sampleLabel}`, `تم رصد عينة ${sample.sampleLabel}.`);
    return true;
  };

  function onClick(ev) {
    if (mouseContext.suppressClick) {
      mouseContext.suppressClick = false;
      return;
    }
    if (mouseContext.open) return;
    if (surface.active && !surface.isGasPlunge) {
      if (inspectSurfaceGeology(ev.clientX, ev.clientY)) return;
    }
    if (eva.active) return;
    const entity = pickEntityAtClient(ev.clientX, ev.clientY);
    if (!entity) return;
    setSelectedEntity(entity);
    if (mobileLiteMode && !surface.active && document.body.dataset.mobileSection === "none" && worldUi.planetSheet) {
      worldUi.planetSheet.classList.remove("collapsed");
      if (worldUi.sheetCloseBtn) worldUi.sheetCloseBtn.textContent = "إغلاق";
    }
  }

  function onDoubleClick() {
    if (eva.active) return;
    if (mouseContext.open) {
      closeMouseMenu();
      return;
    }
    if (!selected?.id) return;
    beginExploreFlight(selected.id);
  }

  const RIGHT_CLICK_MENU_DRAG_PX = 8;
  const TAP_SELECTION_MAX_DRAG_PX = 10;
  const canvasTouchState = {
    activePointers: new Set(),
    primaryId: null,
    startX: 0,
    startY: 0,
    moved: 0,
    hadMultiTouch: false
  };

  function onCanvasPointerDown(ev) {
    if (typeof ev.pointerId === "number") {
      canvasTouchState.activePointers.add(ev.pointerId);
      if (canvasTouchState.activePointers.size > 1) {
        canvasTouchState.hadMultiTouch = true;
        // Abort single-finger EVA camera drag when a second finger starts pinching.
        eva.dragActive = false;
        eva.dragPointerId = null;
      } else {
        canvasTouchState.primaryId = ev.pointerId;
        canvasTouchState.startX = ev.clientX;
        canvasTouchState.startY = ev.clientY;
        canvasTouchState.moved = 0;
        canvasTouchState.hadMultiTouch = false;
      }
    }
    if (eva.active && !eva.pointerLocked && ev.button === 0 && !canvasTouchState.hadMultiTouch) {
      eva.dragActive = true;
      eva.dragPointerId = typeof ev.pointerId === "number" ? ev.pointerId : null;
      eva.dragMoved = 0;
      eva.dragLastX = ev.clientX;
      eva.dragLastY = ev.clientY;
    }
    if (ev.button !== 2) return;
    mouseContext.pointerDown = true;
    mouseContext.moved = 0;
    mouseContext.startX = ev.clientX;
    mouseContext.startY = ev.clientY;
  }

  function onCanvasPointerMove(ev) {
    if (typeof ev.pointerId === "number" && ev.pointerId === canvasTouchState.primaryId) {
      const dist = Math.hypot(ev.clientX - canvasTouchState.startX, ev.clientY - canvasTouchState.startY);
      canvasTouchState.moved = Math.max(canvasTouchState.moved, dist);
    }
    if (eva.active && !eva.pointerLocked && eva.dragActive) {
      if (eva.dragPointerId === null || ev.pointerId === eva.dragPointerId) {
        const dx = ev.clientX - eva.dragLastX;
        const dy = ev.clientY - eva.dragLastY;
        eva.dragLastX = ev.clientX;
        eva.dragLastY = ev.clientY;
        eva.dragMoved += Math.hypot(dx, dy);
        const dragSens = 0.0032 * controlPrefs.touchSensitivity;
        eva.yaw -= dx * dragSens;
        eva.pitch = THREE.MathUtils.clamp(eva.pitch - dy * dragSens, -1.45, 1.45);
      }
    }
    if (!mouseContext.pointerDown) return;
    if ((ev.buttons & 2) === 0) return;
    const dx = ev.clientX - mouseContext.startX;
    const dy = ev.clientY - mouseContext.startY;
    mouseContext.moved = Math.max(mouseContext.moved, Math.hypot(dx, dy));
  }

  function onCanvasPointerUp(ev) {
    if (typeof ev.pointerId === "number") {
      canvasTouchState.activePointers.delete(ev.pointerId);
      if (ev.pointerId === canvasTouchState.primaryId) {
        if (canvasTouchState.hadMultiTouch || canvasTouchState.moved > TAP_SELECTION_MAX_DRAG_PX) {
          mouseContext.suppressClick = true;
        }
        canvasTouchState.primaryId = null;
      }
      if (canvasTouchState.activePointers.size === 0) {
        canvasTouchState.hadMultiTouch = false;
      }
    }
    if (eva.dragActive && (eva.dragPointerId === null || ev.pointerId === eva.dragPointerId || ev.button === 0)) {
      eva.dragActive = false;
      eva.dragPointerId = null;
      if (eva.dragMoved > 6) mouseContext.suppressClick = true;
    }
    if (ev.button !== 2) return;
    mouseContext.pointerDown = false;
  }

  function onCanvasPointerCancel(ev) {
    if (typeof ev?.pointerId === "number") {
      canvasTouchState.activePointers.delete(ev.pointerId);
      if (ev.pointerId === canvasTouchState.primaryId) canvasTouchState.primaryId = null;
      if (canvasTouchState.activePointers.size === 0) canvasTouchState.hadMultiTouch = false;
    }
    eva.dragActive = false;
    eva.dragPointerId = null;
    mouseContext.pointerDown = false;
    mouseContext.moved = 0;
  }

  function onCanvasContextMenu(ev) {
    ev.preventDefault();
    if (eva.active) return;
    const dragDistance = mouseContext.moved;
    mouseContext.pointerDown = false;
    mouseContext.moved = 0;
    if (dragDistance > RIGHT_CLICK_MENU_DRAG_PX) {
      closeMouseMenu();
      return;
    }
    const entity = pickEntityAtClient(ev.clientX, ev.clientY);
    if (entity) setSelectedEntity(entity);
    openMouseMenu(ev.clientX, ev.clientY, entity?.id || getMouseTargetId());
  }

  function onMouseMenuClick(event) {
    const button = event.target.closest("button[data-menu-action]");
    if (!button) return;
    event.preventDefault();
    applyMouseMenuAction(button.dataset.menuAction);
  }

  function onDocumentPointerDown(event) {
    if (!mouseContext.open) return;
    if (ui.mouseMenu.contains(event.target)) return;
    const suppressClick = event.target === ui.canvas && event.button === 0;
    closeMouseMenu({ suppressClick });
  }

  function resize() {
    syncTouchUiMode();
    applyControlsFeel();
    if (mouseContext.open) closeMouseMenu();
    const r = ui.canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    applyRendererQualityFromSettings();
    renderer.setSize(r.width, r.height, false);
    if (postProcessor) postProcessor.resize(r.width, r.height);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function followTarget(id) {
    if (cometDefById.has(id)) ensureCometsBuilt();
    if (!getEntityById(id)) return;
    ensureWorldVisualReady(id, { withEffects: true });
    try { window.ADZPassport?.recordWorldVisit?.(id); } catch { /* ignore */ }
    if (flight.active) cancelInterplanetaryTravel();
    if (surface.active) exitSurfaceMode();
    followId = id;
    setFocusValue(followId);
    explorerTargetId = followId;
    if (flightComputer.mode !== "off") {
      flightComputer.targetId = explorerTargetId;
      updateFlightComputerUi();
    }
    setCameraState();
    selected = getEntityById(followId);
    updateInfo(selected);
    updateExplorerInfo(explorerTargetId);
    renderScienceSources(explorerTargetId);
    updateAudioFromSimulation();
  }

  const launchShowcaseTour = (tourId) => {
    const key = String(tourId || "").toLowerCase();
    if (!key) return;
    if (worldUi.quickToursBar) worldUi.quickToursBar.hidden = true;
    if (mobileLiteMode) setMobileNavSection("none");
    if (key === "apollo") {
      enterSurfaceMode("moon");
      setTimeout(() => triggerSkyLook(), 80);
      return;
    }
    if (key === "enceladus") {
      enterSurfaceMode("enceladus");
      setTimeout(() => triggerSkyLook(), 80);
      return;
    }
    if (key === "mars") {
      enterSurfaceMode("mars");
      return;
    }
    if (key === "jupiter") {
      enterSurfaceMode("jupiter");
    }
  };

  function bindUi() {
    [
      worldUi.tourApolloBtn,
      worldUi.tourEnceladusBtn,
      worldUi.tourMarsBtn,
      worldUi.tourJupiterBtn
    ].forEach((btn) => {
      btn?.addEventListener("click", () => {
        const tourKey = btn.dataset.tour;
        if (tourKey) launchShowcaseTour(tourKey);
      });
    });
    if (worldUi.quickToursCloseBtn && worldUi.quickToursBar) {
      worldUi.quickToursCloseBtn.addEventListener("click", () => {
        worldUi.quickToursBar.hidden = true;
      });
    }
    ui.uiDensityBtn.addEventListener("click", () => {
      applyUiDensity(!uiState.compact, true);
    });
    ui.toggleBtn.addEventListener("click", () => {
      running = !running;
      ui.toggleBtn.textContent = running ? "إيقاف" : "تشغيل";
    });
    if (worldUi.timeReverseBtn) {
      worldUi.timeReverseBtn.addEventListener("click", () => {
        timeDirection = timeDirection > 0 ? -1 : 1;
        worldUi.timeReverseBtn.textContent = timeDirection < 0 ? "⏩ للأمام" : "⏪ عكس";
        worldUi.timeReverseBtn.classList.toggle("active", timeDirection < 0);
      });
    }
    ui.resetBtn.addEventListener("click", () => {
      exitSurfaceMode();
      setSimTimeJ2000();
      setFlightComputerMode("off");
      followId = null;
      explorerTargetId = "sun";
      setFocusValue("sun");
      climateAdjust.tempOffset = 0;
      climateAdjust.pressure = 1;
      climateAdjust.wind = 1;
      updateClimateLabels();
      controls.target.set(0, 0, 0);
      setCameraState();
      updateExplorerInfo("sun");
      renderScienceSources("sun");
      updateAudioFromSimulation();
    });
    if (worldUi.panelToggleBtn) {
      worldUi.panelToggleBtn.addEventListener("click", () => {
        const panelEl = worldUi.panelToggleBtn.closest(".panel");
        if (!panelEl) return;
        const collapsed = panelEl.classList.toggle("collapsed");
        worldUi.panelToggleBtn.setAttribute("aria-expanded", String(!collapsed));
        window.setTimeout(resize, 260);
      });
    }
    if (worldUi.sheetCloseBtn && worldUi.planetSheet) {
      worldUi.sheetCloseBtn.addEventListener("click", () => {
        const collapsed = worldUi.planetSheet.classList.toggle("collapsed");
        worldUi.sheetCloseBtn.textContent = collapsed ? "فتح" : "إغلاق";
      });
    }
    if (worldUi.mobileDrawerCloseBtn) {
      worldUi.mobileDrawerCloseBtn.addEventListener("click", () => setMobileNavSection("none"));
    }
    if (worldUi.mobileDrawerBackdrop) {
      worldUi.mobileDrawerBackdrop.addEventListener("click", () => setMobileNavSection("none"));
    }
    [
      worldUi.mobileNavObservatoryBtn,
      worldUi.mobileNavPlanetsBtn,
      worldUi.mobileNavExplorationBtn,
      worldUi.mobileNavNavigationBtn,
      worldUi.mobileNavToolsBtn
    ].forEach((navBtn) => {
      navBtn?.addEventListener("click", () => {
        const targetSection = navBtn.dataset.mobileNav || "observatory";
        const currentlyActive = document.body.dataset.mobileSection === targetSection;
        setMobileNavSection(currentlyActive ? "none" : targetSection);
      });
    });
    if (worldUi.mobileNavPadsToggleBtn) {
      worldUi.mobileNavPadsToggleBtn.addEventListener("click", () => {
        setMobilePadsOpen(!document.body.classList.contains("mobile-pads-open"));
      });
    }
    [
      ui.quickLandBtn,
      ui.quickExploreBtn,
      ui.surfaceEnterBtn,
      ui.walkModeBtn,
      ui.skyLookBtn,
      ui.photoModeBtn,
      worldUi.warpDriveBtn,
      worldUi.probeVisitBtn,
      worldUi.phenomenaGoBtn
    ].forEach((el) => {
      el?.addEventListener("click", () => {
        if (mobileLiteMode) setMobileNavSection("none");
      });
    });
    setMobileNavSection("none");
    if (worldUi.cinematic4kBtn) {
      worldUi.cinematic4kBtn.addEventListener("click", () => {
        cinematic4kActive = !cinematic4kActive;
        worldUi.cinematic4kBtn.classList.toggle("active", cinematic4kActive);
        if (cinematic4kActive) {
          applyAdaptiveTier("high");
          setTerrainDetailPreset("ultra");
          if (postProcessor) postProcessor.setEnabled(!mobileLiteMode || flagshipMobile);
          setValidationStatus("السينما 4K: مفعّل", true);
        } else {
          const fallbackTier = flagshipMobile ? "high" : (mobileLiteMode ? "balanced" : "high");
          applyAdaptiveTier(fallbackTier);
          setTerrainDetailPreset("balanced");
          setValidationStatus("السينما 4K: تلقائي", false);
        }
      });
    }
    if (worldUi.nBodySandboxBtn) {
      worldUi.nBodySandboxBtn.addEventListener("click", () => {
        if (!nBodyEngine) {
          const nBodyMap = { sun: { mass: PHYSICAL_DATA_BY_ID.sun.massKg } };
          bodies.forEach((b) => {
            nBodyMap[b.id] = { mass: PHYSICAL_DATA_BY_ID[b.id]?.massKg || 1e24 };
          });
          nBodyEngine = createNBodyEngine(nBodyMap);
        }
        const nextEnabled = !nBodyEngine.isEnabled();
        if (nextEnabled) {
          const curPosAu = {
            sun: { x: sunMesh.position.x / AU, y: sunMesh.position.y / AU, z: sunMesh.position.z / AU }
          };
          bodyMap.forEach((entry, bId) => {
            curPosAu[bId] = {
              x: entry.mesh.position.x / AU,
              y: entry.mesh.position.y / AU,
              z: entry.mesh.position.z / AU
            };
          });
          nBodyEngine.toggle(true, curPosAu);
        } else {
          nBodyEngine.toggle(false);
          if (sunMesh) sunMesh.position.set(0, 0, 0);
        }
        worldUi.nBodySandboxBtn.classList.toggle("active", nextEnabled);
        worldUi.nBodySandboxBtn.textContent = nextEnabled ? "إيقاف فيزياء الجاذبية (N-Body)" : "تفعيل فيزياء الجاذبية (N-Body)";
        setValidationStatus(nextEnabled ? "PHYSICS: N-BODY SANDBOX" : "PHYSICS: KEPLER ANALYTIC", nextEnabled);
      });
    }
    const jumpToInterstellarSector = (destId) => {
      exitSurfaceMode();
      followId = null;
      flight.active = false;
      setFlightComputerMode("off");
      if (!warpEffect && typeof window.WarpEffectManager === "function") {
        warpEffect = new window.WarpEffectManager(scene, camera);
      }
      if (warpEffect) warpEffect.triggerWarp();
      const dest = interstellarEngine.enterDestination(destId);
      const isHome = dest.id === "solar_system";
      root.visible = isHome;
      groups.stars.visible = true;
      if (worldUi.interstellarSelect) worldUi.interstellarSelect.value = dest.id;
      if (isHome) {
        setCameraState();
        camera.position.set(0, 74, 190);
        controls.target.set(0, 0, 0);
        ui.selectedBodyName.textContent = "الشمس";
        explorerTargetId = "sun";
        updateInfo(getEntityById("sun"));
        setValidationStatus("SOLAR SYSTEM: HOME", false);
      } else {
        if (surface.lodTargetId) restoreSurfaceTargetLod();
        surfaceTransition.reset();
        explorerTargetId = null;
        controls.minDistance = 7.2;
        controls.maxDistance = 420;
        camera.position.set(0, 14, 34);
        controls.target.set(0, 0, 0);
        ui.selectedBodyName.textContent = dest.nameAr;
        ui.objectInfo.innerHTML =
          `<strong>${dest.nameAr}</strong>${renderProvenanceBadgeHtml(dest.provenance)}<br />` +
          `المسافة: ${dest.distanceLy.toLocaleString("en-US")} سنة ضوئية | الفئة: ${dest.starClass}<br />` +
          `<div style="margin-top:5px;font-size:11.5px;color:#cbd5e1;">${dest.summaryAr}</div>`;
        setValidationStatus(`WARP: ${dest.nameAr}`, true);
      }
      controls.update();
      refreshMissionHud(missionTracker.recordInterstellarVisit(dest.id));
    };

    if (worldUi.photoModeBtn) {
      worldUi.photoModeBtn.addEventListener("click", () => setPhotoModeEnabled(!photoModeActive));
    }
    if (worldUi.photoExitBtn) {
      worldUi.photoExitBtn.addEventListener("click", () => setPhotoModeEnabled(false));
    }
    if (worldUi.photoCaptureBtn) {
      worldUi.photoCaptureBtn.addEventListener("click", captureAstronomyDzPhoto);
    }
    if (worldUi.photoFovRange) {
      worldUi.photoFovRange.addEventListener("input", (e) => {
        const fovVal = THREE.MathUtils.clamp(Number(e.target.value) || DEFAULT_CAMERA_FOV, 22, 88);
        camera.fov = fovVal;
        camera.updateProjectionMatrix();
        if (worldUi.photoFovVal) worldUi.photoFovVal.textContent = `${Math.round(fovVal)}°`;
      });
    }
    if (worldUi.controlsHelpBtn && worldUi.controlsHelpCard) {
      worldUi.controlsHelpBtn.addEventListener("click", () => {
        const nextHidden = !worldUi.controlsHelpCard.hidden;
        worldUi.controlsHelpCard.hidden = nextHidden;
        worldUi.controlsHelpBtn.textContent = nextHidden ? "❔ دليل التحكم" : "✖ إغلاق الدليل";
      });
    }

    if (worldUi.interstellarSelect) {
      worldUi.interstellarSelect.addEventListener("change", (e) => {
        jumpToInterstellarSector(e.target.value || "solar_system");
      });
    }
    if (worldUi.warpDriveBtn) {
      worldUi.warpDriveBtn.addEventListener("click", () => {
        const cur = interstellarEngine.getCurrentId();
        const extOrder = INTERSTELLAR_DESTINATIONS.filter((d) => d.id !== "solar_system").map((d) => d.id);
        const sel = worldUi.interstellarSelect?.value;
        let nextDest = sel && sel !== "solar_system" && sel !== cur
          ? sel
          : extOrder[(extOrder.indexOf(cur) + 1) % extOrder.length];
        if (!nextDest) nextDest = "gargantua_sgr_a";
        jumpToInterstellarSector(nextDest);
      });
    }
    ui.scopePresetBtn.addEventListener("click", () => {
      exitSurfaceMode();
      speed = 1.2;
      ui.speedRange.value = "1.2";
      ui.speedValue.textContent = "1.2x";
      ui.topSpeed.textContent = "1.2x";
      ui.sheetSpeed.textContent = "1.2x";
      followId = "sun";
      setFocusValue("sun");
      setCameraState();
      applyZoom(0.95);
    });
    ui.speedRange.addEventListener("input", (e) => {
      speed = Number(e.target.value);
      ui.speedValue.textContent = `${speed.toFixed(1)}x`;
      ui.topSpeed.textContent = ui.speedValue.textContent;
      ui.sheetSpeed.textContent = ui.speedValue.textContent;
    });
    ui.timeNowBtn.addEventListener("click", () => {
      setSimTimeNow();
    });
    ui.timeJ2000Btn.addEventListener("click", () => {
      setSimTimeJ2000();
    });
    ui.validationGoBtn.addEventListener("click", () => {
      applyValidationCheckpoint(ui.validationCheckpointSelect.value || "j2000", true);
    });
    ui.validationCheckpointSelect.addEventListener("change", () => {
      const cp = validationCheckpoints[ui.validationCheckpointSelect.value || "j2000"];
      setValidationStatus(`Validation: ${cp?.label || "READY"}`);
    });
    ui.orbitPrecisionSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "research" && mobileLiteMode) {
        alert("عذراً، محرك حسابات SPICE (Research) عالي الدقة متاح فقط على نسخة الحاسوب بسبب متطلبات المعالجة المكثفة.");
        e.target.value = "precise";
        setEphemerisPreset("precise", true);
        return;
      }
      setEphemerisPreset(val || EPHEMERIS_PRESETS.precise.key, true);
    });
    ui.zoomRange.addEventListener("input", (e) => applyZoom(Number(e.target.value)));

    const handleFocusChange = (nextId) => {
      explorerTargetId = nextId || "sun";
      if (cometDefById.has(explorerTargetId)) ensureCometsBuilt();
      setFocusValue(explorerTargetId);
      if (surface.active) {
        if (isWorldVisitable(explorerTargetId)) enterSurfaceMode(explorerTargetId);
        else exitSurfaceMode();
      }
      updateExplorerInfo(explorerTargetId);
      const entity = getEntityById(explorerTargetId);
      if (entity) {
        selected = entity;
        updateInfo(selected);
      }
      if (flightComputer.mode !== "off") {
        flightComputer.targetId = explorerTargetId;
        updateFlightComputerUi();
      }
      updateAudioFromSimulation();
      renderScienceSources(explorerTargetId);
    };

    ui.focusSelect.addEventListener("change", (e) => handleFocusChange(e.target.value || "sun"));
    ui.quickFocusSelect.addEventListener("change", (e) => handleFocusChange(e.target.value || "sun"));

    ui.quickExploreBtn.addEventListener("click", () => {
      const id = ui.quickFocusSelect.value || explorerTargetId || "sun";
      setFocusValue(id);
      beginExploreFlight(id);
    });
    ui.quickFollowBtn.addEventListener("click", () => followTarget(ui.quickFocusSelect.value || explorerTargetId || "sun"));
    ui.quickLandBtn.addEventListener("click", () => {
      if (surface.active) {
        exitSurfaceMode();
        if (explorerTargetId) beginExploreFlight(explorerTargetId);
      } else {
        const id = ui.quickFocusSelect.value || ui.focusSelect.value || selected?.id || "earth";
        setFocusValue(id);
        if (isWorldVisitable(id)) {
          enterSurfaceMode(id);
          if (audio.enabled) triggerLandingPulse(0.8);
        } else {
          ui.explorerInfo.textContent = "اختر كوكبًا أو قمرًا للهبوط أو الغوص الجوي.";
        }
      }
      setSurfaceButtonsState();
    });
    ui.quickAudioBtn.addEventListener("click", () => {
      const next = !ui.audioEnable.checked;
      if (next && ui.audioMode.value === "off") {
        ui.audioMode.value = "realism";
      }
      ui.audioEnable.checked = next;
      setAudioEnabled(next);
      persistGlobalAudioSettings();
      updateQuickAudioButton();
    });

    ui.followBtn.addEventListener("click", () => followTarget(ui.focusSelect.value || "sun"));
    ui.freeCamBtn.addEventListener("click", () => {
      exitSurfaceMode();
      followId = null;
      setFlightComputerMode("off");
      setCameraState();
    });
    ui.fcTargetBtn.addEventListener("click", () => {
      setFlightComputerMode("target", explorerTargetId || followId || "earth");
    });
    ui.fcProgradeBtn.addEventListener("click", () => {
      setFlightComputerMode("prograde", explorerTargetId || followId || "earth");
    });
    ui.fcRetrogradeBtn.addEventListener("click", () => {
      setFlightComputerMode("retrograde", explorerTargetId || followId || "earth");
    });
    ui.fcNormalBtn.addEventListener("click", () => {
      setFlightComputerMode("normal", explorerTargetId || followId || "earth");
    });
    if (ui.navInertialBtn) {
      ui.navInertialBtn.addEventListener("click", () => {
        setSpaceNavInertialMode(!spaceNav.inertialMode);
      });
    }
    ui.exploreBtn.addEventListener("click", () => {
      const id = ui.focusSelect.value || selected?.id || "sun";
      setFocusValue(id);
      beginExploreFlight(id);
    });
    ui.sheetExploreBtn.addEventListener("click", () => {
      const id = ui.focusSelect.value || selected?.id || "sun";
      setFocusValue(id);
      beginExploreFlight(id);
    });
    ui.cancelTravelBtn.addEventListener("click", cancelInterplanetaryTravel);
    ui.sheetFollowBtn.addEventListener("click", () => followTarget(ui.focusSelect.value || selected?.id || "sun"));
    ui.sheetLandBtn.addEventListener("click", () => {
      const id = ui.focusSelect.value || selected?.id || "sun";
      if (surface.active) {
        exitSurfaceMode();
      } else if (isWorldVisitable(id)) {
        setFocusValue(id);
        enterSurfaceMode(id);
        if (audio.enabled) triggerLandingPulse(0.8);
      } else {
        ui.explorerInfo.textContent = "اختر كوكبًا أو قمرًا للهبوط أو الغوص الجوي.";
      }
    });
    if (worldUi.expeditionReturnBtn) {
      worldUi.expeditionReturnBtn.addEventListener("click", () => {
        startSurfaceLiftoffSequence(true);
      });
    }
    if (worldUi.expeditionCompactBtn) {
      worldUi.expeditionCompactBtn.addEventListener("click", () => {
        surface.hudCompact = !surface.hudCompact;
        if (worldUi.worldSurvivalCard) worldUi.worldSurvivalCard.hidden = surface.hudCompact;
        worldUi.expeditionCompactBtn.textContent = surface.hudCompact ? "بيانات ▸" : "بيانات ▾";
      });
    }
    if (worldUi.expEvaBtn) {
      worldUi.expEvaBtn.addEventListener("click", () => {
        toggleEvaMode();
        surface.telemetryTick = 1;
      });
    }
    if (worldUi.expCameraViewBtn) {
      worldUi.expCameraViewBtn.addEventListener("click", () => {
        toggleEvaCameraView();
      });
    }
    if (worldUi.expRoverBtn) {
      worldUi.expRoverBtn.addEventListener("click", () => {
        toggleRoverMode();
      });
    }
    if (worldUi.expDropBtn) {
      worldUi.expDropBtn.addEventListener("click", () => {
        startFreeFallDrop();
      });
    }
    if (worldUi.expChuteBtn) {
      worldUi.expChuteBtn.addEventListener("click", () => {
        toggleDropChute();
      });
    }
    if (worldUi.expPlantFlagBtn) {
      worldUi.expPlantFlagBtn.addEventListener("click", () => {
        plantExpeditionFlag();
      });
    }
    if (worldUi.expOutpostBtn) {
      worldUi.expOutpostBtn.addEventListener("click", () => {
        deployOutpostHere();
      });
    }
    if (worldUi.expTelescopeBtn) {
      worldUi.expTelescopeBtn.addEventListener("click", toggleOrCycleTelescope);
    }
    if (worldUi.telescopeBtn) {
      worldUi.telescopeBtn.addEventListener("click", toggleOrCycleTelescope);
    }
    if (worldUi.expLightPingBtn) {
      worldUi.expLightPingBtn.addEventListener("click", triggerSandboxLightPing);
    }
    if (worldUi.lightPingBtn) {
      worldUi.lightPingBtn.addEventListener("click", triggerSandboxLightPing);
    }
    if (worldUi.probeVisitBtn) {
      worldUi.probeVisitBtn.addEventListener("click", () => {
        visitHistoricProbe(worldUi.historicProbeSelect?.value || "jwst");
      });
    }
    if (worldUi.launchProbeBtn) {
      worldUi.launchProbeBtn.addEventListener("click", triggerSandboxSlingshot);
    }
    const refreshHabZone = () => {
      const vis = !!worldUi.habZoneCheck?.checked;
      const lum = Number(worldUi.habLumRange?.value || 1.0);
      if (worldUi.habLumVal) worldUi.habLumVal.textContent = `${lum.toFixed(2)}x`;
      const hzInfo = sandboxExtras.setHabitableZoneVisible(vis, lum);
      if (vis && worldUi.sandboxLiveStatus) {
        worldUi.sandboxLiveStatus.textContent =
          `☀️ نطاق السكن (${hzInfo.innerAu.toFixed(2)}–${hzInfo.outerAu.toFixed(2)} AU) | الأرض: ${hzInfo.earthStatus}`;
      }
    };
    if (worldUi.habZoneCheck) worldUi.habZoneCheck.addEventListener("change", refreshHabZone);
    if (worldUi.habLumRange) worldUi.habLumRange.addEventListener("input", refreshHabZone);
    if (worldUi.expSunTimeRange) {
      const updateSunLabel = (deg) => {
        if (!worldUi.expSunTimeLabel) return;
        const norm = ((deg % 360) + 360) % 360;
        if (norm < 12 || norm > 348) worldUi.expSunTimeLabel.textContent = "شروق الشمس";
        else if (norm >= 12 && norm < 65) worldUi.expSunTimeLabel.textContent = "صباح مشرق";
        else if (norm >= 65 && norm <= 115) worldUi.expSunTimeLabel.textContent = "الظهيرة";
        else if (norm > 115 && norm < 168) worldUi.expSunTimeLabel.textContent = "أصيل";
        else if (norm >= 168 && norm <= 192) worldUi.expSunTimeLabel.textContent = "غروب الشمس";
        else worldUi.expSunTimeLabel.textContent = "ليل ونجوم";
      };
      worldUi.expSunTimeRange.addEventListener("input", () => {
        surface.solarManualActive = true;
        surface.solarAngleDeg = Number(worldUi.expSunTimeRange.value || 18);
        updateSunLabel(surface.solarAngleDeg);
      });
      if (worldUi.expSunCycleBtn) {
        worldUi.expSunCycleBtn.addEventListener("click", () => {
          surface.solarManualActive = true;
          surface.solarCyclePlaying = !surface.solarCyclePlaying;
          worldUi.expSunCycleBtn.textContent = surface.solarCyclePlaying ? "⏸ إيقاف الدورة" : "▶ دورة شروق/غروب";
          updateSunLabel(surface.solarAngleDeg);
        });
      }
    }
    if (worldUi.phenomenaGoBtn && worldUi.phenomenaSelect) {
      worldUi.phenomenaGoBtn.addEventListener("click", () => {
        const kind = worldUi.phenomenaSelect.value || "jupiter_transit";
        const realEv = UPCOMING_REAL_EVENTS_2026_2027.find((e) => e.id === kind);
        if (realEv) {
          exitSurfaceMode();
          simClock.setDaysSinceJ2000Tt(utcIsoToDaysSinceJ2000Tt(realEv.dateIso));
          updatePositions(0.016);
          setFocusValue(realEv.focusId);
          followTarget(realEv.focusId);
          if (worldUi.phenomenaLiveStatus) {
            worldUi.phenomenaLiveStatus.textContent = realEv.labelAr;
          }
          return;
        }
        const startDay = getSimDaysTt();
        const hit = findNextPhenomenonDay({
          kind,
          startDay,
          maxSearchDays: kind === "conjunction" ? 360 : (kind === "jupiter_transit" ? 10 : 210),
          stepDays: kind === "jupiter_transit" ? 0.025 : 0.12,
          getStateAtDay: (day) => {
            const sunP = { x: 0, y: 0, z: 0 };
            const earthDef = bodyDefById.get("earth");
            const jupDef = bodyDefById.get("jupiter");
            const earthP = earthDef ? ephemeris.getBodyPosition(earthDef, day) : { x: AU, y: 0, z: 0 };
            const jupP = jupDef ? ephemeris.getBodyPosition(jupDef, day) : { x: 5.2 * AU, y: 0, z: 0 };
            const moonDef = moonMap.get("moon")?.def || moonDefById.get("moon");
            const moonP = moonDef ? ephemeris.getMoonPosition(moonDef, day, earthP) : earthP;
            const galIds = ["io", "europa", "ganymede", "callisto"];
            const galMoons = galIds.map((gid) => {
              const md = moonMap.get(gid)?.def || moonDefById.get(gid);
              return md ? { id: gid, name: md.name, radius: md.r, pos: ephemeris.getMoonPosition(md, day, jupP) } : null;
            }).filter(Boolean);
            const pList = bodies.map((b) => ({ id: b.id, name: b.name, pos: ephemeris.getBodyPosition(b, day) }));
            return {
              sunPos: sunP,
              earthPos: earthP,
              earthRadius: earthDef?.r || 1.5,
              moonPos: moonP,
              moonRadius: moonDef?.r || 0.42,
              jupiterPos: jupP,
              jupiterRadius: jupDef?.r || 3.15,
              galileanMoons: galMoons,
              planetPositions: pList
            };
          }
        });
        if (hit) {
          exitSurfaceMode();
          simClock.setDaysSinceJ2000Tt(hit.day);
          updatePositions(0.016);
          const focusId = kind === "jupiter_transit" ? "jupiter" : (kind === "lunar_eclipse" ? "moon" : "earth");
          setFocusValue(focusId);
          followTarget(focusId);
          if (worldUi.phenomenaLiveStatus) {
            worldUi.phenomenaLiveStatus.textContent = `رُصدت في +${(hit.day - startDay).toFixed(2)} يوم`;
          }
        } else if (worldUi.phenomenaLiveStatus) {
          worldUi.phenomenaLiveStatus.textContent = "لم يُرصد تطابق هندسي ضمن نافذة البحث";
        }
      });
    }
    if (worldUi.expSkyBtn) {
      worldUi.expSkyBtn.addEventListener("click", () => triggerSkyLook());
    }
    if (worldUi.expLandingSiteSelect) {
      worldUi.expLandingSiteSelect.addEventListener("change", () => {
        const siteId = worldUi.expLandingSiteSelect.value;
        surface.selectedLandingSiteId = siteId || null;
        if (!siteId || !surface.active || !surface.targetId) return;
        const lm = getLandmarksForWorld(surface.targetId).find((item) => item.id === siteId);
        if (!lm) return;
        const localVec = latLonToLocalDir(lm.latDeg, lm.lonDeg);
        const worldDir = new THREE.Vector3(localVec.x, localVec.y, localVec.z);
        const hostMesh = getEntityMeshById(surface.targetId);
        const hostQuat = hostMesh ? hostMesh.getWorldQuaternion(TMP_LANDMARK_QUAT) : null;
        if (hostQuat) {
          worldDir.applyQuaternion(hostQuat);
        }
        worldDir.normalize();
        const target = getEntityPosition(surface.targetId);
        const radius = getEntityRadius(surface.targetId);
        const terrainOff = sampleTerrainOffset(surface.targetId, worldDir)
          + (surfaceDetails ? surfaceDetails.sampleLocalHeight(worldDir, radius, hostQuat) : 0);
        if (eva.active) {
          eva.radialDir.copy(worldDir);
          eva.hover = 0;
          eva.verticalVel = 0;
          eva.grounded = true;
          evaCharacter?.setLandingSiteAnchor(target, eva.radialDir, radius + terrainOff);
        } else {
          const dist = Math.max(radius * 1.005, radius + terrainOff + radius * 0.025);
          camera.position.copy(target).addScaledVector(worldDir, dist);
          const ref = Math.abs(worldDir.y) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
          const horizonLook = new THREE.Vector3().crossVectors(ref, worldDir).normalize();
          controls.target.copy(camera.position).addScaledVector(horizonLook, radius * 0.45);
          camera.up.copy(worldDir);
          if (surface.landingSequence) surface.landingSequence.dir.copy(worldDir);
        }
        if (surfaceDetails?.resetPatch) surfaceDetails.resetPatch();
        surface.telemetryTick = 1;
      });
    }
    if (worldUi.expRepairProbeBtn) {
      worldUi.expRepairProbeBtn.addEventListener("click", () => {
        surface.hullIntegrity = 100;
        if (surface.isGasPlunge && surface.diveLayerIndex >= 3) {
          selectGasPlungeLayer(1);
        } else {
          surface.telemetryTick = 1;
        }
      });
    }
    if (worldUi.diveButtonsRow) {
      worldUi.diveButtonsRow.addEventListener("click", (ev) => {
        const btn = ev.target.closest(".dive-btn");
        if (!btn) return;
        const idx = Number(btn.dataset.layer);
        if (Number.isFinite(idx)) selectGasPlungeLayer(idx);
      });
    }
    ui.surfaceEnterBtn.addEventListener("click", () => {
      const id = ui.focusSelect.value || selected?.id || "earth";
      setFocusValue(id);
      enterSurfaceMode(id);
      if (audio.enabled) triggerLandingPulse(0.8);
    });
    ui.surfaceExitBtn.addEventListener("click", () => {
      startSurfaceLiftoffSequence(true);
    });
    ui.walkModeBtn.addEventListener("click", () => {
      toggleEvaMode();
    });
    ui.surfaceTraverseBtn.addEventListener("click", () => {
      setSurfaceTraverseMode(!surface.traverseMode);
    });
    ui.skyLookBtn.addEventListener("click", () => {
      triggerSkyLook();
    });
    ui.surfaceAltitudeRange.addEventListener("input", () => {
      updateSurfaceAltitudeLabel();
      if (surface.active) {
        if (!surface.traverseMode) {
          startSurfaceLandingSequence();
        }
      } else {
        applySurfaceDistance();
      }
    });
    ui.landingRealismSelect.addEventListener("change", (e) => {
      landingRealismMode = String(e.target.value || "realistic");
      updateLandingRealismUi();
      if (surface.active && !eva.active && !surface.traverseMode) {
        startSurfaceLandingSequence();
      }
      updateExplorerInfo(surface.targetId || explorerTargetId);
    });
    ui.terrainDetailSelect.addEventListener("change", (e) => {
      setTerrainDetailPreset(String(e.target.value || "balanced"), true);
    });
    ui.touchSensitivityRange.addEventListener("input", (e) => {
      controlPrefs.touchSensitivity = Number(e.target.value);
      updateTouchSensitivityLabel();
    });
    ui.touchSensitivityRangeVr.addEventListener("input", (e) => {
      controlPrefs.touchSensitivity = Number(e.target.value);
      updateTouchSensitivityLabel();
    });
    ui.handednessSelect.addEventListener("change", (e) => {
      applyHandedness(e.target.value);
    });
    ui.immersiveBtn.addEventListener("click", async () => {
      if (immersiveRestrictedMobile) {
        setValidationStatus("IMMERSIVE: DISABLED (MOBILE SAFE)", true);
        return;
      }
      await setImmersiveMode(!immersion.enabled);
      if (ui.audioEnable.checked && !audio.enabled) await setAudioEnabled(true);
    });
    ui.resetClimateBtn.addEventListener("click", () => applyClimatePreset("calm"));
    ui.tempOffsetRange.addEventListener("input", (e) => {
      climateAdjust.tempOffset = Number(e.target.value);
      updateClimateLabels();
      updateExplorerInfo();
      if (surface.active && surface.targetId) createSurfaceAtmosphere(surface.targetId);
      if (selected) updateInfo(selected);
      updateAudioFromSimulation();
    });
    ui.pressureRange.addEventListener("input", (e) => {
      climateAdjust.pressure = Number(e.target.value);
      updateClimateLabels();
      updateExplorerInfo();
      if (surface.active && surface.targetId) createSurfaceAtmosphere(surface.targetId);
      if (selected) updateInfo(selected);
      updateAudioFromSimulation();
    });
    ui.windRange.addEventListener("input", (e) => {
      climateAdjust.wind = Number(e.target.value);
      updateClimateLabels();
      updateExplorerInfo();
      if (surface.active && surface.targetId) createSurfaceAtmosphere(surface.targetId);
      if (selected) updateInfo(selected);
      updateAudioFromSimulation();
    });
    ui.presetCalmBtn.addEventListener("click", () => applyClimatePreset("calm"));
    ui.presetStormBtn.addEventListener("click", () => applyClimatePreset("storm"));
    ui.presetFreezeBtn.addEventListener("click", () => applyClimatePreset("freeze"));
    ui.presetHeatBtn.addEventListener("click", () => applyClimatePreset("heat"));

    ui.audioEnable.addEventListener("change", (e) => {
      if (ui.audioMode.value === "off" && e.target.checked) {
        ui.audioEnable.checked = false;
        setAudioEnabled(false);
        persistGlobalAudioSettings();
        return;
      }
      setAudioEnabled(e.target.checked);
      persistGlobalAudioSettings();
    });
    ui.audioVolume.addEventListener("input", (e) => {
      const value = Number(e.target.value);
      ui.audioVolumeValue.textContent = `${Math.round(value * 100)}%`;
      if (audio.ctx && audio.enabled) {
        audio.master.gain.setTargetAtTime(value, audio.ctx.currentTime, 0.1);
      }
      if (audio.enabled) setAudioStatus(`الصوت الغامر نشط (${ui.audioMode.value})`, true);
      persistGlobalAudioSettings();
    });
    ui.audioMode.addEventListener("change", () => {
      if (ui.audioMode.value === "off") {
        ui.audioEnable.checked = false;
        setAudioEnabled(false);
      } else if (!ui.audioEnable.checked) {
        ui.audioEnable.checked = true;
      }
      updateAudioFromSimulation();
      if (audio.enabled) setAudioStatus(`الصوت الغامر نشط (${ui.audioMode.value})`, true);
      persistGlobalAudioSettings();
    });

    ui.showOrbits.addEventListener("change", (e) => (settings.showOrbits = e.target.checked));
    ui.showInnerOrbits.addEventListener("change", (e) => (settings.showInnerOrbits = e.target.checked));
    ui.showAsteroids.addEventListener("change", (e) => (settings.showAsteroids = e.target.checked));
    ui.showComets.addEventListener("change", (e) => (settings.showComets = e.target.checked));
    ui.showDust.addEventListener("change", (e) => (settings.showDust = e.target.checked));
    ui.showTech.addEventListener("change", (e) => (settings.showTech = e.target.checked));
    ui.showLabels.addEventListener("change", (e) => (settings.showLabels = e.target.checked));
    ui.floatingOriginEnable.addEventListener("change", (e) => {
      settings.floatingOrigin = e.target.checked;
      floatingOrigin.enabled = settings.floatingOrigin;
    });

    controls.addEventListener("change", syncZoomUi);
    ui.canvas.addEventListener("pointerdown", (event) => {
      if (mouseContext.open && event.button !== 2) closeMouseMenu({ suppressClick: event.button === 0 });
      if (ui.audioEnable.checked && !audio.enabled) setAudioEnabled(true);
      if (!mobileLiteMode && eva.active && !eva.pointerLocked) requestEvaPointerLock();
    }, { passive: true });
    ui.canvas.addEventListener("pointerdown", onCanvasPointerDown, { passive: true });
    ui.canvas.addEventListener("pointermove", onCanvasPointerMove, { passive: true });
    ui.canvas.addEventListener("pointerup", onCanvasPointerUp, { passive: true });
    window.addEventListener("pointerup", onCanvasPointerUp, { passive: true });
    ui.canvas.addEventListener("pointercancel", onCanvasPointerCancel, { passive: true });
    window.addEventListener("pointercancel", onCanvasPointerCancel, { passive: true });
    ui.canvas.addEventListener("wheel", (event) => {
      if (surface.active) {
         camera.fov += event.deltaY * 0.05;
         camera.fov = Math.max(10, Math.min(90, camera.fov));
         camera.updateProjectionMatrix();
      }
      if (mouseContext.open) closeMouseMenu();
    }, { passive: true });
    ui.canvas.addEventListener("contextmenu", onCanvasContextMenu);
    ui.canvas.addEventListener("click", onClick);
    ui.canvas.addEventListener("dblclick", onDoubleClick);
    ui.mouseMenu.addEventListener("click", onMouseMenuClick);
    ui.mouseMenu.addEventListener("contextmenu", (event) => event.preventDefault());
    document.addEventListener("pointerdown", onDocumentPointerDown, true);
    document.addEventListener("pointerlockchange", onEvaPointerLockChange);
    document.addEventListener("mousemove", onEvaMouseMove, { passive: true });
    let resizeTimerId = 0;
    const scheduleResize = (delayMs = 80) => {
      if (resizeTimerId) window.clearTimeout(resizeTimerId);
      resizeTimerId = window.setTimeout(() => {
        resizeTimerId = 0;
        resize();
      }, delayMs);
    };
    window.addEventListener("keydown", onSimKeyDown);
    window.addEventListener("keyup", onSimKeyUp);
    window.addEventListener("resize", () => scheduleResize(mobileLiteMode ? 90 : 16));
    window.addEventListener("orientationchange", () => {
      scheduleResize(120);
      window.setTimeout(resize, 340);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", () => scheduleResize(100));
    }
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);
    ui.canvas.addEventListener("webglcontextlost", onWebGlContextLost, false);
    ui.canvas.addEventListener("webglcontextrestored", onWebGlContextRestored, false);
    window.addEventListener("storage", onOrbitCommandStorage);
    if (coarsePointerQuery) {
      if (typeof coarsePointerQuery.addEventListener === "function") {
        coarsePointerQuery.addEventListener("change", syncTouchUiMode);
      } else if (typeof coarsePointerQuery.addListener === "function") {
        coarsePointerQuery.addListener(syncTouchUiMode);
      }
    }
    window.addEventListener("adz:settings-changed", (event) => {
      if (!event.detail) return;
      handleGlobalSettingsChange(event.detail);
    });

    bindPad(ui.movePad, "moveActive");
    bindPad(ui.lookPad, "lookActive");
    ui.onScreenControls?.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        const action = btn.dataset.action;
        if (action === "jump") touchControls.jumpHeld = true;
        if (action === "sprint" || action === "boost") touchControls.sprintHeld = true;
        if (action === "brake") touchControls.brakeHeld = true;
        if (action === "nav_toggle") setSpaceNavEnabled(!spaceNav.enabled);
        if (action === "speed_up") stepSpaceNavSpeed(1);
        if (action === "speed_down") stepSpaceNavSpeed(-1);
        if (action === "eva") toggleEvaMode();
        if (action === "hand") {
          const next = controlPrefs.handedness === "right" ? "left" : "right";
          applyHandedness(next);
        }
        if (action === "sky") triggerSkyLook();
        if (action === "immersive") {
          if (immersiveRestrictedMobile) {
            setValidationStatus("IMMERSIVE: DISABLED (MOBILE SAFE)", true);
            return;
          }
          setImmersiveMode(!immersion.enabled).catch(() => {
            // Ignore immersive toggle promise errors.
          });
        }
        if (action === "land") {
          const id = ui.focusSelect.value || selected?.id || "earth";
          enterSurfaceMode(id);
        }
        if (action === "exit") {
          exitSurfaceMode();
          if (explorerTargetId) beginExploreFlight(explorerTargetId);
        }
        if (action === "follow") {
          followId = ui.focusSelect.value || "sun";
          explorerTargetId = followId;
          if (flightComputer.mode !== "off") {
            flightComputer.targetId = explorerTargetId;
            updateFlightComputerUi();
          }
          setCameraState();
          updateExplorerInfo(explorerTargetId);
        }
        if (action === "free") {
          exitSurfaceMode();
          followId = null;
          flight.active = false;
          setFlightComputerMode("off");
          setCameraState();
        }
        if (action === "jump" || action === "sprint" || action === "boost" || action === "brake") {
          btn.classList.add("active");
          if (typeof e.pointerId === "number" && btn.setPointerCapture) {
            try {
              btn.setPointerCapture(e.pointerId);
            } catch {
              // Ignore unsupported pointer capture environments.
            }
          }
        }
        e.preventDefault();
      });
      const releaseHoldAction = (ev) => {
        const action = btn.dataset.action;
        if (action === "jump") touchControls.jumpHeld = false;
        if (action === "sprint" || action === "boost") touchControls.sprintHeld = false;
        if (action === "brake") touchControls.brakeHeld = false;
        if (action === "jump" || action === "sprint" || action === "boost" || action === "brake") {
          btn.classList.remove("active");
          if (typeof ev?.pointerId === "number" && btn.hasPointerCapture?.(ev.pointerId)) {
            try {
              btn.releasePointerCapture(ev.pointerId);
            } catch {
              // Ignore pointer capture release failures.
            }
          }
        }
      };
      btn.addEventListener("pointerup", releaseHoldAction);
      btn.addEventListener("pointercancel", releaseHoldAction);
      btn.addEventListener("lostpointercapture", releaseHoldAction);
      btn.addEventListener("pointerleave", (ev) => {
        if (!btn.hasPointerCapture?.(ev.pointerId)) releaseHoldAction(ev);
      });
    });
  }

  function populateFocusList() {
    const options = [
      { id: "sun", name: "الشمس" },
      ...bodies.map((b) => ({ id: b.id, name: b.name })),
      ...moons.map((m) => ({ id: m.id, name: m.name })),
      ...comets.map((c) => ({ id: c.id, name: c.name }))
    ];
    ui.focusSelect.innerHTML = options.map((o) => `<option value="${o.id}">${o.name}</option>`).join("");
    ui.quickFocusSelect.innerHTML = ui.focusSelect.innerHTML;
    setFocusValue("sun");
  }

  function clearTerrainMeshes() {
    for (const [key, mesh] of activeTerrainMeshes.entries()) {
      terrainGroup.remove(mesh);
      if (mesh.material) mesh.material.dispose();
    }
    activeTerrainMeshes.clear();
  }

  function syncTerrainMeshes(bodyId, bodyRadius) {
    const activeGeometry = terrainEngine.getActiveTileGeometry();
    const activeKeys = new Set(activeGeometry.map(t => t.key));

    for (const [key, mesh] of activeTerrainMeshes.entries()) {
      if (!activeKeys.has(key)) {
        terrainGroup.remove(mesh);
        if (mesh.material) mesh.material.dispose();
        activeTerrainMeshes.delete(key);
      }
    }

    if (!terrainMaterials.has(bodyId)) {
      const profile = createTerrainMaterialProfile(bodyId);
      const mat = new THREE.MeshStandardMaterial({
        color: profile.baseColor,
        roughness: profile.roughness,
        metalness: profile.metalness,
        wireframe: false
      });
      terrainMaterials.set(bodyId, { material: mat, profile });
    }
    const { material, profile } = terrainMaterials.get(bodyId);

    const targetEntity = entityMap.get(bodyId);
    if (targetEntity) {
      terrainGroup.position.copy(targetEntity.position);
      terrainGroup.quaternion.copy(targetEntity.quaternion);
    }
    terrainGroup.scale.set(bodyRadius, bodyRadius, bodyRadius);

    for (const tile of activeGeometry) {
      if (!activeTerrainMeshes.has(tile.key)) {
        const tileMat = material.clone();
        if (tile.normalTexture) {
          tileMat.normalMap = tile.normalTexture;
          const lodParams = terrainLodController.getMaterialSettings(tile.level);
          tileMat.normalScale.set(profile.normalScale[0] * lodParams.normalScale, profile.normalScale[1] * lodParams.normalScale);
        }
        const mesh = new THREE.Mesh(tile.geometry, tileMat);
        terrainGroup.add(mesh);
        activeTerrainMeshes.set(tile.key, mesh);
      }
    }
  }

  const skyVecPool = [];
  const getSkyScratchVec = (index) => {
    if (!skyVecPool[index]) skyVecPool[index] = new THREE.Vector3();
    return skyVecPool[index];
  };
  const skyQuatPool = [];
  const getSkyScratchQuat = (index) => {
    if (!skyQuatPool[index]) skyQuatPool[index] = new THREE.Quaternion();
    return skyQuatPool[index];
  };

  let devPerfHudEnabled = (
    queryParams.get("perf") === "1"
    || queryParams.get("debugPerf") === "1"
    || (() => {
      try {
        return localStorage.getItem("astronomy_dz_perf_hud") === "1";
      } catch {
        return false;
      }
    })()
  );
  let lastDevPerfDrawMs = 0;
  let cachedSceneObjCount = 0;
  let lastSceneCountMs = 0;

  const updateDevPerfPanel = (now, step) => {
    const panel = worldUi.devPerfPanel;
    if (!panel) return;
    if (!devPerfHudEnabled) {
      if (!panel.hidden) panel.hidden = true;
      return;
    }
    if (panel.hidden) panel.hidden = false;
    if (now - lastDevPerfDrawMs < 450) return;
    lastDevPerfDrawMs = now;
    if (now - lastSceneCountMs > 2000 || cachedSceneObjCount === 0) {
      lastSceneCountMs = now;
      let count = 0;
      scene.traverse(() => {
        count += 1;
      });
      cachedSceneObjCount = count;
    }
    const sched = frameScheduler.getStats();
    const curFps = step ? step.instantFps : fps;
    const avgFps = step ? step.avgFps : fps;
    const ftMs = step ? step.frameTimeMs : (1000 / Math.max(1, curFps));
    const mem = performance?.memory;
    const memLine = mem && Number.isFinite(mem.usedJSHeapSize)
      ? `${(mem.usedJSHeapSize / 1048576).toFixed(1)} / ${(mem.totalJSHeapSize / 1048576).toFixed(0)} MB`
      : "N/A";
    const safeTag = mobilePerfGuard.emergency ? " [SAFE]" : "";
    const targetTag = sched.targetFps > 0 ? `${sched.targetFps} FPS` : "Uncapped";
    const tierTag = mobileLiteMode ? ` [${mobileTier}]` : "";
    panel.textContent =
      `[DEV PERF]\n` +
      `FPS: ${curFps.toFixed(1)} (avg ${avgFps.toFixed(1)} / ${targetTag})\n` +
      `Frame: ${ftMs.toFixed(1)} ms | Calls: ${renderer.info?.render?.calls ?? "--"}\n` +
      `Tier: ${adaptiveQuality.tier}${tierTag}${safeTag} | DPR: ${renderer.getPixelRatio().toFixed(2)}\n` +
      `Canvas: ${ui.canvas.width}x${ui.canvas.height} | Objs: ${cachedSceneObjCount}\n` +
      `Startup: ${startupDurationMs} ms | Mem: ${memLine}`;
  };

  window.__ADZ_TOGGLE_PERF_HUD = (next) => {
    devPerfHudEnabled = typeof next === "boolean" ? next : !devPerfHudEnabled;
    if (worldUi.devPerfPanel) worldUi.devPerfPanel.hidden = !devPerfHudEnabled;
    return devPerfHudEnabled;
  };

  function tick(now, step = null) {
    if (runtimeState.contextLost || runtimeState.pageHidden) {
      lastT = now;
      return;
    }
    if (startupDurationMs === 0) {
      startupDurationMs = Math.max(1, Math.round(performance.now() - startupBeginMs));
    }
    perfFrameCounter += 1;
    const dt = step ? step.dtSim : Math.min((now - lastT) / 1000, 0.25);
    const runHeavyUpdate = PERF.heavyUpdateDivider <= 1 || (perfFrameCounter % PERF.heavyUpdateDivider === 0);
    const heavyDt = dt * PERF.heavyUpdateDivider;
    if (weatherEngine && weatherEngine.isActive) {
      weatherEngine.update(camera.position, dt);
    }
    if (stormEngine && (!mobileLiteMode || runHeavyUpdate)) {
      stormEngine.update(mobileLiteMode ? heavyDt : dt, { cameraPos: camera.position });
    }
    if (moonPhenomenaEngine && (!mobileLiteMode || runHeavyUpdate)) {
      moonPhenomenaEngine.update(mobileLiteMode ? heavyDt : dt, { cameraPos: camera.position });
    }
    if (warpEffect?.isActive) {
      warpEffect.update(dt);
      if (!warpEffect.isActive && camera.fov !== 54) {
        camera.fov = 54;
        camera.updateProjectionMatrix();
      }
    }
    lastT = now;
    if (step) {
      fps = step.avgFps || step.instantFps;
    } else {
      fpsFrames += 1;
      fpsTime += dt;
      if (fpsTime > 0.4) {
        fps = fpsFrames / fpsTime;
        fpsFrames = 0;
        fpsTime = 0;
      }
    }

    if (running) simClock.advanceDays(dt * timeDirection * (surface.active ? 0.015 : 9) * speed);
    if (surface.active && surface.solarCyclePlaying) {
      surface.solarAngleDeg += dt * 16;
      if (surface.solarAngleDeg > 270) surface.solarAngleDeg -= 360;
      if (worldUi.expSunTimeRange) worldUi.expSunTimeRange.value = String(Math.round(surface.solarAngleDeg));
      if (worldUi.expSunTimeLabel) {
        const norm = ((surface.solarAngleDeg % 360) + 360) % 360;
        if (norm < 12 || norm > 348) worldUi.expSunTimeLabel.textContent = "شروق الشمس";
        else if (norm >= 12 && norm < 65) worldUi.expSunTimeLabel.textContent = "صباح مشرق";
        else if (norm >= 65 && norm <= 115) worldUi.expSunTimeLabel.textContent = "الظهيرة";
        else if (norm > 115 && norm < 168) worldUi.expSunTimeLabel.textContent = "أصيل";
        else if (norm >= 168 && norm <= 192) worldUi.expSunTimeLabel.textContent = "غروب الشمس";
        else worldUi.expSunTimeLabel.textContent = "ليل ونجوم";
      }
    }
    if (surface.skyAssist > 0) {
      surface.skyAssist = Math.max(0, surface.skyAssist - dt);
      if (surface.skyAssist === 0 && surface.active) setSkyStatus("SKY: READY");
    }
    if (sunGlow) {
      const p = 1 + Math.sin(now * 0.00125) * 0.08;
      sunGlow.scale.set(26 * p, 26 * p, 1);
    }
    // Star twinkle & sky dome visibility updated right after surfaceSky.update before render

    updateVirtualControls();
    updateSpaceEngineNavigation(dt);
    updatePositions(dt, !mobileLiteMode || runHeavyUpdate);
    updateFollow(dt);
    updateFlightComputer();
    applyFloatingOrigin();
    if (!mobileLiteMode || runHeavyUpdate) {
      updateSpacecraftTelemetrySnapshot(dt * (mobileLiteMode ? PERF.heavyUpdateDivider : 1));
    }
    updateSceneVisibility();
    if (runHeavyUpdate) updateBodyOrbitalVisuals(dt * PERF.heavyUpdateDivider);
    if (mobileLiteMode) {
      if (runHeavyUpdate) updateClimateVisuals();
    } else if (surface.active || runHeavyUpdate) {
      updateClimateVisuals();
    }

    if (activeTerrainMeshes.size > 0) {
      clearTerrainMeshes();
    }

    if (!flight.active && flightComputer.mode === "off") {
      if (mobileLiteMode) applyControlsFeel(dt);
      controls.update();
      if (surface.active && surface.targetId && !eva.active && !surface.traverseMode && !surface.landingSequence?.active && !surface.liftoffSequence?.active) {
        enforceSurfaceClearance(0.011);
      }
    }
    // Seamless Orbit-to-Surface LOD streaming (Pillar 1)
    const inInterstellarSector = interstellarEngine.getCurrentId() !== "solar_system";
    const lodApproachId = !inInterstellarSector ? (surface.targetId || followId || explorerTargetId || null) : null;
    if (lodApproachId && lodApproachId !== "sun" && geoProfiles[lodApproachId]?.solid) {
      const appPos = getEntityPosition(lodApproachId, tmpPosA);
      const appR = getEntityRadius(lodApproachId);
      const appDist = camera.position.distanceTo(appPos);
      const appAltR = appDist / Math.max(0.0001, appR);
      surfaceTransition.setBody({ id: lodApproachId, radius: appR, worldPosition: appPos });
      surfaceTransition.update(dt, camera.position, spacecraftState.velScene);
      const tFactor = surfaceTransition.getFactor();
      if (!surface.active && !flight.active) {
        const lodEnterAlt = lowEndMobile ? 1.55 : 2.35;
        const lodExitAlt = lowEndMobile ? 2.4 : 3.4;
        if (appAltR < lodEnterAlt) applySurfaceTargetLod(lodApproachId);
        else if (appAltR > lodExitAlt && surface.lodTargetId === lodApproachId) restoreSurfaceTargetLod();
      }
      const tr = terrainRuntime.get(lodApproachId);
      if (tr?.material && tr.baseDisplacementScale) {
        const reliefRamp = 1 + tFactor * 0.28;
        tr.material.displacementScale = tr.baseDisplacementScale * reliefRamp;
        tr.material.displacementBias = tr.baseDisplacementBias * reliefRamp;
      }
      if (surfaceDetails?.isActive && surfaceDetails.setDetailBlend) {
        const blend = surface.active
          ? THREE.MathUtils.clamp(1.38 - (appAltR - 1.0) * 1.1, 0.22, 1.0)
          : tFactor;
        surfaceDetails.setDetailBlend(blend);
      }
    } else if (!surface.active && surface.lodTargetId) {
      restoreSurfaceTargetLod();
      surfaceTransition.reset();
    }
    updateImmersiveFlight(dt);
    updateCameraClipRange();
    if (runHeavyUpdate) updateLabelReadability();
    if (runHeavyUpdate && navRadar && worldUi.navRadarCanvas && worldUi.navRadarCanvas.offsetParent !== null) {
      const modeKey = spacecraftState.lastTelemetry?.context?.key || "ORBITAL";
      if (surface.active && surface.targetId) {
        const tPos = getEntityPosition(surface.targetId, tmpPosA);
        const dirNow = tmpV7.copy(camera.position).sub(tPos).normalize();
        const { lat, lon } = getGeoFromDirection(dirNow, surface.targetId);
        const lms = getLandmarksForWorld(surface.targetId);
        navRadar.update({
          mode: modeKey,
          title: surface.isGasPlunge ? "خريطة الغلاف" : "خريطة السطح",
          radarData: computeSurfaceRadarBlips({ latDeg: lat, lonDeg: lon, landmarks: lms }),
          headingRad: eva.active ? eva.yaw : 0
        });
      } else if (inInterstellarSector) {
        const destNow = INTERSTELLAR_DESTINATIONS.find((d) => d.id === interstellarEngine.getCurrentId());
        const zeroOrigin = tmpPosA.set(0, 0, 0);
        const starEnts = [{ id: destNow?.id || "star", name: destNow?.nameAr || "Sector", pos: zeroOrigin, color: "#fbbf24" }];
        navRadar.update({
          mode: "INTERSTELLAR",
          title: destNow?.nameAr || "الفضاء السحيق",
          radarData: computeOrbitalRadarBlips({
            centerPos: zeroOrigin,
            cameraPos: camera.position,
            entities: starEnts,
            rangeUnits: Math.max(40, camera.position.length() * 1.4),
            activeId: destNow?.id || "star"
          }),
          headingRad: 0
        });
      } else {
        const sunPosR = getEntityPosition("sun", tmpPosA);
        const activeId = followId || explorerTargetId || selected?.id || "sun";
        const ents = [{ id: "sun", name: "Sun", pos: sunPosR, color: "#fde047" }];
        bodyMap.forEach((bEntry, bId) => {
          ents.push({ id: bId, name: bEntry.def.name, pos: bEntry.mesh.position, color: `#${bEntry.def.color.toString(16).padStart(6, "0")}` });
        });
        const distFromSun = camera.position.distanceTo(sunPosR);
        navRadar.update({
          mode: modeKey,
          title: "رادار النظام",
          radarData: computeOrbitalRadarBlips({
            centerPos: sunPosR,
            cameraPos: camera.position,
            entities: ents,
            rangeUnits: Math.max(45, distFromSun * 1.45),
            activeId
          }),
          headingRad: 0
        });
      }
    }
    if (!mobileLiteMode || runHeavyUpdate) {
      updateStats();
      updateSpaceNavHud();
    }
    if (mobileLiteMode && runHeavyUpdate) {
      syncMobileUiContext();
    }
    updateAdaptiveQuality(dt);
    audioProbe += dt;
    if (audioProbe > adaptiveQuality.audioUpdateInterval) {
      audioProbe = 0;
      updateAudioFromSimulation();
    }
    if (surfaceSky && surfaceSky.isActive) {
      const obsId = surface.targetId;
      const obsMoonDef = moonDefById.get(obsId);
      const parentId = obsMoonDef?.host || null;
      let skyVecCursor = 0;
      let skyQuatCursor = 0;
      const allocSkyVec = () => {
        const v = getSkyScratchVec(skyVecCursor);
        skyVecCursor += 1;
        return v;
      };
      const allocSkyQuat = () => {
        const q = getSkyScratchQuat(skyQuatCursor);
        skyQuatCursor += 1;
        return q;
      };
      const parentPosition = parentId ? getEntityPosition(parentId, allocSkyVec()) : null;
      const surfacePosition = obsId ? getEntityPosition(obsId, allocSkyVec()) : null;
      const surfaceUp = surfacePosition
        ? tmpV8.copy(camera.position).sub(surfacePosition).normalize()
        : null;
      const effSunPos = surface.solarManualActive && surfacePosition
        ? allocSkyVec().copy(surfacePosition).addScaledVector(getEffectiveSurfaceSunDir(obsId, tmpV7), 400)
        : getEntityPosition("sun", allocSkyVec());

      // Build complete list of sky objects with true physical distanceKm & real radiusKm (zero per-frame Vector3 churn)
      const AIRLESS_SKY_IDS = new Set(["moon", "mercury", "phobos", "deimos", "ceres", "vesta", "io", "europa", "ganymede", "callisto", "enceladus", "dione", "rhea", "iapetus", "triton", "pluto"]);
      const skyBodies = [];
      const addSkyCandidate = (candId, candName, candHostId, candOrbitKm, candWorldPos, candTex, colorNum, hasRings = false, tiltRad = 0, candQuat = null) => {
        if (!candId || candId === obsId || !candWorldPos) return;
        const phys = PHYSICAL_DATA_BY_ID[candId];
        const radiusKm = phys?.radiusKm || geoProfiles[candId]?.radiusKm;
        if (!radiusKm) return;
        const tgtHostPos = candHostId ? getEntityPosition(candHostId, allocSkyVec()) : null;
        const distKm = computePhysicalBodyDistanceKm({
          observerId: obsId,
          observerHostId: parentId,
          observerOrbitKm: obsMoonDef?.orbitKm || 0,
          observerPosScene: surfacePosition,
          observerHostPosScene: parentPosition,
          surfaceUp,
          targetId: candId,
          targetHostId: candHostId,
          targetOrbitKm: candOrbitKm || 0,
          targetPosScene: candWorldPos,
          targetHostPosScene: tgtHostPos,
          sceneAu: AU
        });
        skyBodies.push({
          id: candId,
          name: candName,
          worldPosition: candWorldPos,
          radiusKm,
          distanceKm: distKm,
          texture: candTex || null,
          quaternion: candQuat || null,
          isAirless: AIRLESS_SKY_IDS.has(candId),
          earthshine: (obsId === "earth" && candId === "moon") ? 1.0 : 0.0,
          colorCss: `#${(colorNum || 0xdbeafe).toString(16).padStart(6, "0")}`,
          hasRings,
          ringTiltRad: tiltRad
        });
      };

      // Host planet & sibling moons if standing on a moon
      if (parentId && bodyDefById.has(parentId)) {
        const pDef = bodyDefById.get(parentId);
        const pEntry = bodyMap.get(parentId);
        addSkyCandidate(
          parentId,
          pDef.name,
          null,
          0,
          parentPosition ? allocSkyVec().copy(parentPosition) : null,
          pEntry?.mesh?.material?.map || null,
          pDef.color,
          parentId === "saturn" || parentId === "uranus",
          parentId === "uranus" ? 1.45 : -0.32,
          pEntry?.mesh ? pEntry.mesh.getWorldQuaternion(allocSkyQuat()) : null
        );
      }
      // All orbiting moons around either current planet OR sibling host
      moons.forEach((m) => {
        if (m.id === obsId) return;
        if (m.host === obsId || (parentId && m.host === parentId)) {
          const mEntry = moonMap.get(m.id);
          if (mEntry?.mesh) {
            const mTex = mEntry.mesh?.material?.map || moonPhenomenaEngine?.getWorldTexture(m.id) || null;
            addSkyCandidate(m.id, m.name, m.host, m.orbitKm, getMeshWorldPosition(mEntry.mesh, allocSkyVec()), mTex, 0xd8dee9, false, 0, mEntry.mesh.getWorldQuaternion(allocSkyQuat()));
          }
        }
      });
      // Bright sister planets visible in interplanetary sky at true angular diameter
      ["mercury", "venus", "earth", "mars", "jupiter", "saturn"].forEach((pid) => {
        if (pid === obsId || pid === parentId) return;
        const pEntry = bodyMap.get(pid);
        if (pEntry?.mesh) {
          addSkyCandidate(pid, pEntry.def.name, null, 0, getMeshWorldPosition(pEntry.mesh, allocSkyVec()), pEntry.mesh?.material?.map || null, pEntry.def.color, false, 0, pEntry.mesh.getWorldQuaternion(allocSkyQuat()));
        }
      });

      const transitBodies = obsId === "mars"
        ? ["phobos", "deimos"].map((tid) => {
          const tm = moonMap.get(tid);
          return tm?.mesh ? { id: tid, name: tm.def.name, radius: tm.def.r, worldPosition: getMeshWorldPosition(tm.mesh, allocSkyVec()) } : null;
        }).filter(Boolean)
        : [];
      const parentMeshRef = parentId ? bodyMap.get(parentId)?.mesh : null;
      const parentQuat = parentMeshRef ? parentMeshRef.getWorldQuaternion(tmpQ1) : null;
      const parentVis = parentId ? bodyVisualRuntime.get(parentId) : null;
      const parentSkyEntry = parentId ? skyBodies.find((sb) => sb.id === parentId) : null;
      const parentExtra = parentId ? {
        texture: parentMeshRef?.material?.map || null,
        distanceKm: parentSkyEntry?.distanceKm || 0,
        radiusKm: PHYSICAL_DATA_BY_ID[parentId]?.radiusKm || 0,
        cloudMap: parentVis?.cloudMaterial?.alphaMap || null,
        waterMap: parentVis?.oceanMaterial?.alphaMap || null,
        cityMap: parentVis?.cityMaterial?.alphaMap || null,
        cloudOffset: ((parentVis?.cloudMesh?.rotation?.y || 0) / (Math.PI * 2)) % 1
      } : null;
      const skyResult = surfaceSky.update(
        surfaceSunLight.position,
        camera.position,
        parentPosition,
        surfaceUp,
        effSunPos,
        transitBodies,
        skyBodies,
        parentQuat,
        surface.solarEclipseFactor || 0,
        parentExtra
      );
      surface.starVisibility = typeof skyResult === "number" ? skyResult : skyResult.starVisibility;

      if (worldUi.expSkyReadout && typeof skyResult === "object" && (!mobileLiteMode || runHeavyUpdate)) {
        const obsDef = bodyDefById.get(obsId);
        const hostBody = parentId ? bodyDefById.get(parentId) : null;
        const solarDistAu = Number(obsDef?.a || hostBody?.a || 1.0);
        const sunAngDeg = computeSolarAngularDiameterDeg(solarDistAu);
        const sunText = sunAngDeg >= 0.05 ? `${sunAngDeg.toFixed(2)}°` : `${(sunAngDeg * 3600).toFixed(0)}"`;
        const topVisible = (skyResult.visibleSkyBodies || [])
          .slice()
          .sort((a, b) => b.angDeg - a.angDeg)
          .slice(0, 3)
          .map((vb) => `${vb.name} (${vb.angDeg >= 0.1 ? `${vb.angDeg.toFixed(2)}°` : `${(vb.angDeg * 3600).toFixed(0)}"`})`)
          .join(" • ");
        const eclPct = Math.round((skyResult.eclipseFactor || 0) * 100);
        const eclBadge = eclPct >= 10 ? ` | 🌑 <b style="color:#fda4af;">كسوف شمسي ${eclPct}%</b>` : "";
        worldUi.expSkyReadout.hidden = false;
        worldUi.expSkyReadout.innerHTML =
          `🌌 <strong>الأحجام الزاوية الحقيقية في السماء [محسوب]:</strong> قرص الشمس <b>${sunText}</b>` +
          eclBadge +
          (topVisible ? ` | في مجال الرؤية: ${topVisible}` : " | وجّه نظرك للسماء لرصد الكواكب والأقمار");
      }
    }
    const finalStarVis = surface.active ? THREE.MathUtils.clamp(surface.starVisibility, 0, 1) : 1;
    groups.stars.position.copy(camera.position);
    groups.stars.visible = !surface.active || finalStarVis > 0.02;
    starTwinkle.forEach((m, i) => {
      const base = i === 0
        ? 0.88 + Math.sin(now * 0.0014) * 0.09
        : (i === 1
          ? 0.64 + Math.sin(now * 0.0010 + 1.2) * 0.08
          : 0.38 + Math.sin(now * 0.0007 + 0.5) * 0.05);
      m.opacity = THREE.MathUtils.clamp(base * finalStarVis, 0, 1);
    });
    if (surfaceDetails && surfaceDetails.isActive && surface.targetId) {
      const bodyRef = getEntityMeshById(surface.targetId);
      if (bodyRef) {
        const baseR = getEntityRadius(surface.targetId);
        const targetIdNow = surface.targetId;
        const tRuntimeNow = terrainRuntime.get(targetIdNow);
        const bodyWorldPos = getMeshWorldPosition(bodyRef, tmpPosA);
        const bodyWorldQuat = bodyRef.getWorldQuaternion(tmpQ1);
        surfaceDetails.update(
          camera.position,
          bodyWorldPos,
          baseR,
          (dirNorm) => Math.max(-baseR * 0.12, sampleTerrainOffset(targetIdNow, dirNorm)),
          bodyWorldQuat,
          tRuntimeNow?.colorSampler || null,
          surface.envWeights
        );
        surfaceDetails.updatePlumes?.(dt);
      }
    }
    // 3D Orbital Landing Target Beacon Pin on focused solid world
    const beaconTargetId = !surface.active && interstellarEngine.getCurrentId() === "solar_system"
      ? (explorerTargetId || selected?.id || followId || null)
      : null;
    if (beaconTargetId && geoProfiles[beaconTargetId]?.solid) {
      const bMesh = getEntityMeshById(beaconTargetId);
      const bR = getEntityRadius(beaconTargetId);
      const bLandmarks = getLandmarksForWorld(beaconTargetId);
      const bSite = (surface.selectedLandingSiteId && bLandmarks.find((item) => item.id === surface.selectedLandingSiteId))
        || bLandmarks[0];
      if (bMesh && bSite && camera.position.distanceTo(getEntityPosition(beaconTargetId, tmpPosA)) < bR * 18) {
        const localDir = latLonToLocalDir(bSite.latDeg, bSite.lonDeg);
        tmpV1.set(localDir.x, localDir.y, localDir.z).normalize();
        bMesh.getWorldQuaternion(tmpQ1);
        tmpV1.applyQuaternion(tmpQ1).normalize();
        const bPos = getEntityPosition(beaconTargetId, tmpPosA);
        const tOff = sampleTerrainOffset(beaconTargetId, tmpV1);
        landingBeaconGroup.visible = true;
        landingBeaconGroup.position.copy(bPos).addScaledVector(tmpV1, bR + tOff);
        landingBeaconGroup.quaternion.setFromUnitVectors(tmpV2.set(0, 1, 0), tmpV1);
        const bScale = Math.max(0.18, bR * 0.65);
        landingBeaconGroup.scale.setScalar(bScale);
        const pulse = 0.85 + 0.35 * Math.sin(now * 0.006);
        beaconRing.scale.set(pulse, pulse, 1);
        beaconRingMat.opacity = 0.45 + 0.45 * Math.cos(now * 0.006);
      } else {
        landingBeaconGroup.visible = false;
      }
    } else {
      landingBeaconGroup.visible = false;
    }
    updateSpectrometerLaser(dt);
    // Update Orbit & Surface Sandbox Extras (Probes, Light Ping, Slingshot Gravity Wells, Solar Outpost, Telescope FOV)
    const sunWorldNow = getEntityPosition("sun", tmpPosB);
    const earthWorldNow = getEntityPosition("earth", tmpPosC);
    if (!mobileLiteMode || runHeavyUpdate) {
      sandboxExtras.updateHistoricProbes(getSimDaysTt(), sunWorldNow, earthWorldNow);
    }
    sandboxExtras.updateLightPing(dt);
    if (sandboxExtras.isSlingshotActive?.()) {
      if (gravityWellsCache.length === 0) {
        gravityWellsCache.push({ id: "sun", nameAr: "الشمس", pos: new THREE.Vector3(), radius: 5.2, mu: 4800 });
        bodyMap.forEach((bEntry, bId) => {
          const massMul = bId === "jupiter" ? 680 : (bId === "saturn" ? 260 : (bId === "uranus" || bId === "neptune" ? 95 : 22));
          gravityWellsCache.push({ id: bId, nameAr: bEntry.def.name, pos: new THREE.Vector3(), radius: bEntry.def.r, mu: massMul });
        });
      }
      for (let gi = 0; gi < gravityWellsCache.length; gi += 1) {
        const gw = gravityWellsCache[gi];
        getEntityPosition(gw.id, gw.pos);
      }
      const slingText = sandboxExtras.updateSlingshotProbe(dt, gravityWellsCache);
      if (slingText && worldUi.sandboxLiveStatus && runHeavyUpdate) {
        worldUi.sandboxLiveStatus.textContent = slingText;
      }
    }
    if (surface.active && surface.targetId) {
      const outBodyPos = getEntityPosition(surface.targetId, tmpPosA);
      const outR = getEntityRadius(surface.targetId);
      const outSunDir = tmpV5.copy(sunWorldNow).sub(outBodyPos).normalize();
      const outCli = getCurrentClimate(surface.targetId);
      const outTrans = outCli.pressureBar > 50 ? 0.08 : (surface.targetId === "titan" ? 0.12 : (surface.targetId === "mars" ? 0.82 : 1.0));
      sandboxExtras.updateSolarOutpost({
        planetCenter: outBodyPos,
        unitScale: Math.max(0.002, outR * 0.0042),
        sunDir: outSunDir,
        solarFluxWm2: spacecraftState.lastTelemetry?.solarFluxWm2 ?? 589,
        atmoTrans: outTrans
      });
    }
    const teleZoom = sandboxExtras.getTelescopeZoom();
    if (teleZoom > 1 && !photoModeActive) {
      const desiredFov = Math.max(0.65, DEFAULT_CAMERA_FOV / teleZoom);
      if (Math.abs(camera.fov - desiredFov) > 0.03) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 8);
        camera.updateProjectionMatrix();
      }
    }
    interstellarEngine.update(dt);
    renderSingleFrameSync(dt);
    updateDevPerfPanel(now, step);
  }

  function renderSingleFrameSync(dt = 0.016) {
    if (postProcessor?.isEnabled() && !mobileLiteMode && adaptiveQuality.tier === "high" && !surface.active) {
      postProcessor.render(dt);
    } else {
      renderer.render(scene, camera);
    }
  }

  async function init() {
    refreshMissionHud([]);
    syncTouchUiMode();
    const startupTier = adaptiveQuality.mobileHint
      ? (ultraLowEndMobile ? "eco" : (lowEndMobile ? "balanced" : "balanced"))
      : (isBudgetPc ? "balanced" : "high");
    applyAdaptiveTier(startupTier);
    applyRendererQualityFromSettings();
    if (postProcessor && !mobileLiteMode && !isBudgetPc && startupTier === "high") {
      postProcessor.init({ strength: 0.22, radius: 0.2, threshold: 0.96 });
    }
    applyGlobalAudioSettingsToUi();
    resize();
    restoreUiDensity();
    applyMobileStartupProfile();
    restoreEphemerisPreset();
    restoreTerrainDetailPreset();
    if (lowEndMobile) setTerrainDetailPreset("balanced", false);
    updateTimeScaleTag();
    updateFlightComputerUi();
    setValidationStatus("الحالة: جاهز");
    if (mobilePerfGuard.emergency) setValidationStatus("وضع الأمان للهاتف: مفعل", true);
    ui.validationCheckpointSelect.value = "j2000";
    ui.floatingOriginEnable.checked = settings.floatingOrigin;
    bindUi();
    setSpaceNavEnabled(false);
    if (mobileLiteMode) {
      document.querySelectorAll("details.mobile-sub-details").forEach((det) => det.removeAttribute("open"));
      syncMobileUiContext();
    }
    setImmersiveMode(!immersiveRestrictedMobile && !mobileLiteMode, { allowFullscreen: false });
    armAudioUnlock();
    populateFocusList();
    setCameraState();
    updateInfo(null);
    updateClimateLabels();
    updateSurfaceAltitudeLabel();
    updateLandingRealismUi();
    updateTerrainDetailUi();
    applyHandedness("right");
    updateTouchSensitivityLabel();
    setSurfaceButtonsState();
    setWalkStatus("المشي السطحي: متوقف");
    setSkyStatus("سماء السطح: وضع المدار");
    updateExplorerInfo("sun");
    renderScienceSources("sun");
    setAudioStatus(ui.audioEnable.checked ? "جاهز للصوت - اضغط أي مكان" : "الصوت متوقف من الإعدادات");
    ui.speedValue.textContent = "1.0x";

    const sceneBoot = buildScene();
    setTerrainDetailPreset(terrainDetailPreset, false);
    applyAdaptiveTier(adaptiveQuality.tier);
    updateSceneVisibility();
    consumeOrbitCommandFromStorage();
    const urlTime = queryParams.get("time");
    if (urlTime) {
      const parsedDate = new Date(urlTime);
      if (!Number.isNaN(parsedDate.getTime())) {
        simClock.setUtcJd(toJulianDateUtc(parsedDate.toISOString()));
        updateTimeScaleTag();
      }
    }
    const urlTarget = queryParams.get("target") || queryParams.get("focus");
    const urlTour = queryParams.get("tour");
    if (urlTarget && getEntityById(urlTarget)) {
      followTarget(urlTarget);
    }
    if (urlTour) {
      launchShowcaseTour(urlTour);
    }
    const texPriorityId = urlTarget || (urlTour === "apollo" ? "earth" : (urlTour === "enceladus" ? "saturn" : (urlTour || "earth")));
    applyZoom(Number(ui.zoomRange.value || 1));

    // Dismiss loading screen immediately so user enters the live 3D universe without waiting
    document.body.classList.remove("is-loading");
    const loadingEl = document.getElementById("orbitLoading");
    if (loadingEl) {
      loadingEl.classList.add("is-hidden");
      setTimeout(() => loadingEl.remove(), 220);
    }

    frameScheduler.start((now, step) => tick(now, step));
    requestAnimationFrame(() => {
      if (mobileLiteMode) {
        runProgressiveSceneStages().then(() => {
          hydrateSceneTexturesProgressive(sceneBoot?.textureQueue || [], texPriorityId);
        });
      } else {
        setTimeout(() => createSpaceEnvironmentReflection(THREE, renderer, scene), 120);
        hydrateSceneTexturesProgressive(sceneBoot?.textureQueue || [], texPriorityId);
      }
    });
  }

  init();
})();
