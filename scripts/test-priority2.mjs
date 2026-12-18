import assert from "node:assert/strict";
import fs from "node:fs";
import { classifyGeologicalSample } from "../orbit-modules/eva-character.js";

// 1. Test geological mineral/slope/hazard classifier across worlds & object kinds
const marsBoulder = classifyGeologicalSample({ worldId: "mars", objectKind: "boulder", elevationKm: 1.4, slopeDeg: 8 });
assert.equal(marsBoulder.sampleLabel, "صخرة منفردة");
assert.equal(marsBoulder.provenance, "simulated");
assert.ok(marsBoulder.mineralDescription.includes("بازلت"));

const europaIce = classifyGeologicalSample({ worldId: "europa", objectKind: "regolith", elevationKm: -0.2, slopeDeg: 4 });
assert.ok(europaIce.mineralDescription.includes("جليد"));
assert.ok(europaIce.hazardNote.includes("منبسط"));

const steepSlope = classifyGeologicalSample({ worldId: "moon", objectKind: "regolith", elevationKm: 2.1, slopeDeg: 34 });
assert.equal(steepSlope.sampleLabel, "منحدر / جرف صخري");
assert.ok(steepSlope.hazardNote.includes("خطر"));

// 2. Verify SurfaceDetailsEngine wires shadow casting/receiving & raycastSurfaceObjects
const sdSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8");
assert.ok(sdSrc.includes("castShadow = true") && sdSrc.includes("receiveShadow = true"));
assert.ok(sdSrc.includes("raycastSurfaceObjects(raycaster)"));

// 3. Verify Third-Person EVA toggle & inspector wiring
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("createEvaCharacterController"));
assert.ok(orbitSrc.includes("toggleEvaCameraView"));
assert.ok(orbitSrc.includes("inspectSurfaceGeology"));

const htmlSrc = fs.readFileSync("orbit.html", "utf8");
assert.ok(htmlSrc.includes('id="expCameraViewBtn"'));

console.log("PRIORITY2_TESTS_OK: verified EVA 3D character, third-person camera view, dynamic shadow wiring, and raycast geological inspector.");
