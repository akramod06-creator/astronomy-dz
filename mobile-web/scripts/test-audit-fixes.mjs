import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import * as THREE from "../assets/vendor/three/build/three.module.js";

// 1. Verify SurfaceSkyEngine 3D spherical Moon/sky bodies + zero raw orbital Moon overlap in orbit.js
const skySrc = fs.readFileSync("orbit-modules/surface-sky-engine.js", "utf8");
assert.ok(skySrc.includes("this.skyBodyPool"), "SurfaceSkyEngine must build 3D skyBodyPool spheres");
assert.ok(skySrc.includes("uIsAirless") && skySrc.includes("uEarthshine"), "Sky body shader must model airless regolith & earthshine");
assert.ok(!skySrc.includes("context.drawImage(image, cx - radiusPx"), "Must not squash 2D equirectangular stickers over Moon/planets");

const threeUrl = pathToFileURL(path.resolve("assets/vendor/three/build/three.module.js")).href;
const sciUrl = pathToFileURL(path.resolve("orbit-modules/scientific-data.js")).href;
const patchedSkySrc = skySrc
  .replace("from 'three';", `from '${threeUrl}';`)
  .replace("from './scientific-data.js';", `from '${sciUrl}';`);
const { SurfaceSkyEngine } = await import(`data:text/javascript;base64,${Buffer.from(patchedSkySrc, "utf8").toString("base64")}`);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 2000);
camera.position.set(0, 10, 0);
camera.lookAt(0, 10, -10);
const ctxCalls = [];
const fakeOverlay = {
  width: 1280,
  height: 720,
  dataset: {},
  style: {},
  setAttribute() {},
  getContext: () => ({
    setTransform() {},
    clearRect() {},
    save() {},
    restore() {},
    beginPath() {},
    arc() {},
    rect() {},
    roundRect() {},
    fill() {},
    stroke() {},
    fillText(txt) { ctxCalls.push({ op: "fillText", txt }); },
    drawImage() { throw new Error("2D sticker drawImage must NOT be called for Moon/resolved discs"); }
  })
};
const origDocument = globalThis.document;
globalThis.document = {
  createElement: (tag) => (tag === "canvas" ? fakeOverlay : { style: {} })
};
try {
  const engine = new SurfaceSkyEngine(scene, camera, {
    domElement: { width: 1280, height: 720, parentElement: { appendChild() {} } }
  });
  engine.activate("earth", { pressureBar: 1.013, pressureScale: 1.0 }, null, new THREE.Vector3(0, 400, -400), 1.0);
  const res = engine.update(
    new THREE.Vector3(0, 400, -400),
    new THREE.Vector3(0, 10, 0),
    null,
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 400, -400),
    [],
    [{
      id: "moon",
      name: "القمر",
      worldPosition: new THREE.Vector3(0, 150, -300),
      radiusKm: 1737.4,
      distanceKm: 384400,
      isAirless: true,
      earthshine: 1.0,
      texture: { image: { naturalWidth: 1024 } },
      quaternion: new THREE.Quaternion(),
      colorCss: "#d8dee9"
    }],
    null,
    0
  );
  assert.equal(res.visibleSkyBodies.length, 1, "Earth's Moon should be tracked in visibleSkyBodies");
  assert.ok(Math.abs(res.visibleSkyBodies[0].angDeg - 0.518) < 0.03, `Expected true lunar angular size ~0.52 deg, got ${res.visibleSkyBodies[0].angDeg}`);
  assert.equal(engine.skyBodyPool[0].visible, true, "Earth's Moon must render as real 3D WebGL sphere slot 0");
  const moonSkyScale = engine.skyBodyPool[0].scale.x;
  assert.ok(moonSkyScale > 2.0 && moonSkyScale < 2.4, `Expected strict NASA 1:1 lunar 3D sky sphere scale ~2.19, got ${moonSkyScale}`);
  assert.equal(engine.skyBodyPool[0].material.uniforms.uIsAirless.value, 1.0);
  assert.equal(engine.skyBodyPool[0].material.uniforms.uEarthshine.value, 1.0);

  // Check offscreen moon cue renders direction pill when camera faces away from Moon above horizon
  ctxCalls.length = 0;
  engine.update(
    new THREE.Vector3(0, 400, -400),
    new THREE.Vector3(0, 10, 0),
    null,
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 400, -400),
    [],
    [{
      id: "moon",
      name: "القمر",
      worldPosition: new THREE.Vector3(260, 140, 220),
      radiusKm: 1737.4,
      distanceKm: 384400,
      isAirless: true,
      earthshine: 1.0,
      texture: { image: { naturalWidth: 1024 } },
      quaternion: new THREE.Quaternion(),
      colorCss: "#d8dee9"
    }],
    null,
    0
  );
  assert.ok(ctxCalls.some((c) => c.txt.includes("القمر") && c.txt.includes("0.52°")), "Expected offscreen lunar direction cue when Moon is above horizon outside viewport");

  // Apollo Earthrise view from Lunar surface: verify ~1.90° Earth + clouds, water glint & nightside cities
  const earthTex = { id: "earth" };
  const cloudTex = { id: "clouds" };
  const waterTex = { id: "water" };
  const cityTex = { id: "cities" };
  engine.activate("moon", { pressureBar: 0, pressureScale: 1.0 }, {
    parentId: "earth",
    texture: earthTex,
    cloudMap: cloudTex,
    waterMap: waterTex,
    cityMap: cityTex,
    distance: 384400,
    radius: 6371,
    worldPosition: new THREE.Vector3(0, 120, -300),
    hasRings: false
  }, new THREE.Vector3(400, 100, -100), 1.0);
  const apolloRes = engine.update(
    new THREE.Vector3(400, 100, -100),
    new THREE.Vector3(0, 10, 0),
    new THREE.Vector3(0, 120, -300),
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(400, 100, -100),
    [],
    [{ id: "earth", name: "الأرض", worldPosition: new THREE.Vector3(0, 120, -300), radiusKm: 6371, distanceKm: 384400 }],
    null,
    0,
    { cloudMap: cloudTex, waterMap: waterTex, cityMap: cityTex, cloudOffset: 0.2 }
  );
  assert.equal(engine.parentPlanetMesh.visible, true);
  assert.equal(engine.parentPlanetMat.uniforms.uHasCloudMap.value, 1.0);
  assert.equal(engine.parentPlanetMat.uniforms.uHasWaterMap.value, 1.0);
  assert.equal(engine.parentPlanetMat.uniforms.uHasCityMap.value, 1.0);
  assert.ok(Math.abs(apolloRes.visibleSkyBodies[0].angDeg - 1.90) < 0.05, `Expected Apollo Earth angular size ~1.90°, got ${apolloRes.visibleSkyBodies[0].angDeg}`);
  const earthToMoonRatio = engine.parentPlanetMesh.scale.x / moonSkyScale;
  assert.ok(earthToMoonRatio > 3.45 && earthToMoonRatio < 3.85, `Expected ~3.67x Earth-to-Moon angular scale ratio in sky, got ${earthToMoonRatio.toFixed(2)}x`);

  // Verify ALL 19 moons in NASA sky dataset (Phobos->Mars ~42.4°, Io->Jupiter ~19.0°, Enceladus->Saturn ~28.3°, Miranda->Uranus ~22.5°, Triton->Neptune ~8.0°, Charon->Pluto ~6.95°)
  const { moons } = await import("../orbit-modules/data.js");
  const { PHYSICAL_DATA_BY_ID, computeApparentAngularRadiusRad } = await import("../orbit-modules/scientific-data.js");
  assert.equal(moons.length, 19, "Expected all 19 moons in dataset");
  const expectedHostDeg = {
    moon: 1.90,
    phobos: 42.39,
    deimos: 16.61,
    io: 19.09,
    europa: 11.96,
    ganymede: 7.49,
    callisto: 4.26,
    enceladus: 28.33,
    titan: 5.46,
    miranda: 22.52,
    triton: 7.96,
    charon: 6.95
  };
  for (const m of moons) {
    const hostPhys = PHYSICAL_DATA_BY_ID[m.host];
    assert.ok(hostPhys && hostPhys.radiusKm > 0, `Missing PHYSICAL_DATA_BY_ID for host of ${m.id}`);
    engine.activate(m.id, { pressureBar: m.id === "titan" ? 1.45 : 0, pressureScale: 1.0 }, {
      parentId: m.host,
      distance: m.orbitKm,
      radius: hostPhys.radiusKm,
      worldPosition: new THREE.Vector3(0, 120, -300),
      hasRings: m.host === "saturn" || m.host === "uranus"
    }, new THREE.Vector3(400, 100, -100), 1.0);
    const liveDistKm = m.orbitKm;
    const mRes = engine.update(
      new THREE.Vector3(400, 100, -100),
      new THREE.Vector3(0, 10, 0),
      new THREE.Vector3(0, 120, -300),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(400, 100, -100),
      [],
      [{ id: m.host, name: m.host, worldPosition: new THREE.Vector3(0, 120, -300), radiusKm: hostPhys.radiusKm, distanceKm: liveDistKm }],
      null,
      0,
      { distanceKm: liveDistKm, radiusKm: hostPhys.radiusKm }
    );
    const measuredDeg = mRes.visibleSkyBodies[0].angDeg;
    const expected = computeApparentAngularRadiusRad(hostPhys.radiusKm, liveDistKm) * 2 * (180 / Math.PI);
    assert.ok(Math.abs(measuredDeg - expected) < 0.05, `${m.id}->${m.host} expected ${expected.toFixed(2)}°, got ${measuredDeg.toFixed(2)}°`);
    if (expectedHostDeg[m.id]) {
      assert.ok(Math.abs(measuredDeg - expectedHostDeg[m.id]) < 0.25, `${m.id} expected ~${expectedHostDeg[m.id]}°, got ${measuredDeg.toFixed(2)}°`);
    }
    assert.equal(engine.parentPlanetRingMesh.visible, m.host === "saturn" || m.host === "uranus");
  }
  const tritonDef = moons.find((m) => m.id === "triton");
  assert.ok(tritonDef && tritonDef.period < 0, "Triton must orbit Neptune retrograde (negative period)");
} finally {
  globalThis.document = origDocument;
}

const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("const allowRawOrbitSkyMesh = !surfaceSky?.isActive"), "orbit.js must suppress compressed orbital meshes while SurfaceSkyEngine renders true-scale sky bodies");
assert.ok(orbitSrc.includes("const skyBodyId = parentId || primaryChildMoonId || \"sun\""), "orbit.js must anchor Earth/planet landings in the hemisphere where the Moon is visible in the sky");
assert.ok(orbitSrc.includes("ownMoons.includes(id)"), "orbit.js Look at Sky must target host moons such as Earth's Moon");
assert.ok(!orbitSrc.includes("controls.target.copy(camera.position).addScaledVector(tmpV1.normalize(), 100)"), "triggerSkyLook must NOT set controls.target 100 units past maxDistance (teleports camera into deep space)");
assert.ok(!orbitSrc.includes("controls.target.lerp(tmpV4, 0.34);\n      }") || orbitSrc.includes("const skyLookDist = THREE.MathUtils.clamp"), "skyAssist must use clamped skyLookDist inside maxDistance");
assert.ok(orbitSrc.includes("const startFreeFallDrop") && !orbitSrc.slice(orbitSrc.indexOf("const startFreeFallDrop"), orbitSrc.indexOf("const applyAtmosphereLayers")).includes("layer.pressureBar"), "startFreeFallDrop/toggleDropChute must NOT reference undefined layer");
assert.ok(orbitSrc.includes("const sunDirTmpTarget = new THREE.Vector3()") && !orbitSrc.slice(orbitSrc.indexOf("const getEffectiveSurfaceSunDir"), orbitSrc.indexOf("const getSurfaceSolarState")).includes("tmpPosA"), "getEffectiveSurfaceSunDir must use dedicated scratch vectors so solar cycle never overwrites parentPosition (tmpPosA)");
assert.ok(orbitSrc.includes("const daysPerSpin = entry.def.rotHours / 24"), "Surface mode must lock Earth/planet axial rotation 1:1 to simClock sidereal period");

// 2. Verify bespoke artwork for every new interface & unique index icons
const indexHtml = fs.readFileSync("index.html", "utf8");
const iconMatches = [...indexHtml.matchAll(/\.\/assets\/menu-icons\/([^"']+)/g)].map((m) => m[1]);
assert.equal(iconMatches.length, 10, `Expected 10 unique menu icons in index.html, got ${iconMatches.length}`);
assert.equal(new Set(iconMatches).size, 10, `Duplicate menu icons detected in index.html: ${JSON.stringify(iconMatches)}`);

for (const file of [
  "assets/menu-icons/mission-studio.png",
  "assets/menu-icons/arab-navigation.png",
  "assets/images/mission-studio-bg.jpg",
  "assets/images/arab-navigation-bg.jpg"
]) {
  assert.ok(fs.existsSync(file) && fs.statSync(file).size > 10000, `Missing or empty generated asset: ${file}`);
}
assert.ok(fs.readFileSync("mission-studio.html", "utf8").includes("mission-studio-bg.jpg"));
assert.ok(fs.readFileSync("arab-navigation.html", "utf8").includes("arab-navigation-bg.jpg"));
const swSrc = fs.readFileSync("sw.js", "utf8");
for (const asset of ["./shared/i18n.js", "./assets/menu-icons/mission-studio.png", "./assets/menu-icons/arab-navigation.png", "./assets/images/mission-studio-bg.jpg", "./assets/images/arab-navigation-bg.jpg"]) {
  assert.ok(swSrc.includes(asset), `sw.js missing cache asset: ${asset}`);
}

// 3. Verify Settings & cross-page i18n completeness (ar <-> en <-> fr)
const settingsHtml = fs.readFileSync("settings.html", "utf8");
for (const key of ["benchFpsBtn", "gpsDetectBtn", "exportBackupBtn", "clearCacheBtn", "city:", "tempUnit:", "distUnit:", 'api.update({ lang: nextLang })']) {
  assert.ok(settingsHtml.includes(key), `settings.html missing i18n / immediate lang hook: ${key}`);
}

for (const page of ["index.html", "planets.html", "scholars.html", "quran.html", "astrophysics-lab.html", "mission-studio.html", "arab-navigation.html", "space-explorer.html", "bot.html", "orbit.html"]) {
  assert.ok(fs.readFileSync(page, "utf8").includes("./shared/i18n.js"), `${page} missing shared/i18n.js`);
}

// Test shared/i18n.js translation + revert via Node VM
const i18nCode = fs.readFileSync("shared/i18n.js", "utf8");
const textNode = { nodeValue: "النقاط العلمية: 100 XP", parentElement: { tagName: "SPAN", closest: () => null } };
const textNodeCard = { nodeValue: "استوديو المهمات والتلسكوب", parentElement: { tagName: "STRONG", closest: () => null } };
const sandbox = {
  location: { pathname: "/index.html" },
  document: {
    readyState: "complete",
    title: "Astronomy DZ",
    documentElement: { lang: "ar", dir: "rtl" },
    body: {
      querySelectorAll: () => []
    },
    createTreeWalker: () => {
      const list = [textNode, textNodeCard];
      let idx = 0;
      return { nextNode: () => list[idx++] || null };
    }
  },
  NodeFilter: { SHOW_TEXT: 4 },
  window: null,
  ADZSettings: { load: () => ({ lang: "en" }) }
};
sandbox.window = sandbox;
sandbox.window.addEventListener = () => {};
vm.runInNewContext(i18nCode, sandbox);
assert.equal(textNode.nodeValue, "Science XP: 100 XP");
assert.equal(textNodeCard.nodeValue, "Mission & Telescope Studio");
assert.equal(sandbox.document.documentElement.dir, "ltr");
sandbox.window.ADZI18n.apply("fr");
assert.equal(textNode.nodeValue, "Points Science : 100 XP");
assert.equal(textNodeCard.nodeValue, "Studio Missions & Télescope");
sandbox.window.ADZI18n.apply("ar");
assert.equal(textNode.nodeValue, "النقاط العلمية: 100 XP");
assert.equal(textNodeCard.nodeValue, "استوديو المهمات والتلسكوب");
assert.equal(sandbox.document.documentElement.dir, "rtl");

console.log("AUDIT_FIXES_TESTS_OK: verified 3D sky Moon shader realism, 10 unique page icons & backgrounds, and full ar/en/fr i18n.");
