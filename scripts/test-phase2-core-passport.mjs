import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { classifyDevice } = require("../shared/device-capability.js");
const astroCore = require("../shared/astronomy-core.js");
const passport = require("../shared/explorer-passport.js");

// 1. 4-Tier Device Capability Verification
{
  const lowMobile = classifyDevice({
    userAgent: "Mozilla/5.0 (Linux; Android 12; SM-E135F) Mobile",
    coarsePointer: true,
    hasTouchStart: true,
    hardwareConcurrency: 8,
    deviceMemory: 4,
    gpuRenderer: "Mali-G52"
  });
  assert.equal(lowMobile.tier, "mobile-low");
  assert.equal(lowMobile.targetFps, 30);
  assert.equal(lowMobile.textureTier, "mobile");

  const flagshipMobile = classifyDevice({
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) Mobile",
    coarsePointer: true,
    hasTouchStart: true,
    hardwareConcurrency: 8,
    deviceMemory: 12,
    gpuRenderer: "Mali-G715"
  });
  assert.equal(flagshipMobile.tier, "mobile-flagship");
  assert.equal(flagshipMobile.targetFps, 60);
  assert.equal(flagshipMobile.textureTier, "medium");

  const budgetPc = classifyDevice({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    coarsePointer: false,
    hardwareConcurrency: 4,
    deviceMemory: 4,
    gpuRenderer: "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)"
  });
  assert.equal(budgetPc.tier, "pc-budget");
  assert.equal(budgetPc.textureTier, "medium");
  assert.equal(budgetPc.enablePostProcess, false);

  const highPc = classifyDevice({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    coarsePointer: false,
    hardwareConcurrency: 12,
    deviceMemory: 16,
    gpuRenderer: "ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11)"
  });
  assert.equal(highPc.tier, "pc-high");
  assert.equal(highPc.textureTier, "hd");
  assert.equal(highPc.enablePostProcess, true);
  assert.equal(highPc.maxStars, 14000);
}

// 2. Shared Astronomy Core Verification
{
  const jdJ2000 = astroCore.dateToJd(new Date("2000-01-01T12:00:00Z"));
  assert.ok(Math.abs(jdJ2000 - 2451545.0) < 1e-6);
  const hor = astroCore.equatorialToHorizontal(101.287, -16.716, 36.7538, 3.0588, jdJ2000);
  assert.ok(Number.isFinite(hor.altDeg) && hor.azDeg >= 0 && hor.azDeg < 360);
  assert.equal(astroCore.compassDirAr(0), "شمال");
  assert.equal(astroCore.compassDirAr(90), "شرق");
}

// 3. Unified Explorer Passport Verification (Mock localStorage)
{
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };
  mem.set("adz_planets_progress_v2", JSON.stringify({ visited: ["jupiter"] }));
  mem.set("adz_quran_contemplation_v2", JSON.stringify({ done: ["q_moon_cradle"] }));
  mem.set("adz_astrophysics_lab_v2", JSON.stringify({ xp: 25, missions: { case_scale: true } }));
  passport.recordModuleVisit("orbit");
  passport.recordWorldVisit("mars");
  passport.recordMission("lab:scale_quest", 40);
  passport.logObservation({ target: "Jupiter", lat: 36.75, lon: 3.05 });
  const state = passport.load();
  assert.ok(state.xp >= 120);
  assert.ok(state.visitedWorlds.includes("mars") && state.visitedWorlds.includes("jupiter"));
  assert.ok(state.completedMissions.includes("quran:q_moon_cradle") && state.completedMissions.includes("lab:case_scale"));
  assert.equal(state.observations.length, 1);
  const exported = passport.exportJson();
  mem.clear();
  const reimported = passport.importJson(exported);
  assert.equal(reimported.xp, state.xp);
  delete globalThis.localStorage;
}

console.log("PHASE2_CORE_PASSPORT_OK: verified 4-tier device classifier, astronomy core, and unified explorer passport.");
