/**
 * HUD Controller & Arabic Telemetry Formatter (Priority 4)
 *
 * Extracted modular UI/telemetry formatting layer for orbit.js.
 * Separates DOM string assembly, Arabic localization, and context-sensitive
 * telemetry filtering cleanly from 3D WebGL scene orchestration.
 */

export const AR_FLIGHT_MODE_LABEL = Object.freeze({
  off: "الحاسوب: إيقاف",
  target: "الحاسوب: قفل الهدف",
  prograde: "الحاسوب: تقدمي PRO",
  retrograde: "الحاسوب: ارتجاعي RET",
  normal: "الحاسوب: عمودي NML"
});

const ORBITAL_REGIME_AR = {
  STATIC: "ثابت / مرجعي",
  BOUND_ORBIT: "مدار مقيد مستقر",
  SUBORBITAL: "مسار شبه مداري (تقاطع سطحي)",
  ESCAPE: "مسار إفلات زائدي"
};

export function formatSpaceNavHud({
  enabled = false,
  inertialMode = false,
  speedMul = 1,
  speedUnits = 0,
  surfaceActive = false,
  evaActive = false,
  traverseMode = false,
  followId = null,
  flightActive = false
} = {}) {
  let modeAr = "مداري سهل";
  if (enabled) {
    modeAr = inertialMode ? "قصور ذاتي نيوتني" : "ملاحة حرة";
    if (surfaceActive) modeAr = evaActive ? "السير السطحي EVA" : (traverseMode ? "تجوال كوكبي" : "هبوط سطحي");
    else if (followId) modeAr = inertialMode ? "قصور + قفل هدف" : "قفل هدف";
    else if (flightActive) modeAr = "عبور بين الكواكب";
  } else if (surfaceActive) {
    modeAr = traverseMode ? "تجوال كوكبي" : (evaActive ? "السير السطحي EVA" : "هبوط سطحي");
  } else if (followId) {
    modeAr = "قفل هدف";
  }

  const controlText = `الملاحة: ${modeAr}`;
  let speedText = "السرعة: سهل";
  if (enabled) {
    const precision = speedMul >= 10 ? 1 : 2;
    if (inertialMode) {
      speedText = `دفع ${speedMul.toFixed(precision)}x | ${speedUnits.toFixed(2)} u/s`;
    } else {
      speedText = `السرعة: ${speedMul.toFixed(precision)}x`;
    }
  }
  return { controlText, speedText };
}

export function formatVrTelemetryText({
  altitudeUnits = 0,
  altitudeKm = null,
  altitudeR = 0,
  localGravityMs2 = null,
  descentRps = 0,
  gForce = 1,
  windKmh = 0,
  sunElevationDeg = null,
  solarFluxWm2 = null,
  descentStage = "مستقر",
  thrusterPct = null,
  rcsPct = null,
  dynamicPressureKpa = null,
  realismLabel = "واقعي"
} = {}) {
  const altKmStr = Number.isFinite(altitudeKm) ? Math.round(altitudeKm).toLocaleString("en-US") : "--";
  const gravStr = Number.isFinite(localGravityMs2) ? localGravityMs2.toFixed(2) : "--";
  const sunStr = Number.isFinite(sunElevationDeg) && Number.isFinite(solarFluxWm2)
    ? `${sunElevationDeg.toFixed(0)}° | ${Math.round(solarFluxWm2)} واط/م²`
    : "--";
  const qStr = Number.isFinite(dynamicPressureKpa) ? `${dynamicPressureKpa.toFixed(2)} ك.باسكال` : "--";

  return [
    `الارتفاع: ${altitudeUnits.toFixed(2)} u (${altKmStr} كم)`,
    `نسبة الارتفاع: ${altitudeR.toFixed(3)}R | g=${gravStr} م/ث²`,
    `معدل الهبوط: ${descentRps.toFixed(3)} R/ث`,
    `قوة التسارع: ${gForce.toFixed(2)}g`,
    `الرياح: ${Math.round(windKmh)} كم/س`,
    `الشمس: ${sunStr}`,
    `المرحلة: ${descentStage}`,
    `الدفع: ${thrusterPct !== null ? `${thrusterPct}%` : "خامل"}`,
    `التوجيه RCS: ${rcsPct !== null ? `${rcsPct}%` : "مستقر"}`,
    `الضغط الديناميكي: ${qStr}`,
    `نموذج الهبوط: ${realismLabel}`
  ].join("\n");
}

export function formatContextAwareSimStatsHtml({
  contextKey = "ORBITAL",
  contextLabelAr = "الملاحة المدارية",
  simDays = 0,
  utcIso = "--",
  ttIso = "--",
  timeDirection = 1,
  speed = 1,
  zoom = "1.00",
  fps = 60,
  focusName = "الشمس",
  scTel = null,
  climate = { pressureBar: 0, windKmh: 0 },
  formatPressure = (v) => String(v),
  geo = null,
  phenoText = "—",
  surface = { active: false, traverseMode: false, isGasPlunge: false },
  evaActive = false,
  gForce = 1,
  seq = null,
  landingStageLabel = "غير نشط",
  realismLabel = "واقعي",
  acousticClass = "vacuum",
  audioMode = "realism",
  terrainLabel = "Balanced",
  ephemerisLabel = "Kepler Precise",
  fcLabel = "متوقف",
  fcTargetName = "—",
  originShift = 0,
  renderTier = "high",
  vrEnabled = false
} = {}) {
  const altText = scTel ? `${Math.round(scTel.altitudeKm).toLocaleString("en-US")} كم` : "—";
  const velText = scTel ? `${scTel.speedKmS.toFixed(2)} كم/ث` : "0.00 كم/ث";
  const circEscText = scTel ? `${scTel.circularVelKmS.toFixed(2)} / ${scTel.escapeVelKmS.toFixed(2)} كم/ث` : "—";

  let orbText = ORBITAL_REGIME_AR.STATIC;
  if (scTel?.orbit?.valid) {
    const regAr = ORBITAL_REGIME_AR[scTel.orbit.regime] || scTel.orbit.regime;
    orbText = scTel.orbit.regime === "BOUND_ORBIT"
      ? `${regAr} e=${scTel.orbit.eccentricity.toFixed(2)} (أوج ${Math.round(scTel.orbit.apoapsisAltKm)} / حضيض ${Math.round(scTel.orbit.periapsisAltKm)} كم)`
      : `${regAr} e=${scTel.orbit.eccentricity.toFixed(2)}`;
  } else if (scTel?.orbit?.regime) {
    orbText = ORBITAL_REGIME_AR[scTel.orbit.regime] || scTel.orbit.regime;
  }

  const manText = scTel?.maneuvers
    ? `تدوير ${scTel.maneuvers.circularizeDeltaVKmS.toFixed(2)} / إفلات ${scTel.maneuvers.escapeDeltaVKmS.toFixed(2)} كم/ث`
    : "—";
  const atmoRhoText = scTel
    ? `${scTel.atmosphere.densityKgM3.toExponential(2)} كجم/م³ | ق=${scTel.atmosphere.dynamicPressureKpa.toFixed(2)} ك.باسكال`
    : "0";
  const gravVal = scTel
    ? scTel.localGravityMs2.toFixed(scTel.localGravityMs2 < 0.1 ? 4 : 2)
    : (geo ? geo.gravity.toFixed(2) : "0");

  const lines = [
    `السياق النشط: <strong>${contextLabelAr}</strong>`,
    `اليوم المحاكى: ${Math.floor(simDays).toLocaleString("ar-DZ")} (${(simDays / 365.256).toFixed(2)} سنة)`,
    `التوقيت: <bdi dir="ltr">UTC ${utcIso}</bdi> • <bdi dir="ltr">TT ${ttIso}</bdi>`,
    `الزمن والتكبير: ${timeDirection < 0 ? "⏪ " : ""}${speed.toFixed(1)}x | ${zoom}x | ${fps.toFixed(0)} FPS`,
    `الهدف: <strong>${focusName}</strong>`,
    `الارتفاع الفيزيائي [محسوب]: ${altText}`,
    `السرعة الموضعية [محسوب]: ${velText}`,
    `الجاذبية الموضعية g(r) [محسوب]: ${gravVal} م/ث²`,
    `الظواهر الفلكية [محسوب هندسيًا]: ${phenoText}`
  ];

  // Context-sensitive filtering: keep stats relevant to orbital vs atmospheric/surface mission phase
  if (contextKey === "ORBITAL") {
    lines.push(
      `السرعة المدارية / الإفلات [محسوب]: ${circEscText}`,
      `الحالة المدارية [محاكاة]: ${orbText}`,
      `ميزانية المناورة Δv [محسوب]: ${manText}`,
      `الإشعاع الشمسي [محسوب]: ${scTel ? Math.round(scTel.solarFluxWm2).toLocaleString("en-US") : "—"} واط/م²`
    );
  } else {
    lines.push(
      `كثافة الغلاف / الضغط الديناميكي [محاكاة]: ${atmoRhoText}`,
      `الضغط المرجعي: ${formatPressure(climate.pressureBar)} بار | الرياح: ${Math.round(climate.windKmh)} كم/س`,
      `الوضع الميداني: ${surface.isGasPlunge ? "غوص جوي عميق" : (evaActive ? "سير رواد EVA" : (surface.traverseMode ? "تجوال كوكبي" : "هبوط سطحي"))}`,
      `قوة الجاذبية: ${gForce.toFixed(2)}g | مرحلة الهبوط: ${seq ? landingStageLabel : "مستقر"}`,
      `الدفع: ${seq?.active ? `${Math.round(seq.thruster * 100)}%` : "خامل"} | RCS: ${seq?.active ? `${Math.round(seq.correction * 100)}%` : "مستقر"}`,
      `الضغط Q: ${seq?.active ? seq.dynamicPressure.toFixed(2) : (seq?.maxDynamicPressure?.toFixed(2) || "—")} | الحرارة: ${seq?.active ? seq.heatLoad.toFixed(2) : (seq?.peakHeatLoad?.toFixed(2) || "—")}`,
      `تقييم الهبوط: ${seq?.touchdownScore ?? "—"} | النموذج: ${seq?.realismLabel || realismLabel}`
    );
  }

  lines.push(
    `الدقة المدارية: ${ephemerisLabel} | التضاريس: ${terrainLabel}`,
    `حاسوب الرحلة: ${fcLabel} (${fcTargetName}) | الصوت: ${acousticClass}/${audioMode}`,
    `إزاحة الأصل العائم: ${originShift.toFixed(2)} u | المستوى: ${renderTier} | VR: ${vrEnabled ? "مفعل" : "متوقف"}`
  );

  return lines.join("<br />");
}

export function formatObjectInfoHtml({
  entity,
  climate,
  sciReport,
  renderProvenanceBadgeHtml
}) {
  if (!sciReport) {
    return `<strong>${entity.name}</strong><br />النوع: ${entity.type}`;
  }
  const metricsHtml = sciReport.known
    ? sciReport.metrics
      .map((m) => `${m.label}: <strong>${m.value}</strong>${renderProvenanceBadgeHtml(m.provenance)}`)
      .join("<br />")
    : "";

  return (
    `<strong>${entity.name}</strong> <span style="opacity:.75;">(${entity.type})</span><br />` +
    `المناخ الموضعي: ${climate.tempC.toFixed(1)}°C | ${climate.pressureBar.toFixed(3)} bar | ${climate.windKmh.toFixed(0)} كم/س${renderProvenanceBadgeHtml("simulated")}<br />` +
    (metricsHtml ? `<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(148,163,184,.18);line-height:1.55;">${metricsHtml}</div>` : "") +
    (sciReport.composition ? `<div style="margin-top:5px;font-size:11.5px;color:#cbd5e1;">التركيب: ${sciReport.composition}${renderProvenanceBadgeHtml("measured")}</div>` : "") +
    (sciReport.uncertainty ? `<div style="margin-top:4px;font-size:11px;color:#fdba74;">حدود اليقين: ${sciReport.uncertainty}${renderProvenanceBadgeHtml("uncertain")}</div>` : "")
  );
}
