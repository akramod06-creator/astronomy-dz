import assert from "node:assert/strict";
import { bodies, moons, geoProfiles, climateProfiles } from "../orbit-modules/data.js";
import { PHYSICAL_DATA_BY_ID, getScientificBodyReport } from "../orbit-modules/scientific-data.js";
import { getLandmarksForWorld } from "../orbit-modules/surface-landmarks.js";
import { createJplEphemerisEngine } from "../orbit-modules/ephemeris-jpl.js";
import {
  MOON_WORLD_MODELS,
  IRREGULAR_SHAPE_PROFILES,
  applyIrregularBodyGeometry
} from "../orbit-modules/moon-phenomena.js";

// 1. Verify synchronous/instant ephemeris loading (no fake timeout) & finite moon positions
const jpl = createJplEphemerisEngine({ AU: 22, DEG: Math.PI / 180 });
const t0 = Date.now();
await jpl.loadKernels();
assert.ok(Date.now() - t0 < 200, "Ephemeris loadKernels should not sleep artificially");
assert.equal(jpl.isLoaded(), true);

const jupPos = jpl.getBodyPosition(bodies.find((b) => b.id === "jupiter"), 5000);
assert.ok(jupPos && Number.isFinite(jupPos.x) && Number.isFinite(jupPos.y) && Number.isFinite(jupPos.z));

const moonDef = moons.find((m) => m.id === "europa");
const europaPos = jpl.getMoonPosition(moonDef, 5000, jupPos);
assert.ok(europaPos && Number.isFinite(europaPos.x) && Number.isFinite(europaPos.y) && Number.isFinite(europaPos.z),
  "Research ephemeris getMoonPosition must return finite coordinates (never NaN)");

// 2. Verify Ceres and Vesta added across data, geoProfiles, climate, scientific data, landmarks
for (const id of ["ceres", "vesta"]) {
  assert.ok(bodies.some((b) => b.id === id), `Missing ${id} in bodies`);
  assert.ok(geoProfiles[id]?.solid === true, `${id} should be solid landable world`);
  assert.ok(climateProfiles[id], `Missing climateProfile for ${id}`);
  assert.ok(PHYSICAL_DATA_BY_ID[id]?.muKm3s2 > 10, `Missing PHYSICAL_DATA_BY_ID for ${id}`);
  const sci = getScientificBodyReport(id);
  assert.ok(sci && sci.known === true && sci.metrics.length >= 4, `Missing physical report for ${id}`);
  const landmarks = getLandmarksForWorld(id);
  assert.ok(landmarks.length >= 1, `Missing landmarks for ${id}`);
}

// 3. Verify Titan hydrocarbon seas flag & irregular 3D vertex deformation for Phobos, Deimos, Vesta, Halley
assert.equal(MOON_WORLD_MODELS.titan.hasMethaneSeas, true);
for (const irrId of ["phobos", "deimos", "vesta", "ceres", "halley", "encke"]) {
  assert.ok(IRREGULAR_SHAPE_PROFILES[irrId], `Missing irregular shape profile for ${irrId}`);
}

// Mock unit sphere buffer geometry deformation check
const verts = new Float32Array([
  1, 0, 0,
  0, 1, 0,
  0, 0, 1,
  0.74, -0.17, 0.65 // near Stickney direction on Phobos
]);
const mockGeo = {
  attributes: { position: { array: verts, count: 4, needsUpdate: false } },
  normalsComputed: false,
  computeVertexNormals() { this.normalsComputed = true; }
};
const applied = applyIrregularBodyGeometry(mockGeo, "phobos");
assert.equal(applied, true);
assert.equal(mockGeo.attributes.position.needsUpdate, true);
assert.equal(mockGeo.normalsComputed, true);
assert.ok(verts[0] > 1.05, "Phobos X-axis elongated triaxial scaling");
assert.ok(verts[4] < verts[0], "Phobos Y-axis shorter than major X-axis");
const stickneyR = Math.hypot(verts[9], verts[10], verts[11]);
assert.ok(stickneyR < 0.95, `Stickney crater basin vertex should be depressed, got ${stickneyR}`);

console.log("PRIORITY1_TESTS_OK: verified instant research ephemeris (finite moons), Ceres/Vesta full pipeline, Titan seas flag, and irregular mesh geometry sculpting.");
