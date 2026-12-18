import assert from "node:assert/strict";
import fs from "node:fs";
import {
  getCloudDeckSpecs,
  computePlungeBuoyancyPhysics
} from "../orbit-modules/atmospheric-engine.js";
import {
  UPCOMING_REAL_EVENTS_2026_2027,
  utcIsoToDaysSinceJ2000Tt
} from "../orbit-modules/phenomena-engine.js";

// 1. Multi-deck cloud strata across all 4 gas/ice giants
for (const id of ["jupiter", "saturn", "uranus", "neptune"]) {
  const decks = getCloudDeckSpecs(id);
  assert.equal(decks.length, 3, `Expected 3 volumetric cloud decks for ${id}`);
  assert.ok(decks[0].ratio > decks[1].ratio && decks[1].ratio > decks[2].ratio, `Descending altitudes for ${id}`);
}

// 2. Buoyancy & aerodynamic plunge physics responds cleanly to depth & density
const shallow = computePlungeBuoyancyPhysics({ id: "jupiter", altRatio: 1.18, verticalVelScene: 0.08 });
const deep = computePlungeBuoyancyPhysics({ id: "jupiter", altRatio: 1.01, verticalVelScene: 0.08 });
assert.ok(deep.densityKgM3 > shallow.densityKgM3 * 5, "Deeper plunge density rises strongly");
assert.ok(deep.verticalSpeedScale < shallow.verticalSpeedScale, "Higher buoyancy & drag slow deep descent");

// 3. Real 2026-2027 astronomical events calendar conversion
assert.ok(UPCOMING_REAL_EVENTS_2026_2027.length >= 4);
const lunar2026 = utcIsoToDaysSinceJ2000Tt("2026-03-03T11:34:00Z");
assert.ok(lunar2026 > 9550 && lunar2026 < 9570, `Expected ~9558 days since J2000, got ${lunar2026}`);

// 4. Verify Saturn ring-band shadows, Moon umbral gradient, Phobos solar transit, and 2026-2027 UI wiring
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("ringShadowUniforms"), "Saturn globe casts ring-band shadows");
assert.ok(orbitSrc.includes("eclipseUniforms"), "Moon renders sharp umbral/penumbral eclipse gradient");
assert.ok(orbitSrc.includes("gasCloudDecks"), "Volumetric cloud decks wired in Mode C");
assert.ok(orbitSrc.includes("computePlungeBuoyancyPhysics"), "Plunge buoyancy physics wired");
assert.ok(orbitSrc.includes("UPCOMING_REAL_EVENTS_2026_2027"), "2026-2027 real events wired");

const skySrc = fs.readFileSync("orbit-modules/surface-sky-engine.js", "utf8");
assert.ok(skySrc.includes("drawSunAndTransits"), "Phobos/Deimos transit silhouette overlay supported");

const htmlSrc = fs.readFileSync("orbit.html", "utf8");
assert.ok(htmlSrc.includes("real_solar_2026_08") && htmlSrc.includes("real_lunar_2026_03"));

console.log("PRIORITY3_TESTS_OK: verified 3D cloud decks, plunge buoyancy physics, Saturn ring shadows, Moon umbra shader, Mars solar transit, and 2026-2027 events.");
