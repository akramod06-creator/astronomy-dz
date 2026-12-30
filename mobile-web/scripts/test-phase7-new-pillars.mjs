import assert from "node:assert/strict";
import fs from "node:fs";

const missionHtml = fs.readFileSync("mission-studio.html", "utf8");
const missionJs = fs.readFileSync("mission-studio.js", "utf8");
const navHtml = fs.readFileSync("arab-navigation.html", "utf8");
const navJs = fs.readFileSync("arab-navigation.js", "utf8");
const indexHtml = fs.readFileSync("index.html", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");

for (const id of ["missionCanvas", "telescopeCanvas", "opsIssDetail", "launchMissionBtn", "apSlider", "bortleSlider"]) {
  assert.ok(missionHtml.includes(`id="${id}"`), `mission-studio.html missing id=${id}`);
}
assert.ok(missionJs.includes("computeHohmannSummary") && missionJs.includes("drawTelescopeView") && missionJs.includes("refreshLiveOps"));

for (const id of ["desertSkyCanvas", "compassSlider", "lockNorthBtn", "mansionSlider", "tracksGrid"]) {
  assert.ok(navHtml.includes(`id="${id}"`), `arab-navigation.html missing id=${id}`);
}
assert.ok(navJs.includes("DESERT_STARS") && navJs.includes("MANSIONS") && navJs.includes("renderTracks"));

assert.ok(indexHtml.includes("./mission-studio.html") && indexHtml.includes("./arab-navigation.html"));
assert.ok(swJs.includes("./mission-studio.html") && swJs.includes("./arab-navigation.html"));

console.log("PHASE7_NEW_PILLARS_OK: verified Mission Studio, Telescope Simulator, Live Space Ops, Arab Star Navigation, and Curriculum Tracks.");
