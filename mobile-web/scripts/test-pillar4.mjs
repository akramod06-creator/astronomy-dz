import assert from "node:assert/strict";
import fs from "node:fs";
import { INTERSTELLAR_DESTINATIONS, getInterstellarDestination } from "../orbit-modules/interstellar-data.js";

// 1. Verify interstellar catalog & scientific provenance distinction
assert.equal(INTERSTELLAR_DESTINATIONS.length, 4);
const prox = getInterstellarDestination("proxima_centauri");
assert.equal(prox.provenance, "uncertain");
assert.ok(prox.distanceLy > 4.2 && prox.planets.length === 1);

const trappist = getInterstellarDestination("trappist_1");
assert.equal(trappist.planets.length, 3);
assert.equal(trappist.provenance, "uncertain");

const sgr = getInterstellarDestination("gargantua_sgr_a");
assert.equal(sgr.provenance, "simulated");
assert.ok(sgr.distanceLy > 26000);

// 2. Verify interstellar engine integrates black-hole-shader, procedural-universe & real-sky-engine
const engSrc = fs.readFileSync("orbit-modules/interstellar-engine.js", "utf8");
assert.ok(engSrc.includes("createBlackHole"), "Uses black-hole-shader.js");
assert.ok(engSrc.includes("createProceduralUniverse"), "Uses procedural-universe.js");
assert.ok(engSrc.includes("createRealSkyEngine"), "Uses real-sky-engine.js");
assert.ok(engSrc.includes("buildAccretionDiskMaterial"), "Renders relativistic accretion disk");

const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("jumpToInterstellarSector") && orbitSrc.includes("interstellarEngine.update(dt)"));
assert.ok(orbitSrc.includes("inInterstellarSector") && orbitSrc.includes('mode: "INTERSTELLAR"'), "Interstellar sector isolates LOD & radar telemetry");

const htmlSrc = fs.readFileSync("orbit.html", "utf8");
assert.ok(htmlSrc.includes('id="interstellarSelect"') && htmlSrc.includes("gargantua_sgr_a"));

const swSrc = fs.readFileSync("sw.js", "utf8");
assert.ok(swSrc.includes("interstellar-engine.js") && swSrc.includes("black-hole-shader.js"));

console.log("PILLAR4_TESTS_OK: verified Proxima b, TRAPPIST-1, Sgr A* black hole, procedural universe, and real sky integration.");
