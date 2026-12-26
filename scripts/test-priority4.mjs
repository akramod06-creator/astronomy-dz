import assert from "node:assert/strict";
import fs from "node:fs";
import {
  AR_FLIGHT_MODE_LABEL,
  formatSpaceNavHud,
  formatVrTelemetryText,
  formatContextAwareSimStatsHtml,
  formatObjectInfoHtml
} from "../orbit-modules/hud-controller.js";

// 1. Arabic Flight Computer & Space Nav HUD tags
assert.ok(AR_FLIGHT_MODE_LABEL.prograde.includes("تقدمي"));
const navHud = formatSpaceNavHud({ enabled: true, inertialMode: true, speedMul: 2.0, speedUnits: 4.5 });
assert.ok(navHud.controlText.includes("قصور ذاتي نيوتني"));
assert.ok(navHud.speedText.includes("دفع 2.00x"));

// 2. Arabic VR Telemetry formatter
const vrTxt = formatVrTelemetryText({
  altitudeUnits: 1.5,
  altitudeKm: 320,
  altitudeR: 1.05,
  localGravityMs2: 3.71,
  descentRps: -0.02,
  gForce: 1.4,
  windKmh: 45,
  sunElevationDeg: 28,
  solarFluxWm2: 589,
  descentStage: "اقتراب",
  thrusterPct: 60,
  rcsPct: 12,
  dynamicPressureKpa: 0.42,
  realismLabel: "واقعي"
});
assert.ok(vrTxt.includes("الارتفاع: 1.50 u (320 كم)"));
assert.ok(vrTxt.includes("المرحلة: اقتراب"));
assert.ok(vrTxt.includes("الدفع: 60%"));

// 3. Context-sensitive simStats separation (ORBITAL vs SURFACE_EVA)
const orbitalStats = formatContextAwareSimStatsHtml({ contextKey: "ORBITAL", contextLabelAr: "الملاحة المدارية" });
assert.ok(orbitalStats.includes("ميزانية المناورة") && !orbitalStats.includes("تقييم الهبوط"));

const surfaceStats = formatContextAwareSimStatsHtml({
  contextKey: "SURFACE_EVA",
  contextLabelAr: "استكشاف السطح EVA",
  evaActive: true
});
assert.ok(surfaceStats.includes("تقييم الهبوط") && !surfaceStats.includes("ميزانية المناورة"));

// 4. Service Worker includes newly created modules
const swSrc = fs.readFileSync("sw.js", "utf8");
for (const mod of ["eva-character.js", "hud-controller.js", "ephemeris-jpl.js", "moon-phenomena.js"]) {
  assert.ok(swSrc.includes(mod), `sw.js should precache ${mod}`);
}

// 5. Static DOM control & module import integrity audit
const html = fs.readFileSync("orbit.html", "utf8");
const staticHtmlMarkup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const orbitJs = fs.readFileSync("orbit.js", "utf8");
const htmlIds = new Set([...staticHtmlMarkup.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const jsGetIds = [...orbitJs.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]);
const missingInHtml = jsGetIds.filter((id) => !htmlIds.has(id));
assert.deepEqual(missingInHtml, [], `orbit.js references missing HTML IDs: ${missingInHtml.join(", ")}`);

const interactiveIds = [...staticHtmlMarkup.matchAll(/<(?:button|select|input|textarea)[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
const unreferencedControls = interactiveIds.filter((id) => !orbitJs.includes(id));
assert.deepEqual(unreferencedControls, [], `Unreferenced interactive HTML controls: ${unreferencedControls.join(", ")}`);

console.log("PRIORITY4_TESTS_OK: verified Arabic HUD controller, context-sensitive telemetry, sw.js sync, and zero dead/missing DOM controls.");
