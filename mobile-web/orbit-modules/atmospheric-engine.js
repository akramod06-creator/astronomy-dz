/**
 * Continuous Planetary Atmospheric Exploration Engine (Mode C — Giant Planets & Deep Atmospheres)
 *
 * Models each giant planet (Jupiter, Saturn, Uranus, Neptune) independently with
 * measured Galileo / Juno / Cassini / Voyager upper-troposphere anchors,
 * theoretical deep adiabat extrapolations (explicitly marked simulated/uncertain),
 * continuous log-pressure / temperature / gas-density interpolation,
 * latitude-dependent zonal wind jets, optical extinction, and structural crush stress.
 */

import { PHYSICAL_DATA_BY_ID, UNIVERSAL_GAS_CONSTANT } from "./scientific-data.js";

/**
 * Depth knots relative to the 1-bar reference level (depthKm = 0 at ~1 bar; negative = deeper inward).
 */
export const GIANT_ATMOSPHERE_PROFILES = Object.freeze({
  jupiter: {
    id: "jupiter",
    crushLimitBar: 22.0,
    maxSafeTempC: 150,
    molarMassGmol: 2.22,
    stormBandLatDeg: -22.0, // Great Red Spot latitude
    knots: [
      { depthKm: 140, pressureBar: 0.05, tempC: -158, windBaseKmh: 280, fogHex: 0xc8d4ea, extinction: 0.08, lightning: 0.0, provenance: "measured" },
      { depthKm: 0, pressureBar: 1.0, tempC: -108, windBaseKmh: 420, fogHex: 0xd9c2a3, fogHexDeep: 0xd9c2a3, extinction: 0.32, lightning: 0.04, provenance: "measured" },
      { depthKm: -80, pressureBar: 3.5, tempC: -42, windBaseKmh: 580, fogHex: 0xc26c3a, extinction: 0.68, lightning: 0.22, provenance: "measured" },
      { depthKm: -155, pressureBar: 12.0, tempC: 35, windBaseKmh: 840, fogHex: 0x3f2622, extinction: 1.45, lightning: 0.65, provenance: "simulated" },
      { depthKm: -280, pressureBar: 52.0, tempC: 235, windBaseKmh: 1320, fogHex: 0x160906, extinction: 2.8, lightning: 0.28, provenance: "uncertain" }
    ]
  },
  saturn: {
    id: "saturn",
    crushLimitBar: 20.0,
    maxSafeTempC: 140,
    molarMassGmol: 2.07,
    stormBandLatDeg: 78.0, // North Polar Hexagon jet
    knots: [
      { depthKm: 160, pressureBar: 0.05, tempC: -182, windBaseKmh: 620, fogHex: 0xe6d6b4, extinction: 0.10, lightning: 0.0, provenance: "measured" },
      { depthKm: 0, pressureBar: 1.0, tempC: -139, windBaseKmh: 1150, fogHex: 0xdcc698, extinction: 0.36, lightning: 0.03, provenance: "measured" },
      { depthKm: -110, pressureBar: 3.2, tempC: -88, windBaseKmh: 1620, fogHex: 0xb98b4e, extinction: 0.78, lightning: 0.18, provenance: "measured" },
      { depthKm: -215, pressureBar: 11.5, tempC: -5, windBaseKmh: 1780, fogHex: 0x452d1a, extinction: 1.55, lightning: 0.52, provenance: "simulated" },
      { depthKm: -340, pressureBar: 48.0, tempC: 185, windBaseKmh: 1240, fogHex: 0x140c06, extinction: 2.9, lightning: 0.2, provenance: "uncertain" }
    ]
  },
  uranus: {
    id: "uranus",
    crushLimitBar: 18.0,
    maxSafeTempC: 120,
    molarMassGmol: 2.64,
    stormBandLatDeg: 45.0,
    knots: [
      { depthKm: 120, pressureBar: 0.08, tempC: -220, windBaseKmh: 340, fogHex: 0xa2e5f5, extinction: 0.12, lightning: 0.0, provenance: "measured" },
      { depthKm: 0, pressureBar: 1.0, tempC: -197, windBaseKmh: 540, fogHex: 0x8ad6ea, extinction: 0.38, lightning: 0.02, provenance: "measured" },
      { depthKm: -75, pressureBar: 3.0, tempC: -168, windBaseKmh: 820, fogHex: 0x4b8ca8, extinction: 0.85, lightning: 0.12, provenance: "simulated" },
      { depthKm: -170, pressureBar: 12.0, tempC: -82, windBaseKmh: 900, fogHex: 0x1e4054, extinction: 1.68, lightning: 0.34, provenance: "uncertain" },
      { depthKm: -290, pressureBar: 46.0, tempC: 125, windBaseKmh: 710, fogHex: 0x091622, extinction: 2.95, lightning: 0.16, provenance: "uncertain" }
    ]
  },
  neptune: {
    id: "neptune",
    crushLimitBar: 19.0,
    maxSafeTempC: 130,
    molarMassGmol: 2.60,
    stormBandLatDeg: -20.0, // Great Dark Spot zone
    knots: [
      { depthKm: 130, pressureBar: 0.08, tempC: -214, windBaseKmh: 960, fogHex: 0x6ea6ef, extinction: 0.14, lightning: 0.01, provenance: "measured" },
      { depthKm: 0, pressureBar: 1.0, tempC: -201, windBaseKmh: 1480, fogHex: 0x4e84d8, extinction: 0.42, lightning: 0.05, provenance: "measured" },
      { depthKm: -95, pressureBar: 3.4, tempC: -148, windBaseKmh: 2100, fogHex: 0x2f54ad, extinction: 0.92, lightning: 0.24, provenance: "measured" },
      { depthKm: -195, pressureBar: 13.0, tempC: -46, windBaseKmh: 1740, fogHex: 0x172454, extinction: 1.82, lightning: 0.48, provenance: "simulated" },
      { depthKm: -315, pressureBar: 50.0, tempC: 168, windBaseKmh: 1120, fogHex: 0x070a1c, extinction: 3.1, lightning: 0.22, provenance: "uncertain" }
    ]
  }
});

const lerp = (a, b, t) => a + (b - a) * t;

function lerpHexColor(hexA, hexB, t) {
  const rA = (hexA >> 16) & 255;
  const gA = (hexA >> 8) & 255;
  const bA = hexA & 255;
  const rB = (hexB >> 16) & 255;
  const gB = (hexB >> 8) & 255;
  const bB = hexB & 255;
  const r = Math.round(lerp(rA, rB, t));
  const g = Math.round(lerp(gA, gB, t));
  const b = Math.round(lerp(bA, bB, t));
  return (r << 16) | (g << 8) | b;
}

/**
 * Independent planet-specific zonal jet velocity profile by latitude & depth.
 */
export function computeZonalWindKmh(id, latDeg = 0, baseWindKmh = 400) {
  const latRad = (latDeg * Math.PI) / 180;
  if (id === "jupiter") {
    // Alternating equatorial & temperate jets + GRS collar peak near -22 deg
    const bands = 0.72 + 0.36 * Math.abs(Math.cos(latRad * 4.5));
    const grsShear = Math.exp(-(((latDeg + 22) / 9) ** 2)) * 0.28;
    return baseWindKmh * (bands + grsShear);
  }
  if (id === "saturn") {
    // Extreme equatorial superrotation + sharp north polar hexagon jet near +78 deg
    const eqJet = 0.62 + 0.56 * Math.pow(Math.max(0, Math.cos(latRad)), 2.2);
    const hexJet = Math.exp(-(((latDeg - 78) / 6) ** 2)) * 0.42;
    return baseWindKmh * (eqJet + hexJet);
  }
  if (id === "uranus") {
    // Subdued equator, mid-latitude prograde jets peaking near +/-45 deg
    const midLat = 0.68 + 0.44 * Math.pow(Math.sin(latRad * 2), 2);
    return baseWindKmh * midLat;
  }
  if (id === "neptune") {
    // Intense broad retrograde equatorial/tropical jets (up to 2100 km/h)
    const tropic = 0.76 + 0.34 * Math.cos(latRad * 1.8);
    return baseWindKmh * tropic;
  }
  return baseWindKmh;
}

/**
 * Maps current normalized radial altitude (1.18 -> 1.02 R) continuously into giant-planet depth km.
 */
export function altitudeRatioToDepthKm(id, altMul = 1.18) {
  const prof = GIANT_ATMOSPHERE_PROFILES[id];
  if (!prof) return 0;
  const maxDepth = prof.knots[prof.knots.length - 1].depthKm; // e.g. -280 km
  // altMul: 1.24 = +120 km upper haze, 1.18 = ~0 km (1 bar), 1.03 = maxDepth
  const clamped = Math.max(1.015, Math.min(1.28, Number(altMul) || 1.18));
  if (clamped >= 1.18) {
    return ((clamped - 1.18) / 0.06) * prof.knots[0].depthKm;
  }
  const t = (1.18 - clamped) / 0.15;
  return lerp(0, maxDepth, Math.min(1.12, t));
}

/**
 * Continuous atmosphere evaluator using piecewise log-pressure splines and ideal gas density.
 */
export function sampleContinuousAtmosphere({
  id,
  depthKm = 0,
  latDeg = 0,
  climateOverride = null
}) {
  const prof = GIANT_ATMOSPHERE_PROFILES[id];
  if (!prof) return null;

  const knots = prof.knots;
  const minDepth = knots[knots.length - 1].depthKm;
  const maxDepth = knots[0].depthKm;
  const d = Math.max(minDepth, Math.min(maxDepth, Number(depthKm) || 0));

  let kHi = knots[0];
  let kLo = knots[knots.length - 1];
  let frac = 0;
  for (let i = 0; i < knots.length - 1; i += 1) {
    if (d <= knots[i].depthKm && d >= knots[i + 1].depthKm) {
      kHi = knots[i];
      kLo = knots[i + 1];
      const span = Math.max(0.001, kHi.depthKm - kLo.depthKm);
      frac = (kHi.depthKm - d) / span; // 0 at upper kHi, 1 at lower kLo
      break;
    }
  }

  // Log-linear interpolation for barometric pressure continuity
  const logP = lerp(Math.log10(kHi.pressureBar), Math.log10(kLo.pressureBar), frac);
  const rawPressureBar = Math.pow(10, logP);
  const pressureScale = climateOverride?.pressureScale ?? 1;
  const pressureBar = Math.max(0.01, rawPressureBar * pressureScale);

  const rawTempC = lerp(kHi.tempC, kLo.tempC, frac);
  const tempC = rawTempC + (climateOverride?.tempOffset ?? 0);
  const tempK = Math.max(30, tempC + 273.15);

  const windBase = lerp(kHi.windBaseKmh, kLo.windBaseKmh, frac);
  const windKmh = Math.max(0, computeZonalWindKmh(id, latDeg, windBase) * (climateOverride?.windScale ?? 1));

  // Ideal gas density kg/m^3
  const phys = PHYSICAL_DATA_BY_ID[id];
  const molKg = (phys?.molarMassGmol || prof.molarMassGmol || 2.2) * 0.001;
  const densityKgM3 = (pressureBar * 100000 * molKg) / (UNIVERSAL_GAS_CONSTANT * tempK);

  const extinction = lerp(kHi.extinction, kLo.extinction, frac);
  const lightTransmission = Math.max(0.05, Math.exp(-extinction * 0.72));
  const lightningRate = lerp(kHi.lightning, kLo.lightning, frac);
  const fogHex = lerpHexColor(kHi.fogHex, kLo.fogHex, frac);

  // Structural probe damage rate (%/s): hydrostatic overpressure past crush limit + extreme heat
  const pressureStress = Math.max(0, (pressureBar - prof.crushLimitBar * 0.55) / prof.crushLimitBar);
  const thermalStress = Math.max(0, (tempC - prof.maxSafeTempC * 0.6) / 140);
  const damagePerSec = pressureBar > 2.2
    ? Number((Math.pow(pressureStress, 1.8) * 5.2 + thermalStress * 2.4).toFixed(2))
    : 0;

  return {
    id,
    depthKm: d,
    pressureBar,
    tempC,
    windKmh,
    densityKgM3,
    lightTransmission,
    lightningRate,
    fogHex,
    fogDensity: Math.min(0.0062, 0.0005 + extinction * 0.0018),
    damagePerSec,
    provenance: frac < 0.5 ? kHi.provenance : kLo.provenance
  };
}

const CLOUD_DECK_PRESETS = {
  jupiter: [
    { ratio: 1.15, hex: 0xf4dfbf, opacity: 0.22, speed: 0.045, label: "طبقة جليد الأمونيا (NH3)" },
    { ratio: 1.07, hex: 0xd98a52, opacity: 0.32, speed: -0.072, label: "سحب هيدروكبريتيد الأمونيوم (NH4SH)" },
    { ratio: 1.02, hex: 0x7c3b1e, opacity: 0.44, speed: 0.095, label: "عواصف الماء العميقة والبرق (H2O)" }
  ],
  saturn: [
    { ratio: 1.16, hex: 0xf3e4c2, opacity: 0.20, speed: 0.055, label: "ضباب الأمونيا العلوي" },
    { ratio: 1.08, hex: 0xd4b684, opacity: 0.30, speed: -0.088, label: "أحزمة الرياح الفائقة" },
    { ratio: 1.02, hex: 0x8d6c44, opacity: 0.40, speed: 0.11, label: "أعماق هيدروكبريتيد الأمونيوم" }
  ],
  uranus: [
    { ratio: 1.14, hex: 0xb6edf4, opacity: 0.22, speed: 0.036, label: "ضباب الميثان العلوي (CH4)" },
    { ratio: 1.06, hex: 0x67bfd4, opacity: 0.32, speed: -0.052, label: "سحب كبريتيد الهيدروجين (H2S)" },
    { ratio: 1.02, hex: 0x2f6d82, opacity: 0.40, speed: 0.068, label: "طبقات الجليد المضغوطة" }
  ],
  neptune: [
    { ratio: 1.15, hex: 0x9bc4ff, opacity: 0.22, speed: -0.068, label: "سمحاق جليد الميثان السريع" },
    { ratio: 1.07, hex: 0x3b76e6, opacity: 0.34, speed: 0.098, label: "تيارات النفاث الأسرع من الصوت" },
    { ratio: 1.02, hex: 0x1a3880, opacity: 0.42, speed: -0.115, label: "أعماق سحب كبريتيد الأمونيوم" }
  ]
};

export function getCloudDeckSpecs(id) {
  return CLOUD_DECK_PRESETS[id] || [];
}

/**
 * Pure physics model for aerodynamic drag & hydrostatic buoyancy during giant-planet plunges.
 */
export function computePlungeBuoyancyPhysics({
  id,
  altRatio = 1.15,
  verticalVelScene = 0,
  probeDensityKgM3 = 420,
  dragAreaCoeff = 0.014
} = {}) {
  const depthKm = altitudeRatioToDepthKm(id, altRatio);
  const state = sampleContinuousAtmosphere({ id, depthKm, latDeg: 10 });
  if (!state) {
    return { densityKgM3: 0, dragDecelRatio: 0, buoyancyFactor: 0, verticalSpeedScale: 1 };
  }
  const rho = state.densityKgM3;
  // Archimedes buoyancy opposing downward sink as H2/He density rises at deep levels
  const buoyancyFactor = Math.min(0.65, rho / Math.max(10, probeDensityKgM3));
  const v = Math.abs(verticalVelScene);
  const dragDecelRatio = Math.min(0.85, rho * dragAreaCoeff * (0.6 + v * 14));
  const verticalSpeedScale = Math.max(0.28, 1 - buoyancyFactor * 0.72 - dragDecelRatio * 0.35);
  return {
    depthKm,
    densityKgM3: rho,
    dragDecelRatio,
    buoyancyFactor,
    verticalSpeedScale
  };
}
