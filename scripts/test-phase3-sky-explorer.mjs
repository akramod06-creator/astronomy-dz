import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const catalog = require("../shared/celestial-catalog.js");

// 1. Real Catalog verification (replacing old 25-star subset)
assert.ok(catalog.BRIGHT_STARS.length >= 90, `Expected >=90 authentic stars, got ${catalog.BRIGHT_STARS.length}`);
assert.ok(catalog.CONSTELLATION_LINES.length >= 50, "Expected rich constellation line network");
assert.ok(catalog.CONSTELLATION_LABELS.length >= 20, "Expected 20+ constellations with Arabic names");
assert.ok(catalog.DEEP_SKY.length >= 18, "Expected expanded Messier/DSO catalog");

const starIds = new Set(catalog.BRIGHT_STARS.map((s) => s.id));
for (const [a, b] of catalog.CONSTELLATION_LINES) {
  assert.ok(starIds.has(a) && starIds.has(b), `Constellation line references valid star IDs: ${a} -> ${b}`);
}

const galacticPts = catalog.getGalacticPlanePoints(15);
assert.equal(galacticPts.length, 24);
assert.ok(galacticPts.every((p) => Number.isFinite(p.raDeg) && Number.isFinite(p.decDeg)));

// 2. HTML/JS AR Gyro, Camera, Night Vision & Pinch-Zoom wiring check
const html = fs.readFileSync("space-explorer.html", "utf8");
const js = fs.readFileSync("space-explorer.js", "utf8");
assert.ok(html.includes('id="arGyroBtn"') && html.includes('id="arCamBtn"') && html.includes('id="nightVisionBtn"'));
assert.ok(html.includes('id="arCameraFeed"') && html.includes('min="10"'));
assert.ok(js.includes("deviceorientationabsolute") && js.includes("requestPermission"));
assert.ok(js.includes("getUserMedia") && js.includes("pinchStartDist"));

console.log(`PHASE3_SKY_EXPLORER_OK: ${catalog.BRIGHT_STARS.length} stars, ${catalog.CONSTELLATION_LINES.length} lines, ${catalog.DEEP_SKY.length} DSOs, AR Gyro/Cam/NightVision verified.`);
