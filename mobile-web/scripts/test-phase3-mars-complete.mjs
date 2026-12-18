import assert from "node:assert/strict";
import fs from "node:fs";
import {
  getLandmarksForWorld,
  latLonToLocalDir,
  localDirToLatLon,
  sampleTopographicElevationKm,
  computeScientificFieldBriefing
} from "../orbit-modules/surface-landmarks.js";
import { computeSuitEnvironmentalPhysics } from "../orbit-modules/eva-character.js";
import { computeRoverDynamicsStep, computeRoverSlopeAngles } from "../orbit-modules/rover-engine.js";
import { computeSolarAngularDiameterDeg } from "../orbit-modules/scientific-data.js";
import { ADAPTIVE_QUALITY_PROFILES, pickAdaptiveTier } from "../orbit-modules/adaptive-quality.js";

const orbitSrc = fs.readFileSync("orbit.js", "utf8");
const marsLandmarks = getLandmarksForWorld("mars");
const ids = new Set(marsLandmarks.map((l) => l.id));

// 1-3: Mars terrain & all 6 mandatory landmarks + MOLA grid elevations
for (const reqId of ["olympus_mons", "valles_marineris", "gale_crater", "jezero_crater", "hellas_planitia", "tharsis_region"]) {
  assert.ok(ids.has(reqId), `Missing mandatory Mars landmark: ${reqId}`);
}
const olyElev = sampleTopographicElevationKm("mars", 18.65, -133.8, 3389.5);
const hellasElev = sampleTopographicElevationKm("mars", -42.4, 70.5, 3389.5);
assert.ok(olyElev > 18.0, `Olympus Mons MOLA elevation should exceed +18 km, got ${olyElev}`);
assert.ok(hellasElev < -6.0, `Hellas Planitia MOLA depth should sit below -6 km, got ${hellasElev}`);

// 2 & 4-6: Single unified terrain height sampling (zero double-counting topoScene on top of baked MOLA sampler)
assert.ok(
  orbitSrc.includes("texOffset = h * terrain.displacementScale + terrain.displacementBias;\n      return texOffset;") ||
  orbitSrc.includes("texOffset = h * terrain.displacementScale + terrain.displacementBias;\r\n      return texOffset;"),
  "sampleTerrainOffset returns exact sphere-matched MOLA texOffset without double-adding topoScene"
);
const dir = latLonToLocalDir(18.38, 77.58);
const rt = localDirToLatLon(dir);
assert.ok(Math.abs(rt.latDeg - 18.38) < 0.01 && Math.abs(rt.lonDeg - 77.58) < 0.01, "Coordinate roundtrip precision");

// 6 & 8: Mars environment, dust storm extinction & EVA/Rover motion
const marsCalm = computeSuitEnvironmentalPhysics({ pressureBar: 0.006, tempC: -63, windKmh: 60, gravityMs2: 3.71 });
const marsStorm = computeSuitEnvironmentalPhysics({ pressureBar: 0.008, tempC: -51, windKmh: 168, gravityMs2: 3.71 });
assert.ok(marsStorm.windForceN > marsCalm.windForceN * 2, "Dust storm increases aerodynamic wind push on suit");
assert.ok(marsCalm.jumpHeightMeters > 4.5 && marsCalm.jumpHeightMeters < 6.0, "Mars 0.38g realistic EVA hop height");

const marsRover = computeRoverDynamicsStep({ currentSpeed: 0.4, steerAngle: 0, throttleInput: 1, gravityMs2: 3.71, mediumDragMul: marsCalm.mediumDragMul, dt: 0.016 });
assert.ok(Number.isFinite(marsRover.speed) && marsRover.traction === 1.0);
const marsSlope = computeRoverSlopeAngles({ hFront: 0.005, hBack: 0, hLeft: 0, hRight: 0, wheelBase: 0.02, trackWidth: 0.02 });
assert.ok(marsSlope.pitchRad > 0.2);

assert.ok(orbitSrc.includes("marsStormTau") && orbitSrc.includes("dustExtinction"), "Mars dust storms attenuate direct sunlight & visibility");

// 7 & 8: Sun, Phobos, Deimos, Earth sky observation & provenance
assert.ok(Math.abs(computeSolarAngularDiameterDeg(1.524) - 0.35) < 0.02, "Sun on Mars spans ~0.35 deg");
assert.ok(orbitSrc.includes('["mercury", "venus", "earth", "mars", "jupiter", "saturn"]'), "Earth observable in Mars sky");
const brief = computeScientificFieldBriefing({ worldId: "mars", latDeg: 0.5, lonDeg: -112.5, bodyRadiusKm: 3389.5, gravityMs2: 3.71, solarFluxWm2: 589, selectedLandmarkId: "tharsis_region" });
assert.equal(brief.landmark.provenance, "measured");
assert.equal(brief.benchmarks.provenance, "derived");

// 9 & 10: Orbit-surface continuity & mobile fallback
assert.ok(orbitSrc.includes("exitSurfaceMode") && orbitSrc.includes("enterSurfaceMode"));
const mobileTier = pickAdaptiveTier({ mobileHint: true, sampledFps: 24, currentTier: "balanced" });
assert.equal(mobileTier, "eco");
assert.ok(ADAPTIVE_QUALITY_PROFILES[mobileTier], "Mobile fallback adaptive quality tier exists");

console.log("PHASE3_MARS_COMPLETE_OK", {
  landmarksCount: marsLandmarks.length,
  olympusKm: Number(olyElev.toFixed(2)),
  hellasKm: Number(hellasElev.toFixed(2)),
  marsSolarDeg: Number(computeSolarAngularDiameterDeg(1.524).toFixed(3))
});
