import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as THREE from "../assets/vendor/three/build/three.module.js";
import {
  ATMOSPHERE_SCALE_HEIGHT_KM,
  computeLocalPlanetaryEnvironment,
  getWorldSurvivalSnapshot
} from "../orbit-modules/world-immersion.js";

// 1. Mars barometric pressure continuity across MOLA extremes (+21.2 km Olympus Mons vs 0 km Datum vs -7.15 km Hellas)
const marsClimate = { tempC: -63, pressureBar: 0.006, windKmh: 60 };
const solarNoon = { dayView: 1.0, night: 0, twilight: 0 };
const solarNight = { dayView: 0.0, night: 1, twilight: 0 };

const olyEnv = computeLocalPlanetaryEnvironment({
  id: "mars",
  baseClimate: marsClimate,
  latDeg: 18.65,
  lonDeg: -133.8,
  elevationKm: 21.2,
  solarState: solarNoon
});
const datumEnv = computeLocalPlanetaryEnvironment({
  id: "mars",
  baseClimate: marsClimate,
  latDeg: 0,
  lonDeg: 0,
  elevationKm: 0,
  solarState: solarNoon
});
const hellasEnv = computeLocalPlanetaryEnvironment({
  id: "mars",
  baseClimate: marsClimate,
  latDeg: -42.4,
  lonDeg: 70.5,
  elevationKm: -7.15,
  solarState: solarNoon
});
const polarEnv = computeLocalPlanetaryEnvironment({
  id: "mars",
  baseClimate: marsClimate,
  latDeg: 84,
  lonDeg: 20,
  elevationKm: 0,
  solarState: solarNoon
});

assert.ok(ATMOSPHERE_SCALE_HEIGHT_KM.mars === 11.1, "Mars scale height H = 11.1 km");
assert.ok(olyEnv.pressureBar < 0.0012 && olyEnv.pressureBar > 0.0007, `Olympus Mons thin summit pressure ~0.00089 bar, got ${olyEnv.pressureBar}`);
assert.equal(datumEnv.pressureBar, 0.006, "Mars datum reference pressure is 0.006 bar");
assert.ok(hellasEnv.pressureBar > 0.010 && hellasEnv.pressureBar < 0.013, `Hellas deep basin pressure ~0.0114 bar, got ${hellasEnv.pressureBar}`);
assert.ok(olyEnv.tempC < datumEnv.tempC - 40, `Olympus Mons (${olyEnv.tempC}C) significantly colder than datum (${datumEnv.tempC}C) via lapse`);
assert.ok(polarEnv.polarFrostFrac > 0.75 && datumEnv.polarFrostFrac === 0, `Polar cap frost gradient (${polarEnv.polarFrostFrac}) vs equator (${datumEnv.polarFrostFrac})`);

// 2. Smooth geothermal gradient on Io around Loki Patera (no sudden boundary cliff)
const ioClimate = { tempC: -140, pressureBar: 0, windKmh: 0 };
const io0 = computeLocalPlanetaryEnvironment({ id: "io", baseClimate: ioClimate, anomalyDistanceKm: 0, featureRadiusKm: 100 });
const io100 = computeLocalPlanetaryEnvironment({ id: "io", baseClimate: ioClimate, anomalyDistanceKm: 100, featureRadiusKm: 100 });
const io220 = computeLocalPlanetaryEnvironment({ id: "io", baseClimate: ioClimate, anomalyDistanceKm: 220, featureRadiusKm: 100 });
const io500 = computeLocalPlanetaryEnvironment({ id: "io", baseClimate: ioClimate, anomalyDistanceKm: 500, featureRadiusKm: 100 });
assert.ok(io0.tempC > io100.tempC && io100.tempC > io220.tempC && io220.tempC > io500.tempC, "Io caldera thermal field decays strictly monotonically with distance");
assert.ok(io0.volcanicHeatFrac === 1 && io500.volcanicHeatFrac === 0, "Volcanic heat fraction smoothly bounded 1 -> 0");

// 3. Survival snapshot integration honors localGeoState without breaking legacy signature
const olySnap = getWorldSurvivalSnapshot({
  id: "mars",
  climate: marsClimate,
  gravity: 3.71,
  solarState: solarNoon,
  localGeoState: { latDeg: 18.65, lonDeg: -133.8, elevationKm: 21.2 }
});
const hellasSnap = getWorldSurvivalSnapshot({
  id: "mars",
  climate: marsClimate,
  gravity: 3.71,
  solarState: solarNight,
  localGeoState: { latDeg: -42.4, lonDeg: 70.5, elevationKm: -7.15 }
});
assert.ok(olySnap.pressureBar < hellasSnap.pressureBar, "Survival HUD reflects barometric delta across elevation");

const legacyMoonSnap = getWorldSurvivalSnapshot({
  id: "moon",
  climate: { tempC: -20, pressureBar: 0, windKmh: 0 },
  gravity: 1.62,
  solarState: solarNoon
});
assert.equal(legacyMoonSnap.tempC, 120, "Legacy caller without localGeoState preserves exact lunar noon temperature");

// 4. Verify real Three.js MeshStandardMaterial shader hook targets used by surface-details.js
const stdVert = THREE.ShaderLib.standard.vertexShader;
const stdFrag = THREE.ShaderLib.standard.fragmentShader;
for (const token of ["#include <common>", "#include <begin_vertex>"]) {
  assert.ok(stdVert.includes(token), `ShaderLib.standard vertexShader includes ${token}`);
}
for (const token of ["#include <common>", "#include <emissivemap_fragment>", "#include <dithering_fragment>"]) {
  assert.ok(stdFrag.includes(token), `ShaderLib.standard fragmentShader includes ${token}`);
}

// 5. Runtime SurfaceDetailsEngine instantiation & verification of edge feather + colorSampler albedo + continuous rock harmonization
const fakeCanvas = () => ({
  width: 64,
  height: 64,
  getContext: () => ({
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {}
  })
});
globalThis.document = {
  createElement: (tag) => (tag === "canvas" ? fakeCanvas() : {})
};

const threeUrl = pathToFileURL(path.resolve("assets/vendor/three/build/three.module.js")).href;
const sdSrc = fs.readFileSync("orbit-modules/surface-details.js", "utf8")
  .replace("import * as THREE from 'three';", `import * as THREE from '${threeUrl}';`);
const sdModUrl = `data:text/javascript;base64,${Buffer.from(sdSrc, "utf8").toString("base64")}`;
const { SurfaceDetailsEngine } = await import(sdModUrl);

const scene = new THREE.Scene();
const engine = new SurfaceDetailsEngine(scene);
assert.ok(engine.groundMaterial.transparent === true, "groundMaterial must be transparent for perimeter alpha feathering");
assert.equal(engine.groundMesh.renderOrder, 2, "groundMesh renderOrder = 2 over globe");

const edgeAttr = engine.groundGeo.attributes.aEdgeAlpha;
assert.ok(edgeAttr, "aEdgeAlpha attribute must exist");
const centerAlpha = edgeAttr.getX(0);
const rimAlpha = edgeAttr.getX(engine.groundRings * engine.groundSegs);
assert.ok(centerAlpha === 1.0 && rimAlpha === 0.0, `Expected edgeAlpha 1.0 -> 0.0, got ${centerAlpha} -> ${rimAlpha}`);

// Build a synthetic planet colorSampler: dark bluish-charcoal north/south, warm rusty red equator
const cW = 32;
const cH = 16;
const cData = new Uint8ClampedArray(cW * cH * 4);
for (let y = 0; y < cH; y += 1) {
  for (let x = 0; x < cW; x += 1) {
    const p = (y * cW + x) * 4;
    const eq = y >= 5 && y <= 10;
    cData[p] = eq ? 210 : 70;
    cData[p + 1] = eq ? 100 : 85;
    cData[p + 2] = eq ? 60 : 120;
    cData[p + 3] = 255;
  }
}
const colorSampler = { width: cW, height: cH, data: cData };

engine.activate("mars");
const equatorCam = new THREE.Vector3(20.1, 0, 0);
engine.update(equatorCam, new THREE.Vector3(0, 0, 0), 20, () => 0, new THREE.Quaternion(), colorSampler, { polarFrostFrac: 0, volcanicHeatFrac: 0 });
const eqColor = {
  r: engine.groundGeo.attributes.color.getX(0),
  g: engine.groundGeo.attributes.color.getY(0),
  b: engine.groundGeo.attributes.color.getZ(0)
};
assert.ok(eqColor.r > eqColor.b * 2.5, `Equatorial vertex color should preserve warm rust map hue, got R=${eqColor.r.toFixed(3)}, B=${eqColor.b.toFixed(3)}`);

// Move smoothly to Mars pole with continuous frost weighting -> ground & boulders become frost-tinted gradually
const eqBoulderB = engine.boulderMaterial.color.b;
const poleCam = new THREE.Vector3(0, 20.1, 0);
for (let f = 0; f < 6; f += 1) {
  engine.update(poleCam, new THREE.Vector3(0, 0, 0), 20, () => 0, new THREE.Quaternion(), colorSampler, { polarFrostFrac: 0.9, volcanicHeatFrac: 0 });
}
const poleColor = {
  r: engine.groundGeo.attributes.color.getX(0),
  g: engine.groundGeo.attributes.color.getY(0),
  b: engine.groundGeo.attributes.color.getZ(0)
};
assert.ok(poleColor.b > eqColor.b * 2.0, `Polar vertex color should blend smoothly into frost-ice hue, got B=${poleColor.b.toFixed(3)}`);
assert.ok(engine.boulderMaterial.color.b > eqBoulderB * 3.0 && engine.boulderMaterial.color.b > 0.3, `Scattered boulders harmonize toward polar ice albedo, got B=${engine.boulderMaterial.color.b.toFixed(3)}`);

// 6. Verify Galaxy F13 / lowEndMobile budget in SurfaceDetailsEngine
const mobileEngine = new SurfaceDetailsEngine(new THREE.Scene(), {
  mobileLiteMode: true,
  lowEndMobile: true,
  ultraLowEndMobile: true
});
assert.equal(mobileEngine.groundRings, 24, "lowEndMobile uses 24 rings");
assert.equal(mobileEngine.groundSegs, 40, "lowEndMobile uses 40 segs");
assert.equal(mobileEngine.instancesCount, 72, "lowEndMobile uses 72 boulders instead of 240");
assert.equal(mobileEngine.boulderMesh.castShadow, false, "lowEndMobile skips redundant boulder shadow flags");
mobileEngine.activate("mars");
mobileEngine.update(equatorCam, new THREE.Vector3(0, 0, 0), 20, () => 0, new THREE.Quaternion(), colorSampler, { polarFrostFrac: 0.1, volcanicHeatFrac: 0 });
assert.ok(mobileEngine.groundGeo.attributes.position.count === 1000, `lowEndMobile grid vertex count = 1000, got ${mobileEngine.groundGeo.attributes.position.count}`);

// Verify orbit.js wiring
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("colorSampler: { width: outW, height: outH, data: px }"), "makeReliefFromTexture exposes colorSampler");
assert.ok(orbitSrc.includes("localGeoState: surface.isGasPlunge ? null : {"), "updateImmersiveFlight supplies localGeoState");
assert.ok(orbitSrc.includes("tRuntimeNow?.colorSampler || null"), "orbit.js passes colorSampler to surfaceDetails.update");
assert.ok(orbitSrc.includes("UNMASKED_RENDERER_WEBGL") && orbitSrc.includes("isBudgetMobileGpu"), "Mali-G52 GPU heuristic survives Chrome UA reduction");
assert.ok(orbitSrc.includes("downscaleTextureForDevice(tex, maxW)"), "8K texture downscaler wired in loadTex");

console.log("SEAMLESS_CONTINUITY_OK");
