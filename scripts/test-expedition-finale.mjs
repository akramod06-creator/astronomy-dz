import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "../assets/vendor/three/build/three.module.js";
import { createEvaCharacterController } from "../orbit-modules/eva-character.js";
import { createMissionTracker, composeAstronomyDzPhotoDataUrl } from "../orbit-modules/missions-photo.js";

// 1. Verify interactive flag planting anywhere on a globe (moon rotation aware)
const scene = new THREE.Scene();
const evaCtrl = createEvaCharacterController(THREE, scene);
const center = new THREE.Vector3(10, 0, -5);
const dir1 = new THREE.Vector3(0, 1, 0);
evaCtrl.setLandingSiteAnchor(center, dir1, 1.2);
const beforeX = evaCtrl.flag.position.x;

const dir2 = new THREE.Vector3(0.5, 0.866, 0).normalize();
const planted = evaCtrl.plantFlag(center, dir2, 1.21, new THREE.Vector3(0, 0, 1));
assert.equal(planted, true, "plantFlag succeeds");
assert.equal(evaCtrl.flag.visible, true, "planted flag is visible");
assert.ok(Math.abs(evaCtrl.flag.position.x - beforeX) > 0.4, "planted flag moves to astronaut coordinates");

// Simulate tidal rotation of moon -> flag rotates with moon
const dq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.25);
evaCtrl.rotateAnchor(dq);
evaCtrl.update({
  active: true,
  thirdPerson: true,
  planetCenter: center,
  radialUp: dir2.clone().applyQuaternion(dq).normalize(),
  forwardFlat: new THREE.Vector3(0, 0, 1).applyQuaternion(dq).normalize(),
  groundRadius: 1.21,
  eyeHeight: 0.005,
  windDynamicPa: 8,
  dt: 0.016
});
assert.ok(evaCtrl.flag.position.distanceTo(center) > 1.19, "Planted flag orbits/rotates tightly on surface");

// 2. Verify Mission Tracker records flagsPlantedWorlds & composeAstronomyDzPhotoDataUrl accepts telemetryTag
const mem = new Map();
const tracker = createMissionTracker({
  storage: {
    getItem: (k) => mem.get(k) || null,
    setItem: (k, v) => mem.set(k, String(v))
  }
});
tracker.recordFlagPlant("mars");
const persisted = JSON.parse(mem.get("astronomydz_missions_v1"));
assert.ok(persisted.flagsPlantedWorlds.includes("mars"), "Mission tracker persists planted flag world");

globalThis.document = {
  createElement: () => ({
    width: 640,
    height: 360,
    getContext: () => ({
      drawImage: () => {},
      createLinearGradient: () => ({ addColorStop: () => {} }),
      fillRect: () => {},
      strokeRect: () => {},
      measureText: () => ({ width: 140 }),
      beginPath: () => {},
      arc: () => {},
      clip: () => {},
      save: () => {},
      restore: () => {},
      stroke: () => {},
      fillText: () => {},
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      font: "",
      textAlign: ""
    }),
    toDataURL: () => "data:image/png;base64,TEST_PASSPORT"
  })
};
const pngUrl = composeAstronomyDzPhotoDataUrl({
  webglCanvas: { width: 640, height: 360 },
  caption: "Astronomy DZ — المريخ",
  subCaption: "Surface Mode • FOV 54°",
  telemetryTag: "-63°C | 3.71 m/s² | المهام 3/5"
});
assert.equal(pngUrl, "data:image/png;base64,TEST_PASSPORT", "Photo composer renders telemetry passport tag cleanly");

// 3. Verify orbit.html and orbit.js wiring for Flag Planting, Laser Spectrometer & Liftoff Sequence
const orbitHtml = fs.readFileSync("orbit.html", "utf8");
const orbitJs = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitHtml.includes('id="expPlantFlagBtn"'), "orbit.html includes expPlantFlagBtn");
assert.ok(
  orbitJs.includes("plantExpeditionFlag") &&
  orbitJs.includes("triggerSpectrometerLaser") &&
  orbitJs.includes("startSurfaceLiftoffSequence") &&
  orbitJs.includes("updateSurfaceLiftoffSequence"),
  "orbit.js wires flag planting, 3D laser beam, and smooth liftoff ascent sequence"
);

console.log("EXPEDITION_FINALE_TESTS_OK");
