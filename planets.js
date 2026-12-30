(() => {
  const OBJECTS = [
    {
      id: "mercury",
      type: "planet",
      category: "rocky",
      typeLabel: "كوكب صخري",
      orbitId: "mercury",
      name: "عطارد",
      symbol: "☿",
      diameter: "4,879 كم",
      mass: "3.30 × 10²³ كغ",
      day: "58.6 يوم أرضي",
      gravity: "3.7 م/ث²",
      year: "88 يوم",
      diameterKm: 4879,
      gravityMs2: 3.7,
      dayHours: 1407.6,
      yearEarthYears: 0.24,
      distanceAu: 0.39,
      meanTempC: "-173° إلى +427°م",
      escapeVelKms: 4.25,
      magneticField: "ضعيف (~1% من الأرض)",
      atmosphereShort: "إكسوسفير رقيق جداً (O₂, Na, H₂)",
      discovery: "معروف منذ العصور القديمة",
      moons: "لا توجد أقمار معروفة.",
      missions: ["Mariner 10 (1974)", "MESSENGER (2011–2015)", "BepiColombo (في الطريق)"],
      palette: { style: "cratered", base: "#8e8880", dark: "#494540", accent: "#c2bcb2", rim: "#d4c3a3" },
      layers: [
        { name: "القشرة السيليكاتية", frac: 1.0, color: "#7f7971", composition: "بازلت وفوهات صدمية غنية بالكبريت (حوض كالوريس).", conditions: "سُمك مقدّر ~35 كم • تقلبات حرارية متطرفة", provenance: "نموذج علمي" },
        { name: "الوشاح الصخري", frac: 0.96, color: "#9c5f3b", composition: "سيليكات المغنيسيوم والحديد الرقيقة نسبياً.", conditions: "سُمك ~400 كم فقط مقارنةً بحجم النواة الضخم", provenance: "نموذج علمي" },
        { name: "النواة الحديدية العملاقة", frac: 0.83, color: "#e59a4b", composition: "حديد ونيكل بنصف قطر يشكّل ~83% من قطر الكوكب (جزء خارجي منصهر).", conditions: "تفسّر الكثافة العالية 5.43 غ/سم³ وتولد مجالاً مغناطيسياً ضعيفاً", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "venus",
      type: "planet",
      category: "rocky",
      typeLabel: "كوكب صخري",
      orbitId: "venus",
      name: "الزهرة",
      symbol: "♀",
      diameter: "12,104 كم",
      mass: "4.87 × 10²⁴ كغ",
      day: "243 يوم أرضي (تراجعي)",
      gravity: "8.87 م/ث²",
      year: "225 يوم",
      diameterKm: 12104,
      gravityMs2: 8.87,
      dayHours: 5832,
      yearEarthYears: 0.62,
      distanceAu: 0.72,
      meanTempC: "+464°م (دفيئة جامحة)",
      escapeVelKms: 10.36,
      magneticField: "منعدم ذاتياً (مُستحث من الرياح الشمسية)",
      atmosphereShort: "CO₂ كثيف (92 بار) + سحب H₂SO₄",
      discovery: "معروف منذ العصور القديمة",
      moons: "لا توجد أقمار معروفة.",
      missions: ["Venera 7 (1970)", "Venera 13 (1982)", "Magellan (1990)", "Akatsuki (2015)"],
      palette: { style: "cloudy", base: "#d6a45c", dark: "#7a5323", accent: "#f2d699", rim: "#ffcf7d" },
      layers: [
        { name: "الغلاف الجوي والسحب الكبريتية", frac: 1.0, color: "#e4bc75", composition: "96.5% ثنائي أكسيد الكربون + ضباب حمض الكبريتيك على ارتفاع 50–70 كم.", conditions: "ضغط سطحي 92 بار • حرارة +464°م تذيب الرصاص", provenance: "مقاس" },
        { name: "القشرة والسهول البازلتية", frac: 0.94, color: "#8c5737", composition: "سهول حمم بركانية واسعة ومرتفعات عشتار تيرا.", conditions: "أكثر من 85,000 بنية بركانية مرصودة بالرادار", provenance: "مقاس" },
        { name: "الوشاح الصخري", frac: 0.89, color: "#b84f2b", composition: "سيليكات صلبة ساخنة تنقل الحرارة ببطء.", conditions: "انعدام صفائح تكتونية نشطة كما على الأرض", provenance: "نموذج علمي" },
        { name: "النواة المعدنية (Fe-Ni)", frac: 0.52, color: "#f29d47", composition: "حديد ونيكل بنصف قطر ~3,200 كم.", conditions: "نقص الحمل الحراري يفسّر غياب المجال المغناطيسي الذاتي", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "earth",
      type: "planet",
      category: "rocky",
      typeLabel: "كوكب صخري",
      orbitId: "earth",
      name: "الأرض",
      symbol: "⊕",
      diameter: "12,742 كم",
      mass: "5.97 × 10²⁴ كغ",
      day: "24 ساعة",
      gravity: "9.81 م/ث²",
      year: "365.25 يوم",
      diameterKm: 12742,
      gravityMs2: 9.81,
      dayHours: 24,
      yearEarthYears: 1,
      distanceAu: 1.0,
      meanTempC: "+15°م (متوسط سطحي)",
      escapeVelKms: 11.19,
      magneticField: "نشط وقوي (25–65 ميكروتسلا)",
      atmosphereShort: "78% N₂، 21% O₂، ضغط 1.013 بار",
      discovery: "موطن الإنسان - معروف تاريخياً",
      moons: "القمر (قمر واحد).",
      missions: ["Apollo (1968–1972)", "ISS", "Sentinel / DSCOVR"],
      palette: { style: "earth", base: "#2464b8", dark: "#103266", accent: "#4aa868", rim: "#7bd4ff" },
      layers: [
        { name: "القشرة والمحيطات", frac: 1.0, color: "#3d8ad4", composition: "قشرة محيطية بازلتية (~7 كم) وقارية غرانيتية (~35 كم) وصفائح تكتونية.", conditions: "مياه سائلة مستقرة على 71% من السطح", provenance: "مقاس" },
        { name: "الوشاح السيليكاتي", frac: 0.94, color: "#c25329", composition: "صخور أوليفين وبيروكسين غنية بالمغنيسيوم والحديد.", conditions: "عمق حتى 2,900 كم • حرارة 1,000–3,700°م", provenance: "مقاس" },
        { name: "النواة الخارجية السائلة", frac: 0.54, color: "#f39738", composition: "حديد ونيكل منصهر بحركات حمل ديناميكية.", conditions: "تُولّد المجال المغناطيسي الواقي للأرض (Geodynamo)", provenance: "مقاس" },
        { name: "النواة الداخلية الصلبة", frac: 0.19, color: "#fff0b3", composition: "بلورات حديد-نيكل مضغوطة بقوة الهائل.", conditions: "نصف قطر ~1,220 كم • حرارة تفوق 5,400°م • ضغط ~3.6 مليون بار", provenance: "مقاس" }
      ]
    },
    {
      id: "mars",
      type: "planet",
      category: "rocky",
      typeLabel: "كوكب صخري",
      orbitId: "mars",
      name: "المريخ",
      symbol: "♂",
      diameter: "6,779 كم",
      mass: "6.40 × 10²³ كغ",
      day: "24.6 ساعة",
      gravity: "3.71 م/ث²",
      year: "687 يوم",
      diameterKm: 6779,
      gravityMs2: 3.71,
      dayHours: 24.6,
      yearEarthYears: 1.88,
      distanceAu: 1.52,
      meanTempC: "-63°م (-130° إلى +20°م)",
      escapeVelKms: 5.03,
      magneticField: "بقايا ممغنطة قشرياً فقط",
      atmosphereShort: "95% CO₂ رقيق (0.006 بار)",
      discovery: "معروف منذ العصور القديمة",
      moons: "فوبوس وديموس (اكتُشفا عام 1877).",
      missions: ["Viking 1 (1976)", "MRO / MOLA", "Curiosity (2012)", "InSight (2018)", "Perseverance (2021)"],
      palette: { style: "mars", base: "#c8643a", dark: "#6b311c", accent: "#e89c6c", rim: "#e09e79" },
      layers: [
        { name: "القشرة البازلتية وأكسيد الحديد", frac: 1.0, color: "#b65732", composition: "بازلت وغبار هيماتيت غني بأكسيد الحديد + جليد قطبي.", conditions: "سُمك 24–72 كم وفق قياسات مسبار InSight السيزمية", provenance: "مقاس" },
        { name: "الوشاح السيليكاتي", frac: 0.94, color: "#8f3f26", composition: "صخور سيليكات غنية بالحديد خاملة تكتونياً اليوم.", conditions: "سمح بتراكم براكين هائلة مثل أوليمبوس مونس (+21.2 كم)", provenance: "مقاس" },
        { name: "النواة السائلة (Fe-Ni-S)", frac: 0.54, color: "#eb9446", composition: "حديد ونيكل ممزوج بعناصر خفيفة (كبريت/أكسجين) بنسبة عالية.", conditions: "نصف قطر ~1,830 كم وفق قياسات InSight (أكبر وأخف مما كان يُعتقد)", provenance: "مقاس" }
      ]
    },
    {
      id: "jupiter",
      type: "planet",
      category: "giant",
      typeLabel: "عملاق غازي",
      orbitId: "jupiter",
      name: "المشتري",
      symbol: "♃",
      diameter: "139,820 كم",
      mass: "1.90 × 10²⁷ كغ",
      day: "9.9 ساعة",
      gravity: "24.79 م/ث²",
      year: "11.86 سنة",
      diameterKm: 139820,
      gravityMs2: 24.79,
      dayHours: 9.9,
      yearEarthYears: 11.86,
      distanceAu: 5.2,
      meanTempC: "-110°م (عند مستوى 1 بار)",
      escapeVelKms: 59.5,
      magneticField: "أقوى مجال كوكبي (~20 ضعف الأرض)",
      atmosphereShort: "~90% H₂، ~10% He + سحب أمونيا",
      discovery: "معروف منذ العصور القديمة",
      moons: "أبرز الأقمار: آيو، أوروبا، غانيميد، كاليستو (رُصدت 1610).",
      missions: ["Pioneer 10 (1973)", "Voyager 1/2 (1979)", "Galileo (1995)", "Juno (2016–)", "Europa Clipper"],
      palette: { style: "jupiter", base: "#d4a678", dark: "#8c5736", accent: "#f2dec4", rim: "#e5c199" },
      layers: [
        { name: "غلاف الهيدروجين الجزيئي", frac: 1.0, color: "#d4a77a", composition: "أحزمة سحب الأمونيا وكبريتيد الهيدروجين، وغاز H₂/He مضغوط.", conditions: "تيارات نفاثة تصل إلى 540 كم/س والبقعة الحمراء العظيمة", provenance: "مقاس" },
        { name: "محيط الهيدروجين المعدني السائل", frac: 0.78, color: "#6795c4", composition: "تحت ضغط >2 مليون بار يتحوّل الهيدروجين إلى موصل معدني سائل.", conditions: "الدوران السريع (9.9 س) يولّد أضخم غلاف مغناطيسي في النظام الشمسي", provenance: "نموذج علمي" },
        { name: "النواة المخفّفة الكثيفة", frac: 0.24, color: "#c292f0", composition: "مزيج متدرّج من الصخور والجليد المضغوط مختلطاً بالهيدروجين (نموذج جونو).", conditions: "حرارة تُقدّر بأكثر من 20,000°م وضغط ~40 مليون بار", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "saturn",
      type: "planet",
      category: "giant",
      typeLabel: "عملاق غازي",
      orbitId: "saturn",
      name: "زحل",
      symbol: "♄",
      diameter: "116,460 كم",
      mass: "5.70 × 10²⁶ كغ",
      day: "10.7 ساعة",
      gravity: "10.44 م/ث²",
      year: "29.4 سنة",
      diameterKm: 116460,
      gravityMs2: 10.44,
      dayHours: 10.7,
      yearEarthYears: 29.4,
      distanceAu: 9.54,
      meanTempC: "-140°م (عند 1 بار)",
      escapeVelKms: 35.5,
      magneticField: "نشط ومتناظر محورياً",
      atmosphereShort: "96% H₂، 3% He + عواصف سداسية قطبية",
      discovery: "معروف منذ العصور القديمة",
      moons: "أبرز الأقمار: تيتان (1655)، ريا، إيابيتوس، ديون، إنسيلادوس.",
      missions: ["Pioneer 11 (1979)", "Voyager 1/2 (1980)", "Cassini-Huygens (2004–2017)"],
      palette: { style: "saturn", base: "#dfc38e", dark: "#9e8150", accent: "#f5e6c4", rim: "#ebd39c", rings: true },
      layers: [
        { name: "الغلاف الغازي والحلقات الجليدية", frac: 1.0, color: "#dec28c", composition: "هيدروجين وهيليوم غازي مع حلقات A/B/C المكونة من 99% جليد ماء نقي.", conditions: "متوسط كثافة الكوكب 0.687 غ/سم³ (أقل من كثافة الماء!)", provenance: "مقاس" },
        { name: "طبقة الهيدروجين المعدني", frac: 0.60, color: "#6893bf", composition: "هيدروجين سائل متأين موصل للكهرباء على عمق أكبر من المشتري.", conditions: "يرتبط برنين تيتان وحقل مغناطيسي متناظر بشكل فريد", provenance: "نموذج علمي" },
        { name: "النواة الصخرية الجليدية", frac: 0.28, color: "#9eb3d4", composition: "نواة منتشرة من الصخر والحديد والجليد وفق جاذبية Cassini.", conditions: "حرارة نواة تقارب 11,700°م تُشعّ طاقة تفوق ما تستقبله من الشمس", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "uranus",
      type: "planet",
      category: "giant",
      typeLabel: "عملاق جليدي",
      orbitId: "uranus",
      name: "أورانوس",
      symbol: "♅",
      diameter: "50,724 كم",
      mass: "8.70 × 10²⁵ كغ",
      day: "17.2 ساعة",
      gravity: "8.69 م/ث²",
      year: "84 سنة",
      diameterKm: 50724,
      gravityMs2: 8.69,
      dayHours: 17.2,
      yearEarthYears: 84,
      distanceAu: 19.2,
      meanTempC: "-195°م (أبرد غلاف جوي)",
      escapeVelKms: 21.3,
      magneticField: "مائل 59° ومُزاح عن المركز",
      atmosphereShort: "83% H₂، 15% He، 2.3% ميثان CH₄",
      discovery: "1781 - ويليام هيرشل",
      moons: "أبرز الأقمار: تيتانيا، أوبرون، أرييل، أمبرييل، ميراندا.",
      missions: ["Voyager 2 (تحليق وحيد عام 1986)"],
      palette: { style: "uranus", base: "#6ed2de", dark: "#377f91", accent: "#a8eef5", rim: "#8ae8f2", rings: "faint", ringTilt: Math.PI * 0.46 },
      layers: [
        { name: "الغلاف الغازي الغني بالميثان", frac: 1.0, color: "#79dce8", composition: "هيدروجين وهيليوم وميثان يمتص الضوء الأحمر فيعطي اللون السماوي.", conditions: "يميل محور دورانه بـ 97.77° كأنه يتدحرج على مداره!", provenance: "مقاس" },
        { name: "وشاح الجليد الأيوني الفائق", frac: 0.78, color: "#3375b8", composition: "مائع كثيف وساخن من الماء والأمونيا والميثان المضغوط (~80% من الكتلة).", conditions: "تُولّد موصليته الكهربائية المجال المغناطيسي المائل 59°", provenance: "نموذج علمي" },
        { name: "النواة السيليكاتية-الحديدية", frac: 0.24, color: "#8c93a4", composition: "صخور ومعادن مضغوطة (~0.55 كتلة الأرض).", conditions: "حرارة نواة تقدّر بنحو 5,000°م", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "neptune",
      type: "planet",
      category: "giant",
      typeLabel: "عملاق جليدي",
      orbitId: "neptune",
      name: "نبتون",
      symbol: "♆",
      diameter: "49,244 كم",
      mass: "1.02 × 10²⁶ كغ",
      day: "16.1 ساعة",
      gravity: "11.15 م/ث²",
      year: "164.8 سنة",
      diameterKm: 49244,
      gravityMs2: 11.15,
      dayHours: 16.1,
      yearEarthYears: 164.8,
      distanceAu: 30.06,
      meanTempC: "-201°م",
      escapeVelKms: 23.5,
      magneticField: "مائل 47° ومُزاح عن المركز",
      atmosphereShort: "H₂/He/CH₄ + أعاصير تفوق 2,100 كم/س",
      discovery: "1846 - يوهان غاله (تنبؤ لو فيرييه)",
      moons: "أبرز الأقمار: ترايتون (1846)، نيريد (1949)، بروتيوس.",
      missions: ["Voyager 2 (1989)"],
      palette: { style: "neptune", base: "#2f64d6", dark: "#17327a", accent: "#669eff", rim: "#5b96ff" },
      layers: [
        { name: "الغلاف الجوي العاصف", frac: 1.0, color: "#3d74e6", composition: "هيدروجين وهيليوم وميثان مع سحب سيريوس جليدية عالية.", conditions: "أسرع رياح في النظام الشمسي (~2,100 كم/س) مدفوعة بحرارة داخلية", provenance: "مقاس" },
        { name: "وشاح الماء والأمونيا والميثان", frac: 0.80, color: "#1d4f9c", composition: "جليد فائق التأين يتحلل تحت الضغط إلى هيدروكربونات وربما ألماس غاطس.", conditions: "حرارة تتدرج من 1,700°م إلى 4,700°م", provenance: "نموذج علمي" },
        { name: "النواة الصخرية-المعدنية", frac: 0.28, color: "#8b92a6", composition: "سيليكات وحديد ونيكل بكتلة قريبة من 1.2 كتلة أرضية.", conditions: "تُطلق طاقة 2.6× ما يتلقاه الكوكب من الشمس البعيدة", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "pluto",
      type: "dwarf",
      category: "dwarf",
      typeLabel: "كوكب قزم",
      orbitId: "pluto",
      name: "بلوتو",
      symbol: "♇",
      diameter: "2,377 كم",
      mass: "1.31 × 10²² كغ",
      day: "6.4 يوم",
      gravity: "0.62 م/ث²",
      year: "248 سنة",
      diameterKm: 2377,
      gravityMs2: 0.62,
      dayHours: 153.3,
      yearEarthYears: 248,
      distanceAu: 39.5,
      meanTempC: "-229°م",
      escapeVelKms: 1.21,
      magneticField: "غير مرصود",
      atmosphereShort: "غلاف رقيق من N₂ والميثان (~10 ميكروبار)",
      discovery: "1930 - كلايد تومبو",
      moons: "شارون (1978)، نيكس، هيدرا، كيربيروس، ستيكس.",
      missions: ["New Horizons (تحليق تاريخي عام 2015)"],
      palette: { style: "pluto", base: "#c8b39e", dark: "#6e4e3a", accent: "#f0e2d1", rim: "#8ec5ff" },
      layers: [
        { name: "قشرة الجليد المتطاير وسهل سبوتنيك", frac: 1.0, color: "#dfd3c4", composition: "جليد نيتروجين وميثان وأحادي أكسيد الكربون مع جبال جليد مائي صلبة.", conditions: "سهول سبوتنيك المتجددة بالحمل الحراري الجليدي", provenance: "مقاس" },
        { name: "قشرة جليد الماء والمحيط المحتمل", frac: 0.88, color: "#5f98c7", composition: "غطاء جليد ماء قد يخفي محيطاً مائياً تحت سطحياً معزولاً.", conditions: "تشققات تكتونية تدل على تمدد جليدي قديم", provenance: "نموذج علمي" },
        { name: "النواة السيليكاتية المائية", frac: 0.68, color: "#786961", composition: "نواة صخرية كبيرة تشغل ~70% من القطر وتحفظ حرارة إشعاعية.", conditions: "تفسّر كثافة بلوتو (1.85 غ/سم³)", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "ceres",
      type: "dwarf",
      category: "dwarf",
      typeLabel: "كوكب قزم",
      orbitId: "ceres",
      name: "سيريس",
      symbol: "⚳",
      diameter: "940 كم",
      mass: "9.39 × 10²⁰ كغ",
      day: "9.1 ساعة",
      gravity: "0.27 م/ث²",
      year: "4.6 سنة",
      diameterKm: 940,
      gravityMs2: 0.27,
      dayHours: 9.1,
      yearEarthYears: 4.6,
      distanceAu: 2.77,
      meanTempC: "-105°م",
      escapeVelKms: 0.51,
      magneticField: "منعدم",
      atmosphereShort: "بخار ماء عابر متفرّق",
      discovery: "1801 - جوزيبي بياتزي",
      moons: "لا توجد أقمار معروفة.",
      missions: ["Dawn (دار حوله 2015–2018)"],
      palette: { style: "cratered", base: "#7d7974", dark: "#45423f", accent: "#d4dde6", rim: "#9fb5c9" },
      layers: [
        { name: "القشرة المالحة وفوهة أوكاتور", frac: 1.0, color: "#7a7772", composition: "صلصال مميّأ وأملاح كربونات الصوديوم اللامعة وجليد.", conditions: "بقع أوكاتور الساطعة نتجت عن طفوح محلول ملحي حديث جيولوجياً", provenance: "مقاس" },
        { name: "الوشاح الجليدي المميّأ", frac: 0.88, color: "#5882a6", composition: "خليط صخور مسامية وجيوب محلول ملحي مجمد جزئياً.", conditions: "براكين طينية جليدية مثل جبل أهونا مونس", provenance: "نموذج علمي" },
        { name: "النواة الصخرية", frac: 0.55, color: "#68584d", composition: "صخور سيليكاتية طينية متمايزة جزئياً.", conditions: "الكوكب القزم الوحيد داخل حزام الكويكبات", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "eris",
      type: "dwarf",
      category: "dwarf",
      typeLabel: "كوكب قزم",
      orbitId: "pluto",
      orbitHint: "حزام كايبر (عبر نموذج بلوتو)",
      name: "إيريس",
      symbol: "⯰",
      diameter: "≈2,326 كم",
      mass: "1.66 × 10²² كغ",
      day: "25.9 ساعة",
      gravity: "0.82 م/ث²",
      year: "557 سنة",
      diameterKm: 2326,
      gravityMs2: 0.82,
      dayHours: 25.9,
      yearEarthYears: 557,
      distanceAu: 67.7,
      meanTempC: "-243°م",
      escapeVelKms: 1.38,
      magneticField: "غير معروف",
      atmosphereShort: "ميثان/نيتروجين متجمد (يتسامى عند الحضيض)",
      discovery: "2005 - فريق مايكل براون",
      moons: "ديسنوميا (2005).",
      missions: ["رصد فلكي عبر Hubble وKeck وJWST"],
      palette: { style: "icy", base: "#d6e2ed", dark: "#7a8da3", accent: "#ffffff", rim: "#b3dcff" },
      layers: [
        { name: "القشرة الجليدية عالية البياض", frac: 1.0, color: "#dde9f5", composition: "جليد ميثان متجمد يعكس 96% من ضوء الشمس!", conditions: "من أكثر الأجسام عاكسيّةً في النظام الشمسي بسبب تجمد غلافه حالياً", provenance: "مقاس" },
        { name: "الغطاء الجليدي المائي", frac: 0.86, color: "#688eb5", composition: "طبقة جليد مائي صلب يفصل القشرة عن النواة.", conditions: "كثافة إيريس أعلى من بلوتو (2.43 غ/سم³)", provenance: "نموذج علمي" },
        { name: "النواة الصخرية الكبيرة", frac: 0.72, color: "#756a66", composition: "صخور سيليكاتية تشكّل معظم الكتلة (أثقل من بلوتو بـ 27%).", conditions: "اكتشافه دفع الاتحاد الفلكي IAU لإقرار تصنيف الكوكب القزم 2006", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "haumea",
      type: "dwarf",
      category: "dwarf",
      typeLabel: "كوكب قزم",
      orbitId: "pluto",
      orbitHint: "حزام كايبر (عبر نموذج بلوتو)",
      name: "هاوميا",
      symbol: "◍",
      diameter: "≈1,632 كم",
      mass: "4.0 × 10²¹ كغ",
      day: "3.9 ساعة",
      gravity: "0.44 م/ث²",
      year: "284 سنة",
      diameterKm: 1632,
      gravityMs2: 0.44,
      dayHours: 3.9,
      yearEarthYears: 284,
      distanceAu: 43.3,
      meanTempC: "-241°م",
      escapeVelKms: 0.81,
      magneticField: "غير معروف",
      atmosphereShort: "لا غلاف ظاهر + حلقة دقيقة مكتشفة 2017",
      discovery: "2004 (أُعلن 2005)",
      moons: "هياكا وناماكا.",
      missions: ["أرصاد احتجاب نجمي + Hubble/JWST"],
      palette: { style: "oblate", base: "#d0dce8", dark: "#7d8b99", accent: "#f4f9ff", rim: "#b7d8f7", rings: "faint" },
      layers: [
        { name: "قشرة جليد الماء البلوري وحلقة رفيعة", frac: 1.0, color: "#dce6f0", composition: "جليد ماء نقي وبقعة حمراء داكنة، مع حلقة عرضها ~70 كم.", conditions: "أسرع جسم كبير دوراناً (3.9 ساعة فقط) ما مطّ شكله إلى إهليلجي!", provenance: "مقاس" },
        { name: "وشاح جليدي رقيق", frac: 0.88, color: "#7698b8", composition: "غلاف جليدي متمايز جزئياً.", conditions: "يُرجّح فقدان جزء من وشاحه خلال تصادم قديم أنجب قمريه", provenance: "نموذج علمي" },
        { name: "النواة الصخرية الكثيفة", frac: 0.78, color: "#786e68", composition: "نسبة صخر عالية نسبياً (كثافة ~1.9–2.6 غ/سم³).", conditions: "تفسر مقاومة التفكك رغم سرعة الدوران الهائلة", provenance: "نموذج علمي" }
      ]
    },
    {
      id: "makemake",
      type: "dwarf",
      category: "dwarf",
      typeLabel: "كوكب قزم",
      orbitId: "pluto",
      orbitHint: "حزام كايبر (عبر نموذج بلوتو)",
      name: "ماكيماكي",
      symbol: "◎",
      diameter: "≈1,430 كم",
      mass: "≈3.1 × 10²¹ كغ",
      day: "22.8 ساعة",
      gravity: "≈0.5 م/ث²",
      year: "305 سنة",
      diameterKm: 1430,
      gravityMs2: 0.5,
      dayHours: 22.8,
      yearEarthYears: 305,
      distanceAu: 45.8,
      meanTempC: "-239°م",
      escapeVelKms: 0.74,
      magneticField: "غير معروف",
      atmosphereShort: "منعدم تقريباً (<10 نانو بار وفق الاحتجاب)",
      discovery: "2005 - فريق مايكل براون",
      moons: "القمر MK2 (اكتشاف 2016).",
      missions: ["أرصاد Hubble وJWST والاحتجاب النجمي 2011"],
      palette: { style: "makemake", base: "#b8795b", dark: "#693e2b", accent: "#e8b498", rim: "#deb092" },
      layers: [
        { name: "قشرة الميثان والثولينات الحمراء", frac: 1.0, color: "#bd7c5e", composition: "حبيبات ميثان وإيثان وإثيلين محمرّة بفعل الأشعة الكونية.", conditions: "يفتقر إلى غلاف نيتروجيني مستمر كبلوتو", provenance: "مقاس" },
        { name: "طبقة جليد الماء", frac: 0.86, color: "#5e85ab", composition: "جليد ماء صلب تحته صخور مسامية.", conditions: "أرصاد JWST رصدت إشارات حرارة إشعاعية محتملة من باطنه", provenance: "نموذج علمي" },
        { name: "النواة الصخرية", frac: 0.68, color: "#735f54", composition: "نواة سيليكاتية غنية بالمعادن.", conditions: "ثالث أكبر كوكب قزم معروف في حزام كايبر", provenance: "نموذج علمي" }
      ]
    }
  ];

  const PLANET_IDS = OBJECTS.filter((obj) => obj.type === "planet").map((obj) => obj.id);
  const DWARF_IDS = OBJECTS.filter((obj) => obj.type === "dwarf").map((obj) => obj.id);
  const BASE_QUIZ_LEN = 3;
  const STORAGE_KEY = "adz_planets_progress_v2";

  const BADGES = [
    { id: "first_visit", title: "أول زيارة", desc: "سجلت أول زيارة لأي جرم." },
    { id: "planets_complete", title: "مستكشف الكواكب", desc: "زرت الكواكب الثمانية." },
    { id: "dwarfs_complete", title: "جامع القزمة", desc: "زرت الكواكب القزمة الخمسة." },
    { id: "quiz_master", title: "عقل مداري", desc: "أحرزت الدرجة الكاملة في مسابقة." },
    { id: "streak_3", title: "التزام كوني", desc: "حافظت على سلسلة يومية 3 أيام." }
  ];

  const QUIZ_POOL = [
    { q: "أكبر كوكب في النظام الشمسي هو:", options: ["المشتري", "زحل", "نبتون"], answer: "المشتري", objectId: "jupiter", why: "يبلغ قطر المشتري ~139,820 كم، وكتلته تفوق ضعف مجموع كتل باقي الكواكب معاً." },
    { q: "أقرب كوكب للشمس هو:", options: ["عطارد", "الزهرة", "الأرض"], answer: "عطارد", objectId: "mercury", why: "يدور عطارد على متوسط مسافة 0.39 وحدة فلكية ويتم دورته كل 88 يوماً." },
    { q: "الكوكب الأحمر الغني بأكسيد الحديد هو:", options: ["المريخ", "أورانوس", "بلوتو"], answer: "المريخ", objectId: "mars", why: "غبار الهيماتيت (أكسيد الحديد) يكسو تربته ويمنحه لونه الصدئ المميّز." },
    { q: "أي كوكب قزم اكتُشف سنة 1930؟", options: ["بلوتو", "إيريس", "ماكيماكي"], answer: "بلوتو", objectId: "pluto", why: "رصده كلايد تومبو في مرصد لويل عام 1930." },
    { q: "أي جرم لديه القمر ديسنوميا؟", options: ["إيريس", "سيريس", "هاوميا"], answer: "إيريس", objectId: "eris", why: "القمر ديسنوميا مكّن الفلكيين عام 2005 من حساب كتلة إيريس بدقة." },
    { q: "أي كوكب له القمران فوبوس وديموس؟", options: ["المريخ", "الأرض", "الزهرة"], answer: "المريخ", objectId: "mars", why: "فوبوس وديموس قمران صغيران غير منتظمي الشكل اكتشفهما أساف هول عام 1877." },
    { q: "من يملك يوماً أقصر بين الكواكب الرئيسية؟", options: ["المشتري", "الأرض", "زحل"], answer: "المشتري", objectId: "jupiter", why: "يدور المشتري حول محوره في ~9.9 ساعات فقط رغم حجمه العملاق." },
    { q: "أي كوكب قزم داخل حزام الكويكبات لا يملك أقماراً معروفة؟", options: ["سيريس", "بلوتو", "هاوميا"], answer: "سيريس", objectId: "ceres", why: "مسبار Dawn أمضى أكثر من 3 سنوات حول سيريس وأكد خلوه من الأقمار." },
    { q: "الكوكب ذو السنة الأطول بين الكواكب الرئيسية:", options: ["نبتون", "زحل", "المشتري"], answer: "نبتون", objectId: "neptune", why: "يبعد نبتون ~30 وحدة فلكية ويحتاج 164.8 سنة أرضية لإتمام دورة واحدة." },
    { q: "أي كوكب اكتشفه ويليام هيرشل عام 1781؟", options: ["أورانوس", "نبتون", "زحل"], answer: "أورانوس", objectId: "uranus", why: "أورانوس كان أول كوكب يُكتشف باستخدام التلسكوب في العصر الحديث." },
    { q: "أي كوكب قزم يدور سنة تقارب 305 سنة أرضية؟", options: ["ماكيماكي", "سيريس", "بلوتو"], answer: "ماكيماكي", objectId: "makemake", why: "يقع ماكيماكي على متوسط 45.8 وحدة فلكية داخل حزام كايبر." },
    { q: "أي كوكب قزم إهليلجي الشكل يمتلك القمرين هياكا وناماكا؟", options: ["هاوميا", "إيريس", "بلوتو"], answer: "هاوميا", objectId: "haumea", why: "سرعة دوران هاوميا الفائقة (3.9 ساعة) تمدّد محوره الإستوائي بشكل ملحوظ." },
    { q: "أعلى جاذبية بين الكواكب القزمة الخمسة هي:", options: ["إيريس", "بلوتو", "سيريس"], answer: "إيريس", objectId: "eris", why: "رغم تقارب قطره مع بلوتو، فإن إيريس أكثف وأثقل بـ 27% فتبلغ جاذبيته 0.82 م/ث²." },
    { q: "أي كوكب تبلغ حرارته +464°م بفعل دفيئة ثنائي أكسيد الكربون؟", options: ["الزهرة", "عطارد", "المريخ"], answer: "الزهرة", objectId: "venus", why: "الزهرة أشد حرارة من عطارد رغم بعده الأكبر بسبب غلافه ذي الـ 92 بار من CO₂." },
    { q: "في باطن أي كوكب يتحوّل الهيدروجين إلى معدن سائل موصل للكهرباء؟", options: ["المشتري", "أورانوس", "المريخ"], answer: "المشتري", objectId: "jupiter", why: "الضغط الفائق في المشتري وزحل يضغط الهيدروجين إلى حالة معدنية سائلة." },
    { q: "متى قاس مسبار InSight سُمك القشرة وحجم النواة مباشرةً بالموجات السيزمية؟", options: ["على المريخ", "على بلوتو", "على الزهرة"], answer: "على المريخ", objectId: "mars", why: "مقياس زلازل SEIS على مسبار InSight رصد هزات المريخ وحدّد نصف قطر نواته ~1,830 كم." }
  ];

  const QUIZ_MODES = {
    quick: { label: "سريعة", length: 3, filter: () => true },
    dwarf: { label: "القزمة", length: 5, filter: (q) => DWARF_IDS.includes(q.objectId || "") },
    pro: { label: "المحترفين", length: 7, filter: () => true }
  };

  const dom = {
    cards: document.getElementById("objectCards"),
    missionDate: document.getElementById("missionDateText"),
    missionBody: document.getElementById("missionBody"),
    missionStatus: document.getElementById("missionStatus"),
    statVisitedAll: document.getElementById("statVisitedAll"),
    statVisitedPlanets: document.getElementById("statVisitedPlanets"),
    statVisitedDwarfs: document.getElementById("statVisitedDwarfs"),
    statStreak: document.getElementById("statStreak"),
    statQuizBest: document.getElementById("statQuizBest"),
    compareA: document.getElementById("compareA"),
    compareB: document.getElementById("compareB"),
    compareVisual: document.getElementById("compareVisual"),
    compareRows: document.getElementById("compareRows"),
    planetFilterRow: document.getElementById("planetFilterRow"),
    planetSearchInput: document.getElementById("planetSearchInput"),
    planetSortSelect: document.getElementById("planetSortSelect"),
    calcWeightInput: document.getElementById("calcWeightInput"),
    calcAgeInput: document.getElementById("calcAgeInput"),
    calcTargetSelect: document.getElementById("calcTargetSelect"),
    calcWeightOut: document.getElementById("calcWeightOut"),
    calcAgeOut: document.getElementById("calcAgeOut"),
    calcLightOut: document.getElementById("calcLightOut"),
    dropRunBtn: document.getElementById("dropRunBtn"),
    dropBallEarth: document.getElementById("dropBallEarth"),
    dropBallTarget: document.getElementById("dropBallTarget"),
    dropTargetName: document.getElementById("dropTargetName"),
    dropEarthStat: document.getElementById("dropEarthStat"),
    dropTargetStat: document.getElementById("dropTargetStat"),
    dropTelemetry: document.getElementById("dropTelemetry"),
    labBodySelect: document.getElementById("labBodySelect"),
    labTitleBody: document.getElementById("labTitleBody"),
    labOrbitLaunch: document.getElementById("labOrbitLaunch"),
    anatomyCanvas: document.getElementById("anatomyCanvas"),
    anatomyLegend: document.getElementById("anatomyLegend"),
    labMetrics: document.getElementById("labMetrics"),
    labLayerTabs: document.getElementById("labLayerTabs"),
    labLayerDetail: document.getElementById("labLayerDetail"),
    labMissions: document.getElementById("labMissions"),
    badgeList: document.getElementById("badgeList"),
    modeQuickBtn: document.getElementById("modeQuickBtn"),
    modeDwarfBtn: document.getElementById("modeDwarfBtn"),
    modeProBtn: document.getElementById("modeProBtn"),
    startQuizBtn: document.getElementById("startQuizBtn"),
    restartQuizBtn: document.getElementById("restartQuizBtn"),
    quizProgress: document.getElementById("quizProgress"),
    quizScoreLive: document.getElementById("quizScoreLive"),
    quizModeLabel: document.getElementById("quizModeLabel"),
    quizMedia: document.getElementById("quizMedia"),
    quizMediaImg: document.getElementById("quizMediaImg"),
    quizQuestion: document.getElementById("quizQuestion"),
    quizOptions: document.getElementById("quizOptions"),
    quizFlash: document.getElementById("quizFlash"),
    resetProgressBtn: document.getElementById("resetProgressBtn")
  };

  const state = {
    progress: loadProgress(),
    filter: "all",
    search: "",
    sort: "order",
    labTargetId: "earth",
    labLayerIndex: 0,
    dropRafId: null,
    globeThumbCache: new Map(),
    quiz: { active: false, questions: [], index: 0, score: 0, mode: "quick", total: BASE_QUIZ_LEN }
  };

  function defaultProgress() {
    return {
      visited: [],
      badges: [],
      mission: { lastCompletedDate: null, streak: 0, totalCompleted: 0 },
      quizBest: 0,
      quizBestTotal: BASE_QUIZ_LEN
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return {
        visited: Array.isArray(parsed.visited) ? parsed.visited : [],
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        mission: parsed.mission && typeof parsed.mission === "object"
          ? parsed.mission
          : { lastCompletedDate: null, streak: 0, totalCompleted: 0 },
        quizBest: Number.isFinite(parsed.quizBest) ? parsed.quizBest : 0,
        quizBestTotal: Number.isFinite(parsed.quizBestTotal) ? parsed.quizBestTotal : BASE_QUIZ_LEN
      };
    } catch {
      return defaultProgress();
    }
  }

  function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  }

  function localIso(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function yesterdayIso() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return localIso(d);
  }

  function todayObject() {
    const d = new Date();
    const serial = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return OBJECTS[serial % OBJECTS.length];
  }

  function getById(id) {
    return OBJECTS.find((obj) => obj.id === id) || null;
  }

  function addBadge(id) {
    if (!state.progress.badges.includes(id)) state.progress.badges.push(id);
  }

  function syncBadges() {
    const visited = state.progress.visited;
    if (visited.length > 0) addBadge("first_visit");
    if (PLANET_IDS.every((id) => visited.includes(id))) addBadge("planets_complete");
    if (DWARF_IDS.every((id) => visited.includes(id))) addBadge("dwarfs_complete");
    if ((state.progress.mission.streak || 0) >= 3) addBadge("streak_3");
    const bestScore = state.progress.quizBest || 0;
    const bestTotal = state.progress.quizBestTotal || BASE_QUIZ_LEN;
    if (bestTotal >= BASE_QUIZ_LEN && bestScore >= bestTotal) addBadge("quiz_master");
  }

  function missionDoneToday() {
    return state.progress.mission.lastCompletedDate === localIso();
  }

  function completeMissionIfNeeded(id) {
    const target = todayObject();
    if (id !== target.id || missionDoneToday()) return;
    const last = state.progress.mission.lastCompletedDate;
    state.progress.mission.streak = last === yesterdayIso() ? (state.progress.mission.streak || 0) + 1 : 1;
    state.progress.mission.lastCompletedDate = localIso();
    state.progress.mission.totalCompleted = (state.progress.mission.totalCompleted || 0) + 1;
  }

  function markVisited(id) {
    if (!state.progress.visited.includes(id)) state.progress.visited.push(id);
    try { window.ADZPassport?.recordWorldVisit?.(id); } catch { /* ignore */ }
    completeMissionIfNeeded(id);
    syncBadges();
    saveProgress();
    renderCards();
    renderMission();
    renderStats();
    renderBadges();
  }

  const escHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

  // Crisp lightweight procedural 3D-lit planetary globe canvas (eliminates 14-16MB texture downloads on Galaxy F13!)
  function drawPlanetSphere(canvas, obj, size = 142) {
    if (!canvas || !obj) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = size * 0.5;
    const pal = obj.palette || { style: "rocky", base: "#7eb4e8", dark: "#2d4c75", accent: "#c7e4ff", rim: "#88ccff" };
    const hasRings = pal.rings === true || pal.rings === "faint";
    const R = size * (hasRings ? 0.30 : 0.40);
    const rx = pal.style === "oblate" ? R * 1.16 : R;
    const ry = pal.style === "oblate" ? R * 0.78 : R;

    const drawRingHalf = (backHalf) => {
      if (!hasRings) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Number.isFinite(pal.ringTilt) ? pal.ringTilt : -0.34);
      const rOuter = R * (pal.rings === true ? 1.85 : 1.48);
      const rInner = R * 1.24;
      const startA = backHalf ? Math.PI : 0;
      const endA = backHalf ? Math.PI * 2 : Math.PI;
      ctx.beginPath();
      ctx.ellipse(0, 0, rOuter, rOuter * 0.34, 0, startA, endA);
      ctx.ellipse(0, 0, rInner, rInner * 0.34, 0, endA, startA, true);
      ctx.closePath();
      ctx.fillStyle = pal.rings === true ? "rgba(232, 208, 162, 0.52)" : "rgba(182, 226, 240, 0.25)";
      ctx.fill();
      ctx.restore();
    };

    // Subtle atmospheric outer corona glow
    const halo = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.28);
    halo.addColorStop(0, `${pal.rim}33`);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    drawRingHalf(true);

    // Clip planetary sphere
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    const sphereGrad = ctx.createRadialGradient(cx - rx * 0.34, cy - ry * 0.34, rx * 0.12, cx, cy, Math.max(rx, ry) * 1.05);
    sphereGrad.addColorStop(0, pal.accent);
    sphereGrad.addColorStop(0.45, pal.base);
    sphereGrad.addColorStop(1, pal.dark);
    ctx.fillStyle = sphereGrad;
    ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4);

    // World-specific surface/cloud signatures
    if (pal.style === "jupiter" || pal.style === "saturn" || pal.style === "uranus" || pal.style === "neptune") {
      const bands = pal.style === "jupiter" ? 9 : 6;
      for (let i = 0; i < bands; i += 1) {
        const yOff = (i / bands - 0.5) * ry * 1.8;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(18,12,8,0.18)";
        ctx.fillRect(cx - rx, cy + yOff, rx * 2, ry * (pal.style === "jupiter" ? 0.17 : 0.22));
      }
      if (pal.style === "jupiter") {
        // Great Red Spot
        ctx.beginPath();
        ctx.ellipse(cx + rx * 0.24, cy + ry * 0.26, rx * 0.17, ry * 0.10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(196, 78, 48, 0.85)";
        ctx.fill();
      }
    } else if (pal.style === "earth") {
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.18, cy - ry * 0.12, rx * 0.26, ry * 0.34, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.34, cy + ry * 0.08, rx * 0.22, ry * 0.28, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // White cloud wisps + polar caps
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.fillRect(cx - rx, cy - ry * 0.96, rx * 2, ry * 0.16);
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.25, rx * 0.55, ry * 0.12, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.style === "mars") {
      // Polar ice cap + dark Syrtis albedo patch
      ctx.fillStyle = "rgba(248, 250, 255, 0.72)";
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.88, rx * 0.38, ry * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(58, 22, 14, 0.38)";
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.18, cy + ry * 0.1, rx * 0.34, ry * 0.24, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.style === "makemake") {
      // Tholin-rich reddish-ochre methane frost patches without Mars polar ice caps
      ctx.fillStyle = "rgba(104, 48, 32, 0.35)";
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.2, cy + ry * 0.14, rx * 0.38, ry * 0.24, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.style === "pluto") {
      // Tombaugh Regio bright nitrogen glacier heart
      ctx.fillStyle = "rgba(245, 236, 224, 0.78)";
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.08, cy + ry * 0.04, rx * 0.30, ry * 0.24, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.style === "cratered") {
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1.2;
      [[0.22, -0.18, 0.14], [-0.28, 0.22, 0.18], [0.05, 0.35, 0.1]].forEach(([dx, dy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx + dx * rx, cy + dy * ry, cr * rx, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (pal.style === "cloudy") {
      ctx.fillStyle = "rgba(255, 240, 200, 0.22)";
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.15, rx * 0.82, ry * 0.18, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp spherical day/night shadow terminator & subtle Fresnel rim
    const term = ctx.createLinearGradient(cx - rx * 0.9, cy - ry * 0.5, cx + rx * 0.95, cy + ry * 0.65);
    term.addColorStop(0, "rgba(255,255,255,0.06)");
    term.addColorStop(0.58, "rgba(0,0,0,0)");
    term.addColorStop(1, "rgba(2,6,18,0.72)");
    ctx.fillStyle = term;
    ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4);

    ctx.strokeStyle = `${pal.rim}88`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 0.7, ry - 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawRingHalf(false);
  }

  function getGlobeDataUrl(obj) {
    if (!obj) return "";
    if (state.globeThumbCache.has(obj.id)) return state.globeThumbCache.get(obj.id);
    const c = document.createElement("canvas");
    drawPlanetSphere(c, obj, 128);
    const url = c.toDataURL("image/png");
    state.globeThumbCache.set(obj.id, url);
    return url;
  }

  // Interactive 90-degree spherical cross-section cutaway renderer
  function renderAnatomyCanvas(obj, activeLayerIdx) {
    const canvas = dom.anatomyCanvas;
    if (!canvas || !obj) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const R = W * 0.40;
    const pal = obj.palette || { base: "#5e97d6", dark: "#1c365c", accent: "#a8d8ff", rim: "#7bd6ff" };
    const layers = obj.layers || [];

    // Outer halo
    const aura = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.24);
    aura.addColorStop(0, `${pal.rim}33`);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // 1. Draw the 3/4 intact planetary crust shell (leaving top-right quadrant 270deg..360deg exposed)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, 0, Math.PI * 1.5, false);
    ctx.closePath();
    const shellGrad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.1, cx, cy, R * 1.05);
    shellGrad.addColorStop(0, pal.accent);
    shellGrad.addColorStop(0.55, pal.base);
    shellGrad.addColorStop(1, pal.dark);
    ctx.fillStyle = shellGrad;
    ctx.fill();
    ctx.strokeStyle = `${pal.rim}aa`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 2. Draw exposed cutaway concentric wedges in top-right quadrant (-PI/2 .. 0)
    const sorted = [...layers].sort((a, b) => b.frac - a.frac);
    sorted.forEach((layer) => {
      const origIdx = layers.indexOf(layer);
      const isSelected = origIdx === activeLayerIdx;
      const lr = R * Math.max(0.14, Math.min(1.0, layer.frac));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, lr, -Math.PI * 0.5, 0, false);
      ctx.closePath();

      const wGrad = ctx.createRadialGradient(cx + lr * 0.25, cy - lr * 0.25, lr * 0.08, cx, cy, lr);
      wGrad.addColorStop(0, layer.color);
      wGrad.addColorStop(1, layer.color);
      ctx.fillStyle = wGrad;
      ctx.fill();

      // Subtle rim / active glow outline on exposed wedge
      ctx.strokeStyle = isSelected ? "#fff3b0" : "rgba(255,255,255,0.34)";
      ctx.lineWidth = isSelected ? 2.6 : 1.0;
      ctx.stroke();
      ctx.restore();
    });

    // Crisp cutaway face edges along 12 o'clock and 3 o'clock axes
    ctx.strokeStyle = "rgba(255, 245, 210, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + R, cy);
    ctx.stroke();

    // Core glowing center indicator dot
    ctx.fillStyle = "#fff6cf";
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderAnatomyLab(id = state.labTargetId, layerIdx = state.labLayerIndex) {
    const obj = getById(id) || OBJECTS[2];
    state.labTargetId = obj.id;
    const layers = obj.layers || [];
    const safeLayerIdx = Math.max(0, Math.min(layers.length - 1, layerIdx));
    state.labLayerIndex = safeLayerIdx;

    if (dom.labBodySelect) dom.labBodySelect.value = obj.id;
    if (dom.labTitleBody) dom.labTitleBody.textContent = `— ${obj.name} (${obj.typeLabel})`;
    if (dom.labOrbitLaunch) {
      dom.labOrbitLaunch.href = `./orbit.html?target=${encodeURIComponent(obj.orbitId || obj.id)}`;
      dom.labOrbitLaunch.textContent = obj.orbitHint
        ? `🚀 ${obj.orbitHint}`
        : `🚀 اقلع إلى ${obj.name} في المحاكي 3D`;
    }

    renderAnatomyCanvas(obj, safeLayerIdx);

    if (dom.labMetrics) {
      dom.labMetrics.innerHTML = [
        { k: "متوسط الحرارة", v: obj.meanTempC },
        { k: "سرعة الإفلات", v: `${obj.escapeVelKms} كم/ث` },
        { k: "المجال المغناطيسي", v: obj.magneticField },
        { k: "الغلاف الجوي", v: obj.atmosphereShort }
      ].map((m) => `<div class="lab-metric"><small>${escHtml(m.k)}</small><strong>${escHtml(m.v)}</strong></div>`).join("");
    }

    if (dom.labLayerTabs) {
      dom.labLayerTabs.replaceChildren(...layers.map((layer, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `layer-tab ${idx === safeLayerIdx ? "active" : ""}`;
        btn.innerHTML = `<span class="swatch" style="background:${escHtml(layer.color)}"></span>${escHtml(layer.name)}`;
        btn.addEventListener("click", () => renderAnatomyLab(obj.id, idx));
        return btn;
      }));
    }

    const activeLayer = layers[safeLayerIdx];
    if (dom.labLayerDetail && activeLayer) {
      const isMeasured = activeLayer.provenance === "مقاس";
      dom.labLayerDetail.innerHTML = `
        <div><strong>${escHtml(activeLayer.name)}</strong>
          <span class="prov-tag ${isMeasured ? "" : "model"}">${escHtml(activeLayer.provenance)}</span>
          <span style="color:#9ebae0;font-size:11.5px;"> • النطاق النسبي: ${Math.round(activeLayer.frac * 100)}% من نصف القطر</span>
        </div>
        <div><b>التركيب:</b> ${escHtml(activeLayer.composition)}</div>
        <div style="color:#ffd89a;"><b>الظروف الفيزيائية:</b> ${escHtml(activeLayer.conditions)}</div>
      `;
    }

    if (dom.labMissions) {
      const badges = (obj.missions || []).map((m) => `<span class="mission-chip">🛰️ ${escHtml(m)}</span>`).join("");
      dom.labMissions.innerHTML = `<span style="font-size:12px;color:#9ebae0;font-weight:700;">أبرز المسبارات:</span> ${badges}`;
    }
  }

  const thumbUrl = (obj) => `./assets/images/thumbs/${obj?.id || "earth"}.jpg`;

  function cardTemplate(obj) {
    const visited = state.progress.visited.includes(obj.id);
    const chipCls = obj.category === "dwarf" ? "dwarf" : (obj.category === "giant" ? "giant" : "");
    const orbitTarget = escHtml(obj.orbitId || obj.id);
    const orbitText = obj.orbitHint ? "محاكاة حزام كايبر 3D" : "محاكاة المدار والسطح 3D";
    return `
      <article class="object-card ${visited ? "visited" : ""}">
        <div class="image-wrap">
          <img class="planet-photo" src="${escHtml(thumbUrl(obj))}" alt="${escHtml(obj.name)}" loading="lazy" data-planet-img="${escHtml(obj.id)}" />
          <span class="au-badge">${obj.distanceAu} AU</span>
          <span class="temp-badge">${escHtml(String(obj.meanTempC).split(" ")[0])}</span>
        </div>
        <div class="content">
          <div class="title-row">
            <h3>${escHtml(obj.name)}</h3>
            <span class="kind-chip ${chipCls}">${escHtml(obj.typeLabel)}</span>
          </div>
          <ul>
            <li>القطر: ${escHtml(obj.diameter)} • الجاذبية: ${escHtml(obj.gravity)}</li>
            <li>الكتلة: ${escHtml(obj.mass)}</li>
            <li>اليوم: ${escHtml(obj.day)} • السنة: ${escHtml(obj.year)}</li>
            <li>الاكتشاف: ${escHtml(obj.discovery)}</li>
            <li>الأقمار: ${escHtml(obj.moons)}</li>
          </ul>
          <div class="actions">
            <button type="button" class="btn-primary" data-anatomy="${escHtml(obj.id)}">🔬 التشريح الداخلي</button>
            <button type="button" data-visit="${escHtml(obj.id)}">${visited ? "✓ تمت الزيارة" : "تسجيل زيارة"}</button>
            <a href="./orbit.html?target=${orbitTarget}">${orbitText}</a>
            ${obj.type === "planet" ? `<a href="./space-explorer.html?target=planet:${escHtml(obj.id)}">رصد في القبة</a>` : `<a href="./space-explorer.html">المرصد التفاعلي</a>`}
          </div>
        </div>
      </article>
    `;
  }

  function filteredSortedObjects() {
    let list = state.filter === "all" ? [...OBJECTS] : OBJECTS.filter((obj) => obj.type === state.filter);
    const q = (state.search || "").trim().toLowerCase();
    if (q) {
      list = list.filter((obj) =>
        obj.name.toLowerCase().includes(q)
        || obj.id.toLowerCase().includes(q)
        || obj.moons.toLowerCase().includes(q)
        || obj.discovery.toLowerCase().includes(q)
      );
    }
    if (state.sort === "diameter") list.sort((a, b) => (b.diameterKm || 0) - (a.diameterKm || 0));
    else if (state.sort === "gravity") list.sort((a, b) => (b.gravityMs2 || 0) - (a.gravityMs2 || 0));
    return list;
  }

  function renderCards() {
    const list = filteredSortedObjects();
    dom.cards.innerHTML = list.length
      ? list.map(cardTemplate).join("")
      : `<div style="grid-column:1/-1;padding:18px;text-align:center;color:#9ebae0;border:1px dashed rgba(125,200,255,0.28);border-radius:12px;">لا توجد نتائج مطابقة للبحث الحالي.</div>`;
    dom.cards.querySelectorAll("img[data-planet-img]").forEach((img) => {
      img.addEventListener("error", () => {
        const obj = getById(img.dataset.planetImg);
        if (!obj || typeof document === "undefined") return;
        const c = document.createElement("canvas");
        c.className = "planet-canvas";
        drawPlanetSphere(c, obj, 146);
        img.replaceWith(c);
      }, { once: true });
    });
  }

  function renderMission() {
    const target = todayObject();
    dom.missionDate.textContent = `تاريخ اليوم: ${new Date().toLocaleDateString("ar-DZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;
    dom.missionBody.textContent = `مهمة اليوم: زر بطاقة ${target.name} واضغط "تسجيل زيارة" للحفاظ على السلسلة اليومية.`;
    dom.missionStatus.textContent = missionDoneToday() ? "الحالة: مكتملة اليوم" : "الحالة: غير مكتملة";
    dom.missionStatus.style.borderColor = missionDoneToday() ? "rgba(110, 242, 180, 0.65)" : "rgba(138, 217, 255, 0.38)";
  }

  function renderStats() {
    const visited = state.progress.visited;
    const pv = PLANET_IDS.filter((id) => visited.includes(id)).length;
    const dv = DWARF_IDS.filter((id) => visited.includes(id)).length;
    dom.statVisitedAll.textContent = `${visited.length}/${OBJECTS.length}`;
    dom.statVisitedPlanets.textContent = `${pv}/${PLANET_IDS.length}`;
    dom.statVisitedDwarfs.textContent = `${dv}/${DWARF_IDS.length}`;
    dom.statStreak.textContent = String(state.progress.mission.streak || 0);
    const bestTotal = Math.max(BASE_QUIZ_LEN, state.progress.quizBestTotal || BASE_QUIZ_LEN);
    dom.statQuizBest.textContent = `${state.progress.quizBest || 0}/${bestTotal}`;
  }

  function renderBadges() {
    dom.badgeList.innerHTML = BADGES.map((badge) => {
      const unlocked = state.progress.badges.includes(badge.id);
      return `
        <article class="badge ${unlocked ? "unlocked" : "locked"}">
          <strong>${escHtml(badge.title)}</strong>
          <span>${escHtml(badge.desc)}</span>
          <span>${unlocked ? "الحالة: مفتوحة" : "الحالة: مقفلة"}</span>
        </article>
      `;
    }).join("");
  }

  function winner(a, b, key, mode) {
    if (a[key] === b[key]) return "تعادل";
    if (mode === "min") return a[key] < b[key] ? a.name : b.name;
    return a[key] > b[key] ? a.name : b.name;
  }

  function renderCompareVisual(a, b) {
    if (!dom.compareVisual) return;
    const maxD = Math.max(a.diameterKm || 1, b.diameterKm || 1);
    const sizeA = Math.max(18, Math.round(((a.diameterKm || 1) / maxD) * 76));
    const sizeB = Math.max(18, Math.round(((b.diameterKm || 1) / maxD) * 76));
    const ratio = (a.diameterKm >= b.diameterKm)
      ? `${a.name} أكبر بـ ${(a.diameterKm / Math.max(1, b.diameterKm)).toFixed(1)}× قطراً من ${b.name}`
      : `${b.name} أكبر بـ ${(b.diameterKm / Math.max(1, a.diameterKm)).toFixed(1)}× قطراً من ${a.name}`;

    const stage = document.createElement("div");
    stage.className = "scale-stage";
    [[a, sizeA], [b, sizeB]].forEach(([obj, px]) => {
      const wrap = document.createElement("div");
      wrap.className = "scale-item";
      const orbImg = document.createElement("img");
      orbImg.className = "scale-orb-img";
      orbImg.src = thumbUrl(obj);
      orbImg.alt = obj.name;
      orbImg.style.width = `${px}px`;
      orbImg.style.height = `${px}px`;
      orbImg.addEventListener("error", () => {
        const fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.className = "scale-orb-canvas";
        drawPlanetSphere(fallbackCanvas, obj, px);
        orbImg.replaceWith(fallbackCanvas);
      }, { once: true });
      const lbl = document.createElement("span");
      lbl.textContent = `${obj.name} (${obj.diameter})`;
      wrap.append(orbImg, lbl);
      stage.appendChild(wrap);
    });
    const ratioEl = document.createElement("div");
    ratioEl.className = "scale-ratio";
    ratioEl.textContent = ratio;
    dom.compareVisual.replaceChildren(stage, ratioEl);
  }

  function renderCompare() {
    const a = getById(dom.compareA.value);
    const b = getById(dom.compareB.value);
    if (!a || !b) return;
    renderCompareVisual(a, b);
    dom.compareRows.innerHTML = [
      `<div class="compare-row"><span>الأكبر قطراً</span><strong>${escHtml(winner(a, b, "diameterKm", "max"))}</strong></div>`,
      `<div class="compare-row"><span>الأعلى جاذبية</span><strong>${escHtml(winner(a, b, "gravityMs2", "max"))}</strong></div>`,
      `<div class="compare-row"><span>الأعلى سرعة إفلات</span><strong>${escHtml(winner(a, b, "escapeVelKms", "max"))}</strong></div>`,
      `<div class="compare-row"><span>الأقصر يوماً</span><strong>${escHtml(winner(a, b, "dayHours", "min"))}</strong></div>`,
      `<div class="compare-row"><span>الأطول سنة</span><strong>${escHtml(winner(a, b, "yearEarthYears", "max"))}</strong></div>`
    ].join("");
  }

  function runFreeFallSimulation() {
    const target = getById(dom.calcTargetSelect?.value) || getById("mars");
    if (!target || !dom.dropBallEarth || !dom.dropBallTarget) return;
    if (state.dropRafId) cancelAnimationFrame(state.dropRafId);

    const gEarth = 9.81;
    const gTgt = Math.max(0.15, target.gravityMs2 || 3.71);
    const tEarth = Math.sqrt((2 * 100) / gEarth);
    const tTgt = Math.sqrt((2 * 100) / gTgt);
    const vEarthKmh = Math.sqrt(2 * gEarth * 100) * 3.6;
    const vTgtKmh = Math.sqrt(2 * gTgt * 100) * 3.6;
    const maxSec = Math.max(tEarth, tTgt);
    const travelPx = 76;
    const startMs = performance.now();

    const step = (now) => {
      const elapsedSec = (now - startMs) / 1000;
      const dEarthNorm = Math.min(1, 0.5 * gEarth * Math.min(elapsedSec, tEarth) * Math.min(elapsedSec, tEarth) / 100);
      const dTgtNorm = Math.min(1, 0.5 * gTgt * Math.min(elapsedSec, tTgt) * Math.min(elapsedSec, tTgt) / 100);
      dom.dropBallEarth.style.top = `${18 + dEarthNorm * travelPx}px`;
      dom.dropBallTarget.style.top = `${18 + dTgtNorm * travelPx}px`;
      if (elapsedSec < maxSec) {
        if (dom.dropTelemetry) dom.dropTelemetry.textContent = `جاري السقوط الحر... ${elapsedSec.toFixed(2)} ث`;
        state.dropRafId = requestAnimationFrame(step);
      } else {
        state.dropRafId = null;
        if (dom.dropTelemetry) {
          dom.dropTelemetry.textContent =
            `الأرض: ${tEarth.toFixed(2)} ث (${Math.round(vEarthKmh)} كم/س) • ${target.name}: ${tTgt.toFixed(2)} ث (${Math.round(vTgtKmh)} كم/س)`;
        }
      }
    };
    state.dropRafId = requestAnimationFrame(step);
  }

  function renderCalculator() {
    if (!dom.calcTargetSelect || !dom.calcWeightOut) return;
    const target = getById(dom.calcTargetSelect.value) || getById("mars");
    if (!target) return;
    const weight = Math.max(1, Number(dom.calcWeightInput?.value || 70));
    const age = Math.max(0.1, Number(dom.calcAgeInput?.value || 20));
    const newWeight = weight * ((target.gravityMs2 || 9.81) / 9.81);
    const newAge = age / (target.yearEarthYears || 1);
    const auDiff = Math.abs((target.distanceAu || 1.5) - 1.0);
    const lightMins = target.id === "earth" ? 0 : (auDiff * 499.004) / 60;

    dom.calcWeightOut.textContent = `${newWeight.toFixed(1)} كغ`;
    dom.calcAgeOut.textContent = `${newAge.toFixed(2)} سنة`;
    dom.calcLightOut.textContent = lightMins === 0 ? "0 د (أنت هنا)" : lightMins >= 60 ? `${(lightMins / 60).toFixed(1)} ساعة` : `${lightMins.toFixed(1)} دقيقة`;

    const tTgt = Math.sqrt(200 / Math.max(0.15, target.gravityMs2 || 3.71));
    if (dom.dropTargetName) dom.dropTargetName.textContent = `${target.name} (${target.gravityMs2} م/ث²)`;
    if (dom.dropEarthStat) dom.dropEarthStat.textContent = `4.51 ثانية`;
    if (dom.dropTargetStat) dom.dropTargetStat.textContent = `${tTgt.toFixed(2)} ثانية`;
    if (dom.dropBallEarth) dom.dropBallEarth.style.top = "18px";
    if (dom.dropBallTarget) dom.dropBallTarget.style.top = "18px";
  }

  function initSelects() {
    const options = OBJECTS.map((obj) => `<option value="${escHtml(obj.id)}">${escHtml(obj.name)} (${escHtml(obj.typeLabel)})</option>`).join("");
    dom.compareA.innerHTML = options;
    dom.compareB.innerHTML = options;
    dom.compareA.value = "earth";
    dom.compareB.value = "mars";
    renderCompare();
    if (dom.calcTargetSelect) {
      dom.calcTargetSelect.innerHTML = options;
      dom.calcTargetSelect.value = "mars";
      renderCalculator();
    }
    if (dom.labBodySelect) {
      dom.labBodySelect.innerHTML = options;
      dom.labBodySelect.value = "earth";
    }
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function currentQuizMode() {
    return QUIZ_MODES[state.quiz.mode] || QUIZ_MODES.quick;
  }

  function setQuizMode(modeId) {
    state.quiz.mode = QUIZ_MODES[modeId] ? modeId : "quick";
    const mode = currentQuizMode();
    state.quiz.total = mode.length;
    dom.quizModeLabel.textContent = `الوضع: ${mode.label}`;
    dom.modeQuickBtn.classList.toggle("active", state.quiz.mode === "quick");
    dom.modeDwarfBtn.classList.toggle("active", state.quiz.mode === "dwarf");
    dom.modeProBtn.classList.toggle("active", state.quiz.mode === "pro");
  }

  function renderQuizHud(progressText, score) {
    dom.quizProgress.textContent = progressText;
    dom.quizScoreLive.textContent = `النقاط: ${score}`;
    dom.quizModeLabel.textContent = `الوضع: ${currentQuizMode().label}`;
  }

  function renderQuizMedia(objectId) {
    const obj = objectId ? getById(objectId) : null;
    if (obj) {
      dom.quizMediaImg.src = thumbUrl(obj);
      dom.quizMediaImg.alt = "صورة مرجعية للسؤال";
      dom.quizMedia.hidden = false;
      return;
    }
    dom.quizMedia.hidden = true;
    dom.quizMediaImg.removeAttribute("src");
  }

  function renderQuizQuestion() {
    if (!state.quiz.active) {
      dom.quizQuestion.textContent = "اضغط \"ابدأ الاختبار\" لبدء الجولة.";
      dom.quizOptions.innerHTML = "";
      renderQuizHud(`0/${state.quiz.total}`, 0);
      renderQuizMedia(null);
      return;
    }
    const q = state.quiz.questions[state.quiz.index];
    if (!q) return finishQuiz();

    renderQuizHud(`${state.quiz.index + 1}/${state.quiz.total}`, state.quiz.score);
    renderQuizMedia(q.objectId);
    dom.quizQuestion.textContent = `س${state.quiz.index + 1}/${state.quiz.total}: ${q.q}`;
    dom.quizOptions.replaceChildren(...q.options.map((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.answer = opt;
      btn.textContent = opt;
      return btn;
    }));
  }

  function startQuiz(modeId = state.quiz.mode) {
    setQuizMode(modeId);
    const mode = currentQuizMode();
    const pool = QUIZ_POOL.filter(mode.filter);
    const total = Math.max(1, Math.min(mode.length, pool.length));

    state.quiz.active = true;
    state.quiz.questions = shuffle(pool).slice(0, total);
    state.quiz.index = 0;
    state.quiz.score = 0;
    state.quiz.total = total;
    dom.quizFlash.textContent = "";
    renderQuizQuestion();
  }

  function finishQuiz() {
    const score = state.quiz.score;
    const total = state.quiz.total || BASE_QUIZ_LEN;

    const prevScore = state.progress.quizBest || 0;
    const prevTotal = state.progress.quizBestTotal || BASE_QUIZ_LEN;
    const prevRatio = prevTotal > 0 ? prevScore / prevTotal : 0;
    const nextRatio = total > 0 ? score / total : 0;
    if (nextRatio > prevRatio || (nextRatio === prevRatio && score > prevScore)) {
      state.progress.quizBest = score;
      state.progress.quizBestTotal = total;
    }

    syncBadges();
    saveProgress();
    renderStats();
    renderBadges();
    renderQuizHud(`${total}/${total}`, score);
    dom.quizQuestion.textContent = `انتهت مسابقة ${currentQuizMode().label}. نتيجتك: ${score}/${total}`;
    dom.quizOptions.innerHTML = "";
    dom.quizFlash.textContent = score === total ? "ممتاز! فتحت شارة عقل مداري." : "جيد. أعد المحاولة لنتيجة كاملة.";
    state.quiz.active = false;
  }

  function answerQuiz(answer, button) {
    if (!state.quiz.active) return;
    const q = state.quiz.questions[state.quiz.index];
    const buttons = [...dom.quizOptions.querySelectorAll("button")];
    buttons.forEach((b) => (b.disabled = true));

    if (answer === q.answer) {
      state.quiz.score += 1;
      button.classList.add("correct");
      dom.quizFlash.textContent = `إجابة صحيحة! ${q.why || ""}`;
    } else {
      button.classList.add("wrong");
      const correct = buttons.find((b) => b.dataset.answer === q.answer);
      if (correct) correct.classList.add("correct");
      dom.quizFlash.textContent = `الإجابة الصحيحة: ${q.answer} — ${q.why || ""}`;
    }

    renderQuizHud(`${state.quiz.index + 1}/${state.quiz.total}`, state.quiz.score);
    setTimeout(() => {
      state.quiz.index += 1;
      renderQuizQuestion();
    }, 1150);
  }

  function bindEvents() {
    dom.cards.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const anatomyId = target.dataset.anatomy;
      if (anatomyId) {
        renderAnatomyLab(anatomyId, 0);
        document.getElementById("anatomyLab")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const id = target.dataset.visit;
      if (id) {
        markVisited(id);
        dom.quizFlash.textContent = `تم تسجيل زيارة ${getById(id)?.name || ""}.`;
      }
    });

    if (dom.labBodySelect) {
      dom.labBodySelect.addEventListener("change", () => {
        renderAnatomyLab(dom.labBodySelect.value, 0);
      });
    }

    if (dom.anatomyCanvas) {
      dom.anatomyCanvas.addEventListener("click", (e) => {
        const obj = getById(state.labTargetId);
        if (!obj?.layers?.length) return;
        const rect = dom.anatomyCanvas.getBoundingClientRect();
        const scaleX = dom.anatomyCanvas.width / Math.max(1, rect.width);
        const scaleY = dom.anatomyCanvas.height / Math.max(1, rect.height);
        const x = (e.clientX - rect.left) * scaleX - dom.anatomyCanvas.width * 0.5;
        const y = (e.clientY - rect.top) * scaleY - dom.anatomyCanvas.height * 0.5;
        const distNorm = Math.hypot(x, y) / (dom.anatomyCanvas.width * 0.40);
        // Find innermost layer matching radial click
        const sortedAsc = [...obj.layers].sort((a, b) => a.frac - b.frac);
        const match = sortedAsc.find((l) => distNorm <= l.frac) || obj.layers[0];
        const idx = obj.layers.indexOf(match);
        if (idx >= 0) renderAnatomyLab(obj.id, idx);
      });
    }

    dom.compareA.addEventListener("change", renderCompare);
    dom.compareB.addEventListener("change", renderCompare);
    if (dom.planetFilterRow) {
      dom.planetFilterRow.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-filter]");
        if (!btn) return;
        state.filter = btn.dataset.filter || "all";
        dom.planetFilterRow.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        renderCards();
      });
    }
    if (dom.planetSearchInput) {
      dom.planetSearchInput.addEventListener("input", () => {
        state.search = dom.planetSearchInput.value || "";
        renderCards();
      });
    }
    if (dom.planetSortSelect) {
      dom.planetSortSelect.addEventListener("change", () => {
        state.sort = dom.planetSortSelect.value || "order";
        renderCards();
      });
    }

    if (dom.calcWeightInput) dom.calcWeightInput.addEventListener("input", renderCalculator);
    if (dom.calcAgeInput) dom.calcAgeInput.addEventListener("input", renderCalculator);
    if (dom.calcTargetSelect) dom.calcTargetSelect.addEventListener("change", renderCalculator);
    if (dom.dropRunBtn) dom.dropRunBtn.addEventListener("click", runFreeFallSimulation);

    dom.modeQuickBtn.addEventListener("click", () => startQuiz("quick"));
    dom.modeDwarfBtn.addEventListener("click", () => startQuiz("dwarf"));
    dom.modeProBtn.addEventListener("click", () => startQuiz("pro"));
    dom.startQuizBtn.addEventListener("click", () => startQuiz(state.quiz.mode));
    dom.restartQuizBtn.addEventListener("click", () => startQuiz(state.quiz.mode));

    dom.quizOptions.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;
      answerQuiz(target.dataset.answer || "", target);
    });

    dom.resetProgressBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state.progress = defaultProgress();
      state.quiz.active = false;
      setQuizMode("quick");
      state.quiz.total = BASE_QUIZ_LEN;
      syncBadges();
      renderCards();
      renderMission();
      renderStats();
      renderBadges();
      renderQuizQuestion();
      dom.quizFlash.textContent = "تم تصفير التقدم بالكامل.";
    });
  }

  function init() {
    dom.quizMediaImg.addEventListener("error", () => {
      dom.quizMedia.hidden = true;
    });
    setQuizMode("quick");
    syncBadges();
    initSelects();
    renderAnatomyLab("earth", 0);
    renderCards();
    renderMission();
    renderStats();
    renderBadges();
    renderQuizQuestion();
    bindEvents();
  }

  init();
})();
