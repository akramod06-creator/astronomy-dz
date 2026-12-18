/**
 * Surface Landmarks & Planetary Topography Engine (Mode B Prototype — Mars & Solid Worlds)
 *
 * Provides authoritative USGS / NASA PDS landmark coordinates, elevations,
 * Mars MOLA macro-topographic dichotomy/relief model, contextual proximity detection,
 * and unified elevation contribution shared across orbit, landing, and EVA exploration.
 */

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export const WORLD_LANDMARKS_BY_ID = Object.freeze({
  mars: [
    {
      id: "jezero_crater",
      nameAr: "فوهة جيزيرو (موقع برسيفيرانس)",
      nameEn: "Jezero Crater (Perseverance Site)",
      type: "فوهة وبحيرة قديمة",
      biome: "crater",
      latDeg: 18.38,
      lonDeg: 77.58,
      elevationKm: -2.5,
      featureRadiusKm: 24,
      reliefKm: 1.4,
      provenance: "measured",
      source: "NASA MOLA / Mars 2020 Landing Data",
      summaryAr: "فوهة قطرها ~45 كم تضم دلتا نهرية قديمة وطينًا ومواد كربوناتية تشير إلى بحيرة مائية قبل ~3.5 مليار سنة."
    },
    {
      id: "olympus_mons",
      nameAr: "بركان أوليمبوس مونس",
      nameEn: "Olympus Mons",
      type: "بركان درعي عملاق",
      biome: "volcano",
      latDeg: 18.65,
      lonDeg: -133.8,
      elevationKm: 21.2,
      featureRadiusKm: 300,
      reliefKm: 21.2,
      provenance: "measured",
      source: "NASA MGS MOLA",
      summaryAr: "أكبر بركان معروف في المجموعة الشمسية بارتفاع ~21.2 كم فوق مستوى المرجع المريخي وقطر قاعدة يقارب 600 كم."
    },
    {
      id: "valles_marineris",
      nameAr: "أخدود فاليس مارينيريس",
      nameEn: "Valles Marineris (Coprates)",
      type: "نظام أخاديد تكتوني",
      biome: "canyon",
      latDeg: -13.9,
      lonDeg: -59.2,
      elevationKm: -7.0,
      featureRadiusKm: 220,
      reliefKm: -7.0,
      provenance: "measured",
      source: "USGS Astrogeology / MOLA",
      summaryAr: "أطول وأعمق وادٍ صدعي في المجموعة الشمسية يمتد ~4000 كم ويصل عمقه إلى 7 كم تحت السهول المحيطة."
    },
    {
      id: "gale_crater",
      nameAr: "فوهة غيل (جبل شارب / كيوريوسيتي)",
      nameEn: "Gale Crater (Curiosity Site)",
      type: "فوهة وجبل رسوبي مركزي",
      biome: "crater",
      latDeg: -5.4,
      lonDeg: 137.8,
      elevationKm: -4.5,
      featureRadiusKm: 77,
      reliefKm: 5.5,
      provenance: "measured",
      source: "NASA MSL Curiosity",
      summaryAr: "فوهة قطرها 154 كم يتوسطها جبل إيوليس مونس (Mount Sharp) بارتفاع 5.5 كم من الطبقات الرسوبية."
    },
    {
      id: "hellas_planitia",
      nameAr: "حوض هيلاس العظيم",
      nameEn: "Hellas Planitia",
      type: "حوض صدمي عميق",
      biome: "basin",
      latDeg: -42.4,
      lonDeg: 70.5,
      elevationKm: -7.15,
      featureRadiusKm: 950,
      reliefKm: -7.15,
      provenance: "measured",
      source: "NASA MOLA",
      summaryAr: "أعمق حوض اصطدام مرئي على المريخ (~2300 كم قطرًا)؛ يرتفع فيه الضغط الجوي قليلًا عن المعدل العام."
    },
    {
      id: "planum_boreum",
      nameAr: "الغطاء الجليدي الشمالي",
      nameEn: "Planum Boreum Polar Cap",
      type: "قلنسوة جليدية قطبية",
      biome: "polar_ice",
      latDeg: 85.0,
      lonDeg: 15.0,
      elevationKm: -1.5,
      featureRadiusKm: 480,
      reliefKm: 3.0,
      provenance: "measured",
      source: "ESA Mars Express SHARAD / MRO",
      summaryAr: "صفائح متراكمة من جليد الماء وثاني أكسيد الكربون الموسمي بسمك يصل إلى ~3 كم."
    },
    {
      id: "tharsis_region",
      nameAr: "إقليم ثارسيس البركاني (تلال ثارسيس)",
      nameEn: "Tharsis Montes / Tharsis Rise",
      type: "هضبة بركانية ضخمة",
      biome: "volcano",
      latDeg: 0.5,
      lonDeg: -112.5,
      elevationKm: 9.0,
      featureRadiusKm: 1100,
      reliefKm: 7.5,
      provenance: "measured",
      source: "NASA MGS MOLA / USGS",
      summaryAr: "انتفاخ قشري عملاق يضم سلسلة براكين ثارسيس الثلاثة (أرسيا، بافونيس، وأسكريوس) بارتفاع يفوق 9 كم فوق المرجع."
    }
  ],
  moon: [
    {
      id: "tranquility_base",
      nameAr: "بحر الهدوء (أبولو 11)",
      nameEn: "Mare Tranquillitatis (Apollo 11)",
      type: "سهل بازلتي قمري",
      biome: "basin",
      latDeg: 0.67,
      lonDeg: 23.47,
      elevationKm: -1.8,
      featureRadiusKm: 180,
      reliefKm: -1.8,
      provenance: "measured",
      source: "NASA LRO LOLA / Apollo 11",
      summaryAr: "سهل بازلتي غني بالتيتانيوم هبطت فيه مركبة إيجل (أبولو 11) عام 1969."
    },
    {
      id: "tycho_crater",
      nameAr: "فوهة تايكو",
      nameEn: "Tycho Crater",
      type: "فوهة صدمية شابة",
      biome: "crater",
      latDeg: -43.31,
      lonDeg: -11.36,
      elevationKm: -2.4,
      featureRadiusKm: 43,
      reliefKm: 4.8,
      provenance: "measured",
      source: "NASA LRO LOLA",
      summaryAr: "فوهة لامعة قطرها 85 كم وعمقها 4.8 كم تتوسطها قمة جبلية بارزة وتتفرع منها أشعة مقذوفات."
    },
    {
      id: "south_pole_aitken",
      nameAr: "حوض القطب الجنوبي - أيتكن",
      nameEn: "South Pole-Aitken Basin",
      type: "أكبر حوض صدمي قمري",
      biome: "basin",
      latDeg: -53.0,
      lonDeg: -169.0,
      elevationKm: -8.0,
      featureRadiusKm: 1100,
      reliefKm: -8.0,
      provenance: "measured",
      source: "NASA LRO LOLA",
      summaryAr: "حوض قديم يبلغ قطره ~2500 كم وعمقه ~8 كم يضم فوهات مظللة دائمة تحوي جليد ماء."
    },
    {
      id: "mons_huygens",
      nameAr: "جبل هويغنز القمري",
      nameEn: "Mons Huygens",
      type: "أعلى قمة قمرية",
      biome: "ridge",
      latDeg: 19.9,
      lonDeg: -2.9,
      elevationKm: 5.5,
      featureRadiusKm: 42,
      reliefKm: 5.5,
      provenance: "measured",
      source: "NASA LRO LOLA / USGS",
      summaryAr: "أعلى جبل معروف على القمر (~5.5 كم) ضمن جبال الأبينين على حافة بحر الأمطار."
    },
    {
      id: "aristarchus_plateau",
      nameAr: "هضبة أريستارخوس البركانية",
      nameEn: "Aristarchus Plateau",
      type: "هضبة بركانية ساطعة",
      biome: "volcano",
      latDeg: 23.7,
      lonDeg: -47.4,
      elevationKm: 2.0,
      featureRadiusKm: 95,
      reliefKm: 2.0,
      provenance: "measured",
      source: "NASA LRO / Clementine",
      summaryAr: "أكثر التكوينات القمرية سطوعاً وتضم أضخم قناة حممية متعرجة (شروتر فالي)."
    }
  ],
  mercury: [
    {
      id: "caloris_basin",
      nameAr: "حوض كالوريس",
      nameEn: "Caloris Planitia",
      type: "حوض صدمي عملاق",
      biome: "basin",
      latDeg: 30.5,
      lonDeg: -170.2,
      elevationKm: -2.0,
      featureRadiusKm: 775,
      reliefKm: -2.0,
      provenance: "measured",
      source: "NASA MESSENGER",
      summaryAr: "من أكبر أحواض الاصطدام في المجموعة الشمسية (~1550 كم قطرًا) تحيطه سلسلة جبال حلقية."
    },
    {
      id: "discovery_rupes",
      nameAr: "جرف ديسكفري التكتوني",
      nameEn: "Discovery Rupes",
      type: "صدع انضغاطي عملاق",
      biome: "ridge",
      latDeg: -56.3,
      lonDeg: -38.3,
      elevationKm: 2.0,
      featureRadiusKm: 180,
      reliefKm: 2.0,
      provenance: "measured",
      source: "Mariner 10 / MESSENGER",
      summaryAr: "جرف صدعي بطول ~650 كم وارتفاع ~2 كم نتج عن تقلص لبّ عطارد الحديدي وتبريد قشرته."
    }
  ],
  venus: [
    {
      id: "maxwell_montes",
      nameAr: "جبال ماكسويل مونتس",
      nameEn: "Maxwell Montes",
      type: "كتلة جبلية مرتفعة",
      biome: "volcano",
      latDeg: 65.2,
      lonDeg: 3.3,
      elevationKm: 11.0,
      featureRadiusKm: 400,
      reliefKm: 11.0,
      provenance: "measured",
      source: "NASA Magellan Radar",
      summaryAr: "أعلى قمة على كوكب الزهرة (~11 كم) فوق السهل المرجعي، رُصدت بالرادار الاختراقي للسحب."
    },
    {
      id: "venera13_phoebe",
      nameAr: "موقع هبوط فينيرا 13 (فوبي ريجيو)",
      nameEn: "Venera 13 Landing Site (Phoebe Regio)",
      type: "سهل بازلتي بركاني",
      biome: "basin",
      latDeg: -7.5,
      lonDeg: 57.0,
      elevationKm: 0.5,
      featureRadiusKm: 120,
      reliefKm: 0.5,
      provenance: "measured",
      source: "Venera 13 (1982) / Magellan",
      summaryAr: "صخور بازلتية غنية بالبوتاسيوم رُصدت بالكاميرا البانورامية في 1982 وسط 92 بار و457°C."
    }
  ],
  earth: [
    {
      id: "everest_himalaya",
      nameAr: "قمة إيفرست / الهيمالايا",
      nameEn: "Mount Everest / Himalaya",
      type: "سلسلة جبال تصادمية",
      biome: "volcano",
      latDeg: 27.99,
      lonDeg: 86.93,
      elevationKm: 8.85,
      featureRadiusKm: 150,
      reliefKm: 8.85,
      provenance: "measured",
      source: "SRTM / Geodesy",
      summaryAr: "أعلى قمة على سطح اليابسة الأرضية (+8.85 كم فوق مستوى البحر)."
    }
  ],
  pluto: [
    {
      id: "sputnik_planitia",
      nameAr: "سهل سبوتنيك الجليدي",
      nameEn: "Sputnik Planitia",
      type: "حوض جليد نيتروجيني",
      biome: "polar_ice",
      latDeg: 25.0,
      lonDeg: 175.0,
      elevationKm: -3.0,
      featureRadiusKm: 520,
      reliefKm: -3.0,
      provenance: "measured",
      source: "NASA New Horizons",
      summaryAr: "حوض نيتروجيني واسع بعرض ~1000 كم يظهر خلايا حمل حراري جليدية شابة جيولوجيًا."
    }
  ],
  ceres: [
    {
      id: "occator_crater",
      nameAr: "فوهة أوكاتور وقبة سيريا الملحية",
      nameEn: "Occator Crater & Cerealia Facula",
      type: "فوهة وبقعة كربونات الصوديوم",
      biome: "crater",
      latDeg: 19.8,
      lonDeg: -120.7,
      elevationKm: -4.0,
      featureRadiusKm: 46,
      reliefKm: 2.5,
      provenance: "measured",
      source: "NASA Dawn / USGS",
      summaryAr: "فوهة بعرض 92 كم تحتوي على ألمع الرواسب الملحية على سيريس ناتجة عن ينابيع محلول ملحي حديثة."
    },
    {
      id: "ahuna_mons",
      nameAr: "جبل أهونا (بركان جليدي)",
      nameEn: "Ahuna Mons",
      type: "قبة بركان جليدي-ملحي",
      biome: "volcano",
      latDeg: -10.5,
      lonDeg: -43.8,
      elevationKm: 4.0,
      featureRadiusKm: 10,
      reliefKm: 4.0,
      provenance: "measured",
      source: "NASA Dawn",
      summaryAr: "جبل منعزل بارتفاع 4 كم تشكل نتيجة اندفاع ببطء لصهارة طينية-ملحية متجمدة."
    }
  ],
  vesta: [
    {
      id: "rheasilvia_basin",
      nameAr: "حوض رياسيلفيا والقمة المركزية",
      nameEn: "Rheasilvia Basin",
      type: "حوض تصادم قطبي عملاق",
      biome: "crater",
      latDeg: -75.0,
      lonDeg: -59.0,
      elevationKm: -13.0,
      featureRadiusKm: 250,
      reliefKm: 22.0,
      provenance: "measured",
      source: "NASA Dawn / USGS",
      summaryAr: "حوض قطري ~505 كم يمتلك قمة مركزية ترتفع 22 كم وتعد من أطول قمم النظام الشمسي."
    }
  ],
  io: [
    {
      id: "loki_patera",
      nameAr: "كالديرا لوكي باتيرا",
      nameEn: "Loki Patera",
      type: "بحيرة حمم بركانية",
      biome: "volcano",
      latDeg: 13.0,
      lonDeg: -51.2,
      elevationKm: -0.5,
      featureRadiusKm: 101,
      reliefKm: -0.5,
      provenance: "measured",
      source: "NASA Galileo / Juno JIRAM",
      summaryAr: "أكبر منخفض بركاني نشط على قمر آيو (~202 كم) تغمره بحيرة صهارة سيليكاتية."
    },
    {
      id: "pele_plume",
      nameAr: "بركان بيلي (الحلقة الكبريتية الحمراء)",
      nameEn: "Pele Volcanic Plume",
      type: "مركز ثوران كبريتي هائل",
      biome: "volcano",
      latDeg: -18.7,
      lonDeg: 104.7,
      elevationKm: -0.4,
      featureRadiusKm: 180,
      reliefKm: -0.4,
      provenance: "measured",
      source: "Voyager 1 / Galileo SSI",
      summaryAr: "ثوران مستمر يقذف غاز S2 لارتفاع 300+ كم مشكّلاً حلقة كبريت حمراء قطرها ~1200 كم."
    },
    {
      id: "boosaule_montes",
      nameAr: "جبال بوسولي (أعلى قمم آيو)",
      nameEn: "Boösaule Montes",
      type: "كتلة جبلية تكتونية",
      biome: "ridge",
      latDeg: -3.7,
      lonDeg: 90.9,
      elevationKm: 17.5,
      featureRadiusKm: 160,
      reliefKm: 17.5,
      provenance: "measured",
      source: "Voyager / Galileo Stereo",
      summaryAr: "أعلى جبل غير بركاني معروف على الأقمار (+17.5 كم) يضاهي قرابة ضعف ارتفاع قمة إفرست."
    }
  ],
  europa: [
    {
      id: "conamara_chaos",
      nameAr: "تضاريس كونامارا المتكسرة",
      nameEn: "Conamara Chaos",
      type: "قشرة جليدية متصدعة",
      biome: "polar_ice",
      latDeg: 9.7,
      lonDeg: 87.3,
      elevationKm: 0.2,
      featureRadiusKm: 70,
      reliefKm: 0.25,
      provenance: "measured",
      source: "NASA Galileo",
      summaryAr: "كتل جليدية منقلبة ومجمدة مجددًا تشير إلى حركة ديناميكية فوق محيط مائي محتمل."
    },
    {
      id: "pwyll_crater",
      nameAr: "فوهة بويل الجليدية",
      nameEn: "Pwyll Crater",
      type: "فوهة اختراق جليدي",
      biome: "crater",
      latDeg: -25.2,
      lonDeg: 88.6,
      elevationKm: -0.5,
      featureRadiusKm: 23,
      reliefKm: 0.6,
      provenance: "measured",
      source: "NASA Galileo SSI",
      summaryAr: "فوهة شابة (~45 كم) تقذف مقذوفات جليد ماء نقي من تحت القشرة السطحية الحمراء."
    }
  ],
  titan: [
    {
      id: "huygens_adiri",
      nameAr: "موقع هبوط هويغنز (منطقة أديري)",
      nameEn: "Huygens Landing Site (Adiri)",
      type: "سهل حصى جليدي هيدروكربوني",
      biome: "basin",
      latDeg: -10.2,
      lonDeg: -167.6,
      elevationKm: -0.3,
      featureRadiusKm: 90,
      reliefKm: -0.3,
      provenance: "measured",
      source: "ESA/NASA Huygens (2005)",
      summaryAr: "أبعد هبوط بشري الصنع في التاريخ (2005) وسط حصباء جليد ماء متجمد بحرارة -179°C."
    },
    {
      id: "kraken_mare",
      nameAr: "بحر كراكن (ميثان سائل)",
      nameEn: "Kraken Mare",
      type: "بحر هيدروكربوني",
      biome: "basin",
      latDeg: 68.0,
      lonDeg: 50.0,
      elevationKm: -0.3,
      featureRadiusKm: 450,
      reliefKm: -0.3,
      provenance: "measured",
      source: "Cassini Radar",
      summaryAr: "أكبر بحر سائل معروف من الميثان والإيثان على سطح قمر تيتان بعمق يفوق 160 م."
    },
    {
      id: "doom_mons",
      nameAr: "جبل دوم مونس",
      nameEn: "Doom Mons",
      type: "مرشح بركان جليدي",
      biome: "volcano",
      latDeg: -14.65,
      lonDeg: -40.42,
      elevationKm: 1.45,
      featureRadiusKm: 35,
      reliefKm: 1.45,
      provenance: "measured",
      source: "Cassini SAR / VIMS",
      summaryAr: "قمة جبلية بارتفاع ~1.45 كم بجوار حفرة سوترا العميقة، أحد أبرز مرشحي البراكين الجليدية."
    }
  ],
  enceladus: [
    {
      id: "tiger_stripes",
      nameAr: "أخاديد النمر القطبية (دمشق/الإسكندرية)",
      nameEn: "South Polar Tiger Stripes",
      type: "شقوق ينابيع جليدية",
      biome: "canyon",
      latDeg: -82.0,
      lonDeg: 0.0,
      elevationKm: -0.5,
      featureRadiusKm: 80,
      reliefKm: -0.5,
      provenance: "measured",
      source: "NASA Cassini",
      summaryAr: "أربعة شقوق متوازية دافئة نسبيًا تقذف نفاثات بخار ماء وجزيئات جليدية نحو الفضاء."
    },
    {
      id: "samarkand_sulci",
      nameAr: "أخاديد سمرقند التكتونية",
      nameEn: "Samarkand Sulci",
      type: "حزام تلال وشقوق جليدية",
      biome: "ridge",
      latDeg: 30.5,
      lonDeg: 32.8,
      elevationKm: 0.6,
      featureRadiusKm: 65,
      reliefKm: 0.6,
      provenance: "measured",
      source: "NASA Cassini ISS",
      summaryAr: "شبكة حواف تكتونية يبلغ ارتفاع جدرانها نحو كيلومتر واحد تشق نصف القمر الشمالي."
    }
  ],
  phobos: [
    {
      id: "stickney_crater",
      nameAr: "فوهة ستيكني",
      nameEn: "Stickney Crater",
      type: "فوهة صدمية ضخمة نسبة للقمر",
      biome: "crater",
      latDeg: 1.0,
      lonDeg: -49.0,
      elevationKm: -1.2,
      featureRadiusKm: 4.5,
      reliefKm: -1.2,
      provenance: "measured",
      source: "Mars Express / MRO",
      summaryAr: "فوهة بعرض ~9 كم تشغل مساحة كبيرة من وجه فوبوس المواجه للمريخ."
    },
    {
      id: "kepler_dorsum",
      nameAr: "حافة كيبلر دورسوم",
      nameEn: "Kepler Dorsum",
      type: "حافة صخرية وأخاديد شد",
      biome: "ridge",
      latDeg: -45.0,
      lonDeg: 5.0,
      elevationKm: 0.4,
      featureRadiusKm: 3.5,
      reliefKm: 0.4,
      provenance: "measured",
      source: "USGS Gazetteer / Viking",
      summaryAr: "أبرز سلسلة حواف موازية لصدوع المد المريخي التي تجرح سطح فوبوس."
    }
  ],
  deimos: [
    {
      id: "voltaire_crater",
      nameAr: "فوهة فولتير",
      nameEn: "Voltaire Crater",
      type: "فوهة صدمية",
      biome: "crater",
      latDeg: 22.0,
      lonDeg: -3.5,
      elevationKm: -0.6,
      featureRadiusKm: 1.9,
      reliefKm: -0.6,
      provenance: "measured",
      source: "USGS Gazetteer / Viking",
      summaryAr: "إحدى الفوهات المسماة على القمر ديموس وسط غطاء سميك من الريغولث الناعم."
    }
  ],
  ganymede: [
    {
      id: "galileo_regio",
      nameAr: "إقليم غاليليو الداكن",
      nameEn: "Galileo Regio",
      type: "قشرة قديمة مثلمة",
      biome: "basin",
      latDeg: 47.0,
      lonDeg: -129.0,
      elevationKm: -1.5,
      featureRadiusKm: 1100,
      reliefKm: -1.5,
      provenance: "measured",
      source: "NASA Galileo",
      summaryAr: "منطقة داكنة قديمة بعرض ~3200 كم تفصلها أخاديد تكتونية فاتحة على أكبر أقمار المجموعة."
    }
  ],
  callisto: [
    {
      id: "valhalla_basin",
      nameAr: "حوض فالهالا متعدد الحلقات",
      nameEn: "Valhalla Basin",
      type: "حوض صدمي حلقي",
      biome: "basin",
      latDeg: 14.7,
      lonDeg: 56.0,
      elevationKm: -3.2,
      featureRadiusKm: 950,
      reliefKm: -3.2,
      provenance: "measured",
      source: "Voyager / Galileo",
      summaryAr: "أضخم بنية صدمية متعددة الحلقات في النظام الشمسي بقطر حلقات خارجية يمتد حتى 3800 كم."
    }
  ],
  dione: [
    {
      id: "padua_chasmata",
      nameAr: "منحدرات بادوا الجليدية",
      nameEn: "Padua Chasmata",
      type: "أجراف جليدية ساطعة",
      biome: "canyon",
      latDeg: -17.0,
      lonDeg: 118.0,
      elevationKm: -1.4,
      featureRadiusKm: 160,
      reliefKm: -1.4,
      provenance: "measured",
      source: "NASA Cassini",
      summaryAr: "شبكة أجراف وصدوع تكتونية شديدة الانحدار تكشف جليد الماء النقي تحت القشرة."
    }
  ],
  rhea: [
    {
      id: "inktomi_crater",
      nameAr: "فوهة إنكتومي المشعة",
      nameEn: "Inktomi Crater",
      type: "فوهة جليدية حديثة",
      biome: "crater",
      latDeg: -14.1,
      lonDeg: 112.1,
      elevationKm: -1.8,
      featureRadiusKm: 24,
      reliefKm: 2.0,
      provenance: "measured",
      source: "NASA Cassini",
      summaryAr: "فوهة ساطعة حديثة يبلغ قطرها ~47 كم وتحيطها مقذوفات جليدية ناصعة البياض."
    }
  ],
  iapetus: [
    {
      id: "equatorial_ridge",
      nameAr: "السلسلة الجبلية الاستوائية",
      nameEn: "Iapetus Equatorial Ridge",
      type: "سلسلة جبلية استوائية",
      biome: "ridge",
      latDeg: 0.0,
      lonDeg: -160.0,
      elevationKm: 13.0,
      featureRadiusKm: 500,
      reliefKm: 13.0,
      provenance: "measured",
      source: "NASA Cassini",
      summaryAr: "سلسلة قمم استوائية فريدة يصل ارتفاعها إلى 13–20 كم تحيط بنصف القمر تقريبًا."
    }
  ],
  miranda: [
    {
      id: "verona_rupes",
      nameAr: "جرف فيرونا روبس",
      nameEn: "Verona Rupes",
      type: "أعلى جرف معروف في النظام الشمسي",
      biome: "ridge",
      latDeg: -18.3,
      lonDeg: -14.2,
      elevationKm: 20.0,
      featureRadiusKm: 95,
      reliefKm: 18.0,
      provenance: "measured",
      source: "Voyager 2 / USGS",
      summaryAr: "جرف جليدي شاهق بارتفاع ~20 كم؛ السقوط الحر من حافته يستغرق قرابة 12 دقيقة لضعف الجاذبية!"
    }
  ],
  ariel: [
    {
      id: "kachina_chasmata",
      nameAr: "أخاديد كاتشينا",
      nameEn: "Kachina Chasmata",
      type: "نظام أخاديد جليدية",
      biome: "canyon",
      latDeg: -33.7,
      lonDeg: -114.0,
      elevationKm: -4.0,
      featureRadiusKm: 140,
      reliefKm: -4.0,
      provenance: "measured",
      source: "Voyager 2 / USGS",
      summaryAr: "نظام صدوع جليدية عميقة يمتد ~620 كم على سطح القمر أرييل."
    }
  ],
  umbriel: [
    {
      id: "wunda_crater",
      nameAr: "فوهة ووندا الساطعة",
      nameEn: "Wunda Crater",
      type: "فوهة ذات حلقة ساطعة",
      biome: "crater",
      latDeg: -7.9,
      lonDeg: -86.4,
      elevationKm: -2.2,
      featureRadiusKm: 65,
      reliefKm: 3.0,
      provenance: "measured",
      source: "Voyager 2",
      summaryAr: "فوهة قطرها 131 كم تبرز بحلقة جليدية ساطعة غير مألوفة على سطح أومبريل الداكن."
    }
  ],
  titania: [
    {
      id: "messina_chasma",
      nameAr: "وادي ميسينا التكتوني",
      nameEn: "Messina Chasmata",
      type: "صدع عملاق",
      biome: "canyon",
      latDeg: -33.3,
      lonDeg: -25.0,
      elevationKm: -3.5,
      featureRadiusKm: 220,
      reliefKm: -3.5,
      provenance: "measured",
      source: "Voyager 2 / USGS",
      summaryAr: "وادي صدعي ضخم يمتد ~1490 كم يشير إلى تمدد القشرة الجليدية لتيتانيا."
    }
  ],
  oberon: [
    {
      id: "mommur_chasma",
      nameAr: "أخدود مومور",
      nameEn: "Mommur Chasma",
      type: "صدع قشري جليدي",
      biome: "canyon",
      latDeg: -16.3,
      lonDeg: -37.0,
      elevationKm: -2.8,
      featureRadiusKm: 130,
      reliefKm: -2.8,
      provenance: "measured",
      source: "Voyager 2 / USGS",
      summaryAr: "أخدود تكتوني عميق يمتد ~537 كم عبر السهول المليئة بالفوهات."
    }
  ],
  triton: [
    {
      id: "bubembe_regio",
      nameAr: "تضاريس الشمام (بوبيمبي) وسخانات النيتروجين",
      nameEn: "Bubembe Regio & Nitrogen Plumes",
      type: "سهل بركاني جليدي",
      biome: "polar_ice",
      latDeg: -49.0,
      lonDeg: 28.0,
      elevationKm: -0.9,
      featureRadiusKm: 280,
      reliefKm: -0.9,
      provenance: "measured",
      source: "Voyager 2",
      summaryAr: "تضاريس نيتروجينية مجعدة فريدة وسخانات تنفث النيتروجين ورمادًا داكنًا لارتفاع ~8 كم."
    }
  ],
  charon: [
    {
      id: "serenity_chasma",
      nameAr: "وادي سيرينيتي وموردور ماكولا",
      nameEn: "Serenity Chasma",
      type: "حزام أخاديد قطبي",
      biome: "canyon",
      latDeg: 18.0,
      lonDeg: -15.0,
      elevationKm: -6.5,
      featureRadiusKm: 180,
      reliefKm: -6.5,
      provenance: "measured",
      source: "NASA New Horizons",
      summaryAr: "أحد أطول الأحزمة الصدعية في النظام الشمسي بأعماق تتجاوز 6 كم على قمر بلوتو الأكبر."
    }
  ]
});

export function getLandmarksForWorld(id) {
  return WORLD_LANDMARKS_BY_ID[id] || [];
}

/**
 * Converts planetocentric latitude/longitude (degrees) into a unit vector in local sphere coordinates
 * matching Three.js SphereGeometry equirectangular texture coordinates (lon=0 at u=0.5 => +X).
 */
export function latLonToLocalDir(latDeg, lonDeg) {
  const latRad = Math.max(-89.99, Math.min(89.99, Number(latDeg) || 0)) * DEG;
  const lonRad = (Number(lonDeg) || 0) * DEG;
  const cosLat = Math.cos(latRad);
  return {
    x: cosLat * Math.cos(lonRad),
    y: Math.sin(latRad),
    z: -cosLat * Math.sin(lonRad)
  };
}

/**
 * Inverse of latLonToLocalDir -> { latDeg, lonDeg } in [-90..90], [-180..180].
 */
export function localDirToLatLon(dir) {
  const len = Math.hypot(dir?.x || 0, dir?.y || 0, dir?.z || 0) || 1;
  const x = (dir.x || 0) / len;
  const y = Math.max(-1, Math.min(1, (dir.y || 0) / len));
  const z = (dir.z || 0) / len;
  const latDeg = Math.asin(y) * RAD;
  const lonDeg = Math.atan2(-z, x) * RAD;
  return { latDeg, lonDeg };
}

/**
 * Great-circle angular distance (radians) and surface distance (km).
 */
export function haversineDistanceKm(lat1Deg, lon1Deg, lat2Deg, lon2Deg, bodyRadiusKm = 3389.5) {
  const phi1 = lat1Deg * DEG;
  const phi2 = lat2Deg * DEG;
  const dPhi = (lat2Deg - lat1Deg) * DEG;
  const dLam = (lon2Deg - lon1Deg) * DEG;
  const a = Math.sin(dPhi * 0.5) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam * 0.5) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return c * bodyRadiusKm;
}

export function computeBearingLabelAr(lat1Deg, lon1Deg, lat2Deg, lon2Deg) {
  const phi1 = lat1Deg * DEG;
  const phi2 = lat2Deg * DEG;
  const dLam = (lon2Deg - lon1Deg) * DEG;
  const y = Math.sin(dLam) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
  const brng = ((Math.atan2(y, x) * RAD) + 360) % 360;
  const dirs = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
  return dirs[Math.round(brng / 45) % 8];
}

// Compact 12x6 NASA MOLA Regional Datum Grid (col 0..11 => lon -180..+150 in 30 deg steps; row 0..5 => lat +75..-75, km vs MOLA areoid)
const MARS_MOLA_LON_STEP = 30;
const MARS_MOLA_LAT_STEP = 30;
const MARS_MOLA_REGIONAL_KM = [
  // lat +75 (Planum Boreum / Vastitas Borealis northern lowlands)
  [-4.0, -4.1, -4.3, -4.2, -3.9, -4.2, -4.4, -4.2, -4.1, -4.2, -4.3, -4.1],
  // lat +45 (Arcadia -150, Tempe -90, Acidalia -30, Arabia 0..+30, Utopia +90..+120)
  [-3.8, -3.5, -0.8, -1.2, -3.4, -4.5, -1.8,  0.4, -2.5, -4.3, -4.2, -3.9],
  // lat +15 (Tharsis/Olympus -150..-120, Chryse -60..-30, Arabia 0..+30, Isidis +75..+90, Elysium +150)
  [ 1.2,  5.4,  6.5,  3.4, -2.6, -3.5,  0.5,  1.2, -2.2, -3.8, -2.4,  3.8],
  // lat -15 (Tharsis -120..-90, Valles -60, Margaritifer -30, Sabaea +30, Gale +138)
  [ 1.8,  3.6,  7.4,  4.8, -1.8, -1.2,  1.6,  2.4,  2.1,  1.4, -0.4, -1.6],
  // lat -45 (Claritas -120, Argyre -45, Noachis 0..+30, Hellas +70.5, Promethei +120)
  [ 2.1,  2.4,  2.9,  1.8, -3.8, -1.2,  2.1,  2.4,  0.2,  0.6,  1.8,  2.0],
  // lat -75 (Planum Australe Southern Polar Highlands)
  [ 2.5,  2.7,  2.4,  2.3,  2.5,  2.6,  2.4,  2.6,  2.7,  2.8,  2.6,  2.5]
];

function sampleMarsMolaRegionalKm(latDeg, lonDeg) {
  const lonNorm = ((((lonDeg + 180) % 360) + 360) % 360) / MARS_MOLA_LON_STEP;
  const x0 = Math.floor(lonNorm) % 12;
  const x1 = (x0 + 1) % 12;
  const tx = lonNorm - Math.floor(lonNorm);

  const latClamped = Math.max(-75, Math.min(75, latDeg));
  const rowF = (75 - latClamped) / MARS_MOLA_LAT_STEP;
  const y0 = Math.max(0, Math.min(4, Math.floor(rowF)));
  const y1 = y0 + 1;
  const ty = rowF - y0;

  const h00 = MARS_MOLA_REGIONAL_KM[y0][x0];
  const h10 = MARS_MOLA_REGIONAL_KM[y0][x1];
  const h01 = MARS_MOLA_REGIONAL_KM[y1][x0];
  const h11 = MARS_MOLA_REGIONAL_KM[y1][x1];
  const a = h00 + (h10 - h00) * tx;
  const b = h01 + (h11 - h01) * tx;
  return a + (b - a) * ty;
}

/**
 * Unified coarse topographic relief model (in km relative to planetary datum).
 * Combines NASA MOLA regional datum grid + crater/volcano/canyon MOLA landmark shapes.
 */
export function sampleTopographicElevationKm(id, latDeg, lonDeg, bodyRadiusKm = 3389.5) {
  let elevKm = 0;

  // Mars NASA MOLA regional baseline (lowlands vs highlands + Tharsis/Hellas/Elysium)
  if (id === "mars") {
    elevKm += sampleMarsMolaRegionalKm(latDeg, lonDeg);
  }

  const list = getLandmarksForWorld(id);
  for (let i = 0; i < list.length; i += 1) {
    const lm = list[i];
    const distKm = haversineDistanceKm(latDeg, lonDeg, lm.latDeg, lm.lonDeg, bodyRadiusKm);
    const rKm = Math.max(2, lm.featureRadiusKm || 40);
    const normD = distKm / rKm;
    if (normD > 3.2) continue;

    if (lm.biome === "volcano") {
      // Broad shield plateau + crisp summit caldera rim & pit
      const shield = Math.exp(-(normD * normD) * 0.9);
      const caldera = normD < 0.18 ? -0.18 * (1 - (normD / 0.18) ** 2) : 0;
      elevKm += lm.reliefKm * (shield + caldera);
    } else if (lm.biome === "canyon") {
      // Elongated E-W canyon graben profile (dramatic valley floor & steep walls)
      const dLatKm = Math.abs(latDeg - lm.latDeg) * DEG * bodyRadiusKm;
      const dLonKm = Math.abs((((lonDeg - lm.lonDeg + 540) % 360) - 180)) * DEG * bodyRadiusKm * Math.cos(lm.latDeg * DEG);
      const widthScale = rKm * 0.35;
      const lenScale = rKm * 2.2;
      const canyonMask = Math.exp(-((dLatKm / widthScale) ** 2)) * Math.exp(-((dLonKm / lenScale) ** 2));
      elevKm += lm.reliefKm * canyonMask;
    } else if (lm.biome === "crater") {
      // Crater bowl + raised ejecta rim + optional central peak
      if (normD < 1.35) {
        const bowl = normD < 0.95 ? -(1 - (normD / 0.95) ** 2) * 0.62 : 0;
        const rim = Math.exp(-(((normD - 0.98) / 0.18) ** 2)) * 0.32;
        const centralPeak = (lm.id === "gale_crater" || lm.id === "tycho_crater") && normD < 0.28
          ? Math.cos((normD / 0.28) * Math.PI * 0.5) * 1.15
          : 0;
        elevKm += Math.abs(lm.reliefKm) * (bowl + rim + centralPeak);
      }
    } else if (lm.biome === "basin") {
      const basinMask = Math.exp(-(normD * normD) * 1.15);
      elevKm += lm.reliefKm * basinMask;
    } else if (lm.biome === "polar_ice") {
      const dome = Math.exp(-(normD * normD) * 0.85);
      elevKm += lm.reliefKm * dome;
    } else if (lm.biome === "ridge") {
      const ridge = Math.exp(-(((normD - 0.15) / 0.45) ** 2));
      elevKm += lm.reliefKm * ridge;
    }
  }

  return elevKm;
}

/**
 * Finds nearest geological landmark and provides contextual proximity metadata.
 */
export function findNearestLandmark(id, latDeg, lonDeg, bodyRadiusKm = 3389.5) {
  const list = getLandmarksForWorld(id);
  if (!list.length) return null;

  let best = null;
  let bestDistKm = Infinity;
  for (let i = 0; i < list.length; i += 1) {
    const lm = list[i];
    const dKm = haversineDistanceKm(latDeg, lonDeg, lm.latDeg, lm.lonDeg, bodyRadiusKm);
    if (dKm < bestDistKm) {
      bestDistKm = dKm;
      best = lm;
    }
  }
  if (!best) return null;

  const insideFeature = bestDistKm <= Math.max(12, (best.featureRadiusKm || 30) * 1.15);
  const bearingAr = computeBearingLabelAr(latDeg, lonDeg, best.latDeg, best.lonDeg);
  const localElevationKm = sampleTopographicElevationKm(id, latDeg, lonDeg, bodyRadiusKm);

  return {
    landmark: best,
    distanceKm: bestDistKm,
    insideFeature,
    bearingAr,
    localElevationKm
  };
}

/**
 * Computes scientifically grounded USGS field briefing & derived physical Earth benchmarks.
 * Zero fictional points or unmeasured telemetry.
 */
export function computeScientificFieldBriefing({
  worldId,
  latDeg = 0,
  lonDeg = 0,
  bodyRadiusKm = 3389.5,
  gravityMs2 = 3.71,
  solarFluxWm2 = 589,
  selectedLandmarkId = null
} = {}) {
  const list = getLandmarksForWorld(worldId);
  if (!list.length) return null;

  const targetLm = (selectedLandmarkId && list.find((item) => item.id === selectedLandmarkId)) || findNearestLandmark(worldId, latDeg, lonDeg, bodyRadiusKm)?.landmark || list[0];
  const distanceKm = haversineDistanceKm(latDeg, lonDeg, targetLm.latDeg, targetLm.lonDeg, bodyRadiusKm);
  const insideFeature = distanceKm <= Math.max(8, (targetLm.featureRadiusKm || 25) * 1.15);
  const bearingAr = computeBearingLabelAr(latDeg, lonDeg, targetLm.latDeg, targetLm.lonDeg);
  const localElevationKm = sampleTopographicElevationKm(worldId, latDeg, lonDeg, bodyRadiusKm);

  // Derived physical benchmarks strictly normalized against measured Earth constants
  const EVEREST_KM = 8.849;
  const MARIANA_KM = 10.984;
  const EARTH_G = 9.80665;
  const EARTH_SOLAR_WM2 = 1361;

  const elevBenchmarkAr = targetLm.elevationKm >= 0.8
    ? `ارتفاع يعادل ~${(targetLm.elevationKm / EVEREST_KM).toFixed(2)}× قمة إفرست (8.85 كم)`
    : (targetLm.elevationKm <= -0.8
      ? `عمق يعادل ~${Math.round((Math.abs(targetLm.elevationKm) / MARIANA_KM) * 100)}% من خندق ماريانا (11 كم)`
      : null);
  const weightOn70Kg = (70 * (Math.max(0.001, gravityMs2) / EARTH_G));
  const weightBenchmarkAr = weightOn70Kg < 1
    ? `وزن رائد الفضاء (70 كغ أرضية) = ${weightOn70Kg.toFixed(2)} كغ ظاهرية`
    : `وزن رائد الفضاء (70 كغ أرضية) = ${weightOn70Kg.toFixed(1)} كغ ظاهرية`;
  const solarRatioPct = (Math.max(0, solarFluxWm2) / EARTH_SOLAR_WM2) * 100;
  const solarBenchmarkAr = solarRatioPct >= 10
    ? `إشعاع الشمس ~${Math.round(solarRatioPct)}% من قدرة الأرض`
    : `إشعاع الشمس ~${solarRatioPct.toFixed(2)}% فقط من قدرة الأرض`;

  return {
    landmark: targetLm,
    distanceKm,
    insideFeature,
    bearingAr,
    localElevationKm,
    benchmarks: {
      elevBenchmarkAr,
      weightBenchmarkAr,
      solarBenchmarkAr,
      provenance: "derived"
    }
  };
}
