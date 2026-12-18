import assert from "node:assert/strict";
import fs from "node:fs";
import { geoProfiles } from "../orbit-modules/data.js";
import {
  WORLD_LANDMARKS_BY_ID,
  getLandmarksForWorld,
  latLonToLocalDir,
  localDirToLatLon,
  sampleTopographicElevationKm,
  findNearestLandmark
} from "../orbit-modules/surface-landmarks.js";

// 0. Every solid landable body (all 26 planets/dwarfs/asteroids/moons) must have dedicated landmarks & ground styles
const solidIds = Object.keys(geoProfiles).filter((id) => geoProfiles[id]?.solid === true);
assert.equal(solidIds.length, 26, `Expected 26 solid landable worlds, got ${solidIds.length}`);
const detailsSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8");
for (const id of solidIds) {
  assert.ok(getLandmarksForWorld(id).length >= 1, `Missing landmarks for solid world ${id}`);
  assert.ok(detailsSrc.includes(`${id}: {`), `Missing WORLD_GROUND_STYLES preset for solid world ${id}`);
}

// 1. Validate landmark catalog entries & Mars landmarks
const marsLandmarks = getLandmarksForWorld("mars");
assert.ok(marsLandmarks.length >= 6, "Mars should include at least 6 major NASA/USGS landmarks");
for (const worldId of Object.keys(WORLD_LANDMARKS_BY_ID)) {
  for (const lm of WORLD_LANDMARKS_BY_ID[worldId]) {
    assert.ok(lm.id && lm.nameAr && lm.summaryAr, `Valid metadata for ${worldId}.${lm.id}`);
    assert.ok(lm.provenance === "measured", `Landmark coordinates/elevations must be tagged measured (${worldId}.${lm.id})`);
  }
}

// 2. Roundtrip lat/lon <-> local direction accuracy
const testCoords = [
  [0, 0],
  [18.65, -133.8],
  [-43.31, 137.8],
  [85.0, 15.0],
  [-82.0, -170.2]
];
for (const [lat, lon] of testCoords) {
  const dir = latLonToLocalDir(lat, lon);
  const back = localDirToLatLon(dir);
  assert.ok(Math.abs(back.latDeg - lat) < 1e-6, `Lat roundtrip failed for ${lat}`);
  assert.ok(Math.abs(back.lonDeg - lon) < 1e-6, `Lon roundtrip failed for ${lon}`);
}

// 3. Mars unified topographic model (Olympus Mons peak vs Valles Marineris & Hellas)
const olympusElev = sampleTopographicElevationKm("mars", 18.65, -133.8, 3389.5);
const vallesElev = sampleTopographicElevationKm("mars", -13.9, -59.2, 3389.5);
const hellasElev = sampleTopographicElevationKm("mars", -42.4, 70.5, 3389.5);
assert.ok(olympusElev > 15, `Olympus Mons summit should be > +15 km, got ${olympusElev}`);
assert.ok(vallesElev < -4, `Valles Marineris floor should be < -4 km, got ${vallesElev}`);
assert.ok(hellasElev < -4, `Hellas Planitia should be < -4 km, got ${hellasElev}`);

// 4. Contextual landmark proximity check near Jezero Crater
const nearJezero = findNearestLandmark("mars", 18.4, 77.6, 3389.5);
assert.ok(nearJezero, "Nearest landmark on Mars must resolve");
assert.equal(nearJezero.landmark.id, "jezero_crater");
assert.equal(nearJezero.insideFeature, true);
assert.ok(nearJezero.distanceKm < 5, `Expected < 5 km from Jezero center, got ${nearJezero.distanceKm}`);
assert.ok(typeof nearJezero.bearingAr === "string" && nearJezero.bearingAr.length > 0);

console.log(`PHASE3_TESTS_OK: verified ${Object.keys(WORLD_LANDMARKS_BY_ID).length} world landmark catalogs, coordinate roundtrips, MOLA relief, and contextual detection.`);
