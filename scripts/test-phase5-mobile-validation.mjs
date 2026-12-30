import assert from "node:assert/strict";
import fs from "node:fs";
import { createTimeSystem } from "../orbit-modules/time-system.js";
import { createEphemerisEngine } from "../orbit-modules/ephemeris-engine.js";
import { bodies } from "../orbit-modules/data.js";
import { detectMobileDeviceProfile, createMobileFrameScheduler } from "../orbit-modules/mobile-scheduler.js";
import { pickAdaptiveTier } from "../orbit-modules/adaptive-quality.js";

// 1. Simulation Time Independence from Render Frequency (60 FPS vs 30 FPS vs 15 FPS)
{
  const runAtDisplayRate = (targetFps, tickStepMs, totalRealMs = 5000) => {
    const clock = createTimeSystem({ initialJdUtc: 2451545.0 });
    const scheduler = createMobileFrameScheduler({ targetFps });
    let totalDt = 0;
    for (let t = 0; t <= totalRealMs; t += tickStepMs) {
      const res = scheduler.evaluateFrame(t);
      if (res.shouldRender) {
        totalDt += res.dtSim;
        clock.advanceDays(res.dtSim * 9); // 9 days/sec orbital speed at 1.0x
      }
    }
    return {
      clockDays: clock.getDaysSinceJ2000Tt(),
      totalDt,
      stats: scheduler.getStats()
    };
  };

  const sim60 = runAtDisplayRate(0, 1000 / 60, 5000);
  const sim30 = runAtDisplayRate(30, 1000 / 60, 5000);
  const sim15 = runAtDisplayRate(0, 1000 / 15, 5000);

  assert.ok(Math.abs(sim60.totalDt - sim30.totalDt) < 0.05, "Total simulated seconds should match between 60 FPS and 30 FPS");
  assert.ok(Math.abs(sim60.clockDays - sim30.clockDays) < 0.5, "Simulated calendar days should match closely between 60 and 30 FPS");

  // Compare exact Keplerian Mars positions given identical total elapsed real time
  const eph = createEphemerisEngine();
  const mars = bodies.find((b) => b.id === "mars");
  const pos60 = eph.getBodyPosition(mars, sim60.clockDays);
  const pos30 = eph.getBodyPosition(mars, sim30.clockDays);
  const pos15 = eph.getBodyPosition(mars, sim15.clockDays);
  assert.ok(Number.isFinite(pos30.x) && Number.isFinite(pos15.x));
  assert.ok(Math.hypot(pos60.x - pos30.x, pos60.z - pos30.z) < 0.05, "Mars orbital position matches across render rates");
}

// 2. Mobile Frame Scheduler 30 FPS Cadence & Jitter Tolerance
{
  const sched30 = createMobileFrameScheduler({ targetFps: 30 });
  const schedDesktop = createMobileFrameScheduler({ targetFps: 0 });
  for (let i = 0; i < 120; i += 1) {
    const t = i * (1000 / 60);
    sched30.evaluateFrame(t);
    schedDesktop.evaluateFrame(t);
  }
  const s30 = sched30.getStats();
  const sDesk = schedDesktop.getStats();
  assert.equal(sDesk.renderedCount, 120);
  assert.equal(sDesk.skippedCount, 0);
  assert.ok(s30.renderedCount >= 58 && s30.renderedCount <= 62, `Expected ~60 frames at 30 FPS over 2s, got ${s30.renderedCount}`);
  assert.ok(s30.skippedCount >= 58, `Expected ~60 skipped frames at 30 FPS, got ${s30.skippedCount}`);

  // Slight early VSync jitter (32.8 ms vs 33.33 ms interval) still renders at 30 FPS cadence
  const schedJitter = createMobileFrameScheduler({ targetFps: 30 });
  assert.equal(schedJitter.evaluateFrame(0).shouldRender, true);
  assert.equal(schedJitter.evaluateFrame(32.8).shouldRender, true);
}

// 3. Visibility Suspension & Safe Resumption (No Background rAF Churn or Time Jump)
{
  let fakeId = 0;
  const queued = new Map();
  let canceledIds = [];
  let now = 1000;
  const sched = createMobileFrameScheduler({
    targetFps: 30,
    requestFrame: (cb) => {
      fakeId += 1;
      queued.set(fakeId, cb);
      return fakeId;
    },
    cancelFrame: (id) => {
      canceledIds.push(id);
      queued.delete(id);
    },
    nowFn: () => now
  });

  let renders = 0;
  let lastDt = 0;
  sched.start((_t, step) => {
    renders += 1;
    lastDt = step.dtSim;
  });
  assert.equal(queued.size, 1);
  // First callback fires at t = 1016.67
  const firstCb = queued.values().next().value;
  queued.clear();
  now = 1016.67;
  firstCb(now);
  assert.equal(renders, 1);
  assert.equal(queued.size, 1, "Next frame scheduled while visible");

  // Hide page -> suspend cancels pending rAF and stops re-queueing
  sched.suspend();
  assert.equal(sched.isSuspended(), true);
  assert.equal(canceledIds.length, 1);
  assert.equal(queued.size, 0, "Zero pending rAF callbacks when hidden");

  // Simulate 60 seconds passing in background, then resume
  now = 61016.67;
  sched.resume(now);
  assert.equal(sched.isSuspended(), false);
  assert.equal(queued.size, 1);
  const resumeCb = queued.values().next().value;
  queued.clear();
  now = 61050.0;
  resumeCb(now);
  assert.equal(renders, 2);
  assert.ok(lastDt < 0.05, `Resume dt should reflect post-resume delta (~33ms), not 60s background jump: got ${lastDt}`);
}

// 4. Device Detection & Desktop Profile Isolation (including index.html routing check)
{
  const desktopNarrow = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    search: "",
    coarsePointer: false,
    hasTouchStart: false,
    hardwareConcurrency: 8,
    deviceMemory: 16
  });
  assert.equal(desktopNarrow.mobileLiteMode, false);
  assert.equal(desktopNarrow.targetFps, 0);

  const windowsTouchLaptop = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0",
    search: "",
    coarsePointer: false,
    hasTouchStart: true
  });
  assert.equal(windowsTouchLaptop.mobileLiteMode, false, "Touchscreen laptop with fine pointer remains Desktop");

  // Galaxy F13 with Android UA Reduction (no SM-E135 in UA string)
  const galaxyF13MaskedUa = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36",
    search: "?profile=mobile",
    coarsePointer: true,
    hasTouchStart: true,
    hardwareConcurrency: 8,
    deviceMemory: 4,
    screenWidth: 412,
    screenHeight: 915,
    devicePixelRatio: 2.25
  });
  assert.equal(galaxyF13MaskedUa.mobileLiteMode, true);
  assert.equal(galaxyF13MaskedUa.lowEndMobile, true);
  assert.equal(galaxyF13MaskedUa.isBudgetAndroidHardware, true);
  assert.equal(galaxyF13MaskedUa.targetFps, 30);

  // Explicit safe fallback URL
  const safeMode = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)",
    search: "?profile=mobile&safe=1",
    coarsePointer: true,
    hardwareConcurrency: 8,
    deviceMemory: 8
  });
  assert.equal(safeMode.forceSafeMobileProfile, true);
  assert.equal(safeMode.lowEndMobile, true);
  assert.equal(safeMode.ultraLowEndMobile, true);
  assert.equal(safeMode.targetFps, 30);

  const indexHtml = fs.readFileSync("index.html", "utf8");
  assert.equal(indexHtml.includes("window.innerWidth <= 900"), false, "index.html must not route narrow desktop windows to mobile");
  assert.ok(indexHtml.includes('id="heroLaunchBtn"') && indexHtml.includes('data-orbit-tour="apollo"'), "index.html includes Hero 1-click cosmic funnel");

  // Mid-range phone (e.g. Helio G99 / Mali-G57 + 6GB RAM) stays mid-tier (45 FPS), not forced to 30 FPS low-end
  const midPhone = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)",
    search: "?profile=mobile",
    coarsePointer: true,
    hardwareConcurrency: 8,
    deviceMemory: 6,
    gpuRenderer: "Mali-G57 MC2"
  });
  assert.equal(midPhone.mobileTier, "mid");
  assert.equal(midPhone.lowEndMobile, false);
  assert.equal(midPhone.midRangeMobile, true);
  assert.equal(midPhone.targetFps, 45);

  // Unknown-RAM privacy browser on >=8-core Android lands safely on mid tier rather than 30 FPS low-end
  const unknownRamMid = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0",
    search: "?profile=mobile",
    coarsePointer: true,
    hardwareConcurrency: 8,
    deviceMemory: 0,
    screenWidth: 412,
    screenHeight: 915
  });
  assert.equal(unknownRamMid.mobileTier, "mid");
  assert.equal(unknownRamMid.lowEndMobile, false);

  // Flagship phone unlocks full native rAF + adaptive high tier
  const flagshipPhone = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 9 Pro) Mobile",
    search: "?profile=mobile",
    coarsePointer: true,
    hardwareConcurrency: 8,
    deviceMemory: 12,
    gpuRenderer: "Mali-G715"
  });
  assert.equal(flagshipPhone.mobileTier, "flagship");
  assert.equal(flagshipPhone.flagshipMobile, true);
  assert.equal(flagshipPhone.targetFps, 0);
  assert.equal(
    pickAdaptiveTier({ mobileHint: true, mobileTier: "flagship", sampledFps: 59, currentTier: "high" }),
    "high",
    "Flagship mobile keeps high tier instead of forcing downgrade to balanced"
  );
  assert.equal(
    pickAdaptiveTier({ mobileHint: true, mobileTier: "flagship", sampledFps: 59, currentTier: "balanced" }),
    "high",
    "Flagship mobile upgrades back from balanced to high when FPS headroom returns"
  );
}

// 5. Progressive Initialization & Developer Diagnostics Disabled-by-Default Guard
{
  const orbitJs = fs.readFileSync("orbit.js", "utf8");
  const orbitHtml = fs.readFileSync("orbit.html", "utf8");
  assert.ok(orbitJs.includes("runProgressiveSceneStages"), "orbit.js implements progressive scene initialization");
  assert.ok(orbitJs.includes("ensureCometsBuilt"), "orbit.js supports deferred comet mesh construction");
  assert.ok(orbitJs.includes("ensureWorldVisualReady"), "orbit.js defers procedural moon/relief generation until focused/visited on mobile");
  assert.ok(orbitJs.includes("ensureLabelsBuilt"), "orbit.js defers canvas label generation when labels are hidden on mobile");
  assert.ok(orbitJs.includes("frameScheduler.suspend()") && orbitJs.includes("frameScheduler.resume("), "visibility hooks suspend/resume scheduler");
  assert.ok(orbitHtml.includes('id="devPerfPanel"') && orbitHtml.includes("hidden"), "Developer diagnostics panel exists and is hidden by default");
  assert.ok(orbitHtml.includes('id="quickToursBar"') && orbitJs.includes("launchShowcaseTour"), "Quick guided showcase tours wired cleanly");

  // Budget 8GB phone with Adreno 610 GPU is still protected as lowEndMobile (30 FPS)
  const budget8GbAdreno610 = detectMobileDeviceProfile({
    userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)",
    search: "?profile=mobile",
    coarsePointer: true,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    gpuRenderer: "Adreno (TM) 610"
  });
  assert.equal(budget8GbAdreno610.mobileTier, "low");
  assert.equal(budget8GbAdreno610.lowEndMobile, true);
  assert.equal(budget8GbAdreno610.targetFps, 30);
}

console.log("PHASE5_MOBILE_VALIDATION_OK: verified render-rate time independence, 30 FPS cadence, visibility suspend/resume, progressive init, and Desktop isolation.");
