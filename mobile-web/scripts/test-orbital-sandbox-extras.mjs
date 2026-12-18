import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "../assets/vendor/three/build/three.module.js";
import {
  HISTORIC_PROBES,
  computeSolarOutpostPowerW,
  computeLightPingDelaySeconds,
  evaluateHabitableZoneAu,
  createOrbitalSandboxExtras
} from "../orbit-modules/orbital-sandbox-extras.js";

const scene = new THREE.Scene();
const root = new THREE.Group();
scene.add(root);
const AU = 22;
const extras = createOrbitalSandboxExtras(THREE, scene, root, { AU });

// 1. Optical Telescope Zoom Cycle
assert.equal(extras.getTelescopeZoom(), 1);
assert.equal(extras.cycleTelescopeZoom(), 12);
assert.equal(extras.cycleTelescopeZoom(), 36);
assert.equal(extras.cycleTelescopeZoom(), 90);
assert.equal(extras.cycleTelescopeZoom(), 1);

// 2. Historic Deep-Space Probes (JWST @ L2, Parker Solar Probe, Voyager 1)
extras.updateHistoricProbes(120, new THREE.Vector3(0, 0, 0), new THREE.Vector3(AU, 0, 0));
const jwstPos = extras.getProbeWorldPos("jwst");
const parkerPos = extras.getProbeWorldPos("parker");
const voyagerPos = extras.getProbeWorldPos("voyager1");
assert.ok(jwstPos && jwstPos.x > AU + 2.0, "JWST orbits anti-sunward behind Earth at L2");
assert.ok(parkerPos && parkerPos.length() < AU * 0.6, "Parker probe orbits close to the Sun");
assert.ok(voyagerPos && voyagerPos.length() > AU * 40, "Voyager 1 sits far past outer planets");
assert.ok(HISTORIC_PROBES.voyager1 && HISTORIC_PROBES.jwst && HISTORIC_PROBES.parker, "Probe metadata catalog complete");

// 3. Free Gravity Slingshot & Impact Probe
const txt = extras.launchSlingshotProbe(new THREE.Vector3(20, 0, 0), new THREE.Vector3(0, 0, -1), 12);
assert.ok(txt.includes("كم/ث"), "Slingshot launch status displays km/s speed");
const wells = [
  { id: "sun", nameAr: "الشمس", pos: new THREE.Vector3(0, 0, 0), radius: 5.2, mu: 4800 },
  { id: "mars", nameAr: "المريخ", pos: new THREE.Vector3(20, 0, -2.5), radius: 1.2, mu: 22 }
];
let slingStatus = "";
for (let i = 0; i < 12; i += 1) {
  slingStatus = extras.updateSlingshotProbe(0.03, wells) || "";
}
assert.ok(slingStatus.length > 5, "Slingshot probe integrates velocity and detects proximity/impact");

// 4. Speed-of-Light Radio Ping
const marsDelaySec = computeLightPingDelaySeconds({ distanceKm: 225000000 });
assert.ok(marsDelaySec > 1400 && marsDelaySec < 1600, `Mars round-trip ~1501s, got ${marsDelaySec}`);
const pingMsg = extras.triggerLightPing({
  fromWorld: new THREE.Vector3(33, 0, 0),
  toWorld: new THREE.Vector3(0, 0, 0),
  distanceKm: 225000000,
  targetName: "الأرض"
});
assert.ok(pingMsg.includes("دقيقة"), "Light ping formats minutes for interplanetary distance");
const interDelay = computeLightPingDelaySeconds({ interstellarLy: 4.24 });
assert.ok(interDelay > 8 * 31500000, "Interstellar light ping uses round-trip light years");
extras.updateLightPing(0.5);

// 5. Habitable Zone Luminosity Scaling
const hz1 = extras.setHabitableZoneVisible(true, 1.0);
assert.ok(hz1.earthStatus.includes("داخل"), "Earth sits inside Habitable Zone at 1.0x Sun");
const hzHot = evaluateHabitableZoneAu(2.2);
assert.ok(hzHot.earthStatus.includes("حار"), "Earth overheats when solar luminosity doubles to 2.2x");

// 6. Solar Outpost Watts Physics
const wEarth = computeSolarOutpostPowerW({ solarFluxWm2: 1361, atmosphereAtmoTransmission: 1.0, cosIncidence: 1.0 });
const wTitan = computeSolarOutpostPowerW({ solarFluxWm2: 15, atmosphereAtmoTransmission: 0.12, cosIncidence: 0.9 });
assert.ok(wEarth > 6000 && wTitan < 10, `Solar Outpost power scales physically: Earth=${wEarth}W, Titan=${wTitan}W`);
const watts = extras.deploySolarOutpost({
  planetCenter: new THREE.Vector3(33, 0, 0),
  radialDir: new THREE.Vector3(0, 1, 0),
  surfaceRadius: 1.2,
  sunDir: new THREE.Vector3(1, 0.5, 0).normalize(),
  solarFluxWm2: 589,
  atmoTrans: 0.82
});
assert.ok(watts > 100, "Deployed Mars solar outpost produces realistic wattage");

// 7. Static wiring verification in orbit.html, orbit.js, and sw.js
const orbitHtml = fs.readFileSync("orbit.html", "utf8");
const orbitJs = fs.readFileSync("orbit.js", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");
for (const id of [
  "historicProbeSelect",
  "probeVisitBtn",
  "launchProbeBtn",
  "lightPingBtn",
  "telescopeBtn",
  "habZoneCheck",
  "habLumRange",
  "expOutpostBtn",
  "expTelescopeBtn",
  "expLightPingBtn",
  "telescopeReticle"
]) {
  assert.ok(orbitHtml.includes(`id="${id}"`), `orbit.html missing id="${id}"`);
  assert.ok(orbitJs.includes(id), `orbit.js missing reference to ${id}`);
}
assert.ok(swJs.includes("orbital-sandbox-extras.js"), "sw.js caches orbital-sandbox-extras.js");

console.log("ORBITAL_SANDBOX_EXTRAS_TESTS_OK", {
  earthOutpostW: Math.round(wEarth),
  marsOutpostW: Math.round(watts),
  titanOutpostW: Number(wTitan.toFixed(2)),
  marsLightDelayMin: Number((marsDelaySec / 60).toFixed(1))
});
