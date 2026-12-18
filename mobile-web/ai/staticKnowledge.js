// Expanded astronomy fallback knowledge data
export const STATIC_KNOWLEDGE = {
  planets: [
    {
      id: "planets_overview",
      nameAr: "الكواكب",
      nameEn: "Planets",
      category: "planet",
      type: "أجرام تدور حول نجم",
      description: "الكواكب أجرام كبيرة تدور حول النجوم ولا تنتج ضوءها بنفسها. في النظام الشمسي توجد كواكب صخرية داخلية وكواكب غازية أو جليدية خارجية.",
      facts: [
        "الكواكب الصخرية هي عطارد والزهرة والأرض والمريخ.",
        "الكواكب العملاقة هي المشتري وزحل وأورانوس ونبتون."
      ],
      suggestions: ["ما الفرق بين الكواكب الداخلية والخارجية؟", "قارن بين الأرض والمريخ"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["الكواكب", "كوكب", "planet", "planets"]
    },
    {
      id: "mars",
      nameAr: "المريخ",
      nameEn: "Mars",
      category: "planet",
      type: "كوكب صخري",
      diameter_km: 6779,
      mass_kg: 6.39e23,
      distance_from_sun_km: 227900000,
      temperature_c: -65,
      age_years: 4600000000,
      moons: 2,
      description: "كوكب صخري رابع من الشمس يعرف بالكوكب الأحمر بسبب أكاسيد الحديد على سطحه.",
      facts: [
        "يحتوي على أكبر بركان في النظام الشمسي، أوليمبوس مونز.",
        "يستغرق اليوم المريخي 24.6 ساعة تقريباً."
      ],
      suggestions: [
        "هل يمكن للإنسان أن يعيش على المريخ؟",
        "ما هي أهم المهام القادمة إلى المريخ؟"
      ],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/mars.png"],
      aliases: ["الكوكب الأحمر"]
    },
    {
      id: "olympus_mons",
      nameAr: "بركان وجبل أوليمبوس مونس (Olympus Mons)",
      nameEn: "Olympus Mons",
      category: "planet",
      type: "بركان درعي عملاق على المريخ",
      diameter_km: 600,
      description: "أكبر بركان وجبل في النظام الشمسي بأسره! يقع على كوكب المريخ في هضبة تارسيس، ويبلغ ارتفاعه حوالي 22 كيلومتراً (أعلى بثلاث مرات تقريباً من قمة إيفرست الأرضية).",
      facts: [
        "يبلغ عرضه نحو 600 كيلومتر بقاعدة تغطي مساحة دولة كبرى مثل فرنسا.",
        "فوهته البركانية في القمة تمتد بعرض 80 كم وعمق 3 كم.",
        "بلغ هذا الحجم الخيالي لعدم وجود صفائح تكتونية تتحرك على المريخ، إضافة إلى ضعف جاذبية المريخ."
      ],
      suggestions: [
        "لماذا بركان أوليمبوس أضخم من براكين الأرض؟",
        "ما هو وادي مارينيريس العظيم على المريخ؟",
        "هل يمكن تسلق جبل أوليمبوس على المريخ؟"
      ],
      sources: ["NASA", "ESA", "MRO"],
      images: ["./assets/images/mars.png"],
      aliases: [
        "اوليمبوس",
        "أوليمبوس",
        "اولمبوس",
        "أولمبوس",
        "جبل اوليمبوس",
        "جبل أوليمبوس",
        "اوليمبوس مونس",
        "أوليمبوس مونس",
        "olympus",
        "olympus mons",
        "الاوروبوس",
        "الاولمبوس",
        "جبل الاوروبوس"
      ]
    },
    {
      id: "earth",
      nameAr: "الأرض",
      nameEn: "Earth",
      category: "planet",
      type: "كوكب صخري",
      diameter_km: 12742,
      mass_kg: 5.97e24,
      distance_from_sun_km: 149600000,
      temperature_c: 15,
      age_years: 4540000000,
      moons: 1,
      description: "الأرض الكوكب الوحيد المعروف الذي يدعم الحياة، ببحار ومحيطات وغلاف جوي مناسب.",
      facts: [
        "الأرض لديها طبقة أوزون تحميها من الأشعة فوق البنفسجية.",
        "تدور حول الشمس في 365.25 يومًا تقريبًا."
      ],
      suggestions: ["كيف نشأت الحياة على الأرض؟", "ما الفرق بين الأرض والمريخ؟"],
      sources: ["NASA"],
      images: ["./assets/images/earth.png"],
      aliases: ["الكوكب الأزرق"]
    },
    {
      id: "jupiter",
      nameAr: "المشتري",
      nameEn: "Jupiter",
      category: "planet",
      type: "كوكب غازي",
      diameter_km: 139820,
      mass_kg: 1.898e27,
      distance_from_sun_km: 778600000,
      temperature_c: -110,
      age_years: 4600000000,
      moons: 95,
      description: "أكبر كوكب في النظام الشمسي، يتميز بالعواصف العملاقة وحلقاته الضعيفة.",
      facts: [
        "المشتري يملك ما لا يقل عن 95 قمراً معروفاً.",
        "تدور حوله أعداد كبيرة من الأقمار والمواد المتناثرة."
      ],
      suggestions: ["ما الذي يجعل المشتري كبيرًا جدًا؟", "كيف يختلف المشتري عن الأرض؟"],
      sources: ["NASA"],
      images: ["./assets/images/jupiter.png"],
      aliases: ["الكوكب الكبير"]
    },
    {
      id: "saturn",
      nameAr: "زحل",
      nameEn: "Saturn",
      category: "planet",
      type: "كوكب غازي",
      diameter_km: 116464,
      mass_kg: 5.683e26,
      distance_from_sun_km: 1430000000,
      temperature_c: -178,
      age_years: 4600000000,
      moons: 146,
      description: "زحل كوكب غازي عملاق يشتهر بحلقاته الواسعة المكونة من جليد وغبار وصخور صغيرة.",
      facts: [
        "حلقات زحل ليست صلبة، بل ملايين القطع الصغيرة التي تدور حوله.",
        "كثافة زحل منخفضة جدًا مقارنة بالكواكب الصخرية."
      ],
      suggestions: ["لماذا يمتلك زحل حلقات؟", "ما الفرق بين زحل والمشتري؟"],
      sources: ["NASA"],
      images: ["./assets/images/saturn.png"],
      aliases: ["الكوكب ذو الحلقات"]
    },
    {
      id: "venus",
      nameAr: "الزهرة",
      nameEn: "Venus",
      category: "planet",
      type: "كوكب صخري",
      diameter_km: 12104,
      mass_kg: 4.867e24,
      distance_from_sun_km: 108200000,
      temperature_c: 464,
      age_years: 4600000000,
      moons: 0,
      description: "الزهرة كوكب صخري قريب من حجم الأرض، لكنه يمتلك غلافًا جويًا كثيفًا يسبب احتباسًا حراريًا شديدًا.",
      facts: [
        "الزهرة أسخن كواكب النظام الشمسي رغم أن عطارد أقرب إلى الشمس.",
        "يدور الزهرة حول نفسه ببطء شديد وباتجاه معاكس لمعظم الكواكب."
      ],
      suggestions: ["لماذا الزهرة حار جدًا؟", "ما الفرق بين الزهرة والأرض؟"],
      sources: ["NASA"],
      images: ["./assets/images/venus.png"],
      aliases: ["نجمة الصباح", "نجمة المساء"]
    },
    {
      id: "mercury",
      nameAr: "عطارد",
      nameEn: "Mercury",
      category: "planet",
      type: "كوكب صخري",
      diameter_km: 4879,
      mass_kg: 3.301e23,
      distance_from_sun_km: 57900000,
      temperature_c: 167,
      age_years: 4600000000,
      moons: 0,
      description: "عطارد أقرب كوكب إلى الشمس وأصغر كواكب النظام الشمسي، ويمتلك سطحًا مليئًا بالفوهات.",
      facts: [
        "لا يمتلك عطارد غلافًا جويًا كثيفًا يحفظ الحرارة.",
        "تتغير حرارته بشدة بين النهار والليل."
      ],
      suggestions: ["لماذا حرارة عطارد متغيرة جدًا؟", "كم يستغرق عطارد للدوران حول الشمس؟"],
      sources: ["NASA"],
      images: ["./assets/images/mercury.png"],
      aliases: ["اقرب كوكب للشمس"]
    }
  ],
  stars: [
    {
      id: "stellar_evolution",
      nameAr: "دورة حياة النجوم",
      nameEn: "Stellar Evolution",
      category: "star",
      type: "تطور نجمي",
      description: "تبدأ النجوم داخل سحب غاز وغبار تسمى السدم. عندما تنهار المادة بفعل الجاذبية ترتفع الحرارة والضغط حتى يبدأ الاندماج النووي، ثم تعيش النجوم معظم عمرها في مرحلة النسق الأساسي.",
      facts: [
        "كتلة النجم تحدد مصيره: قزم أبيض، نجم نيوتروني، أو ثقب أسود.",
        "النجوم الضخمة تعيش أقصر من النجوم الصغيرة لأنها تستهلك وقودها أسرع."
      ],
      suggestions: ["كيف تتكون النجوم؟", "كيف يموت النجم؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["النجوم", "نجم", "تكون النجوم", "تتشكل النجوم", "star formation"]
    },
    {
      id: "sun",
      nameAr: "الشمس",
      nameEn: "Sun",
      category: "star",
      type: "نجم قزم أصفر",
      diameter_km: 1391016,
      mass_kg: 1.989e30,
      distance_from_earth_km: 149600000,
      temperature_c: 5778,
      age_years: 4600000000,
      description: "نجم قزم أصفر في مركز النظام الشمسي يزود الأرض بالطاقة والضوء.",
      facts: [
        "سطح الشمس تبلغ حرارته حوالي 5778 كلفن.",
        "هيكلها يتكون من طبقات مثل الغلاف الضوئي والتاج الشمسي."
      ],
      suggestions: ["لماذا تبدو الشمس أصغر من غيرها؟", "كيف تتولد الطاقة في الشمس؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/textures/sun.jpg"],
      aliases: ["النجم الرئيسي"]
    },
    {
      id: "proxima_centauri",
      nameAr: "بروكسيما قنطورس",
      nameEn: "Proxima Centauri",
      category: "star",
      type: "قزم أحمر",
      diameter_km: 214000,
      mass_kg: 2.45e29,
      distance_from_earth_ly: 4.24,
      temperature_c: 3042,
      age_years: 4850000000,
      description: "أقرب نجم إلى الأرض بعد الشمس، وهو قزم أحمر صغير لكنه مضيء في نطاق الأشعة تحت الحمراء.",
      facts: [
        "قد يكون له كوكب يدور حوله يسمى بروكسيما سنتوري b.",
        "ينتمي إلى نظام قنطورس الثلاثي."
      ],
      suggestions: ["ما الفرق بين القزم الأحمر والنجم الشمسي؟", "لماذا ندرس أقرب النجوم؟"],
      sources: ["ESO", "NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["Proxima"]
    }
  ],
  black_hole: [
    {
      id: "black_holes_overview",
      nameAr: "الثقوب السوداء",
      nameEn: "Black Holes",
      category: "black_hole",
      type: "أجسام فائقة الجاذبية",
      description: "الثقب الأسود منطقة تكون فيها الجاذبية قوية لدرجة أن الضوء لا يستطيع الإفلات بعد عبور أفق الحدث. غالبًا تتكون الثقوب السوداء النجمية بعد انهيار نجم ضخم في نهاية عمره.",
      facts: [
        "لا نرى الثقب الأسود مباشرة، بل نرصد تأثيره على الغاز والنجوم حوله.",
        "أفق الحدث هو الحد الذي لا يعود منه الضوء أو المادة."
      ],
      suggestions: ["كيف تتكون الثقوب السوداء؟", "كيف نرصد الثقب الأسود؟"],
      sources: ["NASA", "ESO"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["ثقب اسود", "ثقب أسود", "الثقوب السوداء", "black hole", "black holes"]
    },
    {
      id: "sagittarius_a_star",
      nameAr: "ساتورنغيوس A*",
      nameEn: "Sagittarius A*",
      category: "black_hole",
      type: "ثقب أسود فائق الكتلة",
      mass_kg: 8.5427e36,
      distance_from_earth_ly: 26000,
      temperature_c: null,
      age_years: null,
      description: "ثقب أسود فائق الكتلة في مركز درب التبانة، تبلغ كتلته نحو 4.3 مليون مرة كتلة الشمس.",
      facts: [
        "لا ينبعث منه الضوء مباشرة لأن جاذبيته تمنع الضوء من الهروب.",
        "أفق الحدث يحدد الحد الذي لا يعود منه أي جسم."
      ],
      suggestions: ["كيف نكتشف الثقوب السوداء؟", "ما العلاقة بين الثقب الأسود ومجرة درب التبانة؟"],
      sources: ["ESO", "NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["Sgr A*", "الثقب الأسود المركزي"]
    }
  ],
  galaxies: [
    {
      id: "milky_way",
      nameAr: "درب التبانة",
      nameEn: "Milky Way",
      category: "galaxy",
      type: "مجرة حلزونية",
      diameter_ly: 100000,
      star_count: 250000000000,
      distance_from_earth_ly: 0,
      description: "مجرة حلزونية تحتوي على النظام الشمسي، وتضم مئات المليارات من النجوم.",
      facts: [
        "تحتوي على نحو 100-400 مليار نجم.",
        "تشكلت قبل نحو 13.6 مليار سنة تقريباً."
      ],
      suggestions: ["ما الذي يوجد في مركز درب التبانة؟", "كيف ستتفاعل درب التبانة وأندروميدا؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["مجرة درب التبانة"]
    },
    {
      id: "andromeda",
      nameAr: "أندروميدا",
      nameEn: "Andromeda",
      category: "galaxy",
      type: "مجرة حلزونية",
      diameter_ly: 220000,
      star_count: 1000000000000,
      distance_from_earth_ly: 2500000,
      description: "أندروميدا هي المجرة الأكبر القريبة من مجرتنا، وقد تقترب منها درب التبانة في المستقبل البعيد.",
      facts: [
        "تعتبر المجرة الأكبر في السماء الليلية من منظور الأرض.",
        "تمتلك بنية حلزونية مشابهة لدرب التبانة."
      ],
      suggestions: ["ما الذي سيحدث عند التصادم بين أندروميدا ودرب التبانة؟", "كيف نرصد أندروميدا؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["M31"]
    }
  ],
  moons: [
    {
      id: "moon",
      nameAr: "القمر",
      nameEn: "Moon",
      category: "moon",
      type: "قمر طبيعي للأرض",
      diameter_km: 3474,
      mass_kg: 7.35e22,
      distance_from_earth_km: 384400,
      surface_temperature_c: "-20 إلى 120",
      age_years: 4533000000,
      description: "القمر هو القمر الطبيعي الوحيد للأرض ويؤثر على المد والجزر والليل الأرضي.",
      facts: [
        "يدور حول الأرض في حوالي 27.3 يومًا بالنسبة إلى النجوم الثابتة.",
        "سطحه مغطى بحفر ناتجة عن تصادمات نيزكية."
      ],
      suggestions: ["ما سبب ظهور القمر بأشكال مختلفة؟", "كيف يؤثر القمر على المد والجزر؟"],
      sources: ["NASA"],
      images: ["./assets/textures/moon.jpg"],
      aliases: ["القمر الطبيعي"]
    },
    {
      id: "titan",
      nameAr: "تيتان",
      nameEn: "Titan",
      category: "moon",
      type: "قمر طبيعي لزحل",
      diameter_km: 5150,
      mass_kg: 1.35e23,
      distance_from_earth_ly: 1.2,
      description: "تيتان هو أكبر أقمار زحل، ويتميز ببحار من الهيدروكربونات السائلة والغلاف الجوي الكثيف.",
      facts: [
        "يوجد على تيتان غلاف جوي كثيف أكثر من الأرض.",
        "يمكن أن توجد على سطحه مسطحات من الميثان."
      ],
      suggestions: ["لماذا يعتبر تيتان موقعًا مهمًا للبحث؟", "ما الفرق بين تيتان والقمر؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["Titan"]
    }
  ],
  exoplanets: [
    {
      id: "trappist_1e",
      nameAr: "ترابيست-1e",
      nameEn: "TRAPPIST-1e",
      category: "exoplanet",
      type: "كوكب خارجي صخري",
      diameter_km: 11800,
      mass_kg: 3.70384e24,
      distance_from_earth_ly: 39.6,
      surface_temperature_c: null,
      description: "كوكب خارجي صخري داخل نطاق قابلية السكن لنجم القزم الأحمر TRAPPIST-1.",
      facts: [
        "اكتشف مع مجموعة من الكواكب الخارجية في نظام TRAPPIST-1.",
        "يقع داخل نطاق النجم حيث يمكن أن توجد مياه سائلة."
      ],
      suggestions: ["ما معنى كوكب قابل للسكن؟", "كيف نكتشف الكواكب الخارجية؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["ترابيست 1e"]
    },
    {
      id: "kepler_186f",
      nameAr: "كيبلر-186f",
      nameEn: "Kepler-186f",
      category: "exoplanet",
      type: "كوكب خارجي صخري",
      diameter_km: 11400,
      mass_kg: 3.0e24,
      distance_from_earth_ly: 500,
      surface_temperature_c: null,
      description: "أحد أوائل الكواكب المكتشفة داخل نطاق سكن نجمها، ويشكل مثالاً على الكواكب الخارجية المثيرة للاهتمام.",
      facts: [
        "اكتشف بواسطة مرصد كيبلر.",
        "يعد من بين أوائل الكواكب التي رُصدت في منطقة السكن."
      ],
      suggestions: ["كيف يختلف الكوكب الخارجي عن كوكبنا؟", "ما المقصود بنطاق السكن؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["Kepler 186f"]
    }
  ],
  asteroids: [
    {
      id: "ceres",
      nameAr: "سيريس",
      nameEn: "Ceres",
      category: "asteroid",
      type: "كويكب قزم",
      diameter_km: 939,
      mass_kg: 9.4e20,
      distance_from_sun_km: 414000000,
      description: "سيريس أكبر كويكب في حزام الكويكبات ويعتبر أيضًا كويكبًا قزمًا.",
      facts: [
        "يوجد في حزام الكويكبات بين المريخ والمشتري.",
        "تمتلك طبقة من الماء والثلج تحت السطح."
      ],
      suggestions: ["ما الفرق بين الكويكب والكوكب؟", "لماذا يُدرس سيريس؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["1 Ceres"]
    }
  ],
  comets: [
    {
      id: "halleys_comet",
      nameAr: "مذنب هالي",
      nameEn: "Halley's Comet",
      category: "comet",
      type: "مذنب دوري",
      diameter_km: 16,
      distance_from_sun_km: 0,
      description: "مذنب مشهور يعود إلى النظام الشمسي كل 75-76 سنة، ويُرى من الأرض في فترات متقطعة.",
      facts: [
        "ظهر آخر مرة في 1986 ثم عاد نحو 2061.",
        "يترك ذيلاً من الغبار والغاز عند اقترابه من الشمس."
      ],
      suggestions: ["كيف تختلف المذنبات عن الكويكبات؟", "لماذا يترك المذنب ذيلاً؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["Halley"]
    }
  ],
  nebulae: [
    {
      id: "orion_nebula",
      nameAr: "سديم الجبار",
      nameEn: "Orion Nebula",
      category: "nebulae",
      type: "سديم نشط",
      diameter_ly: 24,
      distance_from_earth_ly: 1344,
      description: "سديم الجبار من أشهر السديمات في السماء الليلية، وهو منطقة تشكل نجوم حديثة.",
      facts: [
        "يوجد فيه آلاف النجوم الشابة التي تتشكل حديثًا.",
        "يعد موقعًا ممتازًا لدراسة تكوّن النجوم."
      ],
      suggestions: ["ما الفرق بين السديم والمجرة؟", "كيف تتكون النجوم داخل السديم؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["M42"]
    }
  ],
  solar_system: [
    {
      id: "solar_system",
      nameAr: "النظام الشمسي",
      nameEn: "Solar System",
      category: "solar_system",
      type: "نظام كوكبي",
      age_years: 4600000000,
      description: "النظام الشمسي يتكون من الشمس وثمانية كواكب وأقمار وكويكبات ومذنبات وأجسام جليدية بعيدة.",
      facts: [
        "الشمس تحتوي على أكثر من 99.8% من كتلة النظام الشمسي.",
        "الكواكب الداخلية صخرية، أما الخارجية فهي عمالقة غازية أو جليدية."
      ],
      suggestions: ["ما مكونات النظام الشمسي؟", "ما الفرق بين الكواكب الداخلية والخارجية؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["المجموعة الشمسية", "منظومة الشمس"]
    }
  ],
  cosmology: [
    {
      id: "big_bang",
      nameAr: "الانفجار العظيم",
      nameEn: "Big Bang",
      category: "cosmology",
      type: "نموذج كوني",
      age_years: 13800000000,
      description: "الانفجار العظيم هو النموذج الذي يصف تمدد الكون من حالة شديدة الحرارة والكثافة قبل نحو 13.8 مليار سنة.",
      facts: [
        "لا يعني الانفجار العظيم انفجارًا في مكان فارغ، بل تمدد الفضاء نفسه.",
        "إشعاع الخلفية الكونية من أهم الأدلة على هذا النموذج."
      ],
      suggestions: ["ما دليل الانفجار العظيم؟", "كيف يتمدد الكون؟"],
      sources: ["NASA", "ESA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["بداية الكون", "bigbang"]
    },
    {
      id: "dark_matter",
      nameAr: "المادة المظلمة",
      nameEn: "Dark Matter",
      category: "cosmology",
      type: "مادة غير مرئية",
      description: "المادة المظلمة لا نراها مباشرة بالضوء، لكن نستدل عليها من تأثيرها الجاذبي على المجرات والعناقيد الكونية.",
      facts: [
        "تفسر المادة المظلمة سرعة دوران أطراف المجرات.",
        "لا تتفاعل مع الضوء مثل المادة العادية، لذلك يصعب رصدها مباشرة."
      ],
      suggestions: ["كيف نعرف وجود المادة المظلمة؟", "ما الفرق بين المادة والطاقة المظلمة؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["ماده مظلمه", "dark matter"]
    }
  ],
  telescopes: [
    {
      id: "james_webb",
      nameAr: "تلسكوب جيمس ويب",
      nameEn: "James Webb Space Telescope",
      category: "telescope",
      type: "تلسكوب فضائي بالأشعة تحت الحمراء",
      distance_from_earth_km: 1500000,
      description: "تلسكوب جيمس ويب يرصد الكون بالأشعة تحت الحمراء، ما يسمح بدراسة المجرات المبكرة والنجوم الوليدة وأغلفة الكواكب الخارجية.",
      facts: [
        "يعمل قرب نقطة لاغرانج L2 بعيدًا عن الأرض بنحو 1.5 مليون كم.",
        "مرآته الرئيسية مكونة من 18 قطعة سداسية."
      ],
      suggestions: ["لماذا يرى جيمس ويب بالأشعة تحت الحمراء؟", "كيف يدرس الكواكب الخارجية؟"],
      sources: ["NASA", "ESA", "CSA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["جيمس ويب", "jwst", "webb"]
    }
  ],
  physics: [
    {
      id: "gravity",
      nameAr: "الجاذبية",
      nameEn: "Gravity",
      category: "physics",
      type: "قوة أساسية/انحناء زمكاني",
      description: "الجاذبية هي التأثير الذي يجعل الأجسام ذات الكتلة تتجاذب. في النسبية العامة تُفهم كأنها انحناء في الزمكان حول الكتلة والطاقة.",
      facts: [
        "الجاذبية تحفظ الكواكب في مداراتها حول الشمس.",
        "كلما زادت الكتلة أو اقتربت الأجسام زادت قوة الجاذبية."
      ],
      suggestions: ["كيف تعمل الجاذبية؟", "ما الفرق بين الجاذبية والوزن؟"],
      sources: ["NASA"],
      images: ["./assets/images/space-bg.jpg"],
      aliases: ["الثقالة", "gravity"]
    },
    {
      id: "tides",
      nameAr: "المد والجزر",
      nameEn: "Tides",
      category: "physics",
      type: "تأثير جاذبي",
      description: "المد والجزر ينتجان من فرق قوة الجاذبية على أجزاء الأرض المختلفة، وخاصة بفعل القمر ثم الشمس.",
      facts: [
        "عند اصطفاف الشمس والقمر يحدث مد أقوى يسمى المد الربيعي.",
        "عند التعامد يحدث مد أضعف يسمى المد المحاقي أو التربيعي."
      ],
      suggestions: ["كيف يؤثر القمر على البحر؟", "لماذا يحدث المد مرتين تقريبًا في اليوم؟"],
      sources: ["NOAA", "NASA"],
      images: ["./assets/images/earth.png"],
      aliases: ["المد", "الجزر", "tides"]
    }
  ]
};
