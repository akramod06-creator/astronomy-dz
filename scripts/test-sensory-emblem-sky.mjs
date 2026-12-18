import assert from "node:assert/strict";
import fs from "node:fs";
import { computeSuitEnvironmentalPhysics } from "../orbit-modules/eva-character.js";
import {
  computeApparentAngularRadiusRad,
  computeSolarAngularDiameterDeg,
  computePhysicalBodyDistanceKm
} from "../orbit-modules/scientific-data.js";

// 1. Suit environmental physics (pressure, temp, wind, gravity)
const venusSuit = computeSuitEnvironmentalPhysics({ pressureBar: 92, tempC: 464, windKmh: 360, gravityMs2: 8.87 });
const moonSuit = computeSuitEnvironmentalPhysics({ pressureBar: 0, tempC: -130, windKmh: 0, gravityMs2: 1.62 });
const titanSuit = computeSuitEnvironmentalPhysics({ pressureBar: 1.45, tempC: -179, windKmh: 45, gravityMs2: 1.35 });

assert.ok(venusSuit.pressureStrainPct > 90, "Venus 92 bar should exert >90% crushing suit strain");
assert.ok(venusSuit.mediumDragMul < 0.75, "Supercritical CO2 fluid resists walking motion");
assert.ok(venusSuit.heatShimmer > 0.8, "Venus 464C triggers strong visor heat shimmer");
assert.equal(moonSuit.windForceN, 0, "Moon vacuum has 0 wind force");
assert.ok(moonSuit.frostCreep > 0.4, "Moon night freezes visor frost");
assert.ok(moonSuit.jumpHeightMeters > 10, "Moon low gravity boosts jump arc >10m");
assert.ok(titanSuit.windForceN > 5, "Dense 1.45 bar cold nitrogen on Titan produces measurable aerodynamic push");

// 2. Real solar angular diameters at true AU distances
const sunMerc = computeSolarAngularDiameterDeg(0.387);
const sunEarth = computeSolarAngularDiameterDeg(1.0);
const sunMars = computeSolarAngularDiameterDeg(1.524);
const sunPluto = computeSolarAngularDiameterDeg(39.48);

assert.ok(sunMerc > 1.3 && sunMerc < 1.45, `Expected ~1.38 deg on Mercury, got ${sunMerc}`);
assert.ok(sunEarth > 0.51 && sunEarth < 0.55, `Expected ~0.533 deg on Earth, got ${sunEarth}`);
assert.ok(sunMars > 0.33 && sunMars < 0.37, `Expected ~0.35 deg on Mars, got ${sunMars}`);
assert.ok(sunPluto > 0.01 && sunPluto < 0.02, `Expected ~0.014 deg on Pluto, got ${sunPluto}`);

// 3. Real physical moon/planet angular widths in host-centric systems
const earthFromMoonKm = computePhysicalBodyDistanceKm({
  observerId: "moon",
  observerHostId: "earth",
  observerOrbitKm: 384400,
  observerPosScene: { x: 24, y: 0, z: 0 },
  observerHostPosScene: { x: 22, y: 0, z: 0 },
  surfaceUp: { x: 1, y: 0, z: 0 },
  targetId: "earth",
  targetPosScene: { x: 22, y: 0, z: 0 }
});
const earthAngDeg = computeApparentAngularRadiusRad(6371, earthFromMoonKm) * 2 * (180 / Math.PI);
assert.ok(earthAngDeg > 1.8 && earthAngDeg < 2.0, `Earth from Moon should span ~1.9 deg, got ${earthAngDeg}`);

const jupFromIoKm = computePhysicalBodyDistanceKm({
  observerId: "io",
  observerHostId: "jupiter",
  observerOrbitKm: 421700,
  observerPosScene: { x: 118, y: 0, z: 0 },
  observerHostPosScene: { x: 114, y: 0, z: 0 },
  surfaceUp: { x: -1, y: 0, z: 0 },
  targetId: "jupiter",
  targetPosScene: { x: 114, y: 0, z: 0 }
});
const jupAngDeg = computeApparentAngularRadiusRad(69911, jupFromIoKm) * 2 * (180 / Math.PI);
assert.ok(jupAngDeg > 18 && jupAngDeg < 20.5, `Jupiter from Io should span ~19 deg, got ${jupAngDeg}`);

// 4. Astronomy DZ badge asset & organic sculpted astronaut wiring checks
assert.ok(fs.existsSync("assets/astronomy-dz-badge.jpg"), "Astronomy DZ badge asset saved in assets/");
const evaSrc = fs.readFileSync("orbit-modules/eva-character.js", "utf8");
assert.ok(evaSrc.includes("flagEmblemFront") && evaSrc.includes("packPatch"), "Astronaut suit & planted flag use custom emblem");
assert.ok(!evaSrc.includes("BoxGeometry"), "Astronaut body uses anatomical curved geometries, zero blocky BoxGeometry");
assert.ok(evaSrc.includes("LatheGeometry") && evaSrc.includes("CapsuleGeometry") && evaSrc.includes("TubeGeometry"),
  "Astronaut uses contoured LatheGeometry chest, CapsuleGeometry limbs, and TubeGeometry oxygen hoses");
const swSrc = fs.readFileSync("sw.js", "utf8");
assert.ok(swSrc.includes("astronomy-dz-badge.jpg"), "Badge cached by sw.js");

const skySrc = fs.readFileSync("orbit-modules/surface-sky-engine.js", "utf8");
assert.ok(skySrc.includes("io: {") && skySrc.includes("uHasAurora") && skySrc.includes("renderOrder = -985"),
  "SurfaceSkyEngine includes NASA Io exosphere profile, 3D shaded parent planet shader, and aurora");
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(!orbitSrc.includes("repeating-linear-gradient(180deg, rgba(255,140,60"),
  "worldVisorOverlay does not draw horizontal CRT scanline bars over sky stars");
assert.ok(orbitSrc.includes("lastStepQuat") && orbitSrc.includes("rotateAnchor") && orbitSrc.includes("surfaceTracks?.rotateAround"),
  "Moons synchronize exact 3D quaternion across sphere mesh, EVA anchors, tracks, and camera");
const detSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8");
assert.ok(detSrc.includes("Math.max(0.006, planetRadius * 0.125)") && detSrc.includes("lastQuat.angleTo(bodyQuat)"),
  "SurfaceDetailsEngine scales patch spread proportionally on tiny moons and refreshes on body quaternion delta");
const htmlSrc = fs.readFileSync("orbit.html", "utf8");
assert.ok(!htmlSrc.includes("repeating-linear-gradient(0deg, rgba(255, 70, 70"),
  "Lost visor CSS does not overlay horizontal CRT bars");

console.log("SENSORY_EMBLEM_SKY_TESTS_OK: verified suit barometric/thermal/wind physics, real solar & planetary sky angular widths, and Astronomy DZ branded EVA suit/flag.");
