import assert from "node:assert/strict";
import { PHYSICAL_DATA_BY_ID } from "../orbit-modules/scientific-data.js";
import { computeTrajectoryArcPoints, computeOrbitalManeuvers } from "../orbit-modules/orbital-trajectory.js";
import { computeSpacecraftTelemetry } from "../orbit-modules/spacecraft-telemetry.js";

const mars = PHYSICAL_DATA_BY_ID.mars;
const rOrbit = mars.radiusKm + 500;
const vCirc = Math.sqrt(mars.muKm3s2 / rOrbit);

// 1. Bound circular orbit around Mars
const boundArc = computeTrajectoryArcPoints({
  rVecKm: { x: rOrbit, y: 0, z: 0 },
  vVecKmS: { x: 0, y: 0, z: vCirc },
  muKm3s2: mars.muKm3s2,
  bodyRadiusKm: mars.radiusKm,
  numSteps: 72
});
assert.equal(boundArc.valid, true);
assert.equal(boundArc.regime, "BOUND_ORBIT");
assert.equal(boundArc.pointsKm.length, 72);
for (const p of boundArc.pointsKm) {
  const rad = Math.hypot(p.x, p.y, p.z);
  assert.ok(Math.abs(rad - rOrbit) < 5, `Circular arc radius drift: ${rad}`);
}

// 2. Suborbital arc must terminate at planet radius
const subArc = computeTrajectoryArcPoints({
  rVecKm: { x: rOrbit, y: 0, z: 0 },
  vVecKmS: { x: 0, y: 0, z: vCirc * 0.45 },
  muKm3s2: mars.muKm3s2,
  bodyRadiusKm: mars.radiusKm,
  numSteps: 72
});
assert.equal(subArc.valid, true);
assert.equal(subArc.regime, "SUBORBITAL");
assert.ok(subArc.pointsKm.length < 72, "Suborbital arc should intersect ground early");

// 3. Hyperbolic escape trajectory
const hypArc = computeTrajectoryArcPoints({
  rVecKm: { x: rOrbit, y: 0, z: 0 },
  vVecKmS: { x: 0, y: 0, z: vCirc * 1.65 },
  muKm3s2: mars.muKm3s2,
  bodyRadiusKm: mars.radiusKm,
  numSteps: 72
});
assert.equal(hypArc.valid, true);
assert.equal(hypArc.regime, "HYPERBOLIC");
assert.ok(hypArc.pointsKm.length >= 2);

// 4. Hohmann transfer & circularization Delta-V
const maneuvers = computeOrbitalManeuvers({
  rKm: rOrbit,
  speedKmS: vCirc,
  circularVelKmS: vCirc,
  escapeVelKmS: Math.sqrt(2) * vCirc,
  muKm3s2: mars.muKm3s2,
  targetTransferRadiusKm: rOrbit * 2
});
assert.ok(maneuvers.circularizeDeltaVKmS < 1e-6);
assert.ok(maneuvers.escapeDeltaVKmS > 1.2 && maneuvers.escapeDeltaVKmS < 1.6);
assert.ok(maneuvers.hohmannDeltaVKmS > 0.7 && maneuvers.hohmannDeltaVKmS < 1.1);

// 5. Spacecraft telemetry exposes maneuvers & vectors cleanly
const tel = computeSpacecraftTelemetry({
  primaryId: "mars",
  primarySceneRadius: 1.2,
  primaryPos: { x: 0, y: 0, z: 0 },
  cameraPos: { x: 1.4, y: 0, z: 0 },
  cameraVelScene: { x: 0, y: 0, z: 0.0012 },
  sunPos: { x: -33, y: 0, z: 0 },
  sceneAu: 22,
  climate: { tempC: -63, pressureBar: 0.006, windKmh: 60 },
  explorationState: { surfaceActive: false },
  dt: 0.016
});
assert.ok(tel.maneuvers && typeof tel.maneuvers.circularizeDeltaVKmS === "number");
assert.ok(tel.vectors && tel.vectors.muKm3s2 === mars.muKm3s2);

console.log("PHASE2_TESTS_OK: verified 3D trajectory arcs (bound/suborbital/hyperbolic), maneuvers Delta-V, and telemetry wiring.");
