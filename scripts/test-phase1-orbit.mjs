import assert from "node:assert/strict";
import { bodies, moons, comets } from "../orbit-modules/data.js";
import {
  PHYSICAL_DATA_BY_ID,
  PROVENANCE_TYPES,
  getScientificBodyReport,
  renderProvenanceBadgeHtml
} from "../orbit-modules/scientific-data.js";
import {
  EXPLORATION_MODES,
  computeAtmosphericStateAtAltitude,
  computeOsculatingElements,
  computeSpacecraftTelemetry,
  resolveExplorationContext
} from "../orbit-modules/spacecraft-telemetry.js";

// 1. Catalog coverage across all data.js entities
const allIds = ["sun", ...bodies.map((b) => b.id), ...moons.map((m) => m.id), ...comets.map((c) => c.id)];
for (const id of allIds) {
  assert.ok(PHYSICAL_DATA_BY_ID[id], `Missing PHYSICAL_DATA_BY_ID entry for ${id}`);
  const report = getScientificBodyReport(id, { sceneRadius: 1.5, climateModified: false });
  assert.equal(report.known, true, `Report should be known for ${id}`);
  assert.ok(report.metrics.length >= 5, `Expected provenance metrics for ${id}`);
  for (const m of report.metrics) {
    assert.ok(PROVENANCE_TYPES[m.provenance], `Invalid provenance "${m.provenance}" on ${id}.${m.key}`);
  }
}

// 2. Physical constants & derived math accuracy
const earthReport = getScientificBodyReport("earth", { solarDistanceAu: 1.0, sceneRadius: 1.5 });
assert.ok(Math.abs(earthReport.derived.surfaceGravityMs2 - 9.82) < 0.05, "Earth surface gravity");
assert.ok(Math.abs(earthReport.derived.escapeVelKmS - 11.186) < 0.05, "Earth escape velocity");
assert.ok(Math.abs(earthReport.derived.solarFluxWm2 - 1361) < 1, "Solar irradiance at 1 AU");
assert.ok(Math.abs(earthReport.derived.soiKm - 924000) < 15000, "Earth Hill/SOI order of magnitude");

const marsReport = getScientificBodyReport("mars", { solarDistanceAu: 1.5237, sceneRadius: 1.2 });
assert.ok(Math.abs(marsReport.derived.surfaceGravityMs2 - 3.72) < 0.05, "Mars gravity");
assert.ok(Math.abs(marsReport.derived.escapeVelKmS - 5.027) < 0.05, "Mars escape velocity");
assert.ok(marsReport.derived.scaleHeightKm > 9 && marsReport.derived.scaleHeightKm < 13, "Mars scale height ~11 km");
assert.ok(Math.abs(marsReport.derived.solarFluxWm2 - 586) < 5, "Mars solar irradiance");

// Check climate override adds simulated provenance badge
const modifiedReport = getScientificBodyReport("mars", { climateModified: true });
assert.ok(modifiedReport.metrics.some((m) => m.provenance === "simulated"), "Climate override should tag simulated");
assert.ok(renderProvenanceBadgeHtml("measured").includes("مقاس علميًا"), "Provenance HTML label");

// 3. Two-body Keplerian osculating orbit tests (Earth LEO at 400 km)
const earthMu = PHYSICAL_DATA_BY_ID.earth.muKm3s2;
const earthR = PHYSICAL_DATA_BY_ID.earth.radiusKm;
const rLeo = earthR + 400;
const vLeo = Math.sqrt(earthMu / rLeo);
const leoOrbit = computeOsculatingElements({ x: rLeo, y: 0, z: 0 }, { x: 0, y: 0, z: vLeo }, earthMu, earthR);
assert.equal(leoOrbit.valid, true);
assert.equal(leoOrbit.regime, "BOUND_ORBIT");
assert.ok(leoOrbit.eccentricity < 0.001, `Circular LEO e=${leoOrbit.eccentricity}`);
assert.ok(Math.abs(leoOrbit.apoapsisAltKm - 400) < 1, `LEO apoapsis=${leoOrbit.apoapsisAltKm}`);
assert.ok(Math.abs(leoOrbit.periapsisAltKm - 400) < 1, `LEO periapsis=${leoOrbit.periapsisAltKm}`);
assert.ok(Math.abs(leoOrbit.periodMinutes - 92.6) < 0.5, `LEO period=${leoOrbit.periodMinutes}`);

const escapeOrbit = computeOsculatingElements({ x: rLeo, y: 0, z: 0 }, { x: 0, y: 0, z: 12.0 }, earthMu, earthR);
assert.equal(escapeOrbit.regime, "HYPERBOLIC");
assert.ok(escapeOrbit.eccentricity > 1.0);

// 4. Barometric density & spacecraft flight drag physics
const earthLow = computeAtmosphericStateAtAltitude({ altitudeKm: 0, basePressureBar: 1.01325, tempC: 15, windKmh: 25, scaleHeightKm: 8.5, molarMassGmol: 28.97 });
const earthHigh = computeAtmosphericStateAtAltitude({ altitudeKm: 85, basePressureBar: 1.01325, tempC: 15, windKmh: 25, scaleHeightKm: 8.5, molarMassGmol: 28.97 });
assert.ok(earthLow.densityKgM3 > 1.1 && earthLow.densityKgM3 < 1.35, `Earth sea-level density=${earthLow.densityKgM3}`);
assert.ok(earthHigh.densityKgM3 < earthLow.densityKgM3 * 1e-4, "Density must drop sharply at 85 km");

const venusFlight = computeSpacecraftTelemetry({
  primaryId: "venus",
  primarySceneRadius: 1.37,
  primaryPos: { x: 0, y: 0, z: 0 },
  cameraPos: { x: 1.375, y: 0, z: 0 },
  cameraVelScene: { x: 0, y: 0, z: 0.4 },
  sunPos: { x: -16, y: 0, z: 0 },
  sceneAu: 22,
  climate: { tempC: 464, pressureBar: 92, windKmh: 360 },
  explorationState: { surfaceActive: true, isGasPlunge: false, evaActive: false },
  dt: 0.016
});
const moonFlight = computeSpacecraftTelemetry({
  primaryId: "moon",
  primarySceneRadius: 0.42,
  primaryPos: { x: 0, y: 0, z: 0 },
  cameraPos: { x: 0.422, y: 0, z: 0 },
  cameraVelScene: { x: 0, y: 0, z: 0.4 },
  sunPos: { x: -22, y: 0, z: 0 },
  sceneAu: 22,
  climate: { tempC: -53, pressureBar: 0, windKmh: 0 },
  explorationState: { surfaceActive: true, isGasPlunge: false, evaActive: false },
  dt: 0.016
});
assert.ok(venusFlight.physicsEffect.dragDamping > 0, "Dense Venus atmosphere must produce aerodynamic drag");
assert.equal(moonFlight.physicsEffect.dragDamping, 0, "Airless Moon must produce zero drag");

// 5. Context resolver
assert.equal(resolveExplorationContext({ surfaceActive: false }).key, EXPLORATION_MODES.ORBITAL.key);
assert.equal(resolveExplorationContext({ surfaceActive: true, isGasPlunge: true }).key, EXPLORATION_MODES.ATMOSPHERIC_DESCENT.key);
assert.equal(resolveExplorationContext({ surfaceActive: true, evaActive: true }).key, EXPLORATION_MODES.SURFACE_EVA.key);

console.log(`PHASE1_TESTS_OK: verified ${allIds.length} bodies, Keplerian orbits, barometric drag, and provenance tags.`);
