import assert from "node:assert/strict";
import { getLandmarksForWorld } from "../orbit-modules/surface-landmarks.js";
import { computeOrbitalRadarBlips, computeSurfaceRadarBlips } from "../orbit-modules/navigation-radar.js";

// 1. Orbital radar projection test
const orbital = computeOrbitalRadarBlips({
  centerPos: { x: 0, y: 0, z: 0 },
  cameraPos: { x: 22, y: 0, z: 0 },
  entities: [
    { id: "sun", name: "Sun", pos: { x: 0, y: 0, z: 0 } },
    { id: "earth", name: "Earth", pos: { x: 22, y: 0, z: 0 } },
    { id: "mars", name: "Mars", pos: { x: 33, y: 0, z: 0 } }
  ],
  rangeUnits: 50,
  activeId: "mars"
});
assert.equal(orbital.blips.length, 3);
assert.ok(Math.abs(orbital.craft.nx - 22 / 50) < 1e-6);
const marsBlip = orbital.blips.find((b) => b.id === "mars");
assert.equal(marsBlip.isActive, true);

// 2. Surface radar projection test centered on Jezero Crater (Mars)
const marsLms = getLandmarksForWorld("mars");
const surf = computeSurfaceRadarBlips({ latDeg: 18.38, lonDeg: 77.58, landmarks: marsLms });
assert.equal(surf.craft.nx, 0);
assert.equal(surf.craft.ny, 0);
const jezeroBlip = surf.blips.find((b) => b.id === "jezero_crater");
assert.ok(jezeroBlip, "Jezero Crater must appear on Mars surface radar");
assert.equal(jezeroBlip.isActive, true, "Nearby landmark should highlight active on surface radar");
assert.ok(Math.abs(jezeroBlip.nx) < 0.01 && Math.abs(jezeroBlip.ny) < 0.01);

console.log("PHASE7_TESTS_OK: verified dual-mode orbital & surface landmark navigation radar math.");
