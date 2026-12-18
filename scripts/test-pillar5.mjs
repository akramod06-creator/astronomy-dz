import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  EXPLORATION_MISSIONS,
  createMissionTracker,
  composeAstronomyDzPhotoDataUrl
} from "../orbit-modules/missions-photo.js";

const root = process.cwd();
const htmlText = fs.readFileSync(path.join(root, "orbit.html"), "utf8");
const orbitText = fs.readFileSync(path.join(root, "orbit.js"), "utf8");
const swText = fs.readFileSync(path.join(root, "sw.js"), "utf8");

// 1. Catalog check
assert.equal(EXPLORATION_MISSIONS.length, 5, "Should define 5 interactive missions");
const missionIds = EXPLORATION_MISSIONS.map((m) => m.id);
assert.deepEqual(missionIds, [
  "mars_geologist",
  "moon_earthrise",
  "jupiter_plunger",
  "titan_rover",
  "interstellar_pioneer"
]);

// 2. Stateful mission tracking + mock localStorage persistence
const memStore = new Map();
const mockStorage = {
  getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v))
};

const tracker = createMissionTracker({ storage: mockStorage });
assert.equal(tracker.getSummary().completedCount, 0);

// Mars geologist needs landing + EVA/rover + geology scan
assert.equal(tracker.recordLanding("mars").length, 0);
assert.equal(tracker.recordEvaOrRover("mars", false).length, 0);
const marsDone = tracker.recordGeologyScan("mars");
assert.equal(marsDone.length, 1);
assert.equal(marsDone[0].id, "mars_geologist");

// Moon Earthrise
assert.equal(tracker.recordLanding("moon").length, 0);
const moonDone = tracker.recordSkyLook("moon");
assert.equal(moonDone.length, 1);
assert.equal(moonDone[0].id, "moon_earthrise");

// Jupiter plunger (>= 8 bar)
assert.equal(tracker.recordGasDivePressure("jupiter", 3.2).length, 0);
const jupDone = tracker.recordGasDivePressure("jupiter", 12.5);
assert.equal(jupDone.length, 1);
assert.equal(jupDone[0].id, "jupiter_plunger");

// Titan rover
const titanDone = tracker.recordEvaOrRover("titan", true);
assert.equal(titanDone.length, 1);
assert.equal(titanDone[0].id, "titan_rover");

// Interstellar pioneer (Solar System return ignored; external destination unlocks)
assert.equal(tracker.recordInterstellarVisit("solar_system").length, 0);
const starDone = tracker.recordInterstellarVisit("gargantua_sgr_a");
assert.equal(starDone.length, 1);
assert.equal(starDone[0].id, "interstellar_pioneer");

// Rehydrate from mockStorage and verify HTML rendering
const trackerReloaded = createMissionTracker({ storage: mockStorage });
const summary = trackerReloaded.getSummary();
assert.equal(summary.completedCount, 5);
const htmlOut = trackerReloaded.renderHtml();
assert(htmlOut.includes("5 / 5"), "Rendered mission card should report 5 / 5");
assert(htmlOut.includes("جيولوجي المريخ"), "Rendered card should contain Mars mission title");

// 3. Photo Mode helper gracefully handles Node headless environment
assert.equal(typeof composeAstronomyDzPhotoDataUrl, "function");
assert.equal(composeAstronomyDzPhotoDataUrl({ webglCanvas: null }), null);

// 4. Integration check across orbit.html, orbit.js, sw.js
for (const id of [
  "missionTrackerCard",
  "photoModeBtn",
  "photoHudBar",
  "photoFovRange",
  "photoFovVal",
  "photoCaptureBtn",
  "photoExitBtn"
]) {
  assert(htmlText.includes(`id="${id}"`), `Missing HTML element #${id}`);
  assert(orbitText.includes(id), `orbit.js does not wire #${id}`);
}

assert(htmlText.includes("body.photo-mode"), "Missing photo-mode CSS rules in orbit.html");
assert(orbitText.includes("./orbit-modules/missions-photo.js"), "orbit.js must import missions-photo.js");
assert(orbitText.includes("renderSingleFrameSync"), "orbit.js must render WebGL frame synchronously before PNG snapshot");
assert(orbitText.includes('event.code === "KeyK"'), "orbit.js should bind KeyK shortcut to Photo Mode");
assert(swText.includes("./orbit-modules/missions-photo.js"), "sw.js must precache missions-photo.js");

console.log("PILLAR5_TESTS_OK", {
  missionsCompleted: summary.completedCount,
  totalMissions: summary.total
});
