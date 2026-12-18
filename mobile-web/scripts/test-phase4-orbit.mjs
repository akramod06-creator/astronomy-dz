import assert from "node:assert/strict";
import {
  GIANT_ATMOSPHERE_PROFILES,
  altitudeRatioToDepthKm,
  computeZonalWindKmh,
  sampleContinuousAtmosphere
} from "../orbit-modules/atmospheric-engine.js";
import { getWorldSurvivalSnapshot } from "../orbit-modules/world-immersion.js";

// 1. All 4 giant planets have independent atmospheric profiles
for (const id of ["jupiter", "saturn", "uranus", "neptune"]) {
  assert.ok(GIANT_ATMOSPHERE_PROFILES[id], `Profile missing for ${id}`);
  assert.ok(GIANT_ATMOSPHERE_PROFILES[id].knots.length >= 5, `Insufficient depth knots for ${id}`);
}

// 2. Continuous Jovian descent spline: pressure & density increase smoothly, light drops, crush damage triggers deep
const jTop = sampleContinuousAtmosphere({ id: "jupiter", depthKm: 120, latDeg: 0 });
const jCloud = sampleContinuousAtmosphere({ id: "jupiter", depthKm: 0, latDeg: 0 });
const jMid = sampleContinuousAtmosphere({ id: "jupiter", depthKm: -100, latDeg: 0 });
const jDeep = sampleContinuousAtmosphere({ id: "jupiter", depthKm: -260, latDeg: 0 });
assert.ok(jTop.pressureBar < jCloud.pressureBar && jCloud.pressureBar < jMid.pressureBar && jMid.pressureBar < jDeep.pressureBar);
assert.ok(jTop.densityKgM3 < jCloud.densityKgM3 && jCloud.densityKgM3 < jMid.densityKgM3 && jMid.densityKgM3 < jDeep.densityKgM3);
assert.ok(jTop.lightTransmission > jCloud.lightTransmission && jCloud.lightTransmission > jDeep.lightTransmission);
assert.equal(jTop.damagePerSec, 0);
assert.ok(jDeep.damagePerSec > 2.0, `Expected high crush damage deep in Jupiter, got ${jDeep.damagePerSec}`);

// 3. Planet-specific independent zonal winds (Jupiter GRS vs Saturn Polar Hexagon vs Neptune)
const jGrsWind = computeZonalWindKmh("jupiter", -22, 500);
const jQuietWind = computeZonalWindKmh("jupiter", -45, 500);
assert.ok(jGrsWind > jQuietWind, "Jupiter GRS collar must intensify zonal wind near -22 deg");

const sHexWind = computeZonalWindKmh("saturn", 78, 1200);
const sMidWind = computeZonalWindKmh("saturn", 55, 1200);
assert.ok(sHexWind > sMidWind, "Saturn North Polar Hexagon jet must peak near +78 deg");

const uTemp = sampleContinuousAtmosphere({ id: "uranus", depthKm: 0, latDeg: 0 }).tempC;
const nWind = sampleContinuousAtmosphere({ id: "neptune", depthKm: -90, latDeg: 0 }).windKmh;
assert.ok(uTemp < -185, `Uranus 1-bar should be cryogenic (< -185C), got ${uTemp}`);
assert.ok(nWind > 1600, `Neptune wind jet should be extreme (>1600 km/h), got ${nWind}`);

// 4. World Survival continuous altitude binding
const shallowSnap = getWorldSurvivalSnapshot({ id: "jupiter", climate: { tempOffset: 0, pressureScale: 1, windScale: 1 }, gravity: 24.79, altMul: 1.18, latDeg: -22 });
const deepSnap = getWorldSurvivalSnapshot({ id: "jupiter", climate: { tempOffset: 0, pressureScale: 1, windScale: 1 }, gravity: 24.79, altMul: 1.05, latDeg: -22 });
assert.ok(deepSnap.pressureBar > shallowSnap.pressureBar * 10);
assert.ok(deepSnap.tempC > shallowSnap.tempC);
assert.ok(altitudeRatioToDepthKm("jupiter", 1.03) <= -240);

console.log("PHASE4_TESTS_OK: verified continuous giant-planet atmospheric splines, zonal jets, optical extinction, and structural damage.");
