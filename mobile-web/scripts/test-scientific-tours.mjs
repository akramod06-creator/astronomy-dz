import assert from "node:assert/strict";
import fs from "node:fs";
import {
  WORLD_LANDMARKS_BY_ID,
  getLandmarksForWorld,
  computeScientificFieldBriefing
} from "../orbit-modules/surface-landmarks.js";
import { computeAtmosphericDepthBenchmark } from "../orbit-modules/world-immersion.js";

// 1. Expanded USGS / IAU multi-landmark coverage on priority moons and inner planets
for (const [id, minCount] of [
  ["mars", 6],
  ["moon", 5],
  ["io", 3],
  ["titan", 3],
  ["europa", 2],
  ["enceladus", 2],
  ["phobos", 2],
  ["venus", 2],
  ["mercury", 2]
]) {
  const list = getLandmarksForWorld(id);
  assert.ok(list.length >= minCount, `${id} expected >= ${minCount} USGS/NASA landmarks, got ${list.length}`);
  for (const lm of list) {
    assert.equal(lm.provenance, "measured", `${lm.id} provenance should be measured`);
    assert.ok(lm.source && lm.source.length > 3, `${lm.id} includes authoritative NASA/USGS source`);
  }
}

// 2. Scientific Field Briefing & Earth comparative benchmarks (Olympus Mons & Valles Marineris)
const olympusBrief = computeScientificFieldBriefing({
  worldId: "mars",
  latDeg: 18.65,
  lonDeg: -133.8,
  bodyRadiusKm: 3389.5,
  gravityMs2: 3.71,
  solarFluxWm2: 589,
  selectedLandmarkId: "olympus_mons"
});
assert.ok(olympusBrief.insideFeature, "Observer at Olympus Mons lat/lon sits inside feature");
assert.equal(olympusBrief.benchmarks.provenance, "derived");
assert.ok(olympusBrief.benchmarks.elevBenchmarkAr.includes("إفرست"), "Compares Olympus Mons height vs Everest");
assert.ok(olympusBrief.benchmarks.weightBenchmarkAr.includes("26.5"), "70 kg Mars apparent weight ~26.5 kg");

const canyonBrief = computeScientificFieldBriefing({
  worldId: "mars",
  latDeg: 0,
  lonDeg: 0,
  bodyRadiusKm: 3389.5,
  gravityMs2: 3.71,
  solarFluxWm2: 589,
  selectedLandmarkId: "valles_marineris"
});
assert.ok(canyonBrief.distanceKm > 3000, "Computes geodesic surface distance from (0,0) to Valles Marineris");
assert.ok(canyonBrief.benchmarks.elevBenchmarkAr.includes("ماريانا"), "Compares canyon depth vs Mariana Trench");

// 3. Hydrostatic depth comparison for Giant Planet Plunges
const jupBench = computeAtmosphericDepthBenchmark({ pressureBar: 45, densityKgM3: 180, windKmh: 620 });
assert.equal(jupBench.provenance, "derived");
assert.equal(jupBench.oceanDepthMeters, 454, "45 bar matches ~454 meters Earth seawater hydrostatic depth");

// 4. Wiring check inside orbit.js
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("computeScientificFieldBriefing") && orbitSrc.includes("computeAtmosphericDepthBenchmark"));
assert.ok(orbitSrc.includes("geologyScanUntil"), "Geology raycast readout stays visible cleanly without instant overwrite");

console.log("SCIENTIFIC_TOURS_TESTS_OK", {
  totalLandmarksCount: Object.values(WORLD_LANDMARKS_BY_ID).reduce((a, b) => a + b.length, 0),
  olympusRatioEverest: (21.2 / 8.849).toFixed(2),
  jupiter45BarOceanMeters: jupBench.oceanDepthMeters
});
