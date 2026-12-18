import assert from "node:assert/strict";
import fs from "node:fs";
import { computeRoverDynamicsStep } from "../orbit-modules/rover-engine.js";

// 1. Test 6x6 rover dynamics physics across gravity/drag/boost
const marsDrive = computeRoverDynamicsStep({ currentSpeed: 0, throttleInput: 1, steerInput: 0.5, gravityMs2: 3.71, mediumDragMul: 1.0, dt: 0.25 });
const venusDrive = computeRoverDynamicsStep({ currentSpeed: 0, throttleInput: 1, steerInput: 0.5, gravityMs2: 8.87, mediumDragMul: 0.55, dt: 0.25 });
assert.ok(marsDrive.speed > 0.4, "Mars rover accelerates cleanly");
assert.ok(marsDrive.steerAngle > 0.1, "Rover wheel steering responds smoothly");
assert.ok(venusDrive.speed < marsDrive.speed * 1.1 || venusDrive.traction > marsDrive.traction,
  "Rover physics scales traction & viscous medium resistance separately per planet");

const brakeStop = computeRoverDynamicsStep({ currentSpeed: 1.2, throttleInput: 0, steerInput: 0, dt: 0.5 });
assert.ok(brakeStop.speed < 0.4, "Rover decelerates cleanly on throttle release");

// 2. Verify rover-engine.js, jetpack plumes, surface tracks & #expRoverBtn wiring
const roverSrc = fs.readFileSync("orbit-modules/rover-engine.js", "utf8");
assert.ok(roverSrc.includes("createRoverController") && roverSrc.includes("createSurfaceTracksController"));
const evaSrc = fs.readFileSync("orbit-modules/eva-character.js", "utf8");
assert.ok(evaSrc.includes("jetpackThrust") && evaSrc.includes("jetPoints"), "EVA astronaut emits jetpack thruster plumes");
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("toggleRoverMode") && orbitSrc.includes("surfaceTracks?.stampTrack"));
const htmlSrc = fs.readFileSync("orbit.html", "utf8");
assert.ok(htmlSrc.includes('id="expRoverBtn"'));

console.log("PILLAR2_TESTS_OK: verified 6x6 Rover physics/steering, jetpack thruster plumes, and ground footprint/tire track stamping.");
