// Planetary World Immersion & Survival Profiles for Astronomy DZ
// Gives every solid world and gas/ice giant its own climate sensation,
// atmospheric plunge layers, human survival diagnostics, and probe hull stress model.

import { altitudeRatioToDepthKm, sampleContinuousAtmosphere } from "./atmospheric-engine.js";

export const GAS_GIANT_IDS = new Set(["jupiter", "saturn", "uranus", "neptune"]);

export const isGasGiantWorld = (id) => GAS_GIANT_IDS.has(id);

export const PLUNGE_LAYERS_BY_ID = {
  jupiter: [
    {
      name: "قمم الأمونيا",
      dotColor: "#f5e2c8",
      depthKm: 0,
      altMul: 1.18,
      pressureBar: 0.7,
      tempC: -110,
      windKmh: 420,
      fogColor: 0xd9c2a3,
      fogDensity: 0.0011,
      skyColor: 0x3b4d70,
      lightMul: 0.92,
      stormBoost: 1.0,
      lightningRate: 0.02,
      damagePerSec: 0,
      summary: "سحب جليد الأمونيا المضيئة — رياح نفاثة قوية مع ضوء شمس خافت."
    },
    {
      name: "دوامة العواصف",
      dotColor: "#e06d2d",
      depthKm: -80,
      altMul: 1.13,
      pressureBar: 2.5,
      tempC: -60,
      windKmh: 650,
      fogColor: 0xc26c3a,
      fogDensity: 0.0022,
      skyColor: 0x5c2d16,
      lightMul: 0.58,
      stormBoost: 1.6,
      lightningRate: 0.14,
      damagePerSec: 0.4,
      summary: "سحب هيدروسلفيد الأمونيوم البرتقالية — اضطرابات دوامية عنيفة."
    },
    {
      name: "سحب الماء والبرق",
      dotColor: "#8b3a1a",
      depthKm: -150,
      altMul: 1.08,
      pressureBar: 10.0,
      tempC: 25,
      windKmh: 920,
      fogColor: 0x3f2622,
      fogDensity: 0.0036,
      skyColor: 0x1c141c,
      lightMul: 0.24,
      stormBoost: 2.3,
      lightningRate: 0.55,
      damagePerSec: 3.2,
      summary: "عواصف مائية كثيفة مع صواعق برق عملاقة أقوى بألف مرة من برق الأرض."
    },
    {
      name: "محيط الهيدروجين",
      dotColor: "#3b1305",
      depthKm: -260,
      altMul: 1.03,
      pressureBar: 45.0,
      tempC: 220,
      windKmh: 1400,
      fogColor: 0x160906,
      fogDensity: 0.0054,
      skyColor: 0x090404,
      lightMul: 0.08,
      stormBoost: 3.1,
      lightningRate: 0.22,
      damagePerSec: 12.5,
      summary: "عمق السحق (Crush Depth): ضغط ساحق وحرارة حارقة تفقد المسبار تماسكه."
    }
  ],
  saturn: [
    {
      name: "ضباب الأمونيا",
      dotColor: "#f4dfb8",
      depthKm: 0,
      altMul: 1.18,
      pressureBar: 0.6,
      tempC: -140,
      windKmh: 950,
      fogColor: 0xdcc698,
      fogDensity: 0.0012,
      skyColor: 0x4b4332,
      lightMul: 0.88,
      stormBoost: 1.2,
      lightningRate: 0.02,
      damagePerSec: 0,
      summary: "الطبقة الذهبية العليا — رياح أسرع من العواصف الأرضية مع إطلالة الحلقات."
    },
    {
      name: "تيار الهيكساغون",
      dotColor: "#d9a75a",
      depthKm: -110,
      altMul: 1.13,
      pressureBar: 2.0,
      tempC: -95,
      windKmh: 1500,
      fogColor: 0xb98b4e,
      fogDensity: 0.0024,
      skyColor: 0x42301b,
      lightMul: 0.52,
      stormBoost: 1.9,
      lightningRate: 0.16,
      damagePerSec: 0.5,
      summary: "تيارات نفاثة تصل إلى 1500 كم/س وسط ضباب كثيف من الهيدروكربونات."
    },
    {
      name: "سحب الكبريت والبرق",
      dotColor: "#8a5a2b",
      depthKm: -210,
      altMul: 1.08,
      pressureBar: 10.0,
      tempC: -10,
      windKmh: 1800,
      fogColor: 0x452d1a,
      fogDensity: 0.0038,
      skyColor: 0x171211,
      lightMul: 0.2,
      stormBoost: 2.6,
      lightningRate: 0.48,
      damagePerSec: 3.4,
      summary: "عواصف برق شديدة تحت سحب داكنة ورياح عاتية تبلغ 1800 كم/س."
    },
    {
      name: "الهيدروجين الكثيف",
      dotColor: "#361e0c",
      depthKm: -340,
      altMul: 1.03,
      pressureBar: 45.0,
      tempC: 180,
      windKmh: 1200,
      fogColor: 0x140c06,
      fogDensity: 0.0055,
      skyColor: 0x070504,
      lightMul: 0.07,
      stormBoost: 3.0,
      lightningRate: 0.18,
      damagePerSec: 12.0,
      summary: "نهاية مسبار كاسيني: عمق سحيق تنصهر فيه المكونات وينسحق الهيكل."
    }
  ],
  uranus: [
    {
      name: "سحب الميثان",
      dotColor: "#a8ecff",
      depthKm: 0,
      altMul: 1.18,
      pressureBar: 0.8,
      tempC: -215,
      windKmh: 520,
      fogColor: 0x8ad6ea,
      fogDensity: 0.0012,
      skyColor: 0x1d4b5e,
      lightMul: 0.84,
      stormBoost: 1.1,
      lightningRate: 0.01,
      damagePerSec: 0,
      summary: "أبرد غلاف جوي في النظام الشمسي — ضباب ميثان سماوي هادئ نسبياً."
    },
    {
      name: "كبريتيد الهيدروجين",
      dotColor: "#63b8d4",
      depthKm: -70,
      altMul: 1.13,
      pressureBar: 2.5,
      tempC: -185,
      windKmh: 850,
      fogColor: 0x4b8ca8,
      fogDensity: 0.0024,
      skyColor: 0x123245,
      lightMul: 0.46,
      stormBoost: 1.7,
      lightningRate: 0.12,
      damagePerSec: 0.6,
      summary: "طبقة متجمدة من بلورات كبريتيد الهيدروجين تشتد فيها البرودة والرياح."
    },
    {
      name: "أمطار الألماس",
      dotColor: "#2d6f8f",
      depthKm: -160,
      altMul: 1.08,
      pressureBar: 10.0,
      tempC: -90,
      windKmh: 900,
      fogColor: 0x1e4054,
      fogDensity: 0.0038,
      skyColor: 0x0c1b26,
      lightMul: 0.18,
      stormBoost: 2.2,
      lightningRate: 0.35,
      damagePerSec: 3.5,
      summary: "ضغط كافٍ لتفكيك الميثان نحو بلورات كربون هابطة وسط عواصف جليدية."
    },
    {
      name: "المحيط الأيوني",
      dotColor: "#11293b",
      depthKm: -280,
      altMul: 1.03,
      pressureBar: 45.0,
      tempC: 120,
      windKmh: 700,
      fogColor: 0x091622,
      fogDensity: 0.0054,
      skyColor: 0x050a10,
      lightMul: 0.06,
      stormBoost: 2.6,
      lightningRate: 0.15,
      damagePerSec: 12.0,
      summary: "عمق السحق: مزيج ماء وأمونيا وميثان فائق الكثافة تحت ضغط مميت."
    }
  ],
  neptune: [
    {
      name: "قمم الميثان",
      dotColor: "#89bfff",
      depthKm: 0,
      altMul: 1.18,
      pressureBar: 0.8,
      tempC: -205,
      windKmh: 1400,
      fogColor: 0x4e84d8,
      fogDensity: 0.0012,
      skyColor: 0x142c62,
      lightMul: 0.82,
      stormBoost: 1.5,
      lightningRate: 0.03,
      damagePerSec: 0,
      summary: "بلورات ميثان زرقاء تندفع بسرعة الصوت فوق العاصفة المظلمة."
    },
    {
      name: "الرياح الفوق صوتية",
      dotColor: "#4676e8",
      depthKm: -90,
      altMul: 1.13,
      pressureBar: 3.0,
      tempC: -160,
      windKmh: 2100,
      fogColor: 0x2f54ad,
      fogDensity: 0.0025,
      skyColor: 0x0d1b45,
      lightMul: 0.44,
      stormBoost: 2.5,
      lightningRate: 0.22,
      damagePerSec: 0.9,
      summary: "أسرع رياح في المجموعة الشمسية (2100 كم/س) تمزق أي مظلة أو جناح."
    },
    {
      name: "عواصف الألماس والبرق",
      dotColor: "#243b8c",
      depthKm: -190,
      altMul: 1.08,
      pressureBar: 12.0,
      tempC: -55,
      windKmh: 1700,
      fogColor: 0x172454,
      fogDensity: 0.004,
      skyColor: 0x090f24,
      lightMul: 0.16,
      stormBoost: 2.9,
      lightningRate: 0.46,
      damagePerSec: 4.0,
      summary: "ظلام أزرق عميق مع ومضات برق وحبات جليد وألماس عالي الكثافة."
    },
    {
      name: "الأعماق الساحقة",
      dotColor: "#0e1538",
      depthKm: -310,
      altMul: 1.03,
      pressureBar: 45.0,
      tempC: 160,
      windKmh: 1100,
      fogColor: 0x070a1c,
      fogDensity: 0.0056,
      skyColor: 0x03050d,
      lightMul: 0.06,
      stormBoost: 3.2,
      lightningRate: 0.2,
      damagePerSec: 13.0,
      summary: "عمق السحق (Crush Depth): ينهار هيكل المسبار تحت الضغط الساحق."
    }
  ]
};

export const getPlungeLayers = (id) => PLUNGE_LAYERS_BY_ID[id] || null;

const SOLID_HAZARD_BY_ID = {
  earth: {
    badge: "آمن للحياة",
    level: "safe",
    damagePerSec: 0,
    visorFrost: 0,
    visorHeat: 0,
    visorDust: 0,
    summary: "ضغط جوي مثالي (1 بار) وأكسجين للتنفس — يمكن للإنسان العيش بدون بدلة."
  },
  venus: {
    badge: "جحيم ساحق",
    level: "critical",
    damagePerSec: 4.8,
    visorFrost: 0,
    visorHeat: 0.88,
    visorDust: 0.45,
    summary: "92 بار (كعمق 900م تحت المحيط) + 464°C تصهر الرصاص + ضباب حمض الكبريتيك!"
  },
  mars: {
    badge: "اختناق وبرد",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.36,
    visorHeat: 0,
    visorDust: 0.55,
    summary: "ضغط 0.006 بار يُغلي السوائل في الجسم فوراً، ورياح غبار أكسيد الحديد."
  },
  mercury: {
    badge: "تطرف حراري",
    level: "critical",
    damagePerSec: 0.35,
    visorFrost: 0,
    visorHeat: 0.72,
    visorDust: 0,
    summary: "فراغ تام بلا هواء: الجانب المشمس يحرق بدرجة +420°C والمظلم يتجمد عند -175°C."
  },
  moon: {
    badge: "فراغ صامت",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.25,
    visorHeat: 0,
    visorDust: 0,
    summary: "فراغ مطلق بلا صوت ولا هواء — فقدان الوعي خلال 15 ثانية دون بدلة ضغط."
  },
  titan: {
    badge: "تجمد وميثان",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.65,
    visorHeat: 0,
    visorDust: 0.38,
    summary: "ضغط مريح (1.45 بار) يسمح بالطيران بأجنحة، لكن البرد (-179°C) والميثان قاتلان."
  },
  io: {
    badge: "براكين وإشعاع",
    level: "critical",
    damagePerSec: 2.2,
    visorFrost: 0.18,
    visorHeat: 0.04,
    visorDust: 0.08,
    summary: "فراغ شبه تام (-143°C) وسماء سوداء مرصعة بالنجوم تحت إشعاع المشتري وأعمدة الكبريت."
  },
  europa: {
    badge: "إشعاع وجليد",
    level: "danger",
    damagePerSec: 1.1,
    visorFrost: 0.85,
    visorHeat: 0,
    visorDust: 0,
    summary: "قشرة جليدية بدرجة -160°C وإشعاع قوي من المشتري يخترق البدلات العادية."
  },
  enceladus: {
    badge: "ينابيع متجمدة",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.92,
    visorHeat: 0,
    visorDust: 0,
    summary: "تجمد -201°C وجاذبية ضعيفة جداً (1% من الأرض) مع نفاثات جليد مائي."
  },
  triton: {
    badge: "صقيع النيتروجين",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.95,
    visorHeat: 0,
    visorDust: 0,
    summary: "أبرد أسطح الأقمار (-235°C) مع ثلوج وينابيع نيتروجين متجمد."
  },
  pluto: {
    badge: "عالم جليدي نائي",
    level: "danger",
    damagePerSec: 0,
    visorFrost: 0.9,
    visorHeat: 0,
    visorDust: 0,
    summary: "تجمد -229°C وضوء شمس باهت جداً يعادل ضوء القمر المكتمل على الأرض."
  },
  ceres: {
    badge: "أملاح وبراكين جليدية",
    level: "caution",
    damagePerSec: 0,
    visorFrost: 0.45,
    visorHeat: 0,
    visorDust: 0.06,
    summary: "كوكب قزم بجاذبية 0.028g وسطوع أملاح كربونات الصوديوم داخل فوهة أوكاتور."
  },
  vesta: {
    badge: "جاذبية كويكب متطرفة",
    level: "caution",
    damagePerSec: 0,
    visorFrost: 0.4,
    visorHeat: 0,
    visorDust: 0.08,
    summary: "كويكب صخري بجاذبية 0.025g حيث يمكنك القفز لعشرات الأمتار فوق حوض رياسيلفيا."
  }
};

export const ATMOSPHERE_SCALE_HEIGHT_KM = Object.freeze({
  mars: 11.1,
  earth: 8.5,
  venus: 15.9,
  titan: 21.0,
  pluto: 60.0,
  triton: 20.0
});

const ADIABATIC_LAPSE_C_PER_KM = Object.freeze({
  earth: 6.5,
  venus: 7.8,
  mars: 2.5,
  titan: 1.4,
  pluto: 0.4,
  triton: 0.5
});

/**
 * Computes continuous, non-patchworked local planetary climate at a surface location:
 * - Barometric scale-height attenuation P(z) = P0 * exp(-z / H)
 * - Continuous latitude insolation gradient (cos(lat)^0.45) & polar frost fraction
 * - Topographic adiabatic cooling (-lapse * elevationKm)
 * - Smooth volcanic/cryovolcanic geothermal proximity field (no hard zone walls)
 */
export function computeLocalPlanetaryEnvironment({
  id,
  baseClimate,
  latDeg = 0,
  lonDeg = 0,
  elevationKm = 0,
  solarState = null,
  anomalyDistanceKm = Infinity,
  featureRadiusKm = 50
} = {}) {
  const safeLat = Math.max(-90, Math.min(90, Number(latDeg) || 0));
  const safeElevKm = Math.max(-25, Math.min(45, Number(elevationKm) || 0));
  const latRad = (safeLat * Math.PI) / 180;
  const cosLat = Math.max(0.08, Math.cos(latRad));
  const insolationLat = Math.pow(cosLat, 0.45);
  const absLat = Math.abs(safeLat);

  const baseP = Math.max(0, Number(baseClimate?.pressureBar ?? 0));
  const scaleH = ATMOSPHERE_SCALE_HEIGHT_KM[id] || 0;
  const pressureBar = scaleH > 0 && baseP > 0
    ? Number((baseP * Math.exp(-safeElevKm / scaleH)).toPrecision(4))
    : baseP;

  const dayView = solarState ? Math.max(0, Math.min(1, Number(solarState.dayView) || 0)) : 0.5;
  const baseTempC = Number(baseClimate?.tempC ?? -80);
  const tempOffset = Number(baseClimate?.tempOffset ?? 0);

  let tempC = baseTempC + tempOffset;
  if (id === "mercury") {
    tempC = -175 + dayView * 595 * insolationLat + tempOffset;
  } else if (id === "moon") {
    tempC = -165 + dayView * 285 * insolationLat + tempOffset;
  } else if (id === "mars") {
    // Mars diurnal + latitude + elevation: equatorial noon ~ -15C, midnight ~ -105C, poles down to -130C
    const poleCool = (1 - insolationLat) * 32;
    tempC = -105 + dayView * 90 * insolationLat - poleCool + tempOffset;
  } else if (id === "venus") {
    // Thick supercritical CO2 equalizes latitude/day-night almost completely; altitude lapse dominates (-7.8C/km)
    tempC = baseTempC - (1 - cosLat) * 2.5 + tempOffset;
  } else if (id === "earth") {
    const poleCool = (1 - cosLat) * 44;
    const diurnal = (dayView - 0.5) * 14 * cosLat;
    tempC = baseTempC + 10 - poleCool + diurnal + tempOffset;
  } else if (id === "titan") {
    // Thick nitrogen methane atmosphere dampens diurnal swing to ~2C; poles slightly colder
    tempC = baseTempC - (1 - cosLat) * 4.5 + (dayView - 0.5) * 2.0 + tempOffset;
  } else {
    // Airless icy/rocky moons & asteroids: moderate diurnal + polar cosine gradient
    const swing = baseP < 0.001 ? 26 : 10;
    tempC = baseTempC - (1 - insolationLat) * 22 + (dayView - 0.5) * swing * insolationLat + tempOffset;
  }

  const lapse = ADIABATIC_LAPSE_C_PER_KM[id] || 0;
  tempC -= lapse * safeElevKm;

  // Smooth volcanic/cryovolcanic proximity heating without hard boundary seams
  let volcanicHeatFrac = 0;
  if (Number.isFinite(anomalyDistanceKm) && anomalyDistanceKm >= 0) {
    const influenceRadiusKm = Math.max(90, (Number(featureRadiusKm) || 50) * 2.6);
    const prox = Math.max(0, 1 - anomalyDistanceKm / influenceRadiusKm);
    if (id === "io") {
      volcanicHeatFrac = Math.pow(prox, 1.5);
      // Silicate lava calderas warm nearby ground smoothly from -140C up to +380C near caldera floor
      tempC += volcanicHeatFrac * 520;
    } else if (id === "enceladus" || id === "triton") {
      volcanicHeatFrac = Math.pow(prox, 1.6);
      // Cryovents locally warm South Polar Terrain / geysers by ~+18C
      tempC += volcanicHeatFrac * 18;
    }
  }

  // Smooth polar frost buildup (zero abrupt biome boundaries)
  let polarFrostFrac = 0;
  if (id === "mars") {
    const latFrost = Math.max(0, Math.min(1, (absLat - 52) / 26));
    const elevFrost = Math.max(0, Math.min(1, (safeElevKm - 12) / 10)) * 0.35;
    polarFrostFrac = Math.max(0, Math.min(1, latFrost * (1 - dayView * 0.22) + elevFrost));
  } else if (id === "earth") {
    polarFrostFrac = Math.max(0, Math.min(1, (absLat - 58) / 24 + Math.max(0, (safeElevKm - 3.5) / 5) * 0.45));
  } else if (id === "europa" || id === "enceladus" || id === "triton" || id === "pluto") {
    polarFrostFrac = Math.max(0.25, Math.min(1, 0.25 + (absLat / 90) * 0.65));
  }

  // Wind scales smoothly with air density ratio & topographic relief
  const baseWind = Math.max(0, Number(baseClimate?.windKmh ?? 0));
  const densityRatio = baseP > 0 ? Math.max(0.25, pressureBar / baseP) : 1;
  const ridgeGust = 1 + Math.max(0, safeElevKm) * 0.018;
  const windKmh = Math.round(baseWind * Math.sqrt(densityRatio) * ridgeGust);

  const densityKgM3 = pressureBar > 0
    ? Number(((pressureBar * 100000) / (287 * Math.max(45, tempC + 273.15))).toFixed(4))
    : 0;

  return {
    tempC: Math.round(tempC),
    pressureBar,
    windKmh,
    polarFrostFrac,
    volcanicHeatFrac,
    elevationKm: Number(safeElevKm.toFixed(2)),
    latDeg: Number(safeLat.toFixed(2)),
    lonDeg: Number((Number(lonDeg) || 0).toFixed(2)),
    densityKgM3,
    provenance: "derived"
  };
}

export function getWorldSurvivalSnapshot({
  id,
  climate,
  gravity = 9.81,
  solarState = null,
  diveLayerIndex = 0,
  hullIntegrity = 100,
  altMul = null,
  latDeg = 0,
  localGeoState = null
}) {
  const plungeLayers = getPlungeLayers(id);
  if (plungeLayers) {
    const layer = plungeLayers[Math.max(0, Math.min(plungeLayers.length - 1, diveLayerIndex))];
    const continuous = Number.isFinite(altMul)
      ? sampleContinuousAtmosphere({
        id,
        depthKm: altitudeRatioToDepthKm(id, altMul),
        latDeg,
        climateOverride: climate
      })
      : null;
    const pressureBar = continuous
      ? continuous.pressureBar
      : Math.max(0.05, layer.pressureBar * (climate?.pressureScale ?? 1));
    const tempC = continuous
      ? continuous.tempC
      : layer.tempC + (climate?.tempOffset ?? 0);
    const windKmh = continuous
      ? continuous.windKmh
      : Math.max(0, layer.windKmh * (climate?.windScale ?? 1));
    const damagePerSec = continuous
      ? Math.max(layer.damagePerSec * 0.4, continuous.damagePerSec)
      : layer.damagePerSec;
    const depthKm = continuous ? Math.round(continuous.depthKm) : layer.depthKm;
    const densityKgM3 = continuous ? continuous.densityKgM3 : 0;
    const level = hullIntegrity <= 0
      ? "critical"
      : (pressureBar >= 20 ? "critical" : (pressureBar >= 6 ? "danger" : "caution"));
    const badge = hullIntegrity <= 0
      ? "فُقد المسبار!"
      : (pressureBar >= 20 ? "عمق السحق!" : (pressureBar >= 6 ? "ضغط وبرق" : "سقوط جوي"));

    return {
      isGasPlunge: true,
      layer,
      continuous,
      depthKm,
      densityKgM3,
      tempC,
      pressureBar,
      windKmh,
      gravityG: gravity / 9.81,
      badge,
      level,
      damagePerSec,
      summary: hullIntegrity <= 0
        ? "تحطم هيكل المسبار تحت ضغط الأعماق الهائل — أطلق مسباراً جديداً أو اصعد للمدار."
        : `${layer.summary} (العمق: ${depthKm} كم • الكثافة: ${densityKgM3.toFixed(2)} كجم/م³)`,
      visorFrost: tempC < -100 ? Math.min(0.85, Math.abs(tempC + 80) / 160) : 0,
      visorHeat: tempC > 60 ? Math.min(0.9, (tempC - 50) / 220) : 0,
      visorDust: diveLayerIndex >= 1 || pressureBar > 2 ? Math.min(0.75, 0.25 + diveLayerIndex * 0.16) : 0.12
    };
  }

  let tempC = climate?.tempC ?? -80;
  let pressureBar = climate?.pressureBar ?? 0;
  let windKmh = climate?.windKmh ?? 0;
  let polarFrostFrac = 0;
  let volcanicHeatFrac = 0;
  let localEnv = null;

  if (localGeoState) {
    localEnv = computeLocalPlanetaryEnvironment({
      id,
      baseClimate: climate,
      latDeg: localGeoState.latDeg ?? latDeg ?? 0,
      lonDeg: localGeoState.lonDeg ?? 0,
      elevationKm: localGeoState.elevationKm ?? 0,
      solarState,
      anomalyDistanceKm: localGeoState.anomalyDistanceKm ?? Infinity,
      featureRadiusKm: localGeoState.featureRadiusKm ?? 50
    });
    tempC = localEnv.tempC;
    pressureBar = localEnv.pressureBar;
    windKmh = localEnv.windKmh;
    polarFrostFrac = localEnv.polarFrostFrac;
    volcanicHeatFrac = localEnv.volcanicHeatFrac;
  } else if (solarState && pressureBar < 0.05) {
    // Legacy diurnal swing on airless/thin worlds when topographic coordinates aren't supplied
    if (id === "mercury") {
      tempC = Math.round(-175 + solarState.dayView * 595 + (climate?.tempOffset ?? 0));
    } else if (id === "moon") {
      tempC = Math.round(-165 + solarState.dayView * 285 + (climate?.tempOffset ?? 0));
    } else if (id === "mars") {
      tempC = Math.round(-105 + solarState.dayView * 90 + (climate?.tempOffset ?? 0));
    }
  }

  const profile = SOLID_HAZARD_BY_ID[id] || {
    badge: pressureBar < 0.001 ? "فراغ متجمد" : "بيئة قاسية",
    level: tempC > 140 || pressureBar > 20 ? "critical" : "danger",
    damagePerSec: pressureBar > 30 || tempC > 300 ? 3.0 : 0,
    visorFrost: tempC < -40 ? Math.min(0.85, Math.abs(tempC) / 230) : 0,
    visorHeat: tempC > 65 ? Math.min(0.85, (tempC - 50) / 350) : 0,
    visorDust: windKmh > 30 ? 0.3 : 0,
    summary: climate?.note || "بيئة كوكبية غير صالحة لحياة الإنسان بدون دعم حياة مغلق."
  };

  let dynamicBadge = profile.badge;
  let dynamicLevel = profile.level;
  let dynamicFrost = profile.visorFrost;
  let dynamicHeat = profile.visorHeat;
  let dynamicDust = profile.visorDust;
  let dynamicDamage = profile.damagePerSec;

  if (id === "mercury" || id === "moon") {
    if (tempC > 80) {
      dynamicBadge = id === "mercury" ? "لهيب شمسي!" : "نهار لاهب";
      dynamicLevel = "critical";
      dynamicHeat = Math.min(0.92, (tempC - 60) / 360);
      dynamicFrost = 0;
      dynamicDamage = id === "mercury" && tempC > 320 ? 1.6 : 0;
    } else if (tempC < -80) {
      dynamicBadge = "تجمد ليلي";
      dynamicLevel = "danger";
      dynamicHeat = 0;
      dynamicFrost = Math.min(0.88, Math.abs(tempC) / 210);
      dynamicDamage = 0;
    }
  } else if (id === "mars" && localEnv) {
    dynamicFrost = Math.min(0.85, Math.max(profile.visorFrost, polarFrostFrac * 0.65 + (tempC < -85 ? Math.abs(tempC + 80) / 90 : 0)));
    dynamicDust = Math.min(0.88, profile.visorDust * (windKmh / Math.max(1, climate?.windKmh || 60)));
    if (polarFrostFrac > 0.55) {
      dynamicBadge = "غطاء جليدي قطبي";
      dynamicLevel = "caution";
    } else if ((localGeoState?.elevationKm ?? 0) > 12) {
      dynamicBadge = "ذروة جبلية مخلخلة";
    } else if ((localGeoState?.elevationKm ?? 0) < -5) {
      dynamicBadge = "حوض ضغط مرتفع نسبياً";
    }
  } else if (id === "io" && volcanicHeatFrac > 0.25) {
    dynamicBadge = volcanicHeatFrac > 0.6 ? "فوهة حمم نشطة!" : "نشاط حراري بركاني";
    dynamicLevel = volcanicHeatFrac > 0.65 ? "critical" : "danger";
    dynamicHeat = Math.min(0.95, Math.max(profile.visorHeat, volcanicHeatFrac * 0.92));
    dynamicFrost = 0;
    dynamicDamage = Math.max(profile.damagePerSec, volcanicHeatFrac > 0.72 ? (volcanicHeatFrac - 0.5) * 4.2 : profile.damagePerSec);
  } else if ((id === "enceladus" || id === "triton") && volcanicHeatFrac > 0.3) {
    dynamicBadge = "نفث جليدي نشط";
    dynamicFrost = Math.min(0.92, profile.visorFrost + volcanicHeatFrac * 0.25);
  }

  if (hullIntegrity <= 0) {
    dynamicBadge = "تلف المسبار!";
    dynamicLevel = "critical";
  }

  return {
    isGasPlunge: false,
    layer: null,
    localEnv,
    polarFrostFrac,
    volcanicHeatFrac,
    tempC,
    pressureBar,
    windKmh,
    gravityG: gravity / 9.81,
    badge: dynamicBadge,
    level: dynamicLevel,
    damagePerSec: dynamicDamage,
    summary: hullIntegrity <= 0
      ? "توقف المسبار نتيجة الظروف القاسية — أطلق مسباراً جديداً أو عد للمدار."
      : profile.summary,
    visorFrost: dynamicFrost,
    visorHeat: dynamicHeat,
    visorDust: dynamicDust
  };
}

/**
 * Derives physical Earth-equivalent ocean depth & hydrostatic pressure benchmarks
 * for giant-planet atmospheric plunge telemetry (`derived` provenance).
 */
export function computeAtmosphericDepthBenchmark({ pressureBar = 1.0, densityKgM3 = 0, windKmh = 0 } = {}) {
  const safeP = Math.max(0.01, Number(pressureBar) || 0.01);
  // 1 bar ~ 10.08 meters of Earth seawater hydrostatic column
  const oceanDepthMeters = Math.round(safeP * 10.08);
  const soundMachApprox = Math.max(0.01, (Number(windKmh) || 0) / 1235);
  return {
    oceanDepthMeters,
    atmRatioEarth: safeP / 1.01325,
    densityRatioWaterPct: (Math.max(0, Number(densityKgM3) || 0) / 1000) * 100,
    windMachEarthEquiv: soundMachApprox,
    summaryAr: `يعادل هذا الضغط الغوص تحت ~${oceanDepthMeters.toLocaleString("en-US")} م من مياه المحيطات (${safeP.toFixed(1)} ضعف الضغط السطحي للأرض)`,
    provenance: "derived"
  };
}
