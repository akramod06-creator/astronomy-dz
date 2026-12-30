(() => {
  const PAGE_TITLES = {
    "index.html": { en: "Astronomy DZ | Cosmic Explorer", fr: "Astronomy DZ | Explorateur Cosmique" },
    "settings.html": { en: "Settings | Astronomy DZ", fr: "Paramètres | Astronomy DZ" },
    "bot.html": { en: "Astronomy DZ AI | Smart Cosmic Assistant", fr: "Astronomy DZ AI | Assistant Astronomique" },
    "planets.html": { en: "Planetary Anatomy & Physics Lab | Astronomy DZ", fr: "Laboratoire des Planètes | Astronomy DZ" },
    "scholars.html": { en: "Sky Pioneers & Historical Labs | Astronomy DZ", fr: "Pionniers du Ciel | Astronomy DZ" },
    "quran.html": { en: "Cosmic Reflections & Experiments | Astronomy DZ", fr: "Réflexions Cosmiques & Physique | Astronomy DZ" },
    "astrophysics-lab.html": { en: "Astrophysics & Deep Space Lab | Astronomy DZ", fr: "Laboratoire d'Astrophysique | Astronomy DZ" },
    "space-explorer.html": { en: "Interactive AR Sky Observatory | Astronomy DZ", fr: "Observatoire AR Interactif | Astronomy DZ" },
    "mission-studio.html": { en: "Mission Studio, Telescope & Live Ops | Astronomy DZ", fr: "Studio des Missions & Télescope | Astronomy DZ" },
    "arab-navigation.html": { en: "Arab Star Navigation & Learning Tracks | Astronomy DZ", fr: "Navigation Stellaire Arabe | Astronomy DZ" },
    "orbit.html": { en: "3D Solar System & Surface Simulator | Astronomy DZ", fr: "Simulateur Solaire 3D | Astronomy DZ" }
  };

  // Exact trimmed Arabic -> EN/FR UI dictionary across all pages
  const EXACT = new Map([
    // Shared navigation & common buttons
    ["الرئيسية", { en: "Home", fr: "Accueil" }],
    ["🏠 الرئيسية", { en: "🏠 Home", fr: "🏠 Accueil" }],
    ["← الرئيسية", { en: "← Home", fr: "← Accueil" }],
    ["العودة للرئيسية", { en: "Back to Home", fr: "Retour à l'accueil" }],
    ["محاكاة المدارات", { en: "3D Orbit Simulator", fr: "Simulateur d'orbites 3D" }],
    ["🚀 المحاكي 3D", { en: "🚀 3D Simulator", fr: "🚀 Simulateur 3D" }],
    ["المرصد التفاعلي", { en: "Sky Observatory", fr: "Observatoire du ciel" }],
    ["🔭 المرصد التفاعلي", { en: "🔭 Sky Observatory", fr: "🔭 Observatoire" }],
    ["المرصد التفاعلي AR", { en: "Interactive AR Observatory", fr: "Observatoire AR interactif" }],
    ["الفيزياء الفلكية", { en: "Astrophysics Lab", fr: "Astrophysique" }],
    ["مختبر الفيزياء الفلكية", { en: "Astrophysics Lab", fr: "Labo d'astrophysique" }],
    ["🪐 مختبر الكواكب", { en: "🪐 Planets Lab", fr: "🪐 Labo Planètes" }],
    ["مستكشفو السماء", { en: "Sky Explorers", fr: "Pionniers du ciel" }],
    ["الآيات الكونية", { en: "Cosmic Verses", fr: "Signes cosmiques" }],
    ["🚀 استوديو المهمات", { en: "🚀 Mission Studio", fr: "🚀 Studio Missions" }],
    ["🧭 الملاحة والمسارات", { en: "🧭 Star Navigation", fr: "🧭 Navigation" }],
    ["الإعدادات", { en: "Settings", fr: "Paramètres" }],
    ["حفظ الإعدادات", { en: "Save Settings", fr: "Enregistrer" }],
    ["إعادة ضبط", { en: "Reset Defaults", fr: "Réinitialiser" }],

    // Index page cards & hero
    ["مرحبا بك في تطبيق Astronomy DZ", { en: "Welcome to Astronomy DZ", fr: "Bienvenue sur Astronomy DZ" }],
    ["استعد لرحلة فلكية بصرية تفاعلية", { en: "Ready for an interactive cosmic journey", fr: "Prêt pour un voyage cosmique interactif" }],
    ["بوابة فلكية تفاعلية بتجربة سينيمائية حديثة للاستكشاف والتعلّم.", {
      en: "Interactive bilingual astronomy observatory, 3D simulator, and physics learning lab.",
      fr: "Observatoire astronomique interactif, simulateur 3D et laboratoire éducatif."
    }],
    ["البوت الفلكي", { en: "Astro AI Assistant", fr: "Assistant IA Astronomie" }],
    ["شرح عميق ومفصل بأسلوب الأستاذ.", { en: "Deep astronomy guidance with live voice conversation.", fr: "Explications approfondies et conversation vocale en direct." }],
    ["الكواكب", { en: "Planets Atlas & Lab", fr: "Atlas & Labo Planètes" }],
    ["مقارنات، مسابقات، وإنجازات الاستكشاف.", { en: "Internal anatomy, gravity drop tests, and space missions.", fr: "Anatomie interne, gravité et missions spatiales." }],
    ["مستكشفون", { en: "Sky Explorers", fr: "Pionniers du Ciel" }],
    ["علماء الفلك عبر التاريخ وأثرهم العلمي.", { en: "Interactive astrolabe, Al-Biruni & Tusi labs through history.", fr: "Astrolabe, Al-Biruni et ateliers historiques interactifs." }],
    ["الإعجاز العلمي", { en: "Cosmic Reflections", fr: "Réflexions Cosmiques" }],
    ["ربط معرفي بين النص القرآني والظواهر الفلكية", { en: "Connecting Qur'anic verses with interactive cosmic physics.", fr: "Relier les versets coraniques aux phénomènes cosmiques." }],
    ["استعراض بصري للمدارات وحركة الأجرام.", { en: "Real-time 3D orbits, planetary landings & EVA surface walk.", fr: "Orbites 3D, atterrissages planétaires et exploration EVA." }],
    ["نسخة هاتف خفيفة وسريعة للاستكشاف.", { en: "Lightweight mobile edition for smooth exploration.", fr: "Édition mobile optimisée pour une exploration fluide." }],
    ["مقاييس الكون، الأطياف، حياة النجوم، والثقوب السوداء بتدرج مبسط.", { en: "Cosmic scales, spectra, HR diagram & black hole lensing.", fr: "Échelles cosmiques, spectres, diagramme H-R et trous noirs." }],
    ["رصد مباشر بجيروسكوب الهاتف، الكاميرا، والأحداث الحية.", { en: "Live sky chart with gyro, AR camera & real-time events.", fr: "Carte du ciel en direct avec gyroscope, caméra AR et événements." }],
    ["استوديو المهمات والتلسكوب", { en: "Mission & Telescope Studio", fr: "Studio Missions & Télescope" }],
    ["تصميم مدارات هوهمان، محاكي العدسة، وغرفة الفضاء الحي.", { en: "Design Hohmann transfers, telescope optics & live ops.", fr: "Orbites de Hohmann, simulateur d'optique et opérations spatiales." }],
    ["الملاحة بالنجوم والمسارات", { en: "Star Navigation & Tracks", fr: "Navigation Stellaire & Parcours" }],
    ["البوصلة النجمية العربية، الأنواء، ومسارك التعليمي الشامل.", { en: "Desert Polaris compass, lunar mansions & learning tracks.", fr: "Boussole stellaire arabe, stations lunaires et parcours." }],
    ["ضبط الواجهة والصوت وتجربة الاستخدام.", { en: "Configure language, graphics quality, sound & coordinates.", fr: "Configurer langue, graphismes, audio et observatoire." }],

    // Planets lab
    ["مختبر الكواكب والكواكب القزمة: التشريح الداخلي، الفيزياء، والبعثات", {
      en: "Planets & Dwarf Worlds Lab: Internal Anatomy, Physics & Missions",
      fr: "Laboratoire des Planètes : Anatomie, Physique & Missions"
    }],
    ["🔬 تشريح مقطعي 3D", { en: "🔬 3D Cross-Section", fr: "🔬 Coupe 3D" }],
    ["⚡ سقوط حر فيزيائي", { en: "⚡ Live Free-Fall Drop", fr: "⚡ Chute libre physique" }],
    ["🛰️ بعثات ناسا وESA", { en: "🛰️ NASA & ESA Missions", fr: "🛰️ Missions NASA & ESA" }],
    ["🚀 اقلع إلى المدار 3D", { en: "🚀 Launch into 3D Orbit", fr: "🚀 Lancer l'orbite 3D" }],
    ["انقر على أي طبقة لفحص تركيبها العميق", { en: "Click any interior layer to inspect composition", fr: "Cliquez sur une couche pour voir sa composition" }],
    ["الأجرام المزارة (كواكب + قزمة)", { en: "Worlds Visited (Planets + Dwarfs)", fr: "Mondes visités (Total)" }],
    ["الكواكب المزارة", { en: "Planets Visited", fr: "Planètes visitées" }],
    ["الكواكب القزمة المزارة", { en: "Dwarf Planets Visited", fr: "Planètes naines visitées" }],
    ["السلسلة اليومية (Streak)", { en: "Daily Streak", fr: "Série quotidienne" }],
    ["أفضل نتيجة اختبار", { en: "Best Quiz Score", fr: "Meilleur score" }],
    ["🎯 مهمة اليوم", { en: "🎯 Today's Mission", fr: "🎯 Mission du jour" }],
    ["الحالة: غير مكتملة", { en: "Status: Incomplete", fr: "Statut : En cours" }],
    ["الحالة: مكتملة ✓", { en: "Status: Completed ✓", fr: "Statut : Terminée ✓" }],
    ["الترتيب من الشمس", { en: "Order from Sun", fr: "Distance au Soleil" }],
    ["الأكبر قطراً", { en: "Largest Diameter", fr: "Plus grand diamètre" }],
    ["الأعلى جاذبية", { en: "Highest Gravity", fr: "Gravité maximale" }],
    ["🚀 حاسبة الوزن والعمر + اختبار السقوط الحر", { en: "🚀 Weight, Age & Free-Fall Physics Lab", fr: "🚀 Poids, Âge & Chute Libre" }],

    // Scholars lab
    ["مستكشفو السماء: عِشْ تجارب العلماء بيدك", {
      en: "Sky Pioneers: Experience Classical Astronomy Labs Hands-On",
      fr: "Pionniers du Ciel : Ateliers d'Astronomie Classique"
    }],
    ["📚 المرجع: تاريخ الفلك", { en: "📚 Reference: History of Astronomy", fr: "📚 Référence : Histoire de l'astronomie" }],
    ["الوضع المبسط", { en: "Guided Mode", fr: "Mode guidé" }],
    ["تحقيق هندسي", { en: "Geometric Proof", fr: "Analyse géométrique" }],
    ["روّاد علم الفلك والنمذجة", { en: "Astronomy Pioneers", fr: "Pionniers de l'astronomie" }],
    ["مختبرات ومهام تطبيقية حية", { en: "Live Interactive Labs", fr: "Ateliers interactifs" }],
    ["تحديات تحقيق بتاريخ المراصد", { en: "Historical Challenges", fr: "Défis historiques" }],
    ["+ سنة من التراكم العلمي", { en: "+ Years of Scientific Legacy", fr: "+ Ans d'héritage scientifique" }],
    ["🧭 1. مختبر معايرة الأسطرلاب الذهبي", { en: "🧭 1. Golden Astrolabe Calibration Lab", fr: "🧭 1. Atelier Astrolabe Doré" }],

    // Quran lab
    ["روابط معرفية وتجارب كونية بين القرآن الكريم وعلم الفلك", {
      en: "Cosmic Reflections & Physics Experiments Inspired by Qur'anic Verses",
      fr: "Réflexions Cosmiques & Expériences Physiques"
    }],
    ["تأمل مبسط", { en: "Guided Reflection", fr: "Réflexion guidée" }],
    ["تعمق فيزيائي", { en: "Deep Physics", fr: "Physique approfondie" }],
    ["نافذة رمضانية فلكية", { en: "Astronomical Hijri & Lunar Window", fr: "Fenêtre Lunaire & Calendrier Hégirien" }],
    ["التاريخ الهجري (تقريبي)", { en: "Hijri Date (Astronomical)", fr: "Date Hégirienne (Astro)" }],
    ["طور القمر ونسبة الإضاءة", { en: "Lunar Phase & Illumination", fr: "Phase lunaire & Éclairage" }],
    ["خطة رمضان المعرفية (30 يوم)", { en: "30-Day Cosmic Study Track", fr: "Programme d'étude 30 jours" }],
    ["ورد علمي اليوم", { en: "Today's Topic", fr: "Thème du jour" }],
    ["تم ورد اليوم", { en: "Mark Complete", fr: "Valider" }],
    ["أكمل من آخر موضع", { en: "Resume Last", fr: "Reprendre" }],
    ["إعادة خطة 30 يوم", { en: "Reset 30-Day Plan", fr: "Réinitialiser" }],
    ["محاور فلكية مرتبطة بآيات", { en: "Cosmic Themes", fr: "Thèmes cosmiques" }],
    ["روابط ويب موثقة داخل الصفحة", { en: "Verified External Links", fr: "Liens vérifiés" }],
    ["بطاقات مرتبطة بمختبر 6 محاكيات", { en: "Interactive Simulators Linked", fr: "Simulateurs liés" }],
    ["الكون والمدارات", { en: "Cosmos & Orbits", fr: "Cosmos & Orbites" }],
    ["الشمس والقمر", { en: "Sun & Moon", fr: "Soleil & Lune" }],
    ["الأرض والغلاف", { en: "Earth & Atmosphere", fr: "Terre & Atmosphère" }],
    ["النجوم والشهب", { en: "Stars & Meteors", fr: "Étoiles & Météores" }],

    // Astrophysics lab
    ["مختبر التحقيق الكوني والفيزياء الفلكية التفاعلي", {
      en: "Interactive Cosmic Investigation & Astrophysics Lab",
      fr: "Laboratoire d'Astrophysique Interactive"
    }],
    ["🌱 شرح مبسّط", { en: "🌱 Guided Explanation", fr: "🌱 Explication simple" }],
    ["⚛️ تحليل فيزيائي متقدّم", { en: "⚛️ Advanced Physics", fr: "⚛️ Physique avancée" }],
    ["سُلّم المقاييس والسرعات", { en: "Cosmic Scales & Light Speed", fr: "Échelles Cosmiques & Lumière" }],
    ["عدسة الأطياف والبحث الخفي", { en: "Multi-Wavelength Spectra Lens", fr: "Lentille Spectrale Multi-Ondes" }],
    ["مختبر النجوم ومخطط H-R", { en: "Stellar Lab & H-R Diagram", fr: "Étoiles & Diagramme H-R" }],
    ["أفق الحدث ومقلاع الفوتون", { en: "Event Horizon & Photon Slingshot", fr: "Horizon des Événements" }],

    // Mission Studio
    ["🚀 استوديو المهمات، التلسكوب، وغرفة الفضاء الحي", {
      en: "🚀 Mission Studio, Telescope Optics & Live Space Ops",
      fr: "🚀 Studio des Missions, Télescope & Opérations"
    }],
    ["صمّم مداراً انتقالياً، جرّب عدسة التلسكوب تحت التلوث الضوئي، وتابع أسطول الفضاء والطقس الشمسي لحظياً.", {
      en: "Design Hohmann transfers, simulate telescope optics under Bortle skies, and monitor live space weather.",
      fr: "Concevez des transferts de Hohmann, testez des optiques et suivez la météo spatiale."
    }],
    ["🛰️ مصمم المهمات المدارية", { en: "🛰️ Orbital Mission Designer", fr: "🛰️ Concepteur d'Orbites" }],
    ["🔭 استوديو عدسة التلسكوب", { en: "🔭 Telescope Eyepiece Studio", fr: "🔭 Studio Télescope" }],
    ["📡 غرفة عمليات الفضاء الحي", { en: "📡 Live Space Ops Room", fr: "📡 Salle des Opérations" }],
    ["🚀 أطلق المركبة", { en: "🚀 Launch Spacecraft", fr: "🚀 Lancer le vaisseau" }],
    ["📐 نافذة هوهمان المثالية", { en: "📐 Optimal Hohmann Window", fr: "📐 Fenêtre Hohmann idéale" }],
    ["Δv الإقلاع المطلوبة (هوهمان)", { en: "Required Transfer Δv (Hohmann)", fr: "Δv requise (Hohmann)" }],
    ["Δv المُدخلة من مركبتك", { en: "Applied Spacecraft Δv", fr: "Δv appliquée" }],
    ["زمن الرحلة الانتقالية", { en: "Transfer Duration", fr: "Durée de transfert" }],
    ["الزاوية المثالية للكوكب", { en: "Ideal Phase Angle", fr: "Angle de phase idéal" }],
    ["التكبير الفعلي", { en: "Actual Magnification", fr: "Grossissement réel" }],
    ["حد التكبير العملي (2×D)", { en: "Max Useful Limit (2×D)", fr: "Limite utile (2×D)" }],
    ["حد التمييز الزاوي (رايلي)", { en: "Rayleigh Resolution", fr: "Pouvoir séparateur" }],
    ["البؤبؤ الخارجي (Exit Pupil)", { en: "Exit Pupil", fr: "Pupille de sortie" }],
    ["🛰️ محطة الفضاء الدولية (ISS)", { en: "🛰️ International Space Station (ISS)", fr: "🛰️ Station Spatiale (ISS)" }],

    // Arab Navigation
    ["🧭 الملاحة العربية بالنجوم والأنواء والمسارات التعليمية", {
      en: "🧭 Arab Star Navigation, Lunar Mansions & Learning Tracks",
      fr: "🧭 Navigation Stellaire Arabe & Parcours Éducatifs"
    }],
    ["تحديد الشمال الحقيقي والقبلة عبر نجوم التراث العربي بدون GPS، ومتابعة مسارك التعليمي الشامل عبر المنصة.", {
      en: "Find true North via Polaris & Ursa Major without GPS, explore the 28 lunar mansions, and track your learning progress.",
      fr: "Trouvez le nord véritable via l'étoile Polaire sans GPS et explorez les 28 stations lunaires."
    }],
    ["✨ تحدي الملاحة الصحراوية بدون بوصلة", { en: "✨ Desert Star Navigation Challenge (No Compass)", fr: "✨ Défi de Navigation Stellaire sans Boussole" }],
    ["📌 ثبّت اتجاه الشمال المختار", { en: "📌 Lock True North Heading", fr: "📌 Verrouiller le Nord" }],
    ["🕌 احسب اتجاه القبلة من الشمال (الجزائر ~105°)", { en: "🕌 Compute Qibla Bearing (~105° Algiers)", fr: "🕌 Calculer la Qibla (~105° Alger)" }],
    ["🌙 منازل القمر والأنواء العربية", { en: "🌙 28 Arabic Lunar Mansions & Anwaa", fr: "🌙 28 Stations Lunaires Arabes" }],
    ["🎓 مساراتك التعليمية الشاملة (Explorer Passport)", { en: "🎓 Your Learning Tracks (Explorer Passport)", fr: "🎓 Vos Parcours (Explorer Passport)" }],

    // Orbit top bar / key labels
    ["مسح ضوئي", { en: "Scan World", fr: "Scanner" }],
    ["ملاحة", { en: "Navigate", fr: "Naviguer" }],
    ["مساعدة", { en: "Guide", fr: "Aide" }],
    ["إعدادات", { en: "Settings", fr: "Paramètres" }],
    ["إيقاف", { en: "Pause", fr: "Pause" }],
    ["تشغيل", { en: "Play", fr: "Lire" }],
    ["إعادة ضبط", { en: "Reset", fr: "Réinitialiser" }],
    ["تتبع", { en: "Follow", fr: "Suivre" }],
    ["حر", { en: "Free Cam", fr: "Libre" }],
    ["مدار", { en: "Orbit", fr: "Orbite" }],
    ["زيارة الكوكب", { en: "Visit World", fr: "Visiter" }],
    ["🚀 زيارة الكوكب", { en: "🚀 Visit World", fr: "🚀 Visiter" }],
    ["هبوط على السطح", { en: "Land on Surface", fr: "Atterrir" }],
    ["✨ جولات فورية:", { en: "✨ Quick Tours:", fr: "✨ Visites rapides :" }],
    ["🌕 أبولو: الأرض من القمر", { en: "🌕 Apollo: Earth from Moon", fr: "🌕 Apollo : Terre depuis la Lune" }],
    ["🪐 إنسيلادوس وحلقات زحل", { en: "🪐 Enceladus & Saturn Rings", fr: "🪐 Encelade & Anneaux" }],
    ["🔴 هبوط على المريخ", { en: "🔴 Mars Landing", fr: "🔴 Atterrissage Mars" }],
    ["🌀 عاصفة المشتري", { en: "🌀 Jupiter Storm", fr: "🌀 Tempête de Jupiter" }],
    ["📷 حفظ / مشاركة اللقطة", { en: "📷 Save / Share Shot", fr: "📷 Enregistrer / Partager" }]
  ]);

  const ATTRS = new Map([
    ["ابحث عن كوكب أو قمر...", { en: "Search a planet, moon, or dwarf world...", fr: "Rechercher une planète ou lune..." }]
  ]);

  const REGEX_TRANSLATORS = [
    {
      re: /^الكل\s*\((\d+)\)$/,
      en: (m) => `All (${m[1]})`,
      fr: (m) => `Tout (${m[1]})`
    },
    {
      re: /^الكواكب\s*\((\d+)\)$/,
      en: (m) => `Planets (${m[1]})`,
      fr: (m) => `Planètes (${m[1]})`
    },
    {
      re: /^الكواكب القزمة\s*\((\d+)\)$/,
      en: (m) => `Dwarf Worlds (${m[1]})`,
      fr: (m) => `Planètes naines (${m[1]})`
    },
    {
      re: /^النقاط العلمية:\s*(\d+)\s*XP$/,
      en: (m) => `Science XP: ${m[1]} XP`,
      fr: (m) => `Points Science : ${m[1]} XP`
    },
    {
      re: /^النقاط المعرفية:\s*(\d+)\s*XP$/,
      en: (m) => `Knowledge XP: ${m[1]} XP`,
      fr: (m) => `Points Savoir : ${m[1]} XP`
    },
    {
      re: /^الرتبة:\s*(.+)$/,
      en: (m) => `Rank: ${m[1]}`,
      fr: (m) => `Rang : ${m[1]}`
    },
    {
      re: /^(\d+)\s*XP\s*•\s*(\d+)\s*عوالم\s*•\s*(\d+)\s*مهام$/,
      en: (m) => `${m[1]} XP • ${m[2]} Worlds • ${m[3]} Quests`,
      fr: (m) => `${m[1]} XP • ${m[2]} Mondes • ${m[3]} Missions`
    },
    {
      re: /^🛰️\s*ISS الآن:\s*([\d.-]+°),\s*([\d.-]+°)\s*\(([\d.]+)\s*كم\)$/,
      en: (m) => `🛰️ ISS Live: ${m[1]}, ${m[2]} (${m[3]} km)`,
      fr: (m) => `🛰️ ISS en direct : ${m[1]}, ${m[2]} (${m[3]} km)`
    },
    {
      re: /^🛰️\s*ISS:\s*وضع غير متصل$/,
      en: () => "🛰️ ISS: Offline mode",
      fr: () => "🛰️ ISS : Mode hors ligne"
    },
    {
      re: /^☀️\s*طقس الفضاء:\s*Kp\s*([\d.]+)\s*\((.+)\)$/,
      en: (m) => `☀️ Space Weather: Kp ${m[1]} (${m[2]})`,
      fr: (m) => `☀️ Météo spatiale : Kp ${m[1]} (${m[2]})`
    },
    {
      re: /^☀️\s*طقس الفضاء:\s*محلي$/,
      en: () => "☀️ Space Weather: Local",
      fr: () => "☀️ Météo spatiale : Locale"
    }
  ];

  const origText = new WeakMap();
  const origPlaceholder = new WeakMap();
  let isApplying = false;
  let observerStarted = false;

  function translateString(raw, lang) {
    if (!raw || lang === "ar") return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    const lead = raw.slice(0, raw.indexOf(trimmed));
    const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

    const exact = EXACT.get(trimmed);
    if (exact && exact[lang]) {
      return `${lead}${exact[lang]}${trail}`;
    }

    for (const rule of REGEX_TRANSLATORS) {
      const m = trimmed.match(rule.re);
      if (m && typeof rule[lang] === "function") {
        return `${lead}${rule[lang](m)}${trail}`;
      }
    }
    return null;
  }

  function translateElementTree(rootNode, lang) {
    if (!rootNode) return;
    if (lang === "ar") {
      // Restore original Arabic text if previously translated
      const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        if (origText.has(node)) {
          node.nodeValue = origText.get(node);
        }
      }
      rootNode.querySelectorAll?.("[placeholder]").forEach((el) => {
        if (origPlaceholder.has(el)) el.placeholder = origPlaceholder.get(el);
      });
      return;
    }

    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parentTag = node.parentElement?.tagName;
      if (parentTag === "SCRIPT" || parentTag === "STYLE" || parentTag === "NOSCRIPT") continue;
      if (node.parentElement?.closest?.("[data-no-i18n='true']")) continue;
      const source = origText.has(node) ? origText.get(node) : node.nodeValue;
      if (!source || !/[\u0600-\u06FF]/.test(source)) continue;
      const translated = translateString(source, lang);
      if (translated !== null && translated !== node.nodeValue) {
        if (!origText.has(node)) origText.set(node, source);
        node.nodeValue = translated;
      }
    }

    rootNode.querySelectorAll?.("[placeholder]").forEach((el) => {
      const source = origPlaceholder.has(el) ? origPlaceholder.get(el) : el.placeholder;
      const mapped = ATTRS.get(String(source || "").trim());
      if (mapped && mapped[lang]) {
        if (!origPlaceholder.has(el)) origPlaceholder.set(el, source);
        el.placeholder = mapped[lang];
      }
    });
  }

  function updateDocumentTitle(lang) {
    const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const titleObj = PAGE_TITLES[file];
    if (!titleObj) return;
    if (!window.__adzOrigDocTitle) window.__adzOrigDocTitle = document.title;
    if (lang === "ar") {
      document.title = window.__adzOrigDocTitle;
    } else if (titleObj[lang]) {
      document.title = titleObj[lang];
    }
  }

  function apply(langInput) {
    if (isApplying) return;
    const lang = langInput === "en" || langInput === "fr" ? langInput : "ar";
    isApplying = true;
    try {
      if (document.documentElement) {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      }
      updateDocumentTitle(lang);
      if (document.body) {
        translateElementTree(document.body, lang);
      }
    } finally {
      isApplying = false;
    }

    if (lang !== "ar" && !observerStarted && typeof MutationObserver !== "undefined" && document.body) {
      observerStarted = true;
      const obs = new MutationObserver(() => {
        if (isApplying) return;
        const currLang = window.ADZSettings?.load?.()?.lang || document.documentElement.lang || "ar";
        if (currLang === "en" || currLang === "fr") {
          isApplying = true;
          try {
            translateElementTree(document.body, currLang);
          } finally {
            isApplying = false;
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  window.ADZI18n = {
    apply,
    translateElementTree,
    translateString,
    PAGE_TITLES
  };

  const runInitial = () => {
    const lang = window.ADZSettings?.load?.()?.lang || document.documentElement?.lang || "ar";
    apply(lang);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runInitial, { once: true });
  } else {
    runInitial();
  }

  window.addEventListener("adz:settings-changed", (event) => {
    if (event?.detail?.lang) apply(event.detail.lang);
  });
})();
