import assert from "node:assert/strict";
import { bodies, moons } from "../orbit-modules/data.js";
import { createEphemerisEngine } from "../orbit-modules/ephemeris-engine.js";
import {
  computeMoonPhase,
  computeRaySphereTransitShadow,
  evaluateLivePhenomena,
  findNextPhenomenonDay
} from "../orbit-modules/phenomena-engine.js";

// 1. Lunar phase geometry
const sunPos = { x: 0, y: 0, z: 0 };
const earthPos = { x: 22, y: 0, z: 0 };
const newMoon = computeMoonPhase(earthPos, { x: 20, y: 0, z: 0 }, sunPos);
assert.ok(newMoon.illumination < 0.02, `New moon illumination expected ~0, got ${newMoon.illumination}`);
assert.equal(newMoon.phaseNameAr, "محاق");

const fullMoon = computeMoonPhase(earthPos, { x: 24, y: 0, z: 0 }, sunPos);
assert.ok(fullMoon.illumination > 0.98, `Full moon illumination expected ~1, got ${fullMoon.illumination}`);
assert.equal(fullMoon.phaseNameAr, "بدر مكتمل");

const quarterMoon = computeMoonPhase(earthPos, { x: 22, y: 0, z: 2.0 }, sunPos);
assert.ok(Math.abs(quarterMoon.illumination - 0.5) < 0.06, `Quarter illumination ~0.5, got ${quarterMoon.illumination}`);

// 2. Solar / Lunar Eclipse & Galilean Transit 3D ray-sphere geometry
const solarHit = computeRaySphereTransitShadow({
  sunPos,
  occluderPos: { x: 19.5, y: 0, z: 0 },
  occluderRadius: 0.42,
  targetPos: earthPos,
  targetRadius: 1.5
});
assert.equal(solarHit.active, true);
assert.ok(solarHit.coverage > 0.7);
assert.ok(Math.abs(solarHit.hitPoint.x - (earthPos.x - 1.5)) < 0.05, "Shadow must land on Earth's sunward limb");

const lunarMiss = computeRaySphereTransitShadow({
  sunPos,
  occluderPos: { x: 22, y: 0, z: 3.0 },
  occluderRadius: 1.5,
  targetPos: { x: 24.9, y: 0, z: 0 },
  targetRadius: 0.42
});
assert.equal(lunarMiss.active, false);

// 3. Conjunction & Galilean transit detection
const live = evaluateLivePhenomena({
  sunPos,
  earthPos,
  moonPos: { x: 24.8, y: 0, z: 0 },
  jupiterPos: { x: 114, y: 0, z: 0 },
  jupiterRadius: 3.15,
  galileanMoons: [{ id: "io", name: "آيو", radius: 0.33, pos: { x: 109.2, y: 0, z: 0 } }],
  planetPositions: [
    { id: "mars", name: "المريخ", pos: { x: 33, y: 0, z: 0 } },
    { id: "jupiter", name: "المشتري", pos: { x: 114, y: 0, z: 0 } }
  ]
});
assert.equal(live.lunarEclipse.active, true);
assert.equal(live.jupiterTransits.length, 1);
assert.equal(live.conjunctions.length, 1);
assert.ok(live.conjunctions[0].separationDeg < 1.0);

// 4. Real ephemeris time-seeker finds an actual Jupiter Galilean moon transit within 5 days
const ephem = createEphemerisEngine({ AU: 22, DEG: Math.PI / 180, defaultPreset: "fast" });
const jupDef = bodies.find((b) => b.id === "jupiter");
const galDefs = ["io", "europa", "ganymede", "callisto"].map((id) => moons.find((m) => m.id === id));
const found = findNextPhenomenonDay({
  kind: "jupiter_transit",
  startDay: 0,
  maxSearchDays: 6,
  stepDays: 0.03,
  getStateAtDay: (day) => {
    const jPos = ephem.getBodyPosition(jupDef, day);
    return {
      sunPos: { x: 0, y: 0, z: 0 },
      earthPos: { x: 22, y: 0, z: 0 },
      moonPos: { x: 22, y: 0, z: 3 },
      jupiterPos: jPos,
      jupiterRadius: jupDef.r,
      galileanMoons: galDefs.map((md) => ({
        id: md.id,
        name: md.name,
        radius: md.r,
        pos: ephem.getMoonPosition(md, day, jPos)
      })),
      planetPositions: []
    };
  }
});
assert.ok(found && found.day > 0, "Should locate real Galilean transit within 6 simulated days");

console.log("PHASE5_TESTS_OK: verified lunar phases, eclipse cones, Galilean transit shadows, conjunctions, and ephemeris seeker.");
