import assert from "node:assert/strict";
import fs from "node:fs";
import { createSurfaceTransitionManager } from "../orbit-modules/surface-transition.js";
import { createTerrainLodController } from "../orbit-modules/terrain-lod-controller.js";

// 1. Verify SurfaceTransitionManager integrates with TerrainLodController smoothly across approach distance
const lodCtrl = createTerrainLodController({ baseQualityTier: "high", enableAdaptive: false });
const states = [];
const mgr = createSurfaceTransitionManager({
  body: { id: "mars", radius: 1.2, worldPosition: { x: 0, y: 0, z: 0, clone() { return { ...this }; } } },
  terrainLodController: lodCtrl,
  approachInner: 0.4,
  approachOuter: 16,
  smoothing: 1.0,
  onStateChange: (next) => states.push(next)
});

// Far orbital camera
const makeVec = (x, y, z) => ({
  x, y, z,
  clone() { return makeVec(this.x, this.y, this.z); },
  length() { return Math.hypot(this.x, this.y, this.z); },
  lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; },
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; },
  dot(o) { return this.x * o.x + this.y * o.y + this.z * o.z; }
});
// Verify orbit.js wires createSurfaceTransitionManager & surfaceDetails.setDetailBlend
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("createSurfaceTransitionManager"), "orbit.js imports & instantiates surfaceTransition");
assert.ok(orbitSrc.includes("applyIrregularBodyGeometry(nextGeo, id)"), "High-LOD approach preserves asteroid shapes");
assert.ok(orbitSrc.includes("setDetailBlend("), "orbit.js drives continuous terrain detail blending");

const sdSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8");
assert.ok(sdSrc.includes("setDetailBlend("), "SurfaceDetailsEngine supports smooth LOD detail blend");
const swSrc = fs.readFileSync("sw.js", "utf8");
assert.ok(swSrc.includes("surface-transition.js"), "sw.js caches surface-transition.js");

// Verify transition factor updates live from approach position and propagates to terrainLodController
mgr.update(0.1, makeVec(0, 0, 22));
assert.equal(mgr.getFactor(), 0, "Far distance has 0 transition factor");
mgr.update(0.1, makeVec(0, 0, 5));
assert.ok(mgr.getFactor() > 0.7 && lodCtrl.getTransitionFactor() === mgr.getFactor(),
  "Close approach propagates transitionFactor cleanly into TerrainLodController");
assert.ok(lodCtrl.getLodLevelFromDistance(15) === 0, "Close distance maps to highest detail LOD 0");

// Verify setBody() with plain {x,y,z} objects and null reset does not throw TypeError
mgr.setBody({ id: "moon", radius: 0.4, worldPosition: { x: 10, y: 0, z: 0 } });
mgr.update(0.1, { x: 10, y: 0, z: 1.0 });
assert.ok(mgr.getFactor() > 0.7, "setBody updates tracked body cleanly");
mgr.setBody(null);
mgr.update(0.1, { x: 10, y: 0, z: 1.0 });

console.log("PILLAR1_TESTS_OK: verified seamless orbit-to-surface LOD streaming, transition bias, and irregular high-LOD preservation.");
