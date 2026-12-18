import assert from "node:assert/strict";
import fs from "node:fs";
import { bodies, moons, climateProfiles, envModeById, geoProfiles } from "../orbit-modules/data.js";
import {
  PHYSICAL_DATA_BY_ID,
  computeApparentAngularRadiusRad,
  computeSolarAngularDiameterDeg,
  computeSurfaceSolarEclipseOcclusion
} from "../orbit-modules/scientific-data.js";
import { isGasGiantWorld, getPlungeLayers, getWorldSurvivalSnapshot } from "../orbit-modules/world-immersion.js";
import { computeSuitEnvironmentalPhysics } from "../orbit-modules/eva-character.js";
import { computeRoverDynamicsStep, computeRoverSlopeAngles } from "../orbit-modules/rover-engine.js";
import { getLandmarksForWorld } from "../orbit-modules/surface-landmarks.js";
import {
  altitudeRatioToDepthKm,
  sampleContinuousAtmosphere,
  getCloudDeckSpecs,
  computePlungeBuoyancyPhysics
} from "../orbit-modules/atmospheric-engine.js";
import { getMoonVisualStyle } from "../orbit-modules/moon-phenomena.js";

const skySrc = fs.readFileSync("orbit-modules/surface-sky-engine.js", "utf8");
const detSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8");

const extractKeys = (src, constName) => {
  const m = src.match(new RegExp(`const ${constName} = \\{([\\s\\S]*?)\\n\\};`));
  if (!m) return new Set();
  return new Set([...m[1].matchAll(/^\s{2}([a-z0-9_]+):\s*\{/gm)].map((x) => x[1]));
};
const skyKeys = extractKeys(skySrc, "WORLD_SKY_PROFILES");
const groundKeys = extractKeys(detSrc, "WORLD_GROUND_STYLES");

const allWorlds = [
  ...bodies.map((b) => ({ ...b, kind: "planet" })),
  ...moons.map((m) => ({ ...m, kind: "moon" }))
];

assert.equal(allWorlds.length, 30, "Solar System catalog covers 11 bodies + 19 moons = 30 worlds");

const summary = [];
for (const w of allWorlds) {
  const id = w.id;
  const clim = climateProfiles[id];
  const mode = envModeById[id];
  const geo = geoProfiles[id];
  const phys = PHYSICAL_DATA_BY_ID[id];
  const isGas = isGasGiantWorld(id);
  const canEva = Boolean(geo?.solid && mode !== "gas_storm" && mode !== "gas_ice_storm");
  const landmarks = getLandmarksForWorld(id);

  assert.ok(clim, `${id} has climateProfiles`);
  assert.ok(mode, `${id} has envModeById`);
  assert.ok(geo, `${id} has geoProfiles`);
  assert.ok(phys, `${id} has PHYSICAL_DATA_BY_ID`);

  if (geo.solid) {
    assert.ok(groundKeys.has(id), `${id} has WORLD_GROUND_STYLES`);
    assert.ok(landmarks.length >= 1, `${id} has >= 1 surface landmark`);
    assert.equal(canEva, true, `${id} supports EVA & 6x6 Rover`);
  } else {
    assert.equal(canEva, false, `${id} gas/ice giant blocks solid-surface EVA`);
  }

  const pBar = Number(clim.pressureBar || 0);
  if (!skyKeys.has(id)) {
    assert.ok(pBar < 0.005, `${id} without explicit WORLD_SKY_PROFILES must be vacuum (<0.005 bar)`);
  }

  const surv = getWorldSurvivalSnapshot(id, clim, 1.01, 0, true);
  assert.ok(surv && typeof surv.badge === "string" && surv.summary.length > 0, `${id} survival HUD valid`);

  if (isGas) {
    const layers = getPlungeLayers(id);
    assert.equal(layers.length, 4, `${id} has 4 atmospheric plunge strata`);
    assert.ok(getCloudDeckSpecs(id).length >= 3, `${id} has 3D cloud decks`);
    for (const layer of layers) {
      const depthKm = altitudeRatioToDepthKm(id, layer.altMul);
      const state = sampleContinuousAtmosphere({ id, depthKm, latDeg: 12 });
      const buoy = computePlungeBuoyancyPhysics({ id, altRatio: layer.altMul, verticalVelScene: 0.02 });
      assert.ok(state && Number.isFinite(state.pressureBar) && Number.isFinite(state.tempC) && state.densityKgM3 > 0);
      assert.ok(Number.isFinite(buoy.dragDecelRatio) && Number.isFinite(buoy.buoyancyFactor) && buoy.verticalSpeedScale > 0);
    }
  }

  let suit = null;
  let rover = null;
  if (canEva) {
    suit = computeSuitEnvironmentalPhysics({
      pressureBar: pBar,
      tempC: Number(clim.tempC),
      windKmh: Number(clim.windKmh),
      gravityMs2: Math.max(0.001, geo.gravity),
      gustPhase: 0.7
    });
    for (const [k, v] of Object.entries(suit)) {
      assert.ok(Number.isFinite(v), `${id} suit.${k} finite`);
    }
    rover = computeRoverDynamicsStep({
      currentSpeed: 0.5,
      steerAngle: 0.12,
      throttleInput: 1,
      steerInput: -0.4,
      boost: true,
      gravityMs2: Math.max(0.001, geo.gravity),
      mediumDragMul: suit.mediumDragMul,
      dt: 0.016
    });
    assert.ok(Number.isFinite(rover.speed) && Number.isFinite(rover.traction) && rover.traction >= 0.32);
    const slope = computeRoverSlopeAngles({ hFront: 0.002, hBack: 0, hLeft: 0, hRight: 0.001, wheelBase: 0.01, trackWidth: 0.01 });
    assert.ok(Number.isFinite(slope.pitchRad) && Number.isFinite(slope.rollRad));
  }

  let parentAngDeg = 0;
  if (w.kind === "moon" && w.host) {
    const hostRadKm = PHYSICAL_DATA_BY_ID[w.host].radiusKm;
    parentAngDeg = computeApparentAngularRadiusRad(hostRadKm, w.orbitKm) * 2 * (180 / Math.PI);
    assert.ok(parentAngDeg > 0.5 && parentAngDeg < 60, `${id} realistic host angular diameter: ${parentAngDeg}`);
    const hostA = bodies.find((b) => b.id === w.host)?.a || 1.0;
    const ecl = computeSurfaceSolarEclipseOcclusion({
      observerPos: { x: 100, y: 0, z: 0 },
      hostPos: { x: 96, y: 0, z: 0 },
      sunPos: { x: 0, y: 0, z: 0 },
      hostRadiusKm: hostRadKm,
      hostDistanceKm: w.orbitKm,
      solarDistanceAu: hostA
    });
    assert.equal(ecl.occlusion, 1.0, `${id} supports full planetary solar eclipse`);
  }

  const bodyA = w.a || bodies.find((b) => b.id === w.host)?.a || 1.0;
  const solarDeg = computeSolarAngularDiameterDeg(bodyA);
  assert.ok(solarDeg > 0.005 && solarDeg < 2.0, `${id} finite realistic Sun angular deg`);

  summary.push({
    id,
    solid: geo.solid,
    sky: skyKeys.has(id) ? "custom" : "vacuum",
    parentAngDeg: Number(parentAngDeg.toFixed(2)),
    solarDeg: Number(solarDeg.toFixed(3)),
    jumpM: suit ? Number(suit.jumpHeightMeters.toFixed(1)) : null,
    plume: Boolean(w.kind === "moon" && getMoonVisualStyle(id)?.plume)
  });
}

console.log("ALL_30_WORLDS_REALISM_OK", {
  total: allWorlds.length,
  solidWorlds: summary.filter((s) => s.solid).length,
  giantWorlds: summary.filter((s) => !s.solid).length,
  moonsWithHostSky: summary.filter((s) => s.parentAngDeg > 0).length
});
