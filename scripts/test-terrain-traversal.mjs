import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as THREE from "../assets/vendor/three/build/three.module.js";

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
engine.activate("mars");

const marsRadius = 1.2;
// Simulate planet center after Floating Origin shift (far away in world space!)
const marsWorldPos = new THREE.Vector3(-42.5, 3.1, 88.4);
const bodyQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.74, -0.05));

// Step A: Observer stands on Mars surface at dirA
const dirA = new THREE.Vector3(0.7, 0.5, 0.51).normalize();
const camA = marsWorldPos.clone().addScaledVector(dirA, marsRadius + 0.005);
engine.update(camA, marsWorldPos, marsRadius, () => 0, bodyQuat, null, { polarFrostFrac: 0, volcanicHeatFrac: 0 });

assert.ok(engine.container.position.distanceTo(marsWorldPos) < 1e-6, "Surface container follows true planetWorldPos under floatingOrigin");

const readActiveRocks = () => {
  const rocks = [];
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  for (let i = 0; i < engine.instancesCount; i += 1) {
    engine.boulderMesh.getMatrixAt(i, mat);
    mat.decompose(pos, quat, scl);
    if (scl.x > 1e-6) rocks.push(pos.clone());
  }
  return rocks;
};

const rocksA = readActiveRocks();
assert.ok(rocksA.length >= 20, `Expected active planet-locked boulders, got ${rocksA.length}`);

// Save ground height vertex sample at position A
const posAttr = engine.groundGeo.attributes.position;
const vertA0 = new THREE.Vector3().fromBufferAttribute(posAttr, 0);

// Step B: Walk 1.4° forward along the Mars surface
const tangent = new THREE.Vector3(0, 1, 0).cross(dirA).normalize();
const dirB = dirA.clone().addScaledVector(tangent, 0.025).normalize();
const camB = marsWorldPos.clone().addScaledVector(dirB, marsRadius + 0.005);
engine.update(camB, marsWorldPos, marsRadius, () => 0, bodyQuat, null, { polarFrostFrac: 0, volcanicHeatFrac: 0 });

const rocksB = readActiveRocks();
assert.ok(rocksB.length >= 20, `Expected active boulders after walking, got ${rocksB.length}`);

// 1. Verify center terrain vertex actually moved along with the player on the globe
const vertB0 = new THREE.Vector3().fromBufferAttribute(posAttr, 0);
assert.ok(vertA0.distanceTo(vertB0) > 0.015, `Ground patch center must follow movement across planet surface, moved ${vertA0.distanceTo(vertB0)}`);

// 2. Crucial Anti-Sliding Check: shared boulders visible at both A and B MUST keep their EXACT fixed planet coordinates!
let sharedLockedMatches = 0;
let unmovedCameraRelativeMatches = 0;
const shiftVec = vertB0.clone().sub(vertA0);
for (const ra of rocksA) {
  for (const rb of rocksB) {
    if (ra.distanceTo(rb) < 1e-4) sharedLockedMatches += 1;
    if (ra.clone().add(shiftVec).distanceTo(rb) < 1e-4) unmovedCameraRelativeMatches += 1;
  }
}
assert.ok(sharedLockedMatches >= 5, `Expected boulders locked in planet coordinates across walk step, got ${sharedLockedMatches}`);
assert.equal(unmovedCameraRelativeMatches, 0, "Zero boulders should slide along with the camera!");

// 3. Verify sampleLocalHeight agrees closely with groundMesh radial height at player feet
const sampledH = engine.sampleLocalHeight(dirB, marsRadius, bodyQuat);
const meshR = vertB0.length();
const expectedR = marsRadius + sampledH;
assert.ok(Math.abs(meshR - expectedR) < 0.0005, `Ground vertex height (${meshR.toFixed(5)}) must match sampleLocalHeight (${expectedR.toFixed(5)})`);

// 4. Static orbit.js checks for world-space floatingOrigin fix and terrain height inclusion
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(
  orbitSrc.includes("const bodyWorldPos = getMeshWorldPosition(bodyRef, tmpPosA);")
  && orbitSrc.includes("const bodyWorldQuat = bodyRef.getWorldQuaternion(tmpQ1);"),
  "orbit.js passes world position and world quaternion to surfaceDetails.update"
);
assert.ok(
  orbitSrc.includes("const traverseBodyQuat = traverseBodyMesh ? traverseBodyMesh.getWorldQuaternion(tmpQ1) : null;")
  && orbitSrc.includes("surfaceDetails.sampleLocalHeight(normal, radius, traverseBodyQuat)"),
  "updateSurfaceTraverse samples surfaceDetails micro-height"
);
assert.ok(
  orbitSrc.includes("const clrBodyQuat = clrBodyMesh ? clrBodyMesh.getWorldQuaternion(tmpQ1) : null;"),
  "enforceSurfaceClearance respects surfaceDetails micro-height"
);

console.log("TERRAIN_TRAVERSAL_TESTS_OK", {
  rocksAtStepA: rocksA.length,
  rocksAtStepB: rocksB.length,
  sharedPlanetLockedRocks: sharedLockedMatches,
  centerMoveUnits: Number(vertA0.distanceTo(vertB0).toFixed(4))
});
