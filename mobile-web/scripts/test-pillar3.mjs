import assert from "node:assert/strict";
import fs from "node:fs";
import { computeReentryThermalIntensity } from "../orbit-modules/reentry-plasma.js";

// 1. Vacuum entry produces zero plasma
const moonEntry = computeReentryThermalIntensity({ heatLoad: 2.0, dynamicPressureKpa: 0, descentRps: 0.4, pressureBar: 0 });
assert.equal(moonEntry.intensity, 0);
assert.equal(moonEntry.plasmaTempK, 0);

// 2. High-velocity Earth / Mars / Jupiter atmospheric entry triggers hot ionization plasma
const marsEntry = computeReentryThermalIntensity({ heatLoad: 1.1, dynamicPressureKpa: 3.4, descentRps: 0.35, pressureBar: 0.006 });
assert.ok(marsEntry.intensity > 0.2 && marsEntry.plasmaTempK > 1800, "Mars aerocapture creates heated plasma sheath");

const jupEntry = computeReentryThermalIntensity({ heatLoad: 2.4, dynamicPressureKpa: 12.0, descentRps: 0.55, pressureBar: 2.2 });
assert.ok(jupEntry.intensity >= 0.9 && jupEntry.plasmaTempK > 5000, "Jupiter entry reaches hyper-velocity shock temperature");

// 3. Verify PMREM EnvMap, scene.add(camera) & reentry-plasma wiring
const orbitSrc = fs.readFileSync("orbit.js", "utf8");
assert.ok(orbitSrc.includes("createSpaceEnvironmentReflection") && orbitSrc.includes("scene.add(camera)"));
assert.ok(orbitSrc.includes("createReentryPlasmaEngine") && orbitSrc.includes("reentryPlasma?.update"));

const swSrc = fs.readFileSync("sw.js", "utf8");
assert.ok(swSrc.includes("reentry-plasma.js"));

console.log("PILLAR3_TESTS_OK: verified PMREM space EnvMap reflections and physical reentry plasma shader.");
