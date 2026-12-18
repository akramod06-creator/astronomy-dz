/**
 * Scientific Data Manager & Epistemic Provenance Registry
 *
 * Separates measured planetary/lunar constants (NASA Fact Sheets, JPL SSD, PDS, USGS)
 * from physics-derived quantities, time-stepped simulations, uncertain hypotheses,
 * and 3D visual scale compressions.
 */

export const AU_KM = 149597870.7;
export const SOLAR_RADIUS_KM = 696340;
export const SOLAR_CONSTANT_1AU_WM2 = 1361;
export const UNIVERSAL_GAS_CONSTANT = 8.314462618; // J / (mol * K)
export const GRAVITATIONAL_CONST_KM3_KG_S2 = 6.67430e-20;

export const PROVENANCE_TYPES = Object.freeze({
  measured: {
    key: "measured",
    labelAr: "مقاس علميًا",
    labelEn: "Measured Data",
    badgeColor: "#34d399"
  },
  derived: {
    key: "derived",
    labelAr: "محسوب فيزيائيًا",
    labelEn: "Derived Physics",
    badgeColor: "#38bdf8"
  },
  simulated: {
    key: "simulated",
    labelAr: "محاكاة",
    labelEn: "Simulated Model",
    badgeColor: "#fbbf24"
  },
  uncertain: {
    key: "uncertain",
    labelAr: "تقدير / عدم يقين",
    labelEn: "Uncertain / Hypothesis",
    badgeColor: "#fb923c"
  },
  artistic: {
    key: "artistic",
    labelAr: "تقريب بصري",
    labelEn: "Artistic Approximation",
    badgeColor: "#c084fc"
  }
});

// Measured physical and atmospheric reference values (NASA NSSDC Fact Sheets & JPL SSD)
export const PHYSICAL_DATA_BY_ID = Object.freeze({
  sun: {
    muKm3s2: 1.3271244e11,
    massKg: 1.98847e30,
    radiusKm: 696340,
    semiMajorAu: 0,
    meanTempK: 5772,
    refPressureBar: 0,
    molarMassGmol: 1.3,
    composition: "73.46% H, 24.85% He, ~1.69% عناصر أثقل (الطبقة الضوئية)",
    provenance: "measured",
    uncertainty: "ديناميكا باطن الشمس والهالة تعتمد على نماذج طيفية ومغناطيسية."
  },
  mercury: {
    muKm3s2: 22032.09,
    massKg: 3.3011e23,
    radiusKm: 2439.7,
    semiMajorAu: 0.3871,
    meanTempK: 440,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "غلاف خارجي رقيق جدًا (O2, Na, H2, He) بلا ضغط جوي فعلي",
    provenance: "measured",
    uncertainty: "نسبة الحديد الكبيرة في النواة مستنتجة من بيانات الجاذبية لمهمة MESSENGER."
  },
  venus: {
    muKm3s2: 324858.59,
    massKg: 4.8675e24,
    radiusKm: 6051.8,
    semiMajorAu: 0.7233,
    meanTempK: 737,
    refPressureBar: 92,
    molarMassGmol: 43.45,
    composition: "96.5% CO2, 3.5% N2, آثار SO2 وسحب H2SO4",
    provenance: "measured",
    uncertainty: "حركة السطح والنشاط البركاني الحالي لا يزالان قيد الدراسة الدقيقة."
  },
  earth: {
    muKm3s2: 398600.4418,
    massKg: 5.9722e24,
    radiusKm: 6371.0,
    semiMajorAu: 1.0,
    meanTempK: 288,
    refPressureBar: 1.01325,
    molarMassGmol: 28.97,
    composition: "78.08% N2, 20.95% O2, 0.93% Ar, ~0.04% CO2 + H2O متغير",
    provenance: "measured",
    uncertainty: "نماذج المناخ الموضعي بالمحاكاة مبسّطة مقارنة بالغلاف الحقيقي ثلاثي الأبعاد."
  },
  moon: {
    hostId: "earth",
    muKm3s2: 4902.8001,
    massKg: 7.342e22,
    radiusKm: 1737.4,
    orbitKm: 384400,
    meanTempK: 220,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "إكسوسفير شبه منعدم (He, Ne, Ar)",
    provenance: "measured",
    uncertainty: "مخزون الجليد المائي في الفوهات المظللة قطبيًا يختلف موضعيًا."
  },
  mars: {
    muKm3s2: 42828.375,
    massKg: 6.4171e23,
    radiusKm: 3389.5,
    semiMajorAu: 1.5237,
    meanTempK: 210,
    refPressureBar: 0.00636,
    molarMassGmol: 43.34,
    composition: "95.32% CO2, 2.7% N2, 1.6% Ar, 0.13% O2, غبار أكسيد الحديد",
    provenance: "measured",
    uncertainty: "يتغير الضغط السطحي موسميًا بنحو ~25% بسبب تجمد CO2 عند القطبين."
  },
  phobos: {
    hostId: "mars",
    muKm3s2: 0.000711,
    massKg: 1.0659e16,
    radiusKm: 11.27,
    orbitKm: 9376,
    meanTempK: 233,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "سطح صخري كوندريتي منخفض الكثافة (~1.87 جم/سم3) بلا غلاف",
    provenance: "measured",
    uncertainty: "تمثيل فوبوس ككرة منتظمة في المدار تقريب بصري لشكل غير منتظم ثلاثي المحاور."
  },
  deimos: {
    hostId: "mars",
    muKm3s2: 0.000098,
    massKg: 1.4762e15,
    radiusKm: 6.2,
    orbitKm: 23463,
    meanTempK: 233,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "ريغولث غني بالكربون بلا غلاف جوي",
    provenance: "measured",
    uncertainty: "بنيته الداخلية ومساره التطوري ما زالا موضوع نماذج نظرية."
  },
  ceres: {
    muKm3s2: 62.6284,
    massKg: 9.3835e20,
    radiusKm: 469.7,
    semiMajorAu: 2.7675,
    meanTempK: 168,
    refPressureBar: 0,
    molarMassGmol: 18.02,
    composition: "طينيات مائية + كربونات + جليد مائي تحت القشرة وبخار مائي متسامٍ متقطع",
    provenance: "measured",
    uncertainty: "توزيع خزانات المحاليل الملحية العميقة يستند لتحليل جاذبية مهمة Dawn."
  },
  vesta: {
    muKm3s2: 17.2882,
    massKg: 2.5908e20,
    radiusKm: 262.7,
    semiMajorAu: 2.3618,
    meanTempK: 170,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "بازلت يوكريت وهاورديت وبيروكسين بلا غلاف جوي",
    provenance: "measured",
    uncertainty: "شكل الكويكب غير الكروي يسبب جاذبية غير منتظمة موضعياً؛ التموج القطبي ممثل هندسياً."
  },
  jupiter: {
    muKm3s2: 126686534,
    massKg: 1.8982e27,
    radiusKm: 69911,
    semiMajorAu: 5.2034,
    meanTempK: 165, // at 1 bar
    refPressureBar: 1.0,
    molarMassGmol: 2.22,
    composition: "89.8% H2, 10.2% He + آثار NH3, CH4, H2O (عند مستوى 1 بار)",
    provenance: "measured",
    uncertainty: "الضغط والحرارة وتوزيع الماء في الأعماق السحيقة تحت مستوى 20 بار تستند إلى نماذج جونو النظرية."
  },
  io: {
    hostId: "jupiter",
    muKm3s2: 5959.916,
    massKg: 8.9319e22,
    radiusKm: 1821.6,
    orbitKm: 421700,
    meanTempK: 110,
    refPressureBar: 1e-8,
    molarMassGmol: 64.07,
    composition: "غلاف رقيق جدًا من SO2 ناتج عن النشاط البركاني المدّي",
    provenance: "measured",
    uncertainty: "شدة الثورانات البركانية الآنية تتغير زمنيًا وتُنمذج تقريبيًا."
  },
  europa: {
    hostId: "jupiter",
    muKm3s2: 3202.739,
    massKg: 4.7998e22,
    radiusKm: 1560.8,
    orbitKm: 671100,
    meanTempK: 102,
    refPressureBar: 1e-12,
    molarMassGmol: 32.0,
    composition: "قشرة جليد مائي؛ إكسوسفير أكسجيني رقيق للغاية",
    provenance: "measured",
    uncertainty: "سُمك القشرة الجليدية وعمق المحيط الجوفي تقديرات علمية غير محسومة بعد."
  },
  ganymede: {
    hostId: "jupiter",
    muKm3s2: 9887.834,
    massKg: 1.4819e23,
    radiusKm: 2634.1,
    orbitKm: 1070400,
    meanTempK: 110,
    refPressureBar: 1e-12,
    molarMassGmol: 32.0,
    composition: "جليد مائي وسيليكات مع غلاف خارجي أكسجيني رقيق جدًا",
    provenance: "measured",
    uncertainty: "توزّع الطبقات المالحة الجوفية مستنتج من القياسات المغناطيسية لمهمة Galileo."
  },
  callisto: {
    hostId: "jupiter",
    muKm3s2: 7179.289,
    massKg: 1.0759e23,
    radiusKm: 2410.3,
    orbitKm: 1882700,
    meanTempK: 134,
    refPressureBar: 7.5e-12,
    molarMassGmol: 44.01,
    composition: "فوهات قديمة وجليد مائي مختلط بصخور داكنة",
    provenance: "measured",
    uncertainty: "وجود محيط جوفي سائل ما زال فرضية قيد الاختبار."
  },
  saturn: {
    muKm3s2: 37931187,
    massKg: 5.6834e26,
    radiusKm: 58232,
    semiMajorAu: 9.5371,
    meanTempK: 134, // at 1 bar
    refPressureBar: 1.0,
    molarMassGmol: 2.07,
    composition: "96.3% H2, 3.25% He + آثار CH4, NH3 (عند مستوى 1 بار)",
    provenance: "measured",
    uncertainty: "عمق الرياح النطاقية وآلية مطر الهيليوم العميق يعتمدان على نماذج بيانات Cassini Grand Finale."
  },
  enceladus: {
    hostId: "saturn",
    muKm3s2: 7.211,
    massKg: 1.0802e20,
    radiusKm: 252.1,
    orbitKm: 238000,
    meanTempK: 75,
    refPressureBar: 0,
    molarMassGmol: 18.02,
    composition: "جليد نقي؛ أعمدة بخار ماء وأملاح وغازات عضوية في القطب الجنوبي",
    provenance: "measured",
    uncertainty: "التوزيع التفصيلي للفتحات الحرارية في قاع المحيط الجوفي ما زال استنتاجيًا."
  },
  dione: {
    hostId: "saturn",
    muKm3s2: 73.116,
    massKg: 1.0955e21,
    radiusKm: 561.4,
    orbitKm: 377400,
    meanTempK: 87,
    refPressureBar: 0,
    molarMassGmol: 32.0,
    composition: "جليد مائي ومنحدرات تكتونية مع آثار إكسوسفير أيوني",
    provenance: "measured",
    uncertainty: "النشاط الجوفي الطفيف غير مؤكد حاليًا."
  },
  rhea: {
    hostId: "saturn",
    muKm3s2: 153.94,
    massKg: 2.3065e21,
    radiusKm: 763.8,
    orbitKm: 527000,
    meanTempK: 76,
    refPressureBar: 0,
    molarMassGmol: 32.0,
    composition: "جليد مائي وصخور مع إكسوسفير بالغ الرقة (O2/CO2)",
    provenance: "measured",
    uncertainty: "خريطة التضاريس العالمية غير مكتملة التغطية عالية الدقة."
  },
  titan: {
    hostId: "saturn",
    muKm3s2: 8978.138,
    massKg: 1.3452e23,
    radiusKm: 2574.7,
    orbitKm: 1221870,
    meanTempK: 93.7,
    refPressureBar: 1.45,
    molarMassGmol: 27.8,
    composition: "94.2% N2, 5.7% CH4, هيدروكربونات وضباب عضوي (تولين)",
    provenance: "measured",
    uncertainty: "تضاريس السطح المغطى بالضباب تستند لرادار Cassini ومجال هويجنز الموضعي."
  },
  iapetus: {
    hostId: "saturn",
    muKm3s2: 120.5,
    massKg: 1.8056e21,
    radiusKm: 734.5,
    orbitKm: 3560820,
    meanTempK: 110,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "جليد مائي + تباين نصفي داكن وسلسلة جبلية استوائية",
    provenance: "measured",
    uncertainty: "أصل الحافة الاستوائية البالغة 20 كم ما زال قيد الفرضيات العلمية."
  },
  uranus: {
    muKm3s2: 5793939,
    massKg: 8.6810e25,
    radiusKm: 25362,
    semiMajorAu: 19.191,
    meanTempK: 76, // at 1 bar
    refPressureBar: 1.0,
    molarMassGmol: 2.64,
    composition: "82.5% H2, 15.2% He, 2.3% CH4 (عند مستوى 1 بار)",
    provenance: "measured",
    uncertainty: "التركيب الجليدي العميق ومعدل الفيض الحراري الداخلي أقل توثيقًا لعدم وجود مهمة مدارية مخصصة حتى الآن."
  },
  miranda: {
    hostId: "uranus",
    muKm3s2: 4.4,
    massKg: 6.4e19,
    radiusKm: 235.8,
    orbitKm: 129900,
    meanTempK: 60,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "جليد مائي وصخور مع جرف فيرونا روبس (~20 كم)",
    provenance: "measured",
    uncertainty: "نصف الكرة الشمالي غير مصوّر أثناء عبور فويجر 2 عام 1986."
  },
  ariel: {
    hostId: "uranus",
    muKm3s2: 83.5,
    massKg: 1.251e21,
    radiusKm: 578.9,
    orbitKm: 190900,
    meanTempK: 60,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "جليد ماء وثاني أكسيد الكربون وميثان",
    provenance: "measured",
    uncertainty: "تغطية التضاريس مقتصرة على نصف الكرة الجنوبي الذي صورته فويجر 2."
  },
  umbriel: {
    hostId: "uranus",
    muKm3s2: 85.1,
    massKg: 1.275e21,
    radiusKm: 584.7,
    orbitKm: 266000,
    meanTempK: 75,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "سطح جليدي داكن فقير بالعكس الضوئي",
    provenance: "measured",
    uncertainty: "تركيب الطبقة الداكنة السطحية غير مؤكد طيفيًا بدقة عالية."
  },
  titania: {
    hostId: "uranus",
    muKm3s2: 226.9,
    massKg: 3.4e21,
    radiusKm: 788.9,
    orbitKm: 436300,
    meanTempK: 70,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "خليط متقارب من الجليد المائي والصخور",
    provenance: "measured",
    uncertainty: "احتمال بقاء طبقة سائلة جوفية رقيقة يستند لنماذج حرارية غير مباشرة."
  },
  oberon: {
    hostId: "uranus",
    muKm3s2: 205.3,
    massKg: 3.076e21,
    radiusKm: 761.4,
    orbitKm: 583500,
    meanTempK: 75,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "فوهات قديمة وجليد داكن محمر",
    provenance: "measured",
    uncertainty: "بيانات التركيب الإقليمي محدودة بعبور فويجر 2 الوحيد."
  },
  neptune: {
    muKm3s2: 6836529,
    massKg: 1.0241e26,
    radiusKm: 24622,
    semiMajorAu: 30.069,
    meanTempK: 72, // at 1 bar
    refPressureBar: 1.0,
    molarMassGmol: 2.6,
    composition: "80% H2, 19% He, ~1.5% CH4 (عند مستوى 1 بار)",
    provenance: "measured",
    uncertainty: "العواصف العميقة وحرارة باطن نبتون واستمرارها الطويل تعتمد على قياسات فويجر 2 والرصد التلسكوبي."
  },
  triton: {
    hostId: "neptune",
    muKm3s2: 1427.6,
    massKg: 2.139e22,
    radiusKm: 1353.4,
    orbitKm: 354800,
    meanTempK: 38,
    refPressureBar: 0.000014,
    molarMassGmol: 28.01,
    composition: "سطح جليد نيتروجين وميثان؛ غلاف N2 بالغ الرقة",
    provenance: "measured",
    uncertainty: "آلية سخانات النيتروجين الموسمية تستند لبيانات عبور فويجر 2 (1989)."
  },
  pluto: {
    muKm3s2: 869.61,
    massKg: 1.303e22,
    radiusKm: 1188.3,
    semiMajorAu: 39.482,
    meanTempK: 44,
    refPressureBar: 0.00001,
    molarMassGmol: 28.01,
    composition: "غلاف رقيق N2 وCH4 وCO فوق جليد النيتروجين",
    provenance: "measured",
    uncertainty: "تغير الضغط الجوي عبر المدار الإهليلجي الطويل (248 سنة) يُنمذج نظريًا."
  },
  charon: {
    hostId: "pluto",
    muKm3s2: 105.88,
    massKg: 1.586e21,
    radiusKm: 606.0,
    orbitKm: 19596,
    meanTempK: 53,
    refPressureBar: 0,
    molarMassGmol: 0,
    composition: "جليد مائي وأمونيا مهدرجة؛ لا غلاف جوي قابل للقياس",
    provenance: "measured",
    uncertainty: "نصف الكرة غير المضاء في 2015 ما زال قليل التغطية."
  },
  halley: {
    muKm3s2: 0.0000147,
    massKg: 2.2e14,
    radiusKm: 5.5,
    semiMajorAu: 17.834,
    meanTempK: 200,
    refPressureBar: 0,
    molarMassGmol: 18.02,
    composition: "نواة جليد ماء وغبار (15x8 كم) — غيبوبة متسامية قرب الشمس",
    provenance: "measured",
    uncertainty: "كتلة المذنب ونصف قطره الفعّال غير متماثلين كرويًا (تمثيله ككرة تقريب بصري)."
  },
  encke: {
    muKm3s2: 0.000004,
    massKg: 6.0e13,
    radiusKm: 2.4,
    semiMajorAu: 2.215,
    meanTempK: 230,
    refPressureBar: 0,
    molarMassGmol: 18.02,
    composition: "نواة مذنبية جليدية-صخرية منخفضة الانعكاس",
    provenance: "uncertain",
    uncertainty: "الكتلة الكلية لمذنب إنكه تقديرية من الاضطرابات غير الجاذبية."
  }
});

/**
 * Pure physical derivation helpers
 */
export function computeEscapeVelocityKmS(muKm3s2, distanceKm) {
  if (!Number.isFinite(muKm3s2) || !Number.isFinite(distanceKm) || muKm3s2 <= 0 || distanceKm <= 0) return 0;
  return Math.sqrt((2 * muKm3s2) / distanceKm);
}

export function computeCircularVelocityKmS(muKm3s2, distanceKm) {
  if (!Number.isFinite(muKm3s2) || !Number.isFinite(distanceKm) || muKm3s2 <= 0 || distanceKm <= 0) return 0;
  return Math.sqrt(muKm3s2 / distanceKm);
}

export function computeGravityMs2(muKm3s2, distanceKm) {
  if (!Number.isFinite(muKm3s2) || !Number.isFinite(distanceKm) || muKm3s2 <= 0 || distanceKm <= 0) return 0;
  return (muKm3s2 * 1000) / (distanceKm * distanceKm);
}

export function computeSolarIrradianceWm2(distanceAu) {
  if (!Number.isFinite(distanceAu) || distanceAu <= 0) return 0;
  return SOLAR_CONSTANT_1AU_WM2 / (distanceAu * distanceAu);
}

export function computeScaleHeightKm(tempK, molarMassGmol, gravityMs2) {
  if (!tempK || !molarMassGmol || !gravityMs2 || molarMassGmol <= 0 || gravityMs2 <= 0) return 0;
  const molarMassKg = molarMassGmol * 0.001;
  // H = R * T / (M * g) in meters -> /1000 for km
  return (UNIVERSAL_GAS_CONSTANT * tempK) / (molarMassKg * gravityMs2 * 1000);
}

export function computeSphereOfInfluenceKm(semiMajorKm, massKg, parentMassKg) {
  if (!semiMajorKm || !massKg || !parentMassKg || parentMassKg <= 0 || massKg <= 0) return 0;
  return semiMajorKm * Math.pow(massKg / parentMassKg, 0.4);
}

/**
 * Computes full scientific report distinguishing Measured, Derived, Simulated, Uncertain, and Artistic items.
 */
export function getScientificBodyReport(id, runtime = {}) {
  const entry = PHYSICAL_DATA_BY_ID[id];
  if (!entry) {
    return {
      id,
      known: false,
      uncertainty: "معرّف جرم غير مسجل في قاعدة الثوابت العلمية.",
      metrics: []
    };
  }

  const hostEntry = entry.hostId ? PHYSICAL_DATA_BY_ID[entry.hostId] : PHYSICAL_DATA_BY_ID.sun;
  const semiMajorKm = entry.orbitKm || (entry.semiMajorAu ? entry.semiMajorAu * AU_KM : 0);
  const currentSolarDistAu = Number.isFinite(runtime.solarDistanceAu) && runtime.solarDistanceAu > 0
    ? runtime.solarDistanceAu
    : (entry.semiMajorAu || hostEntry?.semiMajorAu || 1.0);

  const surfaceGravityMs2 = computeGravityMs2(entry.muKm3s2, entry.radiusKm);
  const escapeVelKmS = computeEscapeVelocityKmS(entry.muKm3s2, entry.radiusKm);
  const circularOrbitKmS = computeCircularVelocityKmS(entry.muKm3s2, entry.radiusKm);
  const soiKm = computeSphereOfInfluenceKm(semiMajorKm, entry.massKg, hostEntry?.massKg || PHYSICAL_DATA_BY_ID.sun.massKg);
  const solarFluxWm2 = id === "sun" ? null : computeSolarIrradianceWm2(currentSolarDistAu);
  const scaleHeightKm = computeScaleHeightKm(entry.meanTempK, entry.molarMassGmol, surfaceGravityMs2);

  // Explicit comparison between real physical radius and 3D scene radius (artistic compression)
  const sceneRadius = Number(runtime.sceneRadius);
  const sceneCompressionNote = sceneRadius > 0
    ? `1 وحدة عرض = ${(entry.radiusKm / sceneRadius).toFixed(0)} كم (مقياس بصري مضغوط عن 1:1)`
    : "المقياس الفضائي للمجموعة الشمسية مضغوط بصريًا لإتاحة الرؤية";

  const metrics = [
    {
      key: "radius",
      label: "نصف القطر المتوسط",
      value: `${entry.radiusKm.toLocaleString("en-US")} كم`,
      provenance: entry.provenance === "uncertain" ? "uncertain" : "measured"
    },
    {
      key: "gravity",
      label: "تسارع الجاذبية المرجعي",
      value: `${surfaceGravityMs2.toFixed(surfaceGravityMs2 < 0.1 ? 4 : 2)} م/ث²`,
      provenance: "derived"
    },
    {
      key: "escapeVel",
      label: "سرعة الإفلات",
      value: `${escapeVelKmS.toFixed(escapeVelKmS < 1 ? 3 : 2)} كم/ث`,
      provenance: "derived"
    },
    {
      key: "circularVel",
      label: "السرعة المدارية المرجعية",
      value: `${circularOrbitKmS.toFixed(circularOrbitKmS < 1 ? 3 : 2)} كم/ث`,
      provenance: "derived"
    }
  ];

  if (soiKm > 0) {
    metrics.push({
      key: "soi",
      label: "نطاق نفوذ الجاذبية (SOI)",
      value: `${Math.round(soiKm).toLocaleString("en-US")} كم`,
      provenance: "derived"
    });
  }

  if (solarFluxWm2 !== null) {
    metrics.push({
      key: "solarFlux",
      label: "الإشعاع الشمسي الموضعي",
      value: `${solarFluxWm2.toFixed(solarFluxWm2 < 10 ? 2 : 0)} واط/م²`,
      provenance: "derived"
    });
  }

  if (scaleHeightKm > 0 && entry.refPressureBar > 0) {
    metrics.push({
      key: "scaleHeight",
      label: "ارتفاع المقياس الجوي (H)",
      value: `${scaleHeightKm.toFixed(1)} كم`,
      provenance: entry.refPressureBar >= 0.001 ? "derived" : "uncertain"
    });
  }

  const hasCustomClimateOffset = !!runtime.climateModified;
  if (hasCustomClimateOffset) {
    metrics.push({
      key: "climateOverride",
      label: "حالة المناخ المختبرية",
      value: "معدّلة يدويًا في المحاكاة",
      provenance: "simulated"
    });
  }

  metrics.push({
    key: "visualScale",
    label: "تمثيل الحجم في المشهد",
    value: sceneCompressionNote,
    provenance: "artistic"
  });

  return {
    id,
    known: true,
    raw: entry,
    derived: {
      surfaceGravityMs2,
      escapeVelKmS,
      circularOrbitKmS,
      soiKm,
      solarFluxWm2,
      scaleHeightKm
    },
    composition: entry.composition,
    uncertainty: entry.uncertainty,
    metrics
  };
}

export function renderProvenanceBadgeHtml(provenanceKey) {
  const p = PROVENANCE_TYPES[provenanceKey] || PROVENANCE_TYPES.simulated;
  return `<span style="display:inline-block;padding:1px 6px;border-radius:999px;font-size:10px;border:1px solid ${p.badgeColor}55;color:${p.badgeColor};background:${p.badgeColor}14;margin-inline-start:4px;">${p.labelAr}</span>`;
}

/**
 * Pure apparent angular radius in radians (asin(R / D), clamped to < pi/2).
 */
export function computeApparentAngularRadiusRad(bodyRadiusKm, distanceKm) {
  const r = Number(bodyRadiusKm);
  const d = Number(distanceKm);
  if (!Number.isFinite(r) || !Number.isFinite(d) || r <= 0 || d <= 0) return 0;
  return Math.asin(Math.min(0.9995, r / d));
}

export function computeSolarAngularDiameterDeg(solarDistanceAu) {
  const dAu = Math.max(0.05, Number(solarDistanceAu) || 1.0);
  const angRad = computeApparentAngularRadiusRad(SOLAR_RADIUS_KM, dAu * AU_KM);
  return angRad * 2 * (180 / Math.PI);
}

/**
 * Computes physical observer-to-sky-target distance in km using orbital moon tables (host<->moon / siblings)
 * and heliocentric AU scene coordinates for interplanetary sightlines.
 */
export function computePhysicalBodyDistanceKm({
  observerId,
  observerHostId = null,
  observerOrbitKm = 0,
  observerPosScene = { x: 0, y: 0, z: 0 },
  observerHostPosScene = null,
  surfaceUp = { x: 0, y: 1, z: 0 },
  targetId,
  targetHostId = null,
  targetOrbitKm = 0,
  targetPosScene = { x: 0, y: 0, z: 0 },
  targetHostPosScene = null,
  sceneAu = 22
} = {}) {
  const obsPhys = PHYSICAL_DATA_BY_ID[observerId];
  const tgtPhys = PHYSICAL_DATA_BY_ID[targetId];
  const obsRadiusKm = obsPhys?.radiusKm || 1000;
  const tgtRadiusKm = tgtPhys?.radiusKm || 500;

  // Same planetary system (host <-> moon OR sibling moons orbiting the same host)
  const sameSystem = (
    (observerHostId && observerHostId === targetId)
    || (targetHostId && targetHostId === observerId)
    || (observerHostId && targetHostId && observerHostId === targetHostId)
  );

  if (sameSystem) {
    const sharedHostPos = observerHostId ? observerHostPosScene : targetHostPosScene;
    const hPos = sharedHostPos || { x: 0, y: 0, z: 0 };

    const mapHostRelKm = (pos, orbitKm) => {
      if (!orbitKm || !pos) return { x: 0, y: 0, z: 0 };
      const dx = pos.x - hPos.x;
      const dy = pos.y - hPos.y;
      const dz = pos.z - hPos.z;
      const len = Math.hypot(dx, dy, dz) || 1;
      return { x: (dx / len) * orbitKm, y: (dy / len) * orbitKm, z: (dz / len) * orbitKm };
    };

    const obsRel = observerHostId ? mapHostRelKm(observerPosScene, observerOrbitKm) : { x: 0, y: 0, z: 0 };
    const tgtRel = targetHostId ? mapHostRelKm(targetPosScene, targetOrbitKm) : { x: 0, y: 0, z: 0 };

    const surfX = obsRel.x + (surfaceUp?.x || 0) * obsRadiusKm;
    const surfY = obsRel.y + (surfaceUp?.y || 0) * obsRadiusKm;
    const surfZ = obsRel.z + (surfaceUp?.z || 0) * obsRadiusKm;

    const dKm = Math.hypot(tgtRel.x - surfX, tgtRel.y - surfY, tgtRel.z - surfZ);
    return Math.max(tgtRadiusKm * 1.05, dKm);
  }

  // Heliocentric planetary/solar distance directly from compressed AU coordinates
  const dx = (targetPosScene?.x || 0) - (observerPosScene?.x || 0);
  const dy = (targetPosScene?.y || 0) - (observerPosScene?.y || 0);
  const dz = (targetPosScene?.z || 0) - (observerPosScene?.z || 0);
  const distAu = Math.hypot(dx, dy, dz) / Math.max(0.001, sceneAu);
  return Math.max(tgtRadiusKm * 2, distAu * AU_KM);
}

/**
 * Computes live physical solar eclipse occlusion [0..1] when an observer's host planet
 * passes between the moon surface observer and the Sun (e.g., Jupiter eclipsing the Sun from Io).
 */
export function computeSurfaceSolarEclipseOcclusion({
  observerPos = null,
  hostPos = null,
  sunPos = null,
  hostRadiusScene = 1,
  hostRadiusKm = null,
  hostDistanceKm = null,
  solarDistanceAu = 1.0
} = {}) {
  if (!observerPos || !hostPos || !sunPos) return { occlusion: 0, angularSepDeg: 180, hostAngularDeg: 0 };
  const hx = hostPos.x - observerPos.x;
  const hy = hostPos.y - observerPos.y;
  const hz = hostPos.z - observerPos.z;
  const dHost = Math.hypot(hx, hy, hz);
  const sx = sunPos.x - observerPos.x;
  const sy = sunPos.y - observerPos.y;
  const sz = sunPos.z - observerPos.z;
  const dSun = Math.hypot(sx, sy, sz);
  if (dHost < 1e-6 || dSun < 1e-6 || dHost >= dSun) {
    return { occlusion: 0, angularSepDeg: 180, hostAngularDeg: 0 };
  }
  const cosSep = Math.max(-1, Math.min(1, (hx * sx + hy * sy + hz * sz) / (dHost * dSun)));
  const sepRad = Math.acos(cosSep);
  const hostAngRad = (hostRadiusKm > 0 && hostDistanceKm > 0)
    ? computeApparentAngularRadiusRad(hostRadiusKm, hostDistanceKm)
    : computeApparentAngularRadiusRad(hostRadiusScene, dHost);
  const solarAngRad = computeApparentAngularRadiusRad(SOLAR_RADIUS_KM, Math.max(0.3, solarDistanceAu) * AU_KM);
  const totalEdge = hostAngRad + solarAngRad;
  let occlusion = 0;
  if (sepRad < totalEdge) {
    const innerEdge = Math.max(0, hostAngRad - solarAngRad);
    if (sepRad <= innerEdge && hostAngRad >= solarAngRad) {
      occlusion = 1.0;
    } else {
      const span = Math.max(1e-5, totalEdge - innerEdge);
      const t = Math.max(0, Math.min(1, (totalEdge - sepRad) / span));
      occlusion = t * t * (3 - 2 * t);
    }
  }
  return {
    occlusion,
    angularSepDeg: sepRad * (180 / Math.PI),
    hostAngularDeg: hostAngRad * 2 * (180 / Math.PI)
  };
}
