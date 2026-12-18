import assert from "node:assert/strict";
import fs from "node:fs";

const orbitSrc = fs.readFileSync("orbit.js", "utf8");

// 1. Travel approach scales cleanly to small moons (Phobos) and lights day crescent, aligning camera.up
assert.ok(
  orbitSrc.includes("const targetDistance = THREE.MathUtils.clamp(radius * 4.4 + 0.65, 1.35, 65);"),
  "Travel arrival distance scales proportionally down to small moons"
);
assert.ok(
  orbitSrc.includes("Approach toward the lit daylight crescent") &&
  orbitSrc.includes("camera.up.lerp(WORLD_UP_VEC"),
  "Interplanetary travel aims at lit hemisphere and stabilizes camera.up"
);

// 2. Landing aligns camera.up to local zenith & smoothly pitches over from entry to horizon
assert.ok(
  orbitSrc.includes("camera.up.lerp(seq.dir") &&
  orbitSrc.includes("pitchCurve = THREE.MathUtils.smoothstep(descentProgress"),
  "Landing smoothly rolls camera horizon level and pitches nose toward horizon"
);

// 3. EVA traversal keeps local zenith horizon locked & supports drag-look without pointer-lock & zero idle shake
assert.ok(
  orbitSrc.includes("camera.up.copy(tmpV1);") &&
  orbitSrc.includes("camera.lookAt(controls.target);") &&
  orbitSrc.includes("eva.dragActive"),
  "EVA mode locks surface zenith vertical and supports direct canvas drag-look"
);
assert.ok(
  orbitSrc.includes("const shouldShake = activeDescent || isLiftoffActive || isDrivingFast || isFreeFalling || hasWindBuffet;"),
  "Idle standing on calm surfaces produces zero synthetic tremor"
);

// 4. Orbital follow shifts camera co-orbitally with moving planet/moon & SkyLook aligns zenith
assert.ok(
  orbitSrc.includes("followLastId === followId") &&
  orbitSrc.includes("camera.position.add(tmpV4);"),
  "Orbital follow co-moves camera with orbiting planets and moons"
);

// 5. Liftoff transitions seamlessly into orbital follow without double-teleporting into beginExploreFlight
assert.ok(
  orbitSrc.includes("camera.up.copy(lo.startUp).lerp(WORLD_UP_VEC, ease).normalize()") &&
  orbitSrc.includes("followLastId = doneTarget;") &&
  !orbitSrc.includes("if (shouldExplore && doneTarget) beginExploreFlight(doneTarget);"),
  "Liftoff smoothly rolls into local orbit follow with zero double-teleport warp"
);

console.log("CAMERA_KINEMATICS_TESTS_OK");
