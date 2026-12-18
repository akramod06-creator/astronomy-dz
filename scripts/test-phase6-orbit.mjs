import assert from "node:assert/strict";
import { moons } from "../orbit-modules/data.js";
import { MOON_WORLD_MODELS, getMoonVisualStyle } from "../orbit-modules/moon-phenomena.js";

// 1. Every moon in data.js has a dedicated specialization profile
for (const m of moons) {
  assert.ok(MOON_WORLD_MODELS[m.id], `Missing MOON_WORLD_MODELS profile for ${m.id}`);
  const style = getMoonVisualStyle(m.id);
  assert.ok(typeof style.tintHex === "number");
  assert.ok(style.roughness > 0 && style.roughness <= 1);
}

// 2. Physical albedo/roughness differentiation across icy vs rocky moons
const europa = getMoonVisualStyle("europa");
const enceladus = getMoonVisualStyle("enceladus");
const phobos = getMoonVisualStyle("phobos");
assert.ok(europa.roughness < 0.35, "Europa ice crust should have low roughness specular response");
assert.ok(enceladus.roughness < 0.3, "Enceladus pure ice should have very low roughness");
assert.ok(phobos.roughness > 0.9, "Phobos regolith should have high matte roughness");

// 3. Active volcanic / cryovolcanic / geyser plumes configured cleanly
for (const id of ["io", "enceladus", "triton"]) {
  const s = getMoonVisualStyle(id);
  assert.ok(s.plume, `Expected active plume configuration for ${id}`);
  const len = Math.hypot(...s.plume.dir);
  assert.ok(len > 0.5, `Valid directional vector for ${id} plume`);
}

console.log(`PHASE6_TESTS_OK: verified ${moons.length} moon specialization profiles, ice/rock roughness separation, and Io/Enceladus/Triton plumes.`);
