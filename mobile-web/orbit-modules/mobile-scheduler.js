/**
 * Mobile Frame Scheduler & Hardware Capability Detection (Phase 5)
 *
 * Isolates:
 * 1) Hardware-based mobile / Galaxy F13 detection (without relying solely on UA or viewport width)
 * 2) Target-FPS mobile render scheduling (30 FPS on low-end mobile, uncapped on Desktop)
 * 3) Elapsed simulation time decoupled from rendered frame frequency
 * 4) True visibility suspension & safe resumption
 */

export function detectMobileDeviceProfile({
  userAgent = "",
  search = "",
  coarsePointer = false,
  hasTouchStart = false,
  isNativeApp = false,
  hardwareConcurrency = 4,
  deviceMemory = 0,
  screenWidth = 0,
  screenHeight = 0,
  devicePixelRatio = 1,
  gpuRenderer = ""
} = {}) {
  const ua = String(userAgent || "");
  const params = new URLSearchParams(String(search || ""));
  const profileParam = params.get("profile");

  const isMobileOsUa = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua);
  const isTouchLikeDevice = !!coarsePointer || (!!hasTouchStart && isMobileOsUa);

  const forceSafeMobileProfile = (
    params.get("safe") === "1"
    || params.get("safe") === "true"
    || profileParam === "safe"
  );
  const forceMobileProfile = (
    profileParam === "mobile"
    || profileParam === "phone"
    || profileParam === "lite"
    || params.get("mobile") === "1"
  );

  const mobileLiteMode = !!(forceMobileProfile || isNativeApp || isTouchLikeDevice);
  const cpuCores = Math.max(1, Number(hardwareConcurrency || 4));
  const ramGb = Math.max(0, Number(deviceMemory || 0));
  const minCssDim = Math.min(Number(screenWidth || 0), Number(screenHeight || 0));
  const maxPhysDim = Math.max(Number(screenWidth || 0), Number(screenHeight || 0)) * Number(devicePixelRatio || 1);

  const isGalaxyF13Ua = /SM-E135/i.test(ua) || /Galaxy\s*F13/i.test(ua);
  const isBudgetMobileGpu = /Mali-G5[0-6]|Mali-T\d+|Mali-4|Adreno\s*\(TM\)\s*(?:[34]\d\d|5[0-3]\d|60[0-9]|61[0-5])|PowerVR|IMG\b|Xclipse\s*5[0-3]\d|SwiftShader/i.test(String(gpuRenderer || ""));
  const isMidMobileGpu = /Mali-G57|Mali-G6[0-8]|Adreno\s*\(TM\)\s*(?:540|61[6-9]|6[2-9]\d)/i.test(String(gpuRenderer || ""));

  // Hardware-signal heuristic for Galaxy F13-class budget phones even under Android Chrome UA reduction:
  // Exynos 850 ships 8x Cortex-A55 cores, Mali-G52 MP1, ~4GB RAM, ~1080x2408 physical (~412x915 CSS @ 2.25-2.625 DPR).
  const isBudgetAndroidHardware = mobileLiteMode && /Android/i.test(ua) && (
    (ramGb > 0 && ramGb <= 4 && cpuCores <= 8)
    || (ramGb === 0 && (cpuCores <= 6 || (minCssDim > 0 && minCssDim <= 380 && maxPhysDim <= 2200)))
  );
  // Browsers hiding navigator.deviceMemory (e.g. Firefox Android / Privacy browsers) on >=8-core Android shouldn't be crushed into 30 FPS low-end.
  const isUnknownRamAndroidMid = mobileLiteMode && ramGb === 0 && !/iPhone|iPad|Macintosh/i.test(ua) && !isBudgetAndroidHardware && !isBudgetMobileGpu;
  const isGalaxyF13 = isGalaxyF13Ua || (!isGalaxyF13Ua && isBudgetMobileGpu && ramGb > 0 && ramGb <= 4);

  const lowEndMobile = !!(
    mobileLiteMode
    && (
      (ramGb > 0 && ramGb <= 4)
      || isBudgetMobileGpu
      || isBudgetAndroidHardware
      || cpuCores <= 6
      || isGalaxyF13
      || forceSafeMobileProfile
    )
  );

  const ultraLowEndMobile = !!(
    lowEndMobile
    && (
      (ramGb > 0 && ramGb <= 3)
      || cpuCores <= 4
      || forceSafeMobileProfile
    )
  );

  const midRangeMobile = !!(
    mobileLiteMode
    && !lowEndMobile
    && (
      isMidMobileGpu
      || (ramGb > 4 && ramGb <= 6)
      || isUnknownRamAndroidMid
    )
  );
  const flagshipMobile = !!(mobileLiteMode && !lowEndMobile && !midRangeMobile);
  const mobileTier = !mobileLiteMode
    ? "desktop"
    : (lowEndMobile ? "low" : (midRangeMobile ? "mid" : "flagship"));

  const explicitFps = Number(params.get("fps") || 0);
  let targetFps = 0; // 0 = native uncapped rAF (Desktop & flagship devices)
  if (mobileLiteMode) {
    if (explicitFps === 30 || explicitFps === 45 || explicitFps === 60) {
      targetFps = explicitFps;
    } else if (lowEndMobile || isGalaxyF13 || forceSafeMobileProfile) {
      targetFps = 30;
    } else if (midRangeMobile) {
      targetFps = 45;
    }
  }

  return {
    isTouchLikeDevice,
    isMobileOsUa,
    forceMobileProfile,
    forceSafeMobileProfile,
    mobileLiteMode,
    lowEndMobile,
    ultraLowEndMobile,
    midRangeMobile,
    flagshipMobile,
    mobileTier,
    isGalaxyF13,
    isBudgetMobileGpu,
    isMidMobileGpu,
    isBudgetAndroidHardware,
    cpuCores,
    ramGb,
    targetFps
  };
}

export function createMobileFrameScheduler({
  targetFps = 0,
  maxDtSec = 0.25,
  requestFrame = (cb) => requestAnimationFrame(cb),
  cancelFrame = (id) => cancelAnimationFrame(id),
  nowFn = () => performance.now()
} = {}) {
  let currentTargetFps = Math.max(0, Number(targetFps) || 0);
  let suspended = false;
  let rafHandle = 0;
  let onRenderCallback = null;

  let initialized = false;
  let lastRenderMs = 0;
  let frameTimeMs = 16.67;
  let avgFps = 60;
  let instantFps = 60;
  let fpsWindowStartMs = 0;
  let fpsWindowCount = 0;
  let renderedCount = 0;
  let skippedCount = 0;

  const setTargetFps = (fps) => {
    currentTargetFps = Math.max(0, Number(fps) || 0);
  };

  const evaluateFrame = (now) => {
    if (suspended) {
      return { shouldRender: false, dtSim: 0, frameTimeMs, instantFps, avgFps };
    }
    if (!initialized) {
      initialized = true;
      lastRenderMs = now;
      fpsWindowStartMs = now;
      fpsWindowCount = 0;
    }
    const elapsedMs = Math.max(0, now - lastRenderMs);
    if (currentTargetFps > 0 && renderedCount > 0) {
      const targetIntervalMs = 1000 / currentTargetFps;
      // 8% jitter tolerance prevents a 60Hz VSync arriving at 32.8ms from dropping to 20 FPS.
      if (elapsedMs < targetIntervalMs * 0.92) {
        skippedCount += 1;
        return { shouldRender: false, dtSim: 0, frameTimeMs, instantFps, avgFps };
      }
    }

    lastRenderMs = now;
    renderedCount += 1;
    const clampedElapsedMs = renderedCount === 1 && elapsedMs === 0 ? 16.67 : elapsedMs;
    const dtSim = Math.min(clampedElapsedMs / 1000, maxDtSec);

    if (clampedElapsedMs > 0) {
      frameTimeMs = frameTimeMs * 0.8 + clampedElapsedMs * 0.2;
      instantFps = Math.min(240, 1000 / Math.max(1, clampedElapsedMs));
    }

    fpsWindowCount += 1;
    const windowElapsed = now - fpsWindowStartMs;
    if (windowElapsed >= 450) {
      avgFps = (fpsWindowCount * 1000) / Math.max(1, windowElapsed);
      fpsWindowStartMs = now;
      fpsWindowCount = 0;
    }

    return { shouldRender: true, dtSim, frameTimeMs, instantFps, avgFps };
  };

  const scheduleNext = () => {
    if (suspended || !onRenderCallback || rafHandle) return;
    rafHandle = requestFrame((now) => {
      rafHandle = 0;
      if (suspended) return;
      const step = evaluateFrame(now);
      if (step.shouldRender) {
        onRenderCallback(now, step);
      }
      scheduleNext();
    });
  };

  const start = (renderCb) => {
    onRenderCallback = renderCb;
    suspended = false;
    initialized = false;
    renderedCount = 0;
    skippedCount = 0;
    lastRenderMs = nowFn();
    fpsWindowStartMs = lastRenderMs;
    scheduleNext();
  };

  const suspend = () => {
    suspended = true;
    if (rafHandle) {
      cancelFrame(rafHandle);
      rafHandle = 0;
    }
  };

  const resume = (now = nowFn()) => {
    if (!suspended) return;
    suspended = false;
    lastRenderMs = now;
    fpsWindowStartMs = now;
    fpsWindowCount = 0;
    scheduleNext();
  };

  return {
    setTargetFps,
    getTargetFps: () => currentTargetFps,
    evaluateFrame,
    start,
    suspend,
    resume,
    isSuspended: () => suspended,
    getStats: () => ({
      targetFps: currentTargetFps,
      frameTimeMs,
      instantFps,
      avgFps,
      renderedCount,
      skippedCount,
      suspended
    })
  };
}
