(() => {
  const ui = {
    app: document.getElementById("app"),
    panel: document.getElementById("panel"),
    lat: document.getElementById("latInput"),
    lon: document.getElementById("lonInput"),
    locationPreset: document.getElementById("locationPreset"),
    applyPreset: document.getElementById("applyPresetBtn"),
    applyLoc: document.getElementById("applyLocationBtn"),
    geo: document.getElementById("geoBtn"),
    dt: document.getElementById("datetimeInput"),
    now: document.getElementById("nowBtn"),
    play: document.getElementById("playBtn"),
    speed: document.getElementById("speedInput"),
    speedText: document.getElementById("speedValue"),
    magLimit: document.getElementById("magLimitInput"),
    magLimitText: document.getElementById("magLimitValue"),
    fov: document.getElementById("fovInput"),
    fovText: document.getElementById("fovValue"),
    reset: document.getElementById("resetViewBtn"),
    fullscreen: document.getElementById("fullscreenBtn"),
    atmosphere: document.getElementById("toggleAtmosphere"),
    ground: document.getElementById("toggleGround"),
    horizon: document.getElementById("toggleHorizon"),
    grid: document.getElementById("toggleGrid"),
    ecliptic: document.getElementById("toggleEcliptic"),
    constellations: document.getElementById("toggleConst"),
    constNames: document.getElementById("toggleConstNames"),
    planets: document.getElementById("togglePlanets"),
    deepSky: document.getElementById("toggleDeepSky"),
    labels: document.getElementById("toggleLabels"),
    paths: document.getElementById("togglePaths"),
    layerRealistic: document.getElementById("layerRealisticBtn"),
    layerLearning: document.getElementById("layerLearningBtn"),
    layerClean: document.getElementById("layerCleanBtn"),
    search: document.getElementById("searchInput"),
    goto: document.getElementById("gotoBtn"),
    centerSelected: document.getElementById("centerSelectedBtn"),
    track: document.getElementById("trackBtn"),
    clearSelection: document.getElementById("clearSelectionBtn"),
    quickTargets: document.getElementById("quickTargets"),
    list: document.getElementById("objectList"),
    tonightList: document.getElementById("tonightList"),
    status: document.getElementById("statusBadge"),
    info: document.getElementById("infoBox"),
    hudL: document.getElementById("hudLeft"),
    hudR: document.getElementById("hudRight"),
    selectedBadge: document.getElementById("selectedBadge"),
    tip: document.getElementById("tip"),
    overlayNote: document.getElementById("overlayNote"),
    panelToggle: document.getElementById("panelToggleBtn"),
    hoverCard: document.getElementById("hoverCard"),
    objectCard: document.getElementById("objectCard"),
    objectPreview: document.getElementById("objectPreview"),
    objectName: document.getElementById("objectName"),
    objectKind: document.getElementById("objectKind"),
    objectClose: document.getElementById("objectCloseBtn"),
    objectAltLabel: document.getElementById("objectAltLabel"),
    objectAltValue: document.getElementById("objectAltValue"),
    objectAzLabel: document.getElementById("objectAzLabel"),
    objectAzValue: document.getElementById("objectAzValue"),
    objectMagLabel: document.getElementById("objectMagLabel"),
    objectMagValue: document.getElementById("objectMagValue"),
    objectSummary: document.getElementById("objectSummary"),
    objectGoto: document.getElementById("objectGotoBtn"),
    objectTrack: document.getElementById("objectTrackBtn"),
    objectShare: document.getElementById("objectShareBtn"),
    mobileDock: document.getElementById("mobileDock"),
    mobileLookTitle: document.getElementById("mobileLookTitle"),
    mobileActionTitle: document.getElementById("mobileActionTitle"),
    mobileUp: document.getElementById("mobileUpBtn"),
    mobileDown: document.getElementById("mobileDownBtn"),
    mobileLeft: document.getElementById("mobileLeftBtn"),
    mobileRight: document.getElementById("mobileRightBtn"),
    mobileCenter: document.getElementById("mobileCenterBtn"),
    mobileZoomIn: document.getElementById("mobileZoomInBtn"),
    mobileZoomOut: document.getElementById("mobileZoomOutBtn"),
    mobileSlower: document.getElementById("mobileSlowerBtn"),
    mobileFaster: document.getElementById("mobileFasterBtn"),
    mobilePlay: document.getElementById("mobilePlayDockBtn"),
    mobileNow: document.getElementById("mobileNowDockBtn"),
    title: document.getElementById("title"),
    subtitle: document.getElementById("subtitle"),
    skyWrap: document.getElementById("skyWrap"),
    canvas: document.getElementById("skyCanvas")
  };

  if (Object.values(ui).some((node) => !node)) return;

  const eventsUi = {
    obsTabs: document.getElementById("obsTabs"),
    tabEvents: document.getElementById("tabEvents"),
    tabTonight: document.getElementById("tabTonight"),
    tabControls: document.getElementById("tabControls"),
    skyStatePill: document.getElementById("skyStatePill"),
    skyQualityText: document.getElementById("skyQualityText"),
    skyClockText: document.getElementById("skyClockText"),
    skyMoonText: document.getElementById("skyMoonText"),
    tonight21Btn: document.getElementById("tonight21Btn"),
    tomorrow21Btn: document.getElementById("tomorrow21Btn"),
    eventFilterRow: document.getElementById("eventFilterRow"),
    eventsCountMeta: document.getElementById("eventsCountMeta"),
    eventsLocMeta: document.getElementById("eventsLocMeta"),
    eventsFeed: document.getElementById("eventsFeed"),
    activeEventBanner: document.getElementById("activeEventBanner"),
    activeEventTitle: document.getElementById("activeEventTitle"),
    activeEventMeta: document.getElementById("activeEventMeta"),
    activeEventNowBtn: document.getElementById("activeEventNowBtn"),
    activeEventCloseBtn: document.getElementById("activeEventCloseBtn"),
    mobTabEventsBtn: document.getElementById("mobTabEventsBtn"),
    mobTabSkyBtn: document.getElementById("mobTabSkyBtn")
  };

  const speedPresetButtons = Array.from(document.querySelectorAll(".speed-preset"));
  const timeStepButtons = Array.from(document.querySelectorAll(".time-step"));

  const ctx = ui.canvas.getContext("2d");
  if (!ctx) return;
  const coarseMedia = window.matchMedia("(pointer: coarse)");

  let lang = (
    window.ADZSettings
    && typeof window.ADZSettings.load === "function"
    && window.ADZSettings.load().lang === "en"
  ) ? "en" : "ar";

  const T = {
    ar: {
      documentTitle: "المرصد التفاعلي للأحداث الفلكية | Astronomy DZ",
      title: "المرصد التفاعلي",
      subtitle: "مواكبة حية لكل الاقترانات، الشهب، الكسوفات وأطوار القمر بالتاريخ والوقت ورصدها مباشرة.",
      locationTimeTitle: "الموقع والوقت",
      latLabel: "خط العرض",
      lonLabel: "خط الطول",
      datetimeLabel: "التاريخ والوقت المحلي",
      speedLabel: "سرعة الزمن",
      stepLabel: "إزاحات زمنية سريعة",
      viewTitle: "الرؤية",
      fovLabel: "مجال الرؤية (FOV)",
      magLabel: "حد سطوع النجوم",
      layersTitle: "الطبقات",
      atmosphereLabel: "الغلاف الجوي",
      groundLabel: "أرضية الأفق",
      horizonLabel: "خط الأفق والاتجاهات",
      gridLabel: "شبكة الارتفاع/السمت",
      eclipticLabel: "مسار دائرة البروج",
      constellationsLabel: "خطوط الأبراج",
      constNamesLabel: "أسماء الأبراج",
      planetsLabel: "الكواكب والشمس",
      deepSkyLabel: "الأجرام العميقة",
      labelsLabel: "أسماء الأجرام",
      pathsLabel: "مسار الجرم المحدد",
      layerRealistic: "واقعي",
      layerLearning: "تعليمي",
      layerClean: "نظيف",
      searchTitle: "البحث والتتبّع",
      quickTargetsLabel: "أهداف جاهزة",
      tonightTitle: "سماء الليلة في الجزائر",
      tonightSubtitle: "أفضل الأجرام المرئية حسب الموقع والوقت الحالي.",
      searchPlaceholder: "مثال: Sirius أو Mars أو M31",
      applyLocation: "تطبيق الموقع",
      applyPreset: "تطبيق",
      useGps: "استخدم GPS",
      now: "الآن",
      play: "تشغيل الزمن",
      pause: "إيقاف الزمن",
      goto: "اذهب",
      resetView: "إعادة التوسيط",
      fullscreen: "ملء الشاشة",
      fullscreenExit: "الخروج",
      center: "توسيط",
      track: "تتبّع",
      stopTrack: "إيقاف",
      clear: "إلغاء",
      homeLink: "الرئيسية",
      settingsLink: "الإعدادات",
      tabEventsLabel: "الأحداث الفلكية",
      tabTonightLabel: "أهداف الليلة",
      tabControlsLabel: "التحكم والطبقات",
      tonight21Label: "الليلة 21:00",
      tomorrow21Label: "غدًا 21:00",
      mobEventsLabel: "الأحداث الفلكية",
      mobSkyLabel: "القبة السماوية",
      filterAllLabel: "الكل",
      filterSoonLabel: "قريبًا",
      filterConjunctionLabel: "الاقترانات",
      filterMeteorEclipseLabel: "الشهب والكسوفات",
      filterMoonLabel: "أطوار القمر",
      observeBtnLabel: "🔭 رصد الحدث في القبة",
      icsBtnLabel: "📅 للتقويم",
      activeNowLabel: "نشط الآن ✨",
      passedRecentlyLabel: "حدث مؤخرًا",
      noEventsFiltered: "لا توجد أحداث ضمن هذا الفلتر خلال الفترة المحددة.",
      eventsCountText: (n) => `${n} حدث فلكي`,
      activeEventNowBtnLabel: "العودة للوقت الحقيقي",
      horizonUpText: "فوق الأفق",
      horizonDownText: "تحت الأفق وقت الذروة",
      eventObservedStatus: (name) => `الحالة: رصد ${name}`,
      equipLabels: {
        naked_eye: "بالعين المجردة",
        binoculars: "منظار ثنائي",
        telescope: "تلسكوب",
        solar_filter: "فلتر شمسي معتمد"
      },
      ready: "الحالة: جاهز للرصد",
      notFound: "الحالة: لم أجد هذا الجرم",
      noSelectionStatus: "الحالة: اختر جرمًا أولاً",
      selectionCleared: "الحالة: تم إلغاء التحديد",
      tracking: (name) => `الحالة: تتبّع ${name}`,
      trackOn: (name) => `الحالة: تم تفعيل تتبّع ${name}`,
      trackOff: "الحالة: تم إيقاف التتبّع",
      layerModeStatus: (name) => `الحالة: تم تطبيق وضع ${name}`,
      locOk: "الحالة: تم تحديث الموقع",
      locFail: "الحالة: تعذر الوصول إلى GPS",
      presetOk: (name) => `الحالة: تم تطبيق الموقع ${name}`,
      defaultInfo: "اختر جرمًا من البحث أو انقر عليه داخل السماء لعرض التفاصيل. فعّل التتبّع ومسار الجرم لتجربة أقرب إلى Stellarium.",
      selectedBadgeDefault: "لا يوجد جرم محدد",
      tip: "سحب: تدوير السماء | عجلة: تقريب/إبعاد | نقر: اختيار الجرم | T: تتبّع | P: مسار | G: أرضية الأفق | [ ]: سرعة الزمن.",
      overlayNote: "جرّب اختيار القمر أو المشتري، ثم فعّل التتبّع وسرّع الزمن لمشاهدة الحركة الظاهرية داخل القبة السماوية.",
      tipMouse: "اسحب بالفأرة لتدوير السماء، ولف العجلة للتقريب، ومرر المؤشر فوق الجرم لبطاقة سريعة، وانقر مرتين لتوسيطه.",
      tipTouch: "على الهاتف استخدم اللوحة الرقمية للتحريك والتقريب والزمن، مع لمس السماء لاختيار الجرم بسرعة.",
      overlayNoteMouse: "لواقعية أعلى على الحاسوب: مرر الفأرة فوق الكواكب والنجوم اللامعة ثم انقر مرتين لتثبيتها في منتصف القبة.",
      overlayNoteTouch: "الهاتف الآن يعتمد أكثر على أزرار تحكم رقمية كبيرة أسفل الشاشة حتى تبقى الحركة أسهل من السحب الطويل.",
      showPanel: "إظهار اللوحة",
      hidePanel: "إخفاء اللوحة",
      touchMoveTitle: "توجيه السماء",
      touchActionTitle: "تحكم رقمي",
      hoverHint: "مرر الفأرة لرؤية بطاقة سريعة",
      tonightGo: "اذهب",
      tonightTrack: "تتبّع",
      tonightBest: "الأفضل",
      tonightVisible: "مرئي",
      tonightLow: "منخفض",
      tonightNoTargets: "لا توجد أهداف مناسبة فوق الأفق الآن. جرّب تغيير الوقت إلى بعد الغروب.",
      tonightBestAt: "أفضل وقت",
      tonightMaxAlt: "أعلى ارتفاع",
      tonightMoonNote: "راقب الطور واللمعان قبل التصوير.",
      tonightPlanetNote: "هدف ممتاز للتتبع وتسريع الزمن.",
      tonightStarNote: "نجم لامع مناسب للتعرّف على الاتجاهات.",
      tonightDsoNote: "يفضل سماء مظلمة وإيقاف الغلاف الجوي.",
      objectShare: "مشاركة",
      objectShareOk: "الحالة: تم نسخ رابط الجرم",
      objectShareFail: "الحالة: تعذر نسخ الرابط",
      objectSummaryVisible: "الجرم ظاهر فوق الأفق الآن. استخدم التتبع لمراقبة حركته الظاهرية عبر القبة السماوية.",
      objectSummaryHidden: "الجرم تحت الأفق حاليًا. غيّر الوقت أو الموقع لمتابعة موعد ظهوره.",
      objectSummaryMoon: "يعرض المرصد طور القمر ونسبة إضاءته وبعده التقريبي مع إمكانية تتبع مساره.",
      objectSummaryPlanet: "كوكب مرسوم بخامة واقعية وإضاءة ديناميكية، مناسب للمتابعة مع تسريع الزمن.",
      objectSummaryDso: "جرم عميق يحتاج عادةً سماء مظلمة ومجال رؤية أوسع لرصده بوضوح.",
      mobileCenter: "توسيط",
      mobileHome: "الأفق",
      playShort: "تشغيل",
      pauseShort: "إيقاف",
      upShort: "فوق",
      downShort: "تحت",
      leftShort: "يسار",
      rightShort: "يمين",
      slowerShort: "أبطأ",
      fasterShort: "أسرع",
      star: "نجم",
      planet: "كوكب",
      moon: "القمر",
      sun: "الشمس",
      deepSky: "جرم عميق",
      galaxy: "مجرة",
      nebula: "سديم",
      cluster: "عنقود",
      above: "فوق الأفق",
      below: "تحت الأفق",
      rise: "الشروق",
      transit: "العبور",
      set: "الغروب",
      phase: "الطور",
      waxing: "متزايد",
      waning: "متناقص",
      alwaysUp: "فوق الأفق طوال اليوم",
      alwaysDown: "تحت الأفق طوال اليوم",
      distAu: "المسافة",
      distKm: "المسافة",
      magWord: "القدر",
      speedWord: "السرعة",
      trackWord: "التتبّع",
      on: "مفعل",
      off: "متوقف",
      localTime: "الوقت المحلي",
      utcTime: "UTC",
      lstTime: "الوقت النجمي",
      dirs: ["ش", "ق", "ج", "غ"]
    },
    en: {
      documentTitle: "Interactive Sky Observatory | Astronomy DZ",
      title: "Interactive Sky Observatory",
      subtitle: "Live astronomical events calendar with exact local dates, times, and direct sky dome observation.",
      locationTimeTitle: "Location & Time",
      latLabel: "Latitude",
      lonLabel: "Longitude",
      datetimeLabel: "Local Date & Time",
      speedLabel: "Time Speed",
      stepLabel: "Quick Time Jumps",
      viewTitle: "View",
      fovLabel: "Field of View (FOV)",
      magLabel: "Star Magnitude Limit",
      layersTitle: "Layers",
      atmosphereLabel: "Atmosphere",
      groundLabel: "Ground Silhouette",
      horizonLabel: "Horizon & Directions",
      gridLabel: "Altitude/Azimuth Grid",
      eclipticLabel: "Ecliptic Path",
      constellationsLabel: "Constellation Lines",
      constNamesLabel: "Constellation Names",
      planetsLabel: "Planets & Sun",
      deepSkyLabel: "Deep Sky Objects",
      labelsLabel: "Object Labels",
      pathsLabel: "Selected Object Path",
      layerRealistic: "Realistic",
      layerLearning: "Learning",
      layerClean: "Clean",
      searchTitle: "Search & Tracking",
      quickTargetsLabel: "Quick Targets",
      tonightTitle: "Tonight in Algeria",
      tonightSubtitle: "Best visible targets for the current location and time.",
      searchPlaceholder: "Example: Sirius, Mars, or M31",
      applyLocation: "Apply Location",
      applyPreset: "Apply",
      useGps: "Use GPS",
      now: "Now",
      play: "Play Time",
      pause: "Pause Time",
      goto: "Go",
      resetView: "Reset View",
      fullscreen: "Fullscreen",
      fullscreenExit: "Exit",
      center: "Center",
      track: "Track",
      stopTrack: "Stop",
      clear: "Clear",
      homeLink: "Home",
      settingsLink: "Settings",
      tabEventsLabel: "Astro Events",
      tabTonightLabel: "Tonight",
      tabControlsLabel: "Controls",
      tonight21Label: "Tonight 21:00",
      tomorrow21Label: "Tomorrow 21:00",
      mobEventsLabel: "Astro Events",
      mobSkyLabel: "Sky Dome",
      filterAllLabel: "All",
      filterSoonLabel: "Soon",
      filterConjunctionLabel: "Conjunctions",
      filterMeteorEclipseLabel: "Meteors & Eclipses",
      filterMoonLabel: "Moon & Seasons",
      observeBtnLabel: "🔭 Observe in Sky Dome",
      icsBtnLabel: "📅 Calendar (.ics)",
      activeNowLabel: "Active Now ✨",
      passedRecentlyLabel: "Recent Peak",
      noEventsFiltered: "No astronomical events match this filter.",
      eventsCountText: (n) => `${n} astronomical events`,
      activeEventNowBtnLabel: "Back to Real Time",
      horizonUpText: "Above horizon",
      horizonDownText: "Below horizon at peak",
      eventObservedStatus: (name) => `Status: observing ${name}`,
      equipLabels: {
        naked_eye: "Naked Eye",
        binoculars: "Binoculars",
        telescope: "Telescope",
        solar_filter: "Certified Solar Filter"
      },
      ready: "Status: sky ready",
      notFound: "Status: object not found",
      noSelectionStatus: "Status: select an object first",
      selectionCleared: "Status: selection cleared",
      tracking: (name) => `Status: tracking ${name}`,
      trackOn: (name) => `Status: tracking enabled for ${name}`,
      trackOff: "Status: tracking disabled",
      layerModeStatus: (name) => `Status: ${name} layer mode applied`,
      locOk: "Status: location updated",
      locFail: "Status: GPS access failed",
      presetOk: (name) => `Status: preset applied: ${name}`,
      defaultInfo: "Pick an object from search or click it in the sky. Enable tracking and object paths for a more Stellarium-like session.",
      selectedBadgeDefault: "No selected object",
      tip: "Drag: pan sky | Wheel: zoom | Click: select | T: track | P: path | G: ground | [ ]: time speed.",
      overlayNote: "Try selecting the Moon or Jupiter, then enable tracking and speed up time to watch the apparent motion inside the sky dome.",
      tipMouse: "Drag with the mouse to pan, use the wheel to zoom, hover any object for a quick card, and double-click to center it.",
      tipTouch: "On phones, use the digital pad for motion, zoom, and time so navigation stays easy without long drags.",
      overlayNoteMouse: "For a more premium desktop feel, hover bright objects and double-click them to lock them to the center of the dome.",
      overlayNoteTouch: "Phone mode now leans on large digital controls at the bottom for easier one-hand sky navigation.",
      showPanel: "Show Panel",
      hidePanel: "Hide Panel",
      touchMoveTitle: "Sky Steering",
      touchActionTitle: "Digital Controls",
      hoverHint: "Hover for a quick card",
      tonightGo: "Go",
      tonightTrack: "Track",
      tonightBest: "Best",
      tonightVisible: "Visible",
      tonightLow: "Low",
      tonightNoTargets: "No good targets are above the horizon now. Try setting the time after sunset.",
      tonightBestAt: "Best at",
      tonightMaxAlt: "Max alt",
      tonightMoonNote: "Check phase and brightness before imaging.",
      tonightPlanetNote: "Great for tracking and time acceleration.",
      tonightStarNote: "Bright guide star for learning directions.",
      tonightDsoNote: "Best with dark sky and atmosphere disabled.",
      objectShare: "Share",
      objectShareOk: "Status: object link copied",
      objectShareFail: "Status: could not copy link",
      objectSummaryVisible: "This object is above the horizon now. Enable tracking to follow its apparent motion across the sky dome.",
      objectSummaryHidden: "This object is currently below the horizon. Change the time or location to catch its next appearance.",
      objectSummaryMoon: "The observatory shows the Moon phase, illumination, approximate distance, and path tracking.",
      objectSummaryPlanet: "A textured planet with dynamic lighting, useful for tracking while accelerating time.",
      objectSummaryDso: "A deep-sky target usually benefits from dark skies and a wider field of view.",
      mobileCenter: "Center",
      mobileHome: "Horizon",
      playShort: "Play",
      pauseShort: "Pause",
      upShort: "Up",
      downShort: "Down",
      leftShort: "Left",
      rightShort: "Right",
      slowerShort: "Slower",
      fasterShort: "Faster",
      star: "Star",
      planet: "Planet",
      moon: "Moon",
      sun: "Sun",
      deepSky: "Deep Sky",
      galaxy: "Galaxy",
      nebula: "Nebula",
      cluster: "Cluster",
      above: "Above horizon",
      below: "Below horizon",
      rise: "Rise",
      transit: "Transit",
      set: "Set",
      phase: "Phase",
      waxing: "Waxing",
      waning: "Waning",
      alwaysUp: "Above horizon all day",
      alwaysDown: "Below horizon all day",
      distAu: "Distance",
      distKm: "Distance",
      magWord: "Mag",
      speedWord: "Speed",
      trackWord: "Tracking",
      on: "On",
      off: "Off",
      localTime: "Local",
      utcTime: "UTC",
      lstTime: "LST",
      dirs: ["N", "E", "S", "W"]
    }
  };

  const tt = () => T[lang];
  const tx = (key, fallback = "") => tt()[key] || fallback;

  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const TWO_PI = Math.PI * 2;
  const J2000 = 2451545;
  const D0 = 2451543.5;
  const deviceCap = (window.ADZCapability && typeof window.ADZCapability.classifyDevice === "function")
    ? window.ADZCapability.classifyDevice()
    : { tier: "pc-high", isMobile: false, isLowEnd: false, textureTier: "hd", targetFps: 0 };

  const STARFIELD_COUNT = deviceCap.isMobile
    ? (deviceCap.isLowEnd ? 240 : 580)
    : (deviceCap.tier === "pc-budget" ? 440 : 880);

  const CATALOG_REF = window.ADZCatalog || null;
  const STARS = CATALOG_REF?.BRIGHT_STARS || [
    { id: "sirius", en: "Sirius", ar: "الشعرى اليمانية", ra: 6.752, dec: -16.716, mag: -1.46, bv: 0.0 },
    { id: "canopus", en: "Canopus", ar: "سهيل", ra: 6.399, dec: -52.695, mag: -0.74, bv: 0.15 },
    { id: "arcturus", en: "Arcturus", ar: "السماك الرامح", ra: 14.261, dec: 19.182, mag: -0.05, bv: 1.23 },
    { id: "vega", en: "Vega", ar: "النسر الواقع", ra: 18.615, dec: 38.783, mag: 0.03, bv: 0.0 },
    { id: "capella", en: "Capella", ar: "العيوق", ra: 5.279, dec: 45.998, mag: 0.08, bv: 0.8 },
    { id: "rigel", en: "Rigel", ar: "رجل الجبار", ra: 5.243, dec: -8.202, mag: 0.13, bv: -0.03 },
    { id: "procyon", en: "Procyon", ar: "الشعرى الشامية", ra: 7.655, dec: 5.225, mag: 0.34, bv: 0.42 },
    { id: "betelgeuse", en: "Betelgeuse", ar: "إبط الجوزاء", ra: 5.919, dec: 7.407, mag: 0.42, bv: 1.85 },
    { id: "altair", en: "Altair", ar: "النسر الطائر", ra: 19.846, dec: 8.868, mag: 0.77, bv: 0.22 },
    { id: "aldebaran", en: "Aldebaran", ar: "الدبران", ra: 4.598, dec: 16.509, mag: 0.85, bv: 1.54 },
    { id: "spica", en: "Spica", ar: "السماك الأعزل", ra: 13.42, dec: -11.161, mag: 0.98, bv: -0.23 },
    { id: "antares", en: "Antares", ar: "قلب العقرب", ra: 16.49, dec: -26.432, mag: 1.06, bv: 1.83 },
    { id: "pollux", en: "Pollux", ar: "رأس التوأم", ra: 7.755, dec: 28.026, mag: 1.14, bv: 1.0 },
    { id: "fomalhaut", en: "Fomalhaut", ar: "فم الحوت", ra: 22.961, dec: -29.622, mag: 1.16, bv: 0.09 },
    { id: "deneb", en: "Deneb", ar: "ذنب الدجاجة", ra: 20.691, dec: 45.28, mag: 1.25, bv: 0.09 },
    { id: "regulus", en: "Regulus", ar: "قلب الأسد", ra: 10.139, dec: 11.967, mag: 1.35, bv: -0.11 },
    { id: "polaris", en: "Polaris", ar: "نجم القطب", ra: 2.53, dec: 89.264, mag: 1.98, bv: 0.6 }
  ];

  const STAR_BY_ID = new Map(STARS.map((star) => [star.id, star]));
  const LINES = CATALOG_REF?.CONSTELLATION_LINES || [
    ["betelgeuse", "alnilam"],
    ["sirius", "procyon"],
    ["aldebaran", "capella"],
    ["deneb", "vega"],
    ["vega", "altair"]
  ];
  const STAR_BV = Object.fromEntries(STARS.map((st) => [st.id, Number.isFinite(st.bv) ? st.bv : 0.4]));

  const CONSTELLATION_LABELS = CATALOG_REF?.CONSTELLATION_LABELS || [
    { id: "orion", anchor: "alnilam", ar: "الجبار", en: "Orion" },
    { id: "ursa-major", anchor: "alioth", ar: "الدب الأكبر", en: "Ursa Major" },
    { id: "lyra", anchor: "vega", ar: "القيثارة", en: "Lyra" }
  ];
  const GALACTIC_SPINE = CATALOG_REF?.getGalacticPlanePoints ? CATALOG_REF.getGalacticPlanePoints(12) : [];

  const PLANETS = {
    mercury: { en: "Mercury", ar: "عطارد", r: 0.387, p: 87.969, L0: 252.25084, color: "#c5c7ca", m0: -0.4 },
    venus: { en: "Venus", ar: "الزهرة", r: 0.723, p: 224.701, L0: 181.97973, color: "#ffddb8", m0: -4.2 },
    earth: { en: "Earth", ar: "الأرض", r: 1, p: 365.256, L0: 100.46435, color: "#66a3ff", m0: -3.8 },
    mars: { en: "Mars", ar: "المريخ", r: 1.523, p: 686.98, L0: 355.45332, color: "#ff9a6e", m0: -1.5 },
    jupiter: { en: "Jupiter", ar: "المشتري", r: 5.203, p: 4332.589, L0: 34.40438, color: "#ffd9a2", m0: -2.2 },
    saturn: { en: "Saturn", ar: "زحل", r: 9.537, p: 10759.22, L0: 49.94432, color: "#ffe9b8", m0: 0.3 },
    uranus: { en: "Uranus", ar: "أورانوس", r: 19.182, p: 30685.4, L0: 313.23218, color: "#9ee8f5", m0: 5.7 },
    neptune: { en: "Neptune", ar: "نبتون", r: 30.058, p: 60189.0, L0: 304.88003, color: "#689dff", m0: 7.8 }
  };

  const resolveSkyTexPath = (name) => {
    if (deviceCap.textureTier === "mobile") return `./assets/textures/mobile/${name}.webp`;
    if (deviceCap.textureTier === "medium") return `./assets/textures/medium/${name}.webp`;
    return `./assets/textures/${name}.jpg`;
  };

  const TEXTURE_PATHS = {
    sun: resolveSkyTexPath("sun"),
    moon: resolveSkyTexPath("moon"),
    mercury: resolveSkyTexPath("mercury"),
    venus: resolveSkyTexPath("venus"),
    mars: resolveSkyTexPath("mars"),
    jupiter: resolveSkyTexPath("jupiter"),
    saturn: resolveSkyTexPath("saturn"),
    uranus: resolveSkyTexPath("uranus"),
    neptune: resolveSkyTexPath("neptune")
  };

  const textureImages = {};

  Object.entries(TEXTURE_PATHS).forEach(([key, src]) => {
    const image = new Image();
    image.decoding = "async";
    image.loading = "eager";
    image.onload = () => {
      textureImages[key] = image;
    };
    image.onerror = () => {
      if (!src.endsWith(".jpg")) image.src = `./assets/textures/${key}.jpg`;
    };
    image.src = src;
  });

  const PIDS = Object.keys(PLANETS).filter((id) => id !== "earth");
  const ORBIT = {
    mercury: { N: [48.3313, 3.24587e-5], i: [7.0047, 5e-8], w: [29.1241, 1.01444e-5], a: [0.387098, 0], e: [0.205635, 5.59e-10], M: [168.6562, 4.0923344368] },
    venus: { N: [76.6799, 2.4659e-5], i: [3.3946, 2.75e-8], w: [54.891, 1.38374e-5], a: [0.72333, 0], e: [0.006773, -1.302e-9], M: [48.0052, 1.6021302244] },
    earth: { N: [0, 0], i: [0, 0], w: [102.9404, 4.70935e-5], a: [1, 0], e: [0.016709, -1.151e-9], M: [356.047, 0.9856002585] },
    mars: { N: [49.5574, 2.11081e-5], i: [1.8497, -1.78e-8], w: [286.5016, 2.92961e-5], a: [1.523688, 0], e: [0.093405, 2.516e-9], M: [18.6021, 0.5240207766] },
    jupiter: { N: [100.4542, 2.76854e-5], i: [1.303, -1.557e-7], w: [273.8777, 1.64505e-5], a: [5.20256, 0], e: [0.048498, 4.469e-9], M: [19.895, 0.0830853001] },
    saturn: { N: [113.6634, 2.3898e-5], i: [2.4886, -1.081e-7], w: [339.3939, 2.97661e-5], a: [9.55475, 0], e: [0.055546, -9.499e-9], M: [316.967, 0.0334442282] },
    uranus: { N: [74.0005, 1.3978e-5], i: [0.7733, 1.9e-8], w: [96.6612, 3.0565e-5], a: [19.18171, -1.55e-8], e: [0.047318, 7.45e-9], M: [142.5905, 0.011725806] },
    neptune: { N: [131.7806, 3.0173e-5], i: [1.7700, -2.55e-7], w: [272.8461, -6.027e-6], a: [30.05826, 3.313e-8], e: [0.008606, 2.15e-9], M: [260.2471, 0.005995147] }
  };

  const DEEP_SKY = CATALOG_REF?.DEEP_SKY || [
    { id: "m31", en: "Andromeda Galaxy", ar: "مجرة المرأة المسلسلة", ra: 0.712, dec: 41.269, mag: 3.4, type: "galaxy" },
    { id: "m42", en: "Orion Nebula", ar: "سديم الجبار", ra: 5.588, dec: -5.391, mag: 4.0, type: "nebula" },
    { id: "m45", en: "Pleiades", ar: "الثريا", ra: 3.792, dec: 24.117, mag: 1.6, type: "cluster" },
    { id: "m13", en: "Hercules Cluster", ar: "عنقود هرقل", ra: 16.695, dec: 36.467, mag: 5.8, type: "cluster" },
    { id: "m8", en: "Lagoon Nebula", ar: "سديم البحيرة", ra: 18.061, dec: -24.385, mag: 6.0, type: "nebula" },
    { id: "omega-centauri", en: "Omega Centauri", ar: "أوميغا قنطورس", ra: 13.447, dec: -47.479, mag: 3.7, type: "cluster" },
    { id: "double-cluster", en: "Double Cluster", ar: "العنقود المزدوج", ra: 2.333, dec: 57.133, mag: 4.3, type: "cluster" }
  ];

  const DSO_BY_ID = new Map(DEEP_SKY.map((item) => [item.id, item]));
  const SUN_REF = { en: "Sun", ar: "الشمس" };
  const MOON_REF = { en: "Moon", ar: "القمر" };

  const LOCATION_PRESETS = [
    { id: "algiers", lat: 36.7538, lon: 3.0588, ar: "الجزائر", en: "Algiers" },
    { id: "oran", lat: 35.6981, lon: -0.6348, ar: "وهران", en: "Oran" },
    { id: "tamanrasset", lat: 22.785, lon: 5.5228, ar: "تمنراست", en: "Tamanrasset" },
    { id: "mecca", lat: 21.4225, lon: 39.8262, ar: "مكة", en: "Mecca" },
    { id: "greenwich", lat: 51.4769, lon: 0, ar: "غرينتش", en: "Greenwich" }
  ];

  const QUICK_TARGET_KEYS = [
    "sun:sun",
    "moon:moon",
    "planet:venus",
    "planet:mars",
    "planet:jupiter",
    "star:polaris",
    "star:sirius",
    "dso:m31"
  ];

  const S = {
    lat: 36.7538,
    lon: 3.0588,
    t: Date.now(),
    now: true,
    play: false,
    speed: 60,
    az: 0,
    alt: 35,
    fov: 90,
    magLimit: 5.6,
    selected: "",
    track: false,
    inputMode: "mouse",
    panelOpen: true,
    dragging: false,
    dx: 0,
    dy: 0,
    downX: 0,
    downY: 0,
    dragMoved: false,
    suppressClick: false,
    hoverKey: "",
    hoverX: 0,
    hoverY: 0,
    layers: {
      atmosphere: true,
      ground: true,
      horizon: true,
      grid: true,
      ecliptic: true,
      constellations: true,
      constNames: true,
      planets: true,
      deepSky: true,
      labels: true,
      paths: false
    },
    activeTab: "events",
    eventFilter: "all",
    activeObservedEvent: null,
    gyroEnabled: false,
    gyroOffsetDeg: 0,
    arCameraActive: false,
    nightVisionRed: false
  };

  let W = 1;
  let H = 1;
  let hits = [];
  let last = performance.now();
  let uiTicker = 0;
  let tonightSignature = "";
  let cachedEventsSig = "";
  let cachedEventsList = [];
  let eventsRenderSig = "";
  let skyCondSig = "";
  const eventCache = new Map();

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const nDeg = (degrees) => ((degrees % 360) + 360) % 360;
  const nRad = (radians) => ((radians % TWO_PI) + TWO_PI) % TWO_PI;
  const nText = (text) => (text || "")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^A-Za-z0-9\u0600-\u06FF\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const sName = (obj) => (lang === "en" ? obj.en : (obj.ar || obj.en));
  const presetName = (preset) => (lang === "en" ? preset.en : preset.ar);
  const sD = (degrees) => Math.sin(degrees * DEG);
  const cD = (degrees) => Math.cos(degrees * DEG);

  function mulberry32(seed) {
    return function rand() {
      let t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function buildSyntheticStars(count) {
    const rand = mulberry32(42);
    const stars = [];
    for (let i = 0; i < count; i += 1) {
      const clustered = rand() > 0.42;
      const ra = rand() * TWO_PI;
      const belt = Math.sin(ra * 1.7 + 0.65) * 0.48 + Math.sin(ra * 0.55 - 0.8) * 0.22;
      const dec = clustered
        ? clamp((belt + (rand() - 0.5) * 0.52) * (Math.PI / 3), -Math.PI / 2, Math.PI / 2)
        : Math.asin(rand() * 2 - 1);
      const mag = 3.9 + Math.pow(rand(), 1.55) * 2.5;
      stars.push({
        ra,
        dec,
        mag,
        bv: -0.15 + rand() * 1.9,
        twinkle: rand() * TWO_PI
      });
    }
    return stars;
  }

  const SYNTHETIC_STARS = buildSyntheticStars(STARFIELD_COUNT);

  const hms = (ra) => {
    const hours = nRad(ra) * 12 / Math.PI;
    const hh = Math.floor(hours);
    const mm = Math.floor((hours - hh) * 60);
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  };

  const dms = (degrees) => {
    const sign = degrees < 0 ? "-" : "+";
    const absolute = Math.abs(degrees);
    const dd = Math.floor(absolute);
    const mm = Math.floor((absolute - dd) * 60);
    return `${sign}${String(dd).padStart(2, "0")}°${String(mm).padStart(2, "0")}'`;
  };

  const clock = (ms) => {
    if (!Number.isFinite(ms)) return "--:--";
    return new Date(ms).toLocaleTimeString(lang === "en" ? "en-GB" : "ar-DZ", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  };

  const localClock = (ms) => {
    if (!Number.isFinite(ms)) return "--:--";
    return new Date(ms).toLocaleString(lang === "en" ? "en-GB" : "ar-DZ", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour12: false
    });
  };

  function setNodeText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }

  function detectInputMode() {
    return coarseMedia.matches || window.innerWidth <= 980 ? "touch" : "mouse";
  }

  function updateInteractionCopy() {
    const touch = S.inputMode === "touch";
    ui.tip.textContent = touch ? tx("tipTouch", tx("tip", "")) : tx("tipMouse", tx("tip", ""));
    ui.overlayNote.textContent = touch ? tx("overlayNoteTouch", tx("overlayNote", "")) : tx("overlayNoteMouse", tx("overlayNote", ""));
    ui.panelToggle.textContent = S.panelOpen ? tx("hidePanel", "Hide Panel") : tx("showPanel", "Show Panel");
    ui.mobileLookTitle.textContent = tx("touchMoveTitle", "Sky Steering");
    ui.mobileActionTitle.textContent = tx("touchActionTitle", "Digital Controls");
    ui.mobileUp.textContent = tx("upShort", "Up");
    ui.mobileDown.textContent = tx("downShort", "Down");
    ui.mobileLeft.textContent = tx("leftShort", "Left");
    ui.mobileRight.textContent = tx("rightShort", "Right");
    ui.mobileSlower.textContent = tx("slowerShort", "Slower");
    ui.mobileFaster.textContent = tx("fasterShort", "Faster");
  }

  function updatePanelState() {
    ui.app.classList.toggle("panel-collapsed", !S.panelOpen);
    ui.panelToggle.textContent = S.panelOpen ? tx("hidePanel", "Hide Panel") : tx("showPanel", "Show Panel");
    if (eventsUi.mobTabEventsBtn && eventsUi.mobTabSkyBtn) {
      eventsUi.mobTabEventsBtn.classList.toggle("active", S.panelOpen);
      eventsUi.mobTabSkyBtn.classList.toggle("active", !S.panelOpen);
    }
  }

  function applyInputMode(force = false) {
    const next = detectInputMode();
    if (!force && next === S.inputMode) return;
    const changed = next !== S.inputMode;
    S.inputMode = next;
    document.body.dataset.inputMode = next;
    if (changed) {
      S.panelOpen = next === "mouse";
      if (next === "touch") S.track = false;
    }
    if (next === "touch") clearHover();
    updatePanelState();
    updateInteractionCopy();
  }

  function clearHover() {
    S.hoverKey = "";
    ui.hoverCard.classList.remove("visible");
    ui.hoverCard.textContent = "";
  }

  function pickHit(x, y, padding = 16) {
    let winner = null;
    let best = Infinity;
    hits.forEach((hit) => {
      const distance = Math.hypot(hit.x - x, hit.y - y);
      if (distance <= hit.radius + padding && distance < best) {
        best = distance;
        winner = hit;
      }
    });
    return winner;
  }

  function updateHoverCard(julianDay = jd(S.t), snap = skySnapshot(julianDay)) {
    if (S.inputMode !== "mouse" || !S.hoverKey) {
      ui.hoverCard.classList.remove("visible");
      return;
    }
    const live = objectAtTime(S.hoverKey, julianDay, snap);
    if (!live) {
      clearHover();
      return;
    }
    ui.hoverCard.textContent = `${sName(live.ref)} • ${kindLabel(live)}\nALT ${(live.alt * RAD).toFixed(1)}° | AZ ${(live.az * RAD).toFixed(1)}°\n${tx("magWord", "Mag")}: ${live.mag.toFixed(1)} | ${tx("hoverHint", "")}`;
    ui.hoverCard.classList.add("visible");
    const width = ui.hoverCard.offsetWidth || 190;
    const height = ui.hoverCard.offsetHeight || 78;
    const left = clamp(S.hoverX + 18, 10, Math.max(10, W - width - 10));
    const top = clamp(S.hoverY - height - 16, 10, Math.max(10, H - height - 10));
    ui.hoverCard.style.left = `${left}px`;
    ui.hoverCard.style.top = `${top}px`;
  }

  function panView(deltaAz, deltaAlt) {
    S.track = false;
    S.az = nDeg(S.az + deltaAz);
    S.alt = clamp(S.alt + deltaAlt, -85, 88);
    syncUi();
  }

  function zoomView(deltaFov) {
    S.fov = clamp(S.fov + deltaFov, 10, 120);
    syncUi();
  }

  function stepTime(stepSeconds) {
    S.t += stepSeconds * 1000;
    S.now = false;
    S.play = false;
    syncDateInput();
    syncUi();
  }

  function togglePlayTime() {
    S.play = !S.play;
    if (S.play) S.now = false;
    syncUi();
  }

  function jumpToNow() {
    S.t = Date.now();
    S.now = true;
    S.play = false;
    syncDateInput();
    syncUi();
    setStatus(tx("ready", ""));
  }

  function selectObject(hit, center = false) {
    if (!hit) return;
    S.selected = hit.key;
    const message = tt().tracking || ((name) => `Status: tracking ${name}`);
    setStatus(message(sName(hit.ref)));
    if (center) centerOn(hit.key, true);
    syncUi();
    updateInfo();
  }

  function bindHoldButton(button, action) {
    if (!button) return;
    let delayTimer = 0;
    let repeatTimer = 0;

    const stop = () => {
      clearTimeout(delayTimer);
      clearInterval(repeatTimer);
    };

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      action();
      stop();
      delayTimer = window.setTimeout(() => {
        repeatTimer = window.setInterval(action, 85);
      }, 280);
    });

    ["pointerup", "pointercancel", "pointerleave", "lostpointercapture"].forEach((name) => {
      button.addEventListener(name, stop);
    });
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  function jd(ms) {
    return ms / 86400000 + 2440587.5;
  }

  function ob(julianDay) {
    return (23.439291 - 0.0130042 * ((julianDay - J2000) / 36525)) * DEG;
  }

  function gmst(julianDay) {
    const T0 = (julianDay - J2000) / 36525;
    return nDeg(280.46061837 + 360.98564736629 * (julianDay - J2000) + 0.000387933 * T0 * T0 - (T0 * T0 * T0) / 38710000) * DEG;
  }

  function lst(julianDay) {
    return nRad(gmst(julianDay) + S.lon * DEG);
  }

  function e2q(lambda, beta, epsilon) {
    return {
      ra: nRad(Math.atan2(Math.sin(lambda) * Math.cos(epsilon) - Math.tan(beta) * Math.sin(epsilon), Math.cos(lambda))),
      dec: Math.asin(Math.sin(beta) * Math.cos(epsilon) + Math.cos(beta) * Math.sin(epsilon) * Math.sin(lambda))
    };
  }

  function term2(values, dayOffset) {
    return values[0] + values[1] * dayOffset;
  }

  function keplerSolve(M, e) {
    let E = M;
    for (let i = 0; i < 8; i += 1) {
      const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= delta;
      if (Math.abs(delta) < 1e-8) break;
    }
    return E;
  }

  function orbitHelio(id, dayOffset) {
    const elements = ORBIT[id];
    const N = term2(elements.N, dayOffset) * DEG;
    const i = term2(elements.i, dayOffset) * DEG;
    const w = term2(elements.w, dayOffset) * DEG;
    const a = term2(elements.a, dayOffset);
    const e = term2(elements.e, dayOffset);
    const M = nDeg(term2(elements.M, dayOffset)) * DEG;
    const E = keplerSolve(M, e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.hypot(xv, yv);
    return {
      x: r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i)),
      y: r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i)),
      z: r * Math.sin(v + w) * Math.sin(i),
      r
    };
  }

  function vecToEq(x, y, z, julianDay) {
    const epsilon = ob(julianDay);
    const ye = y * Math.cos(epsilon) - z * Math.sin(epsilon);
    const ze = y * Math.sin(epsilon) + z * Math.cos(epsilon);
    return {
      ra: nRad(Math.atan2(ye, x)),
      dec: Math.atan2(ze, Math.hypot(x, ye))
    };
  }

  function sunExact(julianDay, earth = null) {
    const dayOffset = julianDay - D0;
    const earthOrbit = earth || orbitHelio("earth", dayOffset);
    const x = -earthOrbit.x;
    const y = -earthOrbit.y;
    const z = -earthOrbit.z;
    const eq = vecToEq(x, y, z, julianDay);
    return { ...eq, l: nRad(Math.atan2(y, x)), dist: Math.hypot(x, y, z), mag: -26.74 };
  }

  function planetExact(id, julianDay, earth = null) {
    const dayOffset = julianDay - D0;
    const earthOrbit = earth || orbitHelio("earth", dayOffset);
    const planetOrbit = orbitHelio(id, dayOffset);
    const x = planetOrbit.x - earthOrbit.x;
    const y = planetOrbit.y - earthOrbit.y;
    const z = planetOrbit.z - earthOrbit.z;
    const dist = Math.hypot(x, y, z);
    const eq = vecToEq(x, y, z, julianDay);
    return {
      ...eq,
      dist,
      mag: PLANETS[id].m0 + 5 * Math.log10(Math.max(0.2, dist * planetOrbit.r))
    };
  }

  function moonEq(julianDay, sunLon = null) {
    const dayOffset = julianDay - D0;
    const N = nDeg(125.1228 - 0.0529538083 * dayOffset);
    const i = 5.1454;
    const w = nDeg(318.0634 + 0.1643573223 * dayOffset);
    const a = 60.2666;
    const e = 0.0549;
    const M = nDeg(115.3654 + 13.0649929509 * dayOffset);
    const Mr = M * DEG;
    const E = Mr + e * Math.sin(Mr) * (1 + e * Math.cos(Mr));
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    let r = Math.hypot(xv, yv);
    let lon = nRad(Math.atan2(
      Math.sin(N * DEG) * Math.cos(v + w * DEG) + Math.cos(N * DEG) * Math.sin(v + w * DEG) * Math.cos(i * DEG),
      Math.cos(N * DEG) * Math.cos(v + w * DEG) - Math.sin(N * DEG) * Math.sin(v + w * DEG) * Math.cos(i * DEG)
    ));
    let lat = Math.asin(Math.sin(v + w * DEG) * Math.sin(i * DEG));
    const Ms = nDeg(356.047 + 0.9856002585 * dayOffset);
    const ws = nDeg(282.9404 + 4.70935e-5 * dayOffset);
    const Ls = nDeg(Ms + ws);
    const Lm = nDeg(N + w + M);
    const Dm = nDeg(Lm - Ls);
    const F = nDeg(Lm - N);
    lon = nRad(lon + (
      -1.274 * sD(M - 2 * Dm)
      + 0.658 * sD(2 * Dm)
      - 0.186 * sD(Ms)
      - 0.059 * sD(2 * M - 2 * Dm)
      - 0.057 * sD(M - 2 * Dm + Ms)
      + 0.053 * sD(M + 2 * Dm)
      + 0.046 * sD(2 * Dm - Ms)
      + 0.041 * sD(M - Ms)
      - 0.035 * sD(Dm)
      - 0.031 * sD(M + Ms)
      - 0.015 * sD(2 * F - 2 * Dm)
      + 0.011 * sD(M - 4 * Dm)
    ) * DEG);
    lat += (
      -0.173 * sD(F - 2 * Dm)
      - 0.055 * sD(M - F - 2 * Dm)
      - 0.046 * sD(M + F - 2 * Dm)
      + 0.033 * sD(F + 2 * Dm)
      + 0.017 * sD(2 * M + F)
    ) * DEG;
    r += -0.58 * cD(M - 2 * Dm) - 0.46 * cD(2 * Dm);
    const eq = e2q(lon, lat, ob(julianDay));
    const solarLon = Number.isFinite(sunLon) ? sunLon : sunExact(julianDay).l;
    const elongation = nRad(lon - solarLon);
    const illumination = (1 - Math.cos(elongation)) / 2;
    const waxing = Math.sin(elongation) > 0;
    const phaseAngle = Math.abs(180 - nDeg(elongation * RAD));
    return {
      ...eq,
      l: lon,
      illumination,
      waxing,
      distKm: r * 6378.14,
      mag: -12.73 + 0.026 * phaseAngle + 4e-9 * Math.pow(phaseAngle, 4)
    };
  }

  function skySnapshot(julianDay) {
    const dayOffset = julianDay - D0;
    const earth = orbitHelio("earth", dayOffset);
    const sun = sunExact(julianDay, earth);
    const moon = moonEq(julianDay, sun.l);
    const planets = {};
    PIDS.forEach((id) => {
      planets[id] = planetExact(id, julianDay, earth);
    });
    return { sun, moon, planets };
  }

  function objByKey(key, julianDay, snap = null) {
    if (!key) return null;
    const [kind, id] = key.split(":");
    if (kind === "star") {
      const star = STAR_BY_ID.get(id);
      return star ? { key, kind: "star", ref: star, ra: star.ra * 15 * DEG, dec: star.dec * DEG, mag: star.mag } : null;
    }
    if (kind === "sun") {
      const sun = (snap && snap.sun) || sunExact(julianDay);
      return { key, kind: "sun", ref: SUN_REF, ...sun };
    }
    if (kind === "moon") {
      const moon = (snap && snap.moon) || moonEq(julianDay, snap && snap.sun ? snap.sun.l : null);
      return { key, kind: "moon", ref: MOON_REF, ...moon };
    }
    if (kind === "planet" && PLANETS[id]) {
      const planet = (snap && snap.planets && snap.planets[id]) || planetExact(id, julianDay);
      return { key, kind: "planet", ref: PLANETS[id], ...planet };
    }
    if (kind === "dso") {
      const dso = DSO_BY_ID.get(id);
      return dso ? { key, kind: "dso", ref: dso, ra: dso.ra * 15 * DEG, dec: dso.dec * DEG, mag: dso.mag, subtype: dso.type } : null;
    }
    return null;
  }

  function refraction(altitudeDeg) {
    if (altitudeDeg < -1) return 0;
    return 1.02 / Math.tan((altitudeDeg + 10.3 / (altitudeDeg + 5.11)) * DEG) / 60;
  }

  function raDec2AltAz(ra, dec, julianDay) {
    const lat = S.lat * DEG;
    let hourAngle = lst(julianDay) - ra;
    if (hourAngle > Math.PI) hourAngle -= TWO_PI;
    if (hourAngle < -Math.PI) hourAngle += TWO_PI;

    const altTrue = Math.asin(clamp(
      Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(hourAngle),
      -1,
      1
    ));
    const alt = clamp(altTrue + refraction(altTrue * RAD) * DEG, -Math.PI / 2, Math.PI / 2);
    const cAlt = Math.max(1e-8, Math.cos(altTrue));
    let az = Math.atan2(
      -Math.cos(dec) * Math.sin(hourAngle) / cAlt,
      (Math.sin(dec) - Math.sin(altTrue) * Math.sin(lat)) / (cAlt * Math.cos(lat))
    );
    if (az < 0) az += TWO_PI;
    return { alt, altTrue, az };
  }

  function hVec(alt, az) {
    const c = Math.cos(alt);
    return { x: c * Math.sin(az), y: c * Math.cos(az), z: Math.sin(alt) };
  }

  function dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  function cross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  function norm(vector) {
    const length = Math.hypot(vector.x, vector.y, vector.z) || 1;
    return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
  }

  function basis() {
    const f = hVec(S.alt * DEG, S.az * DEG);
    let r = cross({ x: 0, y: 0, z: 1 }, f);
    if (Math.hypot(r.x, r.y, r.z) < 1e-6) r = { x: 1, y: 0, z: 0 };
    r = norm(r);
    return { f, r, u: norm(cross(f, r)) };
  }

  function proj(alt, az, base) {
    const vector = hVec(alt, az);
    const z = dot(vector, base.f);
    if (z <= 0) return null;
    const x = dot(vector, base.r);
    const y = dot(vector, base.u);
    const f = 1 / Math.tan(S.fov * DEG / 2);
    const scale = Math.min(W, H) / 2;
    const px = W / 2 + (x / z) * f * scale;
    const py = H / 2 - (y / z) * f * scale;
    if (px < -120 || px > W + 120 || py < -120 || py > H + 120) return null;
    return { x: px, y: py };
  }

  function starColorFromValue(value, alpha = 1) {
    const bv = clamp(Number.isFinite(value) ? value : 0.65, -0.4, 2.0);
    let r = 1;
    let g = 1;
    let b = 1;
    if (bv < 0) {
      const t = (bv + 0.4) / 0.4;
      r = 0.61 + 0.11 * t + 0.1 * t * t;
      g = 0.7 + 0.07 * t + 0.1 * t * t;
    } else if (bv < 0.4) {
      const t = bv / 0.4;
      r = 0.83 + 0.17 * t;
      g = 0.87 + 0.11 * t;
    } else if (bv < 1.6) {
      const t = (bv - 0.4) / 1.2;
      g = 0.98 - 0.16 * t;
    } else {
      const t = (bv - 1.6) / 0.4;
      g = 0.82 - 0.5 * t * t;
    }
    if (bv < 0.4) b = 1;
    else if (bv < 1.5) {
      const t = (bv - 0.4) / 1.1;
      b = 1 - 0.47 * t + 0.1 * t * t;
    } else if (bv < 1.94) {
      const t = (bv - 1.5) / 0.44;
      b = 0.63 - 0.6 * t * t;
    } else {
      b = 0;
    }
    return `rgba(${Math.round(clamp(r, 0, 1) * 255)},${Math.round(clamp(g, 0, 1) * 255)},${Math.round(clamp(b, 0, 1) * 255)},${alpha})`;
  }

  function colorWithAlpha(color, alpha) {
    if (!color || color[0] !== "#") return color;
    const hex = color.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const value = Number.parseInt(full, 16);
    if (!Number.isFinite(value)) return color;
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function drawSoftStar(x, y, radius, color, alpha = 1, spikes = false) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 5.6);
    halo.addColorStop(0, colorWithAlpha(color, 0.55 * alpha));
    halo.addColorStop(0.2, colorWithAlpha(color, 0.18 * alpha));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius * 5.6, 0, TWO_PI);
    ctx.fill();

    const core = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.3, 0, x, y, radius * 1.4);
    core.addColorStop(0, "rgba(255,255,255,.98)");
    core.addColorStop(0.45, colorWithAlpha(color, 0.96 * alpha));
    core.addColorStop(1, colorWithAlpha(color, 0.2 * alpha));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.fill();

    if (spikes) {
      ctx.save();
      ctx.strokeStyle = colorWithAlpha(color, 0.35 * alpha);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - radius * 3.1, y);
      ctx.lineTo(x + radius * 3.1, y);
      ctx.moveTo(x, y - radius * 3.1);
      ctx.lineTo(x, y + radius * 3.1);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLitSphere(x, y, radius, color, phase = 0.86, tilt = -0.55, banded = false) {
    ctx.save();
    const shadeOffset = radius * clamp((1 - phase) * 1.2, 0.06, 0.8);
    const body = ctx.createRadialGradient(x - radius * 0.38, y - radius * 0.42, radius * 0.12, x, y, radius * 1.15);
    body.addColorStop(0, "rgba(255,255,255,.9)");
    body.addColorStop(0.18, colorWithAlpha(color, 1));
    body.addColorStop(0.72, colorWithAlpha(color, 0.9));
    body.addColorStop(1, "rgba(6,10,18,.96)");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.clip();
    if (banded) {
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = "rgba(255,255,255,.7)";
      ctx.lineWidth = Math.max(0.7, radius * 0.12);
      for (let yy = -radius * 0.52; yy <= radius * 0.55; yy += radius * 0.32) {
        ctx.beginPath();
        ctx.ellipse(x, y + yy, radius * 0.94, radius * 0.1, tilt * 0.18, 0, TWO_PI);
        ctx.stroke();
      }
    }
    const shade = ctx.createLinearGradient(x - radius, y, x + radius, y);
    shade.addColorStop(0, "rgba(255,255,255,0)");
    shade.addColorStop(0.46 + shadeOffset * 0.08, "rgba(255,255,255,0)");
    shade.addColorStop(1, "rgba(0,0,0,.58)");
    ctx.fillStyle = shade;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,.32)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawTexturedSphere(x, y, radius, image, fallbackColor, options = {}) {
    if (!image || !image.complete || image.naturalWidth < 1) {
      drawLitSphere(x, y, radius, fallbackColor, options.phase || 0.86, options.tilt || -0.55, Boolean(options.banded));
      return false;
    }

    const spin = Number.isFinite(options.spin) ? options.spin : 0;
    const phase = clamp(Number.isFinite(options.phase) ? options.phase : 0.86, 0.38, 1);
    const tilt = Number.isFinite(options.tilt) ? options.tilt : -0.35;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.clip();

    const sourceW = image.naturalWidth || image.width;
    const sourceH = image.naturalHeight || image.height;
    const windowW = Math.min(sourceW, Math.max(1, Math.floor(sourceW * 0.48)));
    const sx = Math.floor(((spin % 1 + 1) % 1) * (sourceW - windowW));
    ctx.drawImage(image, sx, 0, windowW, sourceH, x - radius, y - radius, radius * 2, radius * 2);

    if (sx + windowW > sourceW) {
      const overflow = sx + windowW - sourceW;
      const visibleW = overflow / windowW * radius * 2;
      ctx.drawImage(image, 0, 0, overflow, sourceH, x + radius - visibleW, y - radius, visibleW, radius * 2);
    }

    if (options.banded) {
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = "rgba(255,255,255,.9)";
      for (let yy = -radius * 0.56; yy <= radius * 0.58; yy += radius * 0.34) {
        ctx.beginPath();
        ctx.ellipse(x, y + yy, radius * 1.08, Math.max(0.7, radius * 0.08), tilt * 0.15, 0, TWO_PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const light = ctx.createRadialGradient(x - radius * 0.42, y - radius * 0.42, 0, x, y, radius * 1.15);
    light.addColorStop(0, "rgba(255,255,255,.34)");
    light.addColorStop(0.48, "rgba(255,255,255,.06)");
    light.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    const shadeOffset = radius * clamp((1 - phase) * 1.22, 0.04, 0.75);
    const shade = ctx.createLinearGradient(x - radius, y, x + radius, y);
    shade.addColorStop(0, "rgba(255,255,255,0)");
    shade.addColorStop(0.5 + shadeOffset * 0.08, "rgba(0,0,0,.08)");
    shade.addColorStop(1, "rgba(0,0,0,.62)");
    ctx.fillStyle = shade;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.28)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawSunDisk(x, y, radius) {
    const corona = ctx.createRadialGradient(x, y, 0, x, y, radius * 5.6);
    corona.addColorStop(0, "rgba(255,242,183,.95)");
    corona.addColorStop(0.16, "rgba(255,196,86,.42)");
    corona.addColorStop(0.48, "rgba(255,128,50,.14)");
    corona.addColorStop(1, "rgba(255,112,44,0)");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(x, y, radius * 5.6, 0, TWO_PI);
    ctx.fill();

    const disk = ctx.createRadialGradient(x - radius * 0.32, y - radius * 0.36, 0, x, y, radius);
    disk.addColorStop(0, "rgba(255,255,229,1)");
    disk.addColorStop(0.48, "rgba(255,214,94,1)");
    disk.addColorStop(1, "rgba(255,123,43,1)");
    ctx.fillStyle = disk;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TWO_PI);
    ctx.fill();

    const image = textureImages.sun;
    if (image && image.complete && image.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TWO_PI);
      ctx.clip();
      const sourceW = image.naturalWidth || image.width;
      const sourceH = image.naturalHeight || image.height;
      const sx = Math.floor(((Date.now() / 90000) % 1) * sourceW * 0.45);
      ctx.drawImage(image, sx, 0, Math.floor(sourceW * 0.55), sourceH, x - radius, y - radius, radius * 2, radius * 2);
      ctx.restore();
    }
  }

  function starColor(id, alpha = 1) {
    return starColorFromValue(STAR_BV[id], alpha);
  }

  function dsoTypeLabel(type) {
    if (type === "galaxy") return tx("galaxy", "Galaxy");
    if (type === "nebula") return tx("nebula", "Nebula");
    return tx("cluster", "Cluster");
  }

  function kindLabel(obj) {
    if (obj.kind === "star") return tx("star", "Star");
    if (obj.kind === "planet") return tx("planet", "Planet");
    if (obj.kind === "moon") return tx("moon", "Moon");
    if (obj.kind === "sun") return tx("sun", "Sun");
    if (obj.kind === "dso") return `${tx("deepSky", "Deep Sky")} • ${dsoTypeLabel(obj.subtype)}`;
    return tx("deepSky", "Deep Sky");
  }

  function quickTargetLabel(key) {
    const live = objByKey(key, jd(S.t), skySnapshot(jd(S.t)));
    if (!live) return key;
    return sName(live.ref);
  }

  function setStatus(text) {
    ui.status.textContent = text;
  }

  function setInfo(text) {
    ui.info.textContent = text;
  }

  function textureForObject(obj) {
    if (!obj) return null;
    if (obj.kind === "sun") return textureImages.sun;
    if (obj.kind === "moon") return textureImages.moon;
    if (obj.kind === "planet") {
      const id = obj.key.split(":")[1];
      return textureImages[id];
    }
    return null;
  }

  function colorForObject(obj) {
    if (!obj) return "#83d5ff";
    if (obj.kind === "sun") return "#ffd15f";
    if (obj.kind === "moon") return "#d9dde2";
    if (obj.kind === "planet") {
      const id = obj.key.split(":")[1];
      return (PLANETS[id] && PLANETS[id].color) || "#d7e8ff";
    }
    if (obj.kind === "star") return starColor(obj.ref.id, 1);
    if (obj.kind === "dso") return obj.subtype === "galaxy" ? "#9bd8ff" : obj.subtype === "nebula" ? "#ffd091" : "#b7e9ff";
    return "#83d5ff";
  }

  function drawPreviewObject(obj) {
    const canvas = ui.objectPreview;
    const previewCtx = canvas.getContext("2d");
    if (!previewCtx) return;
    const size = canvas.width;
    const center = size / 2;
    const radius = size * 0.34;
    previewCtx.clearRect(0, 0, size, size);

    const glow = previewCtx.createRadialGradient(center, center, 0, center, center, size * 0.5);
    glow.addColorStop(0, colorWithAlpha(colorForObject(obj), 0.34));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    previewCtx.fillStyle = glow;
    previewCtx.beginPath();
    previewCtx.arc(center, center, size * 0.49, 0, TWO_PI);
    previewCtx.fill();

    const image = textureForObject(obj);
    if (image && image.complete && image.naturalWidth > 0) {
      previewCtx.save();
      previewCtx.beginPath();
      previewCtx.arc(center, center, radius, 0, TWO_PI);
      previewCtx.clip();
      const sourceW = image.naturalWidth || image.width;
      const sourceH = image.naturalHeight || image.height;
      previewCtx.drawImage(image, 0, 0, sourceW, sourceH, center - radius, center - radius, radius * 2, radius * 2);
      const shade = previewCtx.createLinearGradient(center - radius, center, center + radius, center);
      shade.addColorStop(0, "rgba(255,255,255,0)");
      shade.addColorStop(1, "rgba(0,0,0,.58)");
      previewCtx.fillStyle = shade;
      previewCtx.fillRect(center - radius, center - radius, radius * 2, radius * 2);
      previewCtx.restore();
    } else if (obj.kind === "star") {
      previewCtx.fillStyle = colorForObject(obj);
      previewCtx.beginPath();
      previewCtx.arc(center, center, radius * 0.28, 0, TWO_PI);
      previewCtx.fill();
      previewCtx.strokeStyle = colorWithAlpha(colorForObject(obj), 0.55);
      previewCtx.beginPath();
      previewCtx.moveTo(center - radius * 0.7, center);
      previewCtx.lineTo(center + radius * 0.7, center);
      previewCtx.moveTo(center, center - radius * 0.7);
      previewCtx.lineTo(center, center + radius * 0.7);
      previewCtx.stroke();
    } else if (obj.kind === "dso") {
      previewCtx.save();
      previewCtx.translate(center, center);
      previewCtx.rotate(obj.subtype === "galaxy" ? 0.45 : 0);
      previewCtx.scale(obj.subtype === "galaxy" ? 1.8 : 1, obj.subtype === "galaxy" ? 0.62 : 1);
      const dsoGlow = previewCtx.createRadialGradient(0, 0, 0, 0, 0, radius);
      dsoGlow.addColorStop(0, colorWithAlpha(colorForObject(obj), 0.72));
      dsoGlow.addColorStop(1, "rgba(0,0,0,0)");
      previewCtx.fillStyle = dsoGlow;
      previewCtx.beginPath();
      previewCtx.arc(0, 0, radius, 0, TWO_PI);
      previewCtx.fill();
      previewCtx.restore();
    } else {
      const sphere = previewCtx.createRadialGradient(center - radius * 0.35, center - radius * 0.42, 0, center, center, radius);
      sphere.addColorStop(0, "rgba(255,255,255,.9)");
      sphere.addColorStop(0.28, colorWithAlpha(colorForObject(obj), 1));
      sphere.addColorStop(1, "rgba(6,10,18,.95)");
      previewCtx.fillStyle = sphere;
      previewCtx.beginPath();
      previewCtx.arc(center, center, radius, 0, TWO_PI);
      previewCtx.fill();
    }

    previewCtx.strokeStyle = "rgba(255,255,255,.32)";
    previewCtx.lineWidth = 2;
    previewCtx.beginPath();
    previewCtx.arc(center, center, radius, 0, TWO_PI);
    previewCtx.stroke();
  }

  function objectSummary(obj) {
    if (!obj) return "";
    if (obj.kind === "moon") return tx("objectSummaryMoon", "");
    if (obj.kind === "planet") return tx("objectSummaryPlanet", "");
    if (obj.kind === "dso") return tx("objectSummaryDso", "");
    return obj.alt * RAD >= 0 ? tx("objectSummaryVisible", "") : tx("objectSummaryHidden", "");
  }

  function updateObjectCard(obj = null) {
    if (!S.selected || !obj) {
      ui.objectCard.classList.remove("visible");
      return;
    }
    ui.objectName.textContent = sName(obj.ref);
    ui.objectKind.textContent = kindLabel(obj);
    ui.objectAltLabel.textContent = "ALT";
    ui.objectAzLabel.textContent = "AZ";
    ui.objectMagLabel.textContent = tx("magWord", "Mag");
    ui.objectAltValue.textContent = `${(obj.alt * RAD).toFixed(1)}°`;
    ui.objectAzValue.textContent = `${(obj.az * RAD).toFixed(1)}°`;
    ui.objectMagValue.textContent = Number.isFinite(obj.mag) ? obj.mag.toFixed(1) : "--";
    ui.objectSummary.textContent = objectSummary(obj);
    ui.objectGoto.textContent = tx("goto", "Go");
    ui.objectTrack.textContent = S.track ? tx("stopTrack", "Stop") : tx("track", "Track");
    ui.objectShare.textContent = tx("objectShare", "Share");
    drawPreviewObject(obj);
    ui.objectCard.classList.add("visible");
  }

  function esc(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyLayerMode(mode) {
    const modes = {
      realistic: {
        atmosphere: true,
        ground: true,
        horizon: true,
        grid: false,
        ecliptic: false,
        constellations: false,
        constNames: false,
        planets: true,
        deepSky: true,
        labels: true,
        paths: S.layers.paths
      },
      learning: {
        atmosphere: true,
        ground: true,
        horizon: true,
        grid: true,
        ecliptic: true,
        constellations: true,
        constNames: true,
        planets: true,
        deepSky: true,
        labels: true,
        paths: S.layers.paths
      },
      clean: {
        atmosphere: false,
        ground: false,
        horizon: true,
        grid: false,
        ecliptic: false,
        constellations: false,
        constNames: false,
        planets: true,
        deepSky: false,
        labels: false,
        paths: false
      }
    };
    Object.assign(S.layers, modes[mode] || modes.learning);
    syncUi();
    const label = mode === "realistic" ? tx("layerRealistic", "Realistic") : mode === "clean" ? tx("layerClean", "Clean") : tx("layerLearning", "Learning");
    const message = tt().layerModeStatus || ((name) => `Status: ${name}`);
    setStatus(message(label));
  }

  function tonightWindow() {
    const base = new Date(S.t);
    const noonPassed = base.getHours() >= 12;
    const start = new Date(base.getFullYear(), base.getMonth(), base.getDate() + (noonPassed ? 0 : -1), 18, 0, 0, 0).getTime();
    return { start, end: start + 12 * 60 * 60 * 1000 };
  }

  function tonightTargets() {
    return [
      "moon:moon",
      "planet:venus",
      "planet:mars",
      "planet:jupiter",
      "planet:saturn",
      "star:sirius",
      "star:vega",
      "star:arcturus",
      "star:capella",
      "star:altair",
      "star:aldebaran",
      "dso:m31",
      "dso:m42",
      "dso:m13"
    ];
  }

  function tonightNote(item) {
    if (item.kind === "moon") return tx("tonightMoonNote", "");
    if (item.kind === "planet") return tx("tonightPlanetNote", "");
    if (item.kind === "star") return tx("tonightStarNote", "");
    return tx("tonightDsoNote", "");
  }

  function scoreTonightTarget(key, start, end) {
    let best = null;
    let samplesAbove = 0;
    const step = 30 * 60 * 1000;
    for (let t = start; t <= end; t += step) {
      const live = objectAtTime(key, jd(t));
      if (!live) continue;
      const altDeg = live.alt * RAD;
      if (!best || altDeg > best.altDeg) best = { live, t, altDeg };
      if (altDeg > 8) samplesAbove += 1;
    }
    if (!best || best.altDeg < 8) return null;

    const mag = Number.isFinite(best.live.mag) ? best.live.mag : 6;
    const altitudeScore = clamp(best.altDeg, 0, 75);
    const visibilityScore = samplesAbove * 2.8;
    const brightnessScore = clamp(6.5 - mag, 0, 8) * 4;
    const typeBoost = best.live.kind === "planet" || best.live.kind === "moon" ? 14 : best.live.kind === "dso" ? 3 : 6;
    return {
      key,
      kind: best.live.kind,
      ref: best.live.ref,
      mag,
      bestTime: best.t,
      maxAlt: best.altDeg,
      score: altitudeScore + visibilityScore + brightnessScore + typeBoost,
      visibleLabel: best.altDeg >= 25 ? tx("tonightBest", "Best") : best.altDeg >= 14 ? tx("tonightVisible", "Visible") : tx("tonightLow", "Low")
    };
  }

  function updateTonightPanel(force = false) {
    const windowRange = tonightWindow();
    const signature = `${dayKey(windowRange.start)}|${Math.round(S.lat * 10)}|${Math.round(S.lon * 10)}|${lang}|${S.magLimit.toFixed(1)}`;
    if (!force && signature === tonightSignature) return;
    tonightSignature = signature;

    const items = tonightTargets()
      .map((key) => scoreTonightTarget(key, windowRange.start, windowRange.end))
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (!items.length) {
      ui.tonightList.innerHTML = `<div class="micro-copy">${esc(tx("tonightNoTargets", ""))}</div>`;
      return;
    }

    ui.tonightList.innerHTML = items.map((item) => {
      const name = esc(sName(item.ref));
      const kind = esc(kindLabel(item));
      const note = esc(tonightNote(item));
      return `
        <div class="tonight-item">
          <div class="tonight-main">
            <div>
              <div class="tonight-name">${name}</div>
              <div class="tonight-meta">${kind} | ${esc(tx("tonightBestAt", "Best at"))}: ${clock(item.bestTime)} | ${esc(tx("tonightMaxAlt", "Max alt"))}: ${item.maxAlt.toFixed(0)}°</div>
            </div>
            <div class="tonight-score">${esc(item.visibleLabel)}</div>
          </div>
          <div class="tonight-note">${note}</div>
          <div class="tonight-actions">
            <button type="button" class="ghost" data-tonight-go="${esc(item.key)}">${esc(tx("tonightGo", "Go"))}</button>
            <button type="button" class="accent" data-tonight-track="${esc(item.key)}">${esc(tx("tonightTrack", "Track"))}</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderLocationPresets() {
    const current = ui.locationPreset.value || LOCATION_PRESETS[0].id;
    ui.locationPreset.innerHTML = LOCATION_PRESETS.map((preset) => `<option value="${preset.id}">${presetName(preset)}</option>`).join("");
    ui.locationPreset.value = LOCATION_PRESETS.some((preset) => preset.id === current) ? current : LOCATION_PRESETS[0].id;
  }

  function renderQuickTargets() {
    ui.quickTargets.innerHTML = QUICK_TARGET_KEYS.map((key) => {
      return `<button type="button" class="ghost quick-target" data-key="${key}">${quickTargetLabel(key)}</button>`;
    }).join("");
  }

  function applyLang() {
    document.title = tx("documentTitle", "Astronomy DZ");
    ui.title.textContent = tx("title", "Interactive Sky Observatory");
    ui.subtitle.textContent = tx("subtitle", "");
    ui.search.placeholder = tx("searchPlaceholder", "");
    ui.applyPreset.textContent = tx("applyPreset", "Apply");
    ui.applyLoc.textContent = tx("applyLocation", "Apply Location");
    ui.geo.textContent = tx("useGps", "Use GPS");
    ui.now.textContent = tx("now", "Now");
    ui.mobileNow.textContent = tx("now", "Now");
    ui.goto.textContent = tx("goto", "Go");
    ui.reset.textContent = tx("resetView", "Reset View");
    ui.centerSelected.textContent = tx("center", "Center");
    ui.clearSelection.textContent = tx("clear", "Clear");
    ui.layerRealistic.textContent = tx("layerRealistic", "Realistic");
    ui.layerLearning.textContent = tx("layerLearning", "Learning");
    ui.layerClean.textContent = tx("layerClean", "Clean");

    setNodeText("locationTimeTitle", tx("locationTimeTitle", ""));
    setNodeText("latLabel", tx("latLabel", ""));
    setNodeText("lonLabel", tx("lonLabel", ""));
    setNodeText("datetimeLabel", tx("datetimeLabel", ""));
    setNodeText("speedLabel", tx("speedLabel", ""));
    setNodeText("stepLabel", tx("stepLabel", ""));
    setNodeText("viewTitle", tx("viewTitle", ""));
    setNodeText("fovLabel", tx("fovLabel", ""));
    setNodeText("magLabel", tx("magLabel", ""));
    setNodeText("layersTitle", tx("layersTitle", ""));
    setNodeText("atmosphereLabel", tx("atmosphereLabel", ""));
    setNodeText("groundLabel", tx("groundLabel", ""));
    setNodeText("horizonLabel", tx("horizonLabel", ""));
    setNodeText("gridLabel", tx("gridLabel", ""));
    setNodeText("eclipticLabel", tx("eclipticLabel", ""));
    setNodeText("constellationsLabel", tx("constellationsLabel", ""));
    setNodeText("constNamesLabel", tx("constNamesLabel", ""));
    setNodeText("planetsLabel", tx("planetsLabel", ""));
    setNodeText("deepSkyLabel", tx("deepSkyLabel", ""));
    setNodeText("labelsLabel", tx("labelsLabel", ""));
    setNodeText("pathsLabel", tx("pathsLabel", ""));
    setNodeText("searchTitle", tx("searchTitle", ""));
    setNodeText("quickTargetsLabel", tx("quickTargetsLabel", ""));
    setNodeText("tonightTitle", tx("tonightTitle", ""));
    setNodeText("tonightSubtitle", tx("tonightSubtitle", ""));
    setNodeText("homeLink", tx("homeLink", ""));
    setNodeText("settingsLink", tx("settingsLink", ""));

    if (eventsUi.obsTabs) {
      const tabMap = {
        events: tx("tabEventsLabel", "Astro Events"),
        tonight: tx("tabTonightLabel", "Tonight"),
        controls: tx("tabControlsLabel", "Controls")
      };
      eventsUi.obsTabs.querySelectorAll(".obs-tab-btn").forEach((btn) => {
        const key = btn.dataset.tab;
        if (tabMap[key]) btn.textContent = tabMap[key];
      });
    }
    if (eventsUi.eventFilterRow) {
      const filterMap = {
        all: tx("filterAllLabel", "All"),
        soon: tx("filterSoonLabel", "Soon"),
        conjunction: tx("filterConjunctionLabel", "Conjunctions"),
        meteor_eclipse: tx("filterMeteorEclipseLabel", "Meteors & Eclipses"),
        moon: tx("filterMoonLabel", "Moon & Seasons")
      };
      eventsUi.eventFilterRow.querySelectorAll(".event-filter-btn").forEach((btn) => {
        const key = btn.dataset.filter;
        if (filterMap[key]) btn.textContent = filterMap[key];
      });
    }
    if (eventsUi.tonight21Btn) eventsUi.tonight21Btn.textContent = tx("tonight21Label", "Tonight 21:00");
    if (eventsUi.tomorrow21Btn) eventsUi.tomorrow21Btn.textContent = tx("tomorrow21Label", "Tomorrow 21:00");
    if (eventsUi.mobTabEventsBtn) eventsUi.mobTabEventsBtn.textContent = tx("mobEventsLabel", "Astro Events");
    if (eventsUi.mobTabSkyBtn) eventsUi.mobTabSkyBtn.textContent = tx("mobSkyLabel", "Sky Dome");
    if (eventsUi.activeEventNowBtn) eventsUi.activeEventNowBtn.textContent = tx("activeEventNowBtnLabel", "Real Time");

    cachedEventsSig = "";
    eventsRenderSig = "";
    skyCondSig = "";
    renderLocationPresets();
    renderQuickTargets();
    updateTonightPanel(true);
    refreshSkyConditionUi();
    refreshEventsFeed(true);
    updateActiveEventBanner();
    updateInteractionCopy();

    if (!S.selected) {
      setStatus(tx("ready", ""));
      setInfo(tx("defaultInfo", ""));
    }
  }

  function syncUi() {
    ui.lat.value = S.lat.toFixed(4);
    ui.lon.value = S.lon.toFixed(4);
    ui.fov.value = String(Math.round(S.fov));
    ui.fovText.textContent = `${Math.round(S.fov)}°`;
    ui.magLimit.value = String(S.magLimit.toFixed(1));
    ui.magLimitText.textContent = S.magLimit.toFixed(1);
    ui.speed.value = String(Math.round(S.speed));
    ui.speedText.textContent = `x${Math.round(S.speed)}`;
    ui.play.textContent = S.play ? tx("pause", "Pause Time") : tx("play", "Play Time");
    ui.mobilePlay.textContent = S.play ? tx("pauseShort", "Pause") : tx("playShort", "Play");
    ui.mobileCenter.textContent = S.selected ? tx("mobileCenter", "Center") : tx("mobileHome", "Horizon");
    ui.fullscreen.textContent = document.fullscreenElement ? tx("fullscreenExit", "Exit") : tx("fullscreen", "Fullscreen");
    ui.track.textContent = S.track ? tx("stopTrack", "Stop") : tx("track", "Track");
    ui.track.classList.toggle("active", S.track);
    ui.centerSelected.disabled = !S.selected;
    ui.clearSelection.disabled = !S.selected;
    ui.atmosphere.checked = S.layers.atmosphere;
    ui.ground.checked = S.layers.ground;
    ui.horizon.checked = S.layers.horizon;
    ui.grid.checked = S.layers.grid;
    ui.ecliptic.checked = S.layers.ecliptic;
    ui.constellations.checked = S.layers.constellations;
    ui.constNames.checked = S.layers.constNames;
    ui.planets.checked = S.layers.planets;
    ui.deepSky.checked = S.layers.deepSky;
    ui.labels.checked = S.layers.labels;
    ui.paths.checked = S.layers.paths;

    speedPresetButtons.forEach((button) => {
      button.classList.toggle("active", Number(button.dataset.speed) === Math.round(S.speed));
    });

    const isRealistic = S.layers.atmosphere && S.layers.ground && S.layers.horizon && !S.layers.grid && !S.layers.ecliptic && !S.layers.constellations && !S.layers.constNames && S.layers.planets && S.layers.deepSky && S.layers.labels;
    const isLearning = S.layers.atmosphere && S.layers.ground && S.layers.horizon && S.layers.grid && S.layers.ecliptic && S.layers.constellations && S.layers.constNames && S.layers.planets && S.layers.deepSky && S.layers.labels;
    const isClean = !S.layers.atmosphere && !S.layers.ground && S.layers.horizon && !S.layers.grid && !S.layers.ecliptic && !S.layers.constellations && !S.layers.constNames && S.layers.planets && !S.layers.deepSky && !S.layers.labels && !S.layers.paths;
    ui.layerRealistic.classList.toggle("active", isRealistic && !isLearning);
    ui.layerLearning.classList.toggle("active", isLearning);
    ui.layerClean.classList.toggle("active", isClean);

    ui.quickTargets.querySelectorAll("button[data-key]").forEach((button) => {
      button.classList.toggle("active", button.dataset.key === S.selected);
    });
  }

  function syncDateInput() {
    const localDate = new Date(S.t - new Date(S.t).getTimezoneOffset() * 60000);
    ui.dt.value = localDate.toISOString().slice(0, 16);
  }

  function populateSearch() {
    const options = [];
    STARS.forEach((star) => options.push(star.en, star.ar));
    PIDS.forEach((id) => {
      const planet = PLANETS[id];
      options.push(planet.en, planet.ar);
    });
    DEEP_SKY.forEach((item) => options.push(item.id.toUpperCase(), item.en, item.ar));
    options.push(SUN_REF.en, SUN_REF.ar, MOON_REF.en, MOON_REF.ar);
    ui.list.innerHTML = [...new Set(options.filter(Boolean))].sort().map((value) => `<option value="${value}">`).join("");
  }

  function findKey(query) {
    const normalized = nText(query);
    if (!normalized) return "";
    if ([SUN_REF.en, SUN_REF.ar, "sun"].map(nText).includes(normalized)) return "sun:sun";
    if ([MOON_REF.en, MOON_REF.ar, "moon"].map(nText).includes(normalized)) return "moon:moon";

    for (const star of STARS) {
      const values = [star.id, star.en, star.ar].filter(Boolean).map(nText);
      if (values.some((value) => value === normalized || value.includes(normalized) || normalized.includes(value))) {
        return `star:${star.id}`;
      }
    }

    for (const id of PIDS) {
      const planet = PLANETS[id];
      const values = [id, planet.en, planet.ar].filter(Boolean).map(nText);
      if (values.some((value) => value === normalized || value.includes(normalized) || normalized.includes(value))) {
        return `planet:${id}`;
      }
    }

    for (const dso of DEEP_SKY) {
      const values = [dso.id, dso.id.toUpperCase(), dso.en, dso.ar].filter(Boolean).map(nText);
      if (values.some((value) => value === normalized || value.includes(normalized) || normalized.includes(value))) {
        return `dso:${dso.id}`;
      }
    }

    return "";
  }

  function dayStart(ms) {
    const date = new Date(ms);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0).getTime();
  }

  function objectAtTime(key, julianDay, snap = skySnapshot(julianDay)) {
    const obj = objByKey(key, julianDay, snap);
    if (!obj) return null;
    const hor = raDec2AltAz(obj.ra, obj.dec, julianDay);
    return { ...obj, ...hor };
  }

  function drawTrack(steps, fn, color, width = 1, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    let open = false;
    for (let i = 0; i <= steps; i += 1) {
      const point = fn(i / steps);
      if (!point) {
        if (open) {
          ctx.stroke();
          open = false;
        }
        continue;
      }
      if (!open) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        open = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
      if (i === steps && open) ctx.stroke();
    }
    ctx.restore();
  }

  function drawGround(base) {
    if (!S.layers.ground) return;
    const segments = [];
    let current = [];
    for (let az = 0; az <= 360; az += 2) {
      const point = proj(0, az * DEG, base);
      if (point) {
        current.push(point);
      } else if (current.length > 1) {
        segments.push(current);
        current = [];
      } else {
        current = [];
      }
    }
    if (current.length > 1) segments.push(current);
    if (!segments.length) return;

    const fill = ctx.createLinearGradient(0, H * 0.55, 0, H);
    fill.addColorStop(0, "rgba(10,18,19,0.08)");
    fill.addColorStop(1, "rgba(7,14,12,0.92)");

    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = "rgba(86, 142, 112, 0.36)";
    ctx.lineWidth = 1.1;
    segments.forEach((segment) => {
      ctx.beginPath();
      ctx.moveTo(segment[0].x, H + 2);
      segment.forEach((point) => ctx.lineTo(point.x, point.y));
      ctx.lineTo(segment[segment.length - 1].x, H + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawSky(julianDay, base, snap = skySnapshot(julianDay)) {
    const sunHor = raDec2AltAz(snap.sun.ra, snap.sun.dec, julianDay);
    const sunAltDeg = sunHor.alt * RAD;

    if (S.arCameraActive) {
      ctx.clearRect(0, 0, W, H);
    } else {
      const gradient = ctx.createLinearGradient(0, 0, 0, H);

      if (!S.layers.atmosphere) {
        gradient.addColorStop(0, "#01040b");
        gradient.addColorStop(1, "#010309");
      } else if (sunAltDeg > 7) {
        gradient.addColorStop(0, "#6794c7");
        gradient.addColorStop(1, "#25466f");
      } else if (sunAltDeg > -8) {
        gradient.addColorStop(0, "#445c86");
        gradient.addColorStop(1, "#131f35");
      } else {
        gradient.addColorStop(0, "#071325");
        gradient.addColorStop(1, "#02070f");
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);

      const nightStrength = S.layers.atmosphere ? clamp((-sunAltDeg + 4) / 20, 0, 1) : 1;
      if (nightStrength > 0.08) {
        if (GALACTIC_SPINE.length) {
          ctx.save();
          const mwAlpha = (0.042 + (deviceCap.isLowEnd ? 0 : 0.02)) * nightStrength;
          for (let i = 0; i < GALACTIC_SPINE.length; i += 1) {
            const gp = GALACTIC_SPINE[i];
            const gHor = raDec2AltAz(gp.raDeg * DEG, gp.decDeg * DEG, julianDay);
            if (gHor.alt < -25 * DEG) continue;
            const pt = proj(gHor.alt, gHor.az, base);
            if (!pt) continue;
            const glowR = clamp((210 / Math.max(18, S.fov)) * 90, 46, 220);
            const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, glowR);
            g.addColorStop(0, `rgba(190, 212, 248, ${mwAlpha})`);
            g.addColorStop(0.55, `rgba(125, 168, 224, ${mwAlpha * 0.45})`);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, glowR, 0, TWO_PI);
            ctx.fill();
          }
          ctx.restore();
        }

        const vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.15, W / 2, H / 2, Math.max(W, H) * 0.74);
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, `rgba(0,0,0,${0.28 * nightStrength})`);
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, W, H);
      }

      if (S.layers.atmosphere) {
        const glow = ctx.createRadialGradient(W / 2, H * 0.78, 0, W / 2, H * 0.78, Math.max(W, H) * 0.9);
        const twilight = clamp((7 - sunAltDeg) / 22, 0, 1);
        glow.addColorStop(0, `rgba(255, 181, 104, ${0.18 * twilight})`);
        glow.addColorStop(0.45, `rgba(83, 156, 255, ${0.08 * twilight})`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        const haze = ctx.createLinearGradient(0, H * 0.38, 0, H);
        const hazeAlpha = clamp(0.05 + Math.max(0, 10 - sunAltDeg) * 0.01, 0.05, 0.22);
        haze.addColorStop(0, "rgba(0,0,0,0)");
        haze.addColorStop(0.6, `rgba(43, 91, 144, ${hazeAlpha * 0.5})`);
        haze.addColorStop(1, `rgba(144, 176, 214, ${hazeAlpha})`);
        ctx.fillStyle = haze;
        ctx.fillRect(0, H * 0.34, W, H * 0.66);

        const moonHor = raDec2AltAz(snap.moon.ra, snap.moon.dec, julianDay);
        const moonPoint = proj(moonHor.alt, moonHor.az, base);
        const moonStrength = clamp((-sunAltDeg + 2) / 18, 0, 1) * clamp((moonHor.alt * RAD + 6) / 55, 0, 1) * snap.moon.illumination;
        if (moonPoint && moonStrength > 0.02) {
          const moonGlow = ctx.createRadialGradient(moonPoint.x, moonPoint.y, 0, moonPoint.x, moonPoint.y, Math.max(W, H) * 0.28);
          moonGlow.addColorStop(0, `rgba(181, 215, 255, ${0.12 * moonStrength})`);
          moonGlow.addColorStop(0.34, `rgba(110, 170, 255, ${0.08 * moonStrength})`);
          moonGlow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = moonGlow;
          ctx.fillRect(0, 0, W, H);
        }
      }

      drawGround(base);
    }

    if (S.layers.grid) {
      [15, 30, 45, 60, 75].forEach((angle) => {
        drawTrack(280, (u) => proj(angle * DEG, u * TWO_PI, base), "rgba(130,181,228,.18)");
      });
      for (let angle = 0; angle < 360; angle += 30) {
        drawTrack(120, (u) => proj((-10 + u * 100) * DEG, angle * DEG, base), "rgba(130,181,228,.18)", 1, [4, 4]);
      }
    }

    if (S.layers.ecliptic) {
      const epsilon = ob(julianDay);
      drawTrack(420, (u) => {
        const eq = e2q(u * TWO_PI, 0, epsilon);
        const hor = raDec2AltAz(eq.ra, eq.dec, julianDay);
        return proj(hor.alt, hor.az, base);
      }, "rgba(255,184,95,.7)", 1.2);
    }

    if (S.layers.horizon) {
      drawTrack(360, (u) => proj(0, u * TWO_PI, base), "rgba(111,192,255,.52)", 1.5);
      ctx.fillStyle = "rgba(220,236,255,.92)";
      ctx.font = "600 12px Cairo, Segoe UI, sans-serif";
      [{ a: 0, t: tx("dirs")[0] }, { a: 90, t: tx("dirs")[1] }, { a: 180, t: tx("dirs")[2] }, { a: 270, t: tx("dirs")[3] }].forEach((direction) => {
        const point = proj(2 * DEG, direction.a * DEG, base);
        if (point) ctx.fillText(direction.t, point.x + 4, point.y - 4);
      });
    }

    return sunAltDeg;
  }

  function drawMoonDisk(x, y, r, illumination, waxing) {
    ctx.save();
    ctx.translate(x, y);
    const base = ctx.createRadialGradient(-r * 0.35, -r * 0.45, 0, 0, 0, r);
    base.addColorStop(0, "rgba(248,250,244,.98)");
    base.addColorStop(0.48, "rgba(178,188,196,.96)");
    base.addColorStop(1, "rgba(74,84,96,.98)");
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.clip();
    ctx.fillStyle = "rgba(70,78,88,.22)";
    [
      [-0.28, -0.22, 0.16],
      [0.18, 0.08, 0.12],
      [-0.05, 0.34, 0.1],
      [0.36, -0.28, 0.08],
      [-0.42, 0.12, 0.07]
    ].forEach(([cx, cy, cr]) => {
      ctx.beginPath();
      ctx.arc(cx * r, cy * r, cr * r, 0, TWO_PI);
      ctx.fill();
    });
    const shift = 2 * r * (1 - clamp(illumination, 0, 1)) * (waxing ? 1 : -1);
    const light = ctx.createRadialGradient(shift - r * 0.22, -r * 0.24, 0, shift, 0, r);
    light.addColorStop(0, "rgba(255,255,250,.96)");
    light.addColorStop(0.7, "rgba(228,234,239,.9)");
    light.addColorStop(1, "rgba(177,187,198,.5)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(shift, 0, r, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.42)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawDeepSkyMarker(point, object) {
    const radius = clamp((6.4 - object.mag * 0.4) * (95 / S.fov), 3.2, 7.2);
    ctx.save();
    ctx.translate(point.x, point.y);
    if (object.subtype === "galaxy") {
      ctx.rotate(Math.PI / 5);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.8);
      glow.addColorStop(0, "rgba(239, 232, 198, 0.72)");
      glow.addColorStop(0.22, "rgba(147, 211, 255, 0.32)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.scale(1.85, 0.58);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.8, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(181, 226, 255, 0.65)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.25, 0, TWO_PI);
      ctx.stroke();
    } else if (object.subtype === "nebula") {
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.7);
      glow.addColorStop(0, "rgba(255, 225, 170, 0.58)");
      glow.addColorStop(0.38, "rgba(148, 197, 255, 0.24)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.7, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 220, 154, 0.72)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(-radius * 0.2, 0, radius * 1.1, 0.2, TWO_PI + 0.2);
      ctx.stroke();
    } else {
      for (let i = 0; i < 7; i += 1) {
        const angle = i * 2.399;
        const rr = radius * (0.2 + (i % 3) * 0.28);
        drawSoftStar(Math.cos(angle) * rr, Math.sin(angle) * rr, radius * 0.28, "#b7e9ff", 0.68, false);
      }
      ctx.strokeStyle = "rgba(170, 228, 255, 0.45)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.45, 0, TWO_PI);
      ctx.stroke();
    }
    ctx.restore();
    return radius;
  }

  function drawSelectedPath(base) {
    if (!S.selected || !S.layers.paths) return;
    const start = dayStart(S.t);
    const step = 10 * 60 * 1000;
    const points = Math.floor((24 * 60) / 10);
    ctx.save();
    ctx.strokeStyle = "rgba(255, 213, 122, 0.72)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([8, 5]);
    let open = false;
    for (let i = 0; i <= points; i += 1) {
      const t = start + i * step;
      const live = objectAtTime(S.selected, jd(t));
      if (!live || live.alt <= 0) {
        if (open) {
          ctx.stroke();
          open = false;
        }
        continue;
      }
      const point = proj(live.alt, live.az, base);
      if (!point) {
        if (open) {
          ctx.stroke();
          open = false;
        }
        continue;
      }
      if (!open) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        open = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    if (open) ctx.stroke();
    ctx.restore();

    const events = eventsForDay(S.selected);
    if (events.mode !== "normal") return;
    [events.rise, events.set].forEach((moment) => {
      const live = objectAtTime(S.selected, jd(moment));
      if (!live) return;
      const point = proj(live.alt, live.az, base);
      if (!point) return;
      ctx.fillStyle = "rgba(255, 220, 142, 0.96)";
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3.3, 0, TWO_PI);
      ctx.fill();
    });
  }

  function drawSelectionHighlight() {
    if (!S.selected) return;
    const hit = hits.find((item) => item.key === S.selected);
    if (!hit) return;
    const pulse = 0.55 + 0.45 * Math.sin(performance.now() / 240);
    const r = hit.radius + 4 + pulse * 5;
    ctx.save();
    ctx.strokeStyle = `rgba(131, 219, 255, ${0.5 + pulse * 0.25})`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, r, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255, 219, 122, 0.78)";
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, hit.radius + 1.5, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawHoverHighlight() {
    if (!S.hoverKey || S.hoverKey === S.selected) return;
    const hit = hits.find((item) => item.key === S.hoverKey);
    if (!hit) return;
    const pulse = 0.35 + 0.25 * Math.sin(performance.now() / 180);
    ctx.save();
    ctx.strokeStyle = `rgba(186, 226, 255, ${0.38 + pulse})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, hit.radius + 3 + pulse * 4, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawObjects(julianDay, base, sunAltDeg, snap = skySnapshot(julianDay)) {
    hits = [];
    const stars = [];
    const alpha = S.layers.atmosphere ? clamp((-sunAltDeg + 3) / 18, 0.05, 1) : 1;

    SYNTHETIC_STARS.forEach((star) => {
      if (star.mag > S.magLimit) return;
      const hor = raDec2AltAz(star.ra, star.dec, julianDay);
      if (hor.alt < -6 * DEG) return;
      const point = proj(hor.alt, hor.az, base);
      if (!point) return;
      const flicker = 0.88 + 0.12 * Math.sin(julianDay * 18 + star.twinkle);
      const fade = clamp((S.magLimit - star.mag + 0.8) / 5.5, 0.08, 1) * alpha * flicker;
      const r = clamp((5.1 - star.mag * 0.72) * (95 / S.fov), 0.45, 1.9);
      const color = starColorFromValue(star.bv, fade);
      if (star.mag < 3.2 && S.fov < 82) {
        drawSoftStar(point.x, point.y, r, color, fade, false);
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(point.x, point.y, r, 0, TWO_PI);
        ctx.fill();
      }
    });

    STARS.forEach((star) => {
      if (star.mag > S.magLimit) return;
      const hor = raDec2AltAz(star.ra * 15 * DEG, star.dec * DEG, julianDay);
      if (hor.alt < -6 * DEG) return;
      const point = proj(hor.alt, hor.az, base);
      if (!point) return;
      stars.push({
        key: `star:${star.id}`,
        kind: "star",
        ref: star,
        ...hor,
        ra: star.ra * 15 * DEG,
        dec: star.dec * DEG,
        mag: star.mag,
        x: point.x,
        y: point.y,
        a: alpha
      });
    });

    if (S.layers.constellations) {
      const byId = new Map(stars.map((star) => [star.ref.id, star]));
      ctx.strokeStyle = "rgba(126,186,243,.38)";
      ctx.lineWidth = 1;
      LINES.forEach(([from, to]) => {
        const a = byId.get(from);
        const b = byId.get(to);
        if (!a || !b) return;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
    }

    if (S.layers.constNames) {
      const visibleById = new Map(stars.map((star) => [star.ref.id, star]));
      CONSTELLATION_LABELS.forEach((label) => {
        const anchor = visibleById.get(label.anchor);
        if (!anchor) return;
        ctx.font = "600 12px Cairo, Segoe UI, sans-serif";
        ctx.fillStyle = "rgba(173, 209, 240, 0.72)";
        ctx.fillText(lang === "en" ? label.en : label.ar, anchor.x + 8, anchor.y + 16);
      });
    }

    if (S.layers.paths) drawSelectedPath(base);

    stars.sort((a, b) => a.mag - b.mag).forEach((star) => {
      const r = clamp((4.8 - star.mag * 0.7) * (95 / S.fov), 1.1, 6.8);
      drawSoftStar(star.x, star.y, r, starColor(star.ref.id, star.a), star.a, star.mag <= 0.9);
      if (S.layers.labels && star.mag <= Math.min(2.6, S.magLimit - 0.1) && star.a > 0.3) {
        ctx.fillStyle = `rgba(214,236,255,${star.a})`;
        ctx.font = "11px Cairo, Segoe UI, sans-serif";
        ctx.fillText(sName(star.ref), star.x + r + 4, star.y - r - 2);
      }
      hits.push({ ...star, radius: Math.max(8, r + 3) });
    });

    if (S.layers.deepSky) {
      DEEP_SKY.forEach((item) => {
        const live = objectAtTime(`dso:${item.id}`, julianDay, snap);
        if (!live || live.alt < -4 * DEG) return;
        const point = proj(live.alt, live.az, base);
        if (!point) return;
        const radius = drawDeepSkyMarker(point, live);
        if (S.layers.labels && item.mag <= S.magLimit + 0.8) {
          ctx.font = "11px Cairo, Segoe UI, sans-serif";
          ctx.fillStyle = "rgba(215, 241, 255, 0.92)";
          ctx.fillText(sName(item), point.x + radius + 4, point.y - radius - 1);
        }
        hits.push({ ...live, x: point.x, y: point.y, radius: Math.max(9, radius + 4) });
      });
    }

    if (S.layers.planets) {
      const sunHor = raDec2AltAz(snap.sun.ra, snap.sun.dec, julianDay);
      const sunPoint = proj(sunHor.alt, sunHor.az, base);
      if (sunPoint && sunHor.alt > -8 * DEG) {
        const r = clamp(9.5 * (95 / S.fov), 5.5, 14);
        drawSunDisk(sunPoint.x, sunPoint.y, r);
        if (S.layers.labels) {
          ctx.font = "600 12px Cairo, Segoe UI, sans-serif";
          ctx.fillStyle = "rgba(255,238,180,.96)";
          ctx.fillText(sName(SUN_REF), sunPoint.x + r + 4, sunPoint.y - r - 2);
        }
        hits.push({
          key: "sun:sun",
          kind: "sun",
          ref: SUN_REF,
          x: sunPoint.x,
          y: sunPoint.y,
          alt: sunHor.alt,
          altTrue: sunHor.altTrue,
          az: sunHor.az,
          ra: snap.sun.ra,
          dec: snap.sun.dec,
          mag: snap.sun.mag,
          dist: snap.sun.dist,
          radius: Math.max(10, r + 4)
        });
      }

      const moonHor = raDec2AltAz(snap.moon.ra, snap.moon.dec, julianDay);
      const moonPoint = proj(moonHor.alt, moonHor.az, base);
      if (moonPoint && moonHor.alt > -10 * DEG) {
        const r = clamp((7.2 - snap.moon.mag * 0.06) * (95 / S.fov), 3.5, 11.5);
        const moonHalo = ctx.createRadialGradient(moonPoint.x, moonPoint.y, 0, moonPoint.x, moonPoint.y, r * 4.6);
        moonHalo.addColorStop(0, `rgba(220,236,255,${0.18 * snap.moon.illumination})`);
        moonHalo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = moonHalo;
        ctx.beginPath();
        ctx.arc(moonPoint.x, moonPoint.y, r * 4.6, 0, TWO_PI);
        ctx.fill();
        const moonTextured = drawTexturedSphere(moonPoint.x, moonPoint.y, r, textureImages.moon, "#d9dde2", {
          phase: clamp(0.42 + snap.moon.illumination * 0.58, 0.42, 1),
          spin: julianDay * 0.036,
          tilt: -0.25
        });
        if (!moonTextured) drawMoonDisk(moonPoint.x, moonPoint.y, r, snap.moon.illumination, snap.moon.waxing);
        if (S.layers.labels) {
          ctx.font = "11px Cairo, Segoe UI, sans-serif";
          ctx.fillStyle = "rgba(236,247,255,.95)";
          ctx.fillText(sName(MOON_REF), moonPoint.x + r + 3, moonPoint.y - r - 1);
        }
        hits.push({
          key: "moon:moon",
          kind: "moon",
          ref: MOON_REF,
          x: moonPoint.x,
          y: moonPoint.y,
          alt: moonHor.alt,
          altTrue: moonHor.altTrue,
          az: moonHor.az,
          ra: snap.moon.ra,
          dec: snap.moon.dec,
          mag: snap.moon.mag,
          illumination: snap.moon.illumination,
          waxing: snap.moon.waxing,
          distKm: snap.moon.distKm,
          radius: Math.max(9, r + 4)
        });
      }

      PIDS.forEach((id) => {
        const planet = snap.planets[id];
        const hor = raDec2AltAz(planet.ra, planet.dec, julianDay);
        if (hor.alt < -8 * DEG) return;
        const point = proj(hor.alt, hor.az, base);
        if (!point) return;
        const r = clamp((5.2 - planet.mag * 0.35) * (95 / S.fov), 2.4, 7.2);
        const planetHalo = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, r * 3.2);
        planetHalo.addColorStop(0, `${PLANETS[id].color}44`);
        planetHalo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = planetHalo;
        ctx.beginPath();
        ctx.arc(point.x, point.y, r * 3.2, 0, TWO_PI);
        ctx.fill();
        if (id === "saturn") {
          ctx.save();
          ctx.strokeStyle = "rgba(255, 232, 178, .7)";
          ctx.lineWidth = Math.max(1, r * 0.22);
          ctx.beginPath();
          ctx.ellipse(point.x, point.y, r * 1.85, r * 0.58, -0.35, 0, TWO_PI);
          ctx.stroke();
          ctx.restore();
        }
        drawTexturedSphere(point.x, point.y, r, textureImages[id], PLANETS[id].color, {
          phase: id === "venus" || id === "mercury" ? 0.64 : 0.88,
          spin: julianDay / Math.max(0.8, PLANETS[id].p) * 35 + PLANETS[id].L0 / 360,
          tilt: id === "saturn" ? -0.35 : -0.45,
          banded: id === "jupiter"
        });
        if (S.layers.labels) {
          ctx.font = "11px Cairo, Segoe UI, sans-serif";
          ctx.fillStyle = "rgba(231,241,255,.95)";
          ctx.fillText(sName(PLANETS[id]), point.x + r + 3, point.y - r - 1);
        }
        hits.push({
          key: `planet:${id}`,
          kind: "planet",
          ref: PLANETS[id],
          x: point.x,
          y: point.y,
          alt: hor.alt,
          altTrue: hor.altTrue,
          az: hor.az,
          ra: planet.ra,
          dec: planet.dec,
          mag: planet.mag,
          dist: planet.dist,
          radius: Math.max(8, r + 4)
        });
      });
    }

    drawHoverHighlight();
    drawSelectionHighlight();
  }

  function eventLimit(key) {
    if (key.startsWith("sun:")) return -0.833;
    if (key.startsWith("moon:")) return 0.125;
    return -0.566;
  }

  function dayKey(ms) {
    const date = new Date(ms);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  }

  function eventsForDay(key) {
    const cacheKey = `${key}|${dayKey(S.t)}|${S.lat.toFixed(3)}|${S.lon.toFixed(3)}`;
    if (eventCache.has(cacheKey)) return eventCache.get(cacheKey);

    const start = dayStart(S.t);
    const step = 5 * 60 * 1000;
    const horizonLimit = eventLimit(key);
    let rise = null;
    let set = null;
    let transit = null;
    let prev = null;
    let maxAltitude = -1e9;

    for (let i = 0; i <= (24 * 60) / 5; i += 1) {
      const t = start + i * step;
      const obj = objByKey(key, jd(t));
      if (!obj) continue;
      const hor = raDec2AltAz(obj.ra, obj.dec, jd(t));
      const value = hor.alt * RAD - horizonLimit;
      if (value > maxAltitude) {
        maxAltitude = value;
        transit = t;
      }
      if (prev) {
        if (prev.value < 0 && value >= 0 && rise === null) {
          rise = prev.time + (t - prev.time) * (prev.value / (prev.value - value));
        }
        if (prev.value >= 0 && value < 0 && set === null) {
          set = prev.time + (t - prev.time) * (prev.value / (prev.value - value));
        }
      }
      prev = { time: t, value };
    }

    const mode = rise === null && set === null ? (maxAltitude < 0 ? "down" : "up") : "normal";
    const result = { rise, set, transit, mode };
    eventCache.set(cacheKey, result);
    if (eventCache.size > 400) eventCache.delete(eventCache.keys().next().value);
    return result;
  }

  function updateSelectionBadge(julianDay = jd(S.t), snap = skySnapshot(julianDay)) {
    if (!S.selected) {
      ui.selectedBadge.textContent = tx("selectedBadgeDefault", "No selected object");
      return;
    }
    const live = objectAtTime(S.selected, julianDay, snap);
    if (!live) {
      ui.selectedBadge.textContent = tx("selectedBadgeDefault", "No selected object");
      return;
    }
    ui.selectedBadge.textContent = `${kindLabel(live)}: ${sName(live.ref)}\nALT ${live.alt * RAD >= 0 ? "+" : ""}${(live.alt * RAD).toFixed(1)}° | AZ ${(live.az * RAD).toFixed(1)}° | ${tx("magWord", "Mag")} ${live.mag.toFixed(1)}`;
  }

  function updateInfo(julianDay = jd(S.t), snap = skySnapshot(julianDay)) {
    updateSelectionBadge(julianDay, snap);
    if (!S.selected) {
      setInfo(tx("defaultInfo", ""));
      updateObjectCard(null);
      return;
    }

    let obj = hits.find((hit) => hit.key === S.selected);
    if (!obj) {
      obj = objectAtTime(S.selected, julianDay, snap);
      if (!obj) {
        setInfo(tx("defaultInfo", ""));
        updateObjectCard(null);
        return;
      }
    }

    const visibility = obj.alt * RAD >= 0 ? tx("above", "Above horizon") : tx("below", "Below horizon");
    const events = eventsForDay(obj.key);
    const riseText = events.mode === "up" ? tx("alwaysUp", "Above horizon all day") : events.mode === "down" ? tx("alwaysDown", "Below horizon all day") : clock(events.rise);
    const setText = events.mode === "up" ? tx("alwaysUp", "Above horizon all day") : events.mode === "down" ? tx("alwaysDown", "Below horizon all day") : clock(events.set);

    let text = `${kindLabel(obj)}: ${sName(obj.ref)}\nRA: ${hms(obj.ra)} | DEC: ${dms(obj.dec * RAD)}\nALT: ${(obj.alt * RAD).toFixed(2)}° (true ${(obj.altTrue * RAD).toFixed(2)}°) | AZ: ${(obj.az * RAD).toFixed(2)}°\n${tx("magWord", "Mag")}: ${obj.mag.toFixed(2)} | ${visibility}\n${tx("rise", "Rise")}: ${riseText} | ${tx("transit", "Transit")}: ${clock(events.transit)} | ${tx("set", "Set")}: ${setText}`;

    if (obj.kind === "planet" || obj.kind === "sun") {
      text += `\n${tx("distAu", "Distance")}: ${(obj.dist || 0).toFixed(3)} AU`;
    }
    if (obj.kind === "moon") {
      text += `\n${tx("phase", "Phase")}: ${Math.round((obj.illumination || 0) * 100)}% (${obj.waxing ? tx("waxing", "Waxing") : tx("waning", "Waning")})\n${tx("distKm", "Distance")}: ${Math.round(obj.distKm || 0).toLocaleString(lang === "en" ? "en-US" : "ar-DZ")} km`;
    }
    if (obj.kind === "dso") {
      text += `\n${tx("deepSky", "Deep Sky")}: ${dsoTypeLabel(obj.subtype)}`;
    }
    if (S.track) {
      text += `\n${tx("trackWord", "Tracking")}: ${tx("on", "On")}`;
    }

    setInfo(text);
    updateObjectCard(obj);
  }

  function setActiveTab(tab) {
    S.activeTab = tab;
    if (eventsUi.obsTabs) {
      eventsUi.obsTabs.querySelectorAll(".obs-tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });
    }
    const panes = {
      events: eventsUi.tabEvents,
      tonight: eventsUi.tabTonight,
      controls: eventsUi.tabControls
    };
    Object.entries(panes).forEach(([key, pane]) => {
      if (!pane) return;
      const isMatch = key === tab;
      pane.classList.toggle("active", isMatch);
      pane.hidden = !isMatch;
    });
    if (tab === "events") refreshEventsFeed(false);
    if (tab === "tonight") updateTonightPanel(true);
  }

  function jumpToEvening(dayOffset = 0) {
    const d = new Date(Date.now());
    d.setHours(21, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    S.t = d.getTime();
    S.now = false;
    S.play = false;
    clearActiveEventBanner(false);
    syncUi();
    syncDateInput();
    refreshSkyConditionUi();
    refreshEventsFeed(true);
    render();
  }

  function formatEventDateTime(ms) {
    try {
      return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ar-DZ", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(ms));
    } catch {
      return localClock(ms);
    }
  }

  function formatCountdown(ev) {
    if (ev.activeWindowMs && S.t >= ev.activeWindowMs[0] && S.t <= ev.activeWindowMs[1]) {
      return { text: tx("activeNowLabel", "Active Now"), cls: "is-now" };
    }
    const diff = ev.timeMs - S.t;
    if (diff <= 0) {
      return { text: tx("passedRecentlyLabel", "Recent"), cls: "is-soon" };
    }
    const totalMins = Math.round(diff / 60000);
    const days = Math.floor(totalMins / 1440);
    const hours = Math.floor((totalMins % 1440) / 60);
    const mins = totalMins % 60;
    let text;
    if (lang === "en") {
      if (days > 0) text = `In ${days}d ${hours}h`;
      else if (hours > 0) text = `In ${hours}h ${mins}m`;
      else text = `In ${mins}m`;
    } else {
      if (days > 0) text = `بعد ${days} ي و${hours} س`;
      else if (hours > 0) text = `بعد ${hours} س و${mins} د`;
      else text = `خلال ${mins} د`;
    }
    return { text, cls: diff <= 7 * 86400000 ? "is-soon" : "is-upcoming" };
  }

  function refreshSkyConditionUi() {
    if (!window.ADZAstroEvents || !eventsUi.skyStatePill) return;
    const secBucket = `${Math.floor(S.t / 1000)}|${S.lat.toFixed(2)}|${S.lon.toFixed(2)}|${lang}`;
    if (secBucket === skyCondSig) return;
    skyCondSig = secBucket;

    const cond = window.ADZAstroEvents.computeSkyConditions(S.t, { jd, skySnapshot, raDec2AltAz }, lang);
    eventsUi.skyStatePill.textContent = cond.skyState;
    eventsUi.skyStatePill.classList.remove("tone-day", "tone-twilight", "tone-prime");
    eventsUi.skyStatePill.classList.add(`tone-${cond.tone}`);
    if (eventsUi.skyQualityText) eventsUi.skyQualityText.textContent = cond.quality;
    if (eventsUi.skyClockText) eventsUi.skyClockText.textContent = formatEventDateTime(S.t);
    if (eventsUi.skyMoonText) {
      const mPrefix = lang === "en" ? "Moon" : "القمر";
      eventsUi.skyMoonText.textContent = `${mPrefix}: ${cond.moonIllum}%`;
    }
  }

  function filterEventsList(list) {
    if (S.eventFilter === "all") return list;
    if (S.eventFilter === "soon") {
      return list.filter((ev) => (
        (ev.activeWindowMs && S.t >= ev.activeWindowMs[0] && S.t <= ev.activeWindowMs[1])
        || (ev.timeMs >= S.t - 86400000 && ev.timeMs <= S.t + 14 * 86400000)
      ));
    }
    if (S.eventFilter === "conjunction") return list.filter((ev) => ev.category === "conjunction");
    if (S.eventFilter === "meteor_eclipse") return list.filter((ev) => ev.category === "meteor" || ev.category === "eclipse");
    if (S.eventFilter === "moon") return list.filter((ev) => ev.category === "moon" || ev.category === "season");
    return list;
  }

  function updateActiveEventBanner() {
    if (!eventsUi.activeEventBanner) return;
    const ev = S.activeObservedEvent;
    if (!ev) {
      eventsUi.activeEventBanner.hidden = true;
      eventsUi.activeEventBanner.classList.remove("visible");
      return;
    }
    const title = `${ev.icon || "✨"} ${lang === "en" ? ev.enTitle : ev.arTitle}`;
    const sub = lang === "en" ? ev.subtitleEn : ev.subtitleAr;
    const when = formatEventDateTime(ev.viewMs || ev.timeMs);
    if (eventsUi.activeEventTitle) eventsUi.activeEventTitle.textContent = title;
    if (eventsUi.activeEventMeta) eventsUi.activeEventMeta.textContent = `${when} • ${sub}`;
    eventsUi.activeEventBanner.hidden = false;
    eventsUi.activeEventBanner.classList.add("visible");
  }

  function clearActiveEventBanner(resetTime = false) {
    S.activeObservedEvent = null;
    updateActiveEventBanner();
    if (resetTime) jumpToNow();
  }

  function downloadEventIcs(ev) {
    if (!ev || typeof Blob === "undefined") return;
    const pad2 = (n) => String(n).padStart(2, "0");
    const fmtUtc = (ms) => {
      const d = new Date(ms);
      return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
    };
    const startMs = ev.viewMs || ev.timeMs;
    const endMs = startMs + 3600000;
    const title = (lang === "en" ? ev.enTitle : ev.arTitle).replace(/[\r\n]+/g, " ");
    const desc = `${lang === "en" ? ev.subtitleEn : ev.subtitleAr} — ${lang === "en" ? ev.tipEn : ev.tipAr}`.replace(/[\r\n]+/g, " ");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Astronomy DZ//Live Observatory//AR",
      "BEGIN:VEVENT",
      `UID:${ev.id}@astronomydz.app`,
      `DTSTAMP:${fmtUtc(Date.now())}`,
      `DTSTART:${fmtUtc(startMs)}`,
      `DTEND:${fmtUtc(endMs)}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      `LOCATION:${S.lat.toFixed(4)}, ${S.lon.toFixed(4)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${ev.id}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function observeEventInSky(ev) {
    if (!ev) return;
    S.activeObservedEvent = ev;
    S.t = ev.viewMs || ev.timeMs;
    S.now = false;
    S.play = false;

    const julianDay = jd(S.t);
    if (ev.targetKey && objByKey(ev.targetKey, julianDay)) {
      centerOn(ev.targetKey, true);
      S.layers.paths = ev.category === "conjunction" || ev.category === "eclipse";
      if (ev.category === "eclipse") S.fov = 38;
      else if (ev.category === "conjunction") S.fov = 54;
      else S.fov = 76;
    } else if (ev.radiant) {
      S.selected = "";
      S.track = false;
      const radHor = raDec2AltAz(ev.radiant.ra, ev.radiant.dec, julianDay);
      S.az = nDeg(radHor.az * RAD);
      S.alt = clamp(radHor.alt * RAD, 12, 80);
      S.fov = 104;
      updateSelectionBadge();
      updateObjectCard(null);
    }

    const title = lang === "en" ? ev.enTitle : ev.arTitle;
    const msg = tt().eventObservedStatus || ((name) => `Status: observing ${name}`);
    setStatus(msg(title));

    if (S.inputMode === "touch" || window.innerWidth <= 920) {
      S.panelOpen = false;
      updatePanelState();
      updateInteractionCopy();
    }

    updateActiveEventBanner();
    syncUi();
    syncDateInput();
    refreshSkyConditionUi();
    render();
  }

  function refreshEventsFeed(force = false) {
    if (!window.ADZAstroEvents || !eventsUi.eventsFeed) return;
    const anchorBucket = Math.floor(S.t / (6 * 3600000));
    const computeSig = `${anchorBucket}|${S.lat.toFixed(2)}|${S.lon.toFixed(2)}|${lang}`;
    if (force || computeSig !== cachedEventsSig) {
      cachedEventsSig = computeSig;
      cachedEventsList = window.ADZAstroEvents.computeEvents(
        S.t,
        { jd, skySnapshot, raDec2AltAz, objByKey, PLANETS },
        lang
      );
    }

    const minBucket = Math.floor(S.t / 60000);
    const activeId = S.activeObservedEvent ? S.activeObservedEvent.id : "";
    const renderSig = `${computeSig}|${S.eventFilter}|${minBucket}|${activeId}`;
    if (!force && renderSig === eventsRenderSig) return;
    eventsRenderSig = renderSig;

    const filtered = filterEventsList(cachedEventsList);
    if (eventsUi.eventsCountMeta) {
      const fn = tt().eventsCountText || ((n) => `${n} events`);
      eventsUi.eventsCountMeta.textContent = fn(filtered.length);
    }
    if (eventsUi.eventsLocMeta) {
      eventsUi.eventsLocMeta.textContent = `${S.lat.toFixed(2)}°, ${S.lon.toFixed(2)}°`;
    }

    eventsUi.eventsFeed.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "tiny-note";
      empty.textContent = tx("noEventsFiltered", "No events found.");
      eventsUi.eventsFeed.appendChild(empty);
      return;
    }

    const equipLabels = tt().equipLabels || {};
    const observeLabel = tx("observeBtnLabel", "Observe in Sky Dome");
    const icsLabel = tx("icsBtnLabel", "📅 Calendar");
    const frag = document.createDocumentFragment();

    filtered.forEach((ev) => {
      const card = document.createElement("article");
      card.className = `event-card${S.activeObservedEvent && S.activeObservedEvent.id === ev.id ? " is-active-event" : ""}`;
      card.dataset.cat = ev.category;

      const head = document.createElement("div");
      head.className = "event-card-top";

      const titleWrap = document.createElement("div");
      titleWrap.className = "event-card-title";
      titleWrap.textContent = `${ev.icon || "✨"} ${lang === "en" ? ev.enTitle : ev.arTitle}`;

      const cd = formatCountdown(ev);
      const badge = document.createElement("span");
      badge.className = `event-status-badge ${cd.cls}`;
      badge.textContent = cd.text;

      head.append(titleWrap, badge);

      const sub = document.createElement("div");
      sub.className = "event-sub";
      sub.textContent = lang === "en" ? ev.subtitleEn : ev.subtitleAr;

      const metaRow = document.createElement("div");
      metaRow.className = "event-datetime-row";

      const timeChip = document.createElement("span");
      timeChip.className = "";
      timeChip.textContent = `🕒 ${formatEventDateTime(ev.timeMs)}`;
      metaRow.appendChild(timeChip);

      if (Number.isFinite(ev.altDeg) && Number.isFinite(ev.azDeg)) {
        const dirName = window.ADZAstroEvents.compassDirection(ev.azDeg, lang);
        const dirChip = document.createElement("span");
        dirChip.className = "";
        const visStr = ev.altDeg >= 0
          ? `${tx("horizonUpText", "Up")} ${Math.round(ev.altDeg)}° (${dirName})`
          : `${tx("horizonDownText", "Low")} (${dirName})`;
        dirChip.textContent = `🧭 ${visStr}`;
        metaRow.appendChild(dirChip);
      }

      if (ev.equipment && equipLabels[ev.equipment]) {
        const eqChip = document.createElement("span");
        eqChip.className = "event-equip-tag";
        eqChip.textContent = `🔭 ${equipLabels[ev.equipment]}`;
        metaRow.appendChild(eqChip);
      }

      const tip = document.createElement("div");
      tip.className = "event-tip";
      tip.textContent = lang === "en" ? ev.tipEn : ev.tipAr;

      const footer = document.createElement("div");
      footer.className = "event-actions";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "event-observe-btn";
      btn.textContent = observeLabel;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        observeEventInSky(ev);
      });
      const icsBtn = document.createElement("button");
      icsBtn.type = "button";
      icsBtn.className = "event-ics-btn";
      icsBtn.textContent = icsLabel;
      icsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        downloadEventIcs(ev);
      });
      const orbitBtn = document.createElement("button");
      orbitBtn.type = "button";
      orbitBtn.className = "event-ics-btn";
      orbitBtn.textContent = lang === "en" ? "🪐 3D Orbit" : "🪐 بالمدار 3D";
      orbitBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const rawTarget = String(ev.targetKey || "earth").split(":")[1] || "earth";
        const orbitId = PLANETS[rawTarget] || rawTarget === "moon" || rawTarget === "sun" ? rawTarget : "earth";
        const evIso = new Date(ev.timeMs || S.t).toISOString();
        window.location.href = `./orbit.html?focus=${encodeURIComponent(orbitId)}&time=${encodeURIComponent(evIso)}`;
      });
      footer.append(icsBtn, orbitBtn, btn);

      card.addEventListener("click", () => observeEventInSky(ev));
      card.append(head, sub, metaRow, tip, footer);
      frag.appendChild(card);
    });

    eventsUi.eventsFeed.appendChild(frag);
  }

  function drawActiveEventOverlay(julianDay, base) {
    const ev = S.activeObservedEvent;
    if (!ev || !ev.radiant) return;
    const radHor = raDec2AltAz(ev.radiant.ra, ev.radiant.dec, julianDay);
    const pt = proj(radHor.alt, radHor.az, base);
    if (!pt) return;

    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.004);
    ctx.strokeStyle = `rgba(99, 230, 216, ${(0.55 + 0.35 * pulse).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 16 + pulse * 4, 0, TWO_PI);
    ctx.stroke();

    for (let i = 0; i < 4; i += 1) {
      const ang = (i * Math.PI * 0.52) + 0.4;
      const r1 = 24;
      const r2 = 52 + (i % 2) * 18;
      ctx.strokeStyle = "rgba(255, 219, 138, 0.55)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pt.x + Math.cos(ang) * r1, pt.y + Math.sin(ang) * r1);
      ctx.lineTo(pt.x + Math.cos(ang) * r2, pt.y + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = "#ffe5a3";
    ctx.font = 'bold 12px "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = "center";
    const label = lang === "en" ? ev.radiant.en : ev.radiant.ar;
    ctx.fillText(`☄️ ${label}`, pt.x, pt.y - 26);
    ctx.restore();
  }

  function drawHud(julianDay) {
    ui.hudL.textContent = `${tx("localTime", "Local")}: ${localClock(S.t)}\n${tx("utcTime", "UTC")}: ${new Date(S.t).toISOString().replace("T", " ").slice(0, 19)}\n${tx("lstTime", "LST")}: ${hms(lst(julianDay))}`;
    ui.hudR.textContent = `AZ: ${S.az.toFixed(1)}°\nALT: ${S.alt.toFixed(1)}° | FOV: ${S.fov.toFixed(0)}°\n${tx("magWord", "Mag")} ≤ ${S.magLimit.toFixed(1)} | ${tx("speedWord", "Speed")}: x${Math.round(S.speed)}\n${tx("trackWord", "Tracking")}: ${S.track ? tx("on", "On") : tx("off", "Off")}`;
  }

  function resize() {
    const rect = ui.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (ui.canvas.width !== width || ui.canvas.height !== height) {
      ui.canvas.width = width;
      ui.canvas.height = height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    W = rect.width;
    H = rect.height;
  }

  function centerOn(key, silent = false) {
    const live = objectAtTime(key, jd(S.t), skySnapshot(jd(S.t)));
    if (!live) return false;
    S.az = nDeg(live.az * RAD);
    S.alt = clamp(live.alt * RAD, -82, 86);
    S.selected = key;
    if (!silent) {
      const message = tt().tracking || ((name) => `Status: tracking ${name}`);
      setStatus(message(sName(live.ref)));
    }
    return true;
  }

  function clearSelection() {
    S.selected = "";
    S.track = false;
    setStatus(tx("selectionCleared", ""));
    syncUi();
    updateSelectionBadge();
    setInfo(tx("defaultInfo", ""));
    updateObjectCard(null);
  }

  function toggleTrackSelected() {
    if (!S.selected) {
      setStatus(tx("noSelectionStatus", ""));
      return;
    }
    S.track = !S.track;
    if (S.track) {
      centerOn(S.selected, true);
      const live = objectAtTime(S.selected, jd(S.t), skySnapshot(jd(S.t)));
      const message = tt().trackOn || ((name) => `Status: tracking enabled for ${name}`);
      if (live) setStatus(message(sName(live.ref)));
    } else {
      setStatus(tx("trackOff", ""));
    }
    syncUi();
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await ui.skyWrap.requestFullscreen();
      }
    } catch (error) {
      // Ignore fullscreen errors and keep the observatory usable.
    } finally {
      syncUi();
    }
  }

  function render() {
    resize();
    applyInputMode();
    const julianDay = jd(S.t);
    const snap = skySnapshot(julianDay);
    if (S.track && S.selected) {
      centerOn(S.selected, true);
    }
    const base = basis();
    const sunAltDeg = drawSky(julianDay, base, snap);
    drawObjects(julianDay, base, sunAltDeg, snap);
    drawActiveEventOverlay(julianDay, base);
    updateInfo(julianDay, snap);
    updateTonightPanel();
    drawHud(julianDay);
    updateHoverCard(julianDay, snap);
  }

  function bind() {
    ui.applyPreset.addEventListener("click", () => {
      const preset = LOCATION_PRESETS.find((item) => item.id === ui.locationPreset.value);
      if (!preset) return;
      S.lat = preset.lat;
      S.lon = preset.lon;
      eventCache.clear();
      syncUi();
      refreshSkyConditionUi();
      refreshEventsFeed(true);
      const message = tt().presetOk || ((name) => `Status: preset applied: ${name}`);
      setStatus(message(presetName(preset)));
    });

    ui.applyLoc.addEventListener("click", () => {
      const lat = Number(ui.lat.value);
      const lon = Number(ui.lon.value);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      S.lat = clamp(lat, -90, 90);
      S.lon = clamp(lon, -180, 180);
      eventCache.clear();
      syncUi();
      refreshSkyConditionUi();
      refreshEventsFeed(true);
      setStatus(tx("locOk", ""));
    });

    ui.geo.addEventListener("click", () => {
      if (!navigator.geolocation) {
        setStatus(tx("locFail", ""));
        return;
      }
      navigator.geolocation.getCurrentPosition((position) => {
        S.lat = clamp(position.coords.latitude, -90, 90);
        S.lon = clamp(position.coords.longitude, -180, 180);
        eventCache.clear();
        syncUi();
        refreshSkyConditionUi();
        refreshEventsFeed(true);
        setStatus(tx("locOk", ""));
      }, () => {
        setStatus(tx("locFail", ""));
      }, { enableHighAccuracy: true, timeout: 8000 });
    });

    ui.dt.addEventListener("change", () => {
      if (!ui.dt.value) return;
      const date = new Date(ui.dt.value);
      if (Number.isNaN(date.getTime())) return;
      S.t = date.getTime();
      S.now = false;
      S.play = false;
      clearActiveEventBanner(false);
      syncUi();
      refreshSkyConditionUi();
      refreshEventsFeed(true);
    });

    ui.now.addEventListener("click", () => {
      clearActiveEventBanner(false);
      jumpToNow();
      refreshSkyConditionUi();
      refreshEventsFeed(true);
    });

    if (eventsUi.obsTabs) {
      eventsUi.obsTabs.querySelectorAll(".obs-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          setActiveTab(btn.dataset.tab || "events");
        });
      });
    }

    if (eventsUi.eventFilterRow) {
      eventsUi.eventFilterRow.querySelectorAll(".event-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          S.eventFilter = btn.dataset.filter || "all";
          eventsUi.eventFilterRow.querySelectorAll(".event-filter-btn").forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
          refreshEventsFeed(true);
        });
      });
    }

    if (eventsUi.tonight21Btn) {
      eventsUi.tonight21Btn.addEventListener("click", () => jumpToEvening(0));
    }
    if (eventsUi.tomorrow21Btn) {
      eventsUi.tomorrow21Btn.addEventListener("click", () => jumpToEvening(1));
    }
    if (eventsUi.activeEventNowBtn) {
      eventsUi.activeEventNowBtn.addEventListener("click", () => {
        clearActiveEventBanner(true);
        refreshSkyConditionUi();
        refreshEventsFeed(true);
      });
    }
    if (eventsUi.activeEventCloseBtn) {
      eventsUi.activeEventCloseBtn.addEventListener("click", () => clearActiveEventBanner(false));
    }
    if (eventsUi.mobTabEventsBtn) {
      eventsUi.mobTabEventsBtn.addEventListener("click", () => {
        S.panelOpen = true;
        setActiveTab("events");
        updatePanelState();
        updateInteractionCopy();
      });
    }
    if (eventsUi.mobTabSkyBtn) {
      eventsUi.mobTabSkyBtn.addEventListener("click", () => {
        S.panelOpen = false;
        updatePanelState();
        updateInteractionCopy();
      });
    }

    ui.play.addEventListener("click", () => {
      togglePlayTime();
    });

    ui.speed.addEventListener("input", () => {
      S.speed = clamp(Number(ui.speed.value) || 60, 1, 86400);
      ui.speedText.textContent = `x${Math.round(S.speed)}`;
      syncUi();
    });

    speedPresetButtons.forEach((button) => {
      button.addEventListener("click", () => {
        S.speed = Number(button.dataset.speed) || 60;
        syncUi();
      });
    });

    timeStepButtons.forEach((button) => {
      button.addEventListener("click", () => {
        stepTime(Number(button.dataset.step) || 0);
      });
    });

    ui.fov.addEventListener("input", () => {
      S.fov = clamp(Number(ui.fov.value) || 90, 10, 120);
      ui.fovText.textContent = `${Math.round(S.fov)}°`;
    });

    ui.magLimit.addEventListener("input", () => {
      S.magLimit = clamp(Number(ui.magLimit.value) || 5.6, 1.5, 6.5);
      ui.magLimitText.textContent = S.magLimit.toFixed(1);
    });

    ui.reset.addEventListener("click", () => {
      S.track = false;
      S.az = 0;
      S.alt = 35;
      S.fov = 90;
      syncUi();
    });

    ui.fullscreen.addEventListener("click", () => {
      toggleFullscreen();
    });

    document.addEventListener("fullscreenchange", syncUi);
    ui.panelToggle.addEventListener("click", () => {
      S.panelOpen = !S.panelOpen;
      updatePanelState();
      updateInteractionCopy();
    });

    ui.layerRealistic.addEventListener("click", () => applyLayerMode("realistic"));
    ui.layerLearning.addEventListener("click", () => applyLayerMode("learning"));
    ui.layerClean.addEventListener("click", () => applyLayerMode("clean"));

    ui.atmosphere.addEventListener("change", () => { S.layers.atmosphere = ui.atmosphere.checked; });
    ui.ground.addEventListener("change", () => { S.layers.ground = ui.ground.checked; });
    ui.horizon.addEventListener("change", () => { S.layers.horizon = ui.horizon.checked; });
    ui.grid.addEventListener("change", () => { S.layers.grid = ui.grid.checked; });
    ui.ecliptic.addEventListener("change", () => { S.layers.ecliptic = ui.ecliptic.checked; });
    ui.constellations.addEventListener("change", () => { S.layers.constellations = ui.constellations.checked; });
    ui.constNames.addEventListener("change", () => { S.layers.constNames = ui.constNames.checked; });
    ui.planets.addEventListener("change", () => { S.layers.planets = ui.planets.checked; });
    ui.deepSky.addEventListener("change", () => { S.layers.deepSky = ui.deepSky.checked; });
    ui.labels.addEventListener("change", () => { S.layers.labels = ui.labels.checked; });
    ui.paths.addEventListener("change", () => { S.layers.paths = ui.paths.checked; });

    ui.goto.addEventListener("click", () => {
      const key = findKey(ui.search.value);
      if (!key) {
        setStatus(tx("notFound", ""));
        return;
      }
      centerOn(key);
      syncUi();
    });

    ui.search.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      ui.goto.click();
    });

    ui.centerSelected.addEventListener("click", () => {
      if (!S.selected) {
        setStatus(tx("noSelectionStatus", ""));
        return;
      }
      centerOn(S.selected);
      syncUi();
    });

    ui.track.addEventListener("click", () => {
      toggleTrackSelected();
    });

    ui.clearSelection.addEventListener("click", () => {
      clearSelection();
    });

    ui.objectClose.addEventListener("click", () => {
      clearSelection();
    });

    ui.objectGoto.addEventListener("click", () => {
      if (!S.selected) {
        setStatus(tx("noSelectionStatus", ""));
        return;
      }
      centerOn(S.selected);
      syncUi();
    });

    ui.objectTrack.addEventListener("click", () => {
      toggleTrackSelected();
    });

    ui.objectShare.addEventListener("click", async () => {
      if (!S.selected) {
        setStatus(tx("noSelectionStatus", ""));
        return;
      }
      const url = new URL(window.location.href);
      url.searchParams.set("target", S.selected);
      url.searchParams.set("time", new Date(S.t).toISOString());
      url.searchParams.set("lat", S.lat.toFixed(4));
      url.searchParams.set("lon", S.lon.toFixed(4));
      try {
        await navigator.clipboard.writeText(url.toString());
        setStatus(tx("objectShareOk", ""));
      } catch {
        setStatus(tx("objectShareFail", ""));
      }
    });

    ui.quickTargets.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-key]");
      if (!button) return;
      centerOn(button.dataset.key);
      syncUi();
    });

    ui.tonightList.addEventListener("click", (event) => {
      const goButton = event.target.closest("button[data-tonight-go]");
      const trackButton = event.target.closest("button[data-tonight-track]");
      const key = (goButton && goButton.dataset.tonightGo) || (trackButton && trackButton.dataset.tonightTrack) || "";
      if (!key) return;
      if (!centerOn(key)) return;
      if (trackButton) S.track = true;
      S.layers.paths = true;
      syncUi();
    });

    bindHoldButton(ui.mobileLeft, () => panView(3.4, 0));
    bindHoldButton(ui.mobileRight, () => panView(-3.4, 0));
    bindHoldButton(ui.mobileUp, () => panView(0, 2.6));
    bindHoldButton(ui.mobileDown, () => panView(0, -2.6));
    bindHoldButton(ui.mobileZoomIn, () => zoomView(-2.2));
    bindHoldButton(ui.mobileZoomOut, () => zoomView(2.2));
    bindHoldButton(ui.mobileSlower, () => {
      S.speed = clamp(Math.max(1, Math.round(S.speed / 2)), 1, 86400);
      syncUi();
    });
    bindHoldButton(ui.mobileFaster, () => {
      S.speed = clamp(Math.max(1, Math.round(S.speed * 2)), 1, 86400);
      syncUi();
    });

    ui.mobileCenter.addEventListener("click", () => {
      if (S.selected) {
        centerOn(S.selected);
        syncUi();
      } else {
        S.track = false;
        S.az = 0;
        S.alt = 35;
        syncUi();
      }
    });

    ui.mobilePlay.addEventListener("click", () => {
      togglePlayTime();
    });

    ui.mobileNow.addEventListener("click", () => {
      jumpToNow();
    });

    // Phase 3: Stellarium AR Sky-Pointing (Gyro + Compass), Rear Camera Overlay, Night Vision & Pinch Zoom
    const arVideo = document.getElementById("arCameraFeed");
    const arGyroBtn = document.getElementById("arGyroBtn");
    const arCamBtn = document.getElementById("arCamBtn");
    const nightVisionBtn = document.getElementById("nightVisionBtn");
    const arCalGroup = document.getElementById("arCalGroup");
    const arCalValue = document.getElementById("arCalValue");
    const arCalMinusBtn = document.getElementById("arCalMinusBtn");
    const arCalPlusBtn = document.getElementById("arCalPlusBtn");
    let arCameraStream = null;
    let gyroBound = false;

    const lerpAngleDeg = (cur, tgt, t) => {
      const diff = ((tgt - cur + 540) % 360) - 180;
      return nDeg(cur + diff * t);
    };

    const handleDeviceOrientation = (ev) => {
      if (!S.gyroEnabled) return;
      const beta = Number(ev.beta);
      const gamma = Number(ev.gamma);
      const alpha = Number(ev.alpha);
      if (!Number.isFinite(beta) || !Number.isFinite(alpha)) return;

      let headingDeg = typeof ev.webkitCompassHeading === "number" && Number.isFinite(ev.webkitCompassHeading)
        ? ev.webkitCompassHeading
        : (360 - alpha);
      const screenAngle = (window.screen?.orientation?.angle ?? window.orientation ?? 0);
      headingDeg = nDeg(headingDeg + screenAngle + S.gyroOffsetDeg);

      const tiltFromHorizon = clamp(beta - 90, -85, 88);
      const rawAlt = Math.abs(gamma) > 65 ? clamp(90 - Math.abs(beta - 90), -85, 88) : tiltFromHorizon;

      S.track = false;
      S.az = lerpAngleDeg(S.az, headingDeg, 0.22);
      S.alt = S.alt + (clamp(rawAlt, -85, 88) - S.alt) * 0.22;
      syncUi();
    };

    const setGyroState = (enabled) => {
      S.gyroEnabled = enabled;
      if (arGyroBtn) arGyroBtn.classList.toggle("is-on", enabled);
      if (arCalGroup) arCalGroup.hidden = !enabled;
      if (arCalValue) arCalValue.textContent = `${S.gyroOffsetDeg >= 0 ? "+" : ""}${S.gyroOffsetDeg}°`;
    };

    if (arGyroBtn) {
      arGyroBtn.addEventListener("click", async () => {
        if (S.gyroEnabled) {
          setGyroState(false);
          setStatus("تم إيقاف توجيه الجيروسكوب");
          return;
        }
        if (typeof window.DeviceOrientationEvent === "undefined") {
          setStatus("⚠️ مستشعر الجيروسكوب غير متوفر على هذا الجهاز/المتصفح");
          return;
        }
        try {
          if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
            const res = await window.DeviceOrientationEvent.requestPermission();
            if (res !== "granted") {
              setStatus("⚠️ لم يتم منح إذن مستشعرات الاتجاه");
              return;
            }
          }
        } catch {
          setStatus("⚠️ تعذر تفعيل إذن مستشعرات الاتجاه");
          return;
        }
        if (!gyroBound) {
          window.addEventListener("deviceorientationabsolute", handleDeviceOrientation, true);
          window.addEventListener("deviceorientation", handleDeviceOrientation, true);
          gyroBound = true;
        }
        setGyroState(true);
        setStatus("🧭 وضع توجيه السماء بالهاتف نشط — ارفع الهاتف نحو السماء");
      });
    }

    arCalMinusBtn?.addEventListener("click", () => {
      S.gyroOffsetDeg = clamp(S.gyroOffsetDeg - 5, -60, 60);
      if (arCalValue) arCalValue.textContent = `${S.gyroOffsetDeg >= 0 ? "+" : ""}${S.gyroOffsetDeg}°`;
    });

    arCalPlusBtn?.addEventListener("click", () => {
      S.gyroOffsetDeg = clamp(S.gyroOffsetDeg + 5, -60, 60);
      if (arCalValue) arCalValue.textContent = `${S.gyroOffsetDeg >= 0 ? "+" : ""}${S.gyroOffsetDeg}°`;
    });

    if (arCamBtn && arVideo) {
      arCamBtn.addEventListener("click", async () => {
        if (S.arCameraActive) {
          S.arCameraActive = false;
          if (arCameraStream) {
            arCameraStream.getTracks().forEach((tr) => tr.stop());
            arCameraStream = null;
          }
          arVideo.srcObject = null;
          arVideo.hidden = true;
          arCamBtn.classList.remove("is-on");
          setStatus("تم إيقاف كاميرا الواقع المعزز");
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          setStatus("⚠️ الكاميرا غير مدعومة في هذا المتصفح");
          return;
        }
        try {
          arCameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } },
            audio: false
          });
          arVideo.srcObject = arCameraStream;
          arVideo.hidden = false;
          S.arCameraActive = true;
          arCamBtn.classList.add("is-on");
          if (!S.gyroEnabled && arGyroBtn) arGyroBtn.click();
          setStatus("📷 كاميرا الواقع المعزز AR مفعلة");
        } catch {
          setStatus("⚠️ تعذر فتح الكاميرا الخلفية (تحقق من الصلاحيات وHTTPS)");
        }
      });
    }

    if (nightVisionBtn) {
      nightVisionBtn.addEventListener("click", () => {
        S.nightVisionRed = !S.nightVisionRed;
        document.body.classList.toggle("night-vision-red", S.nightVisionRed);
        nightVisionBtn.classList.toggle("is-on", S.nightVisionRed);
      });
    }

    const activeSkyPointers = new Map();
    let pinchStartDist = 0;
    let pinchStartFov = S.fov;

    ui.canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      activeSkyPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activeSkyPointers.size === 2) {
        const pts = Array.from(activeSkyPointers.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pinchStartFov = S.fov;
        S.dragging = false;
        S.suppressClick = true;
        return;
      }
      if (S.gyroEnabled) setGyroState(false);
      S.dragging = true;
      S.dx = event.clientX;
      S.dy = event.clientY;
      S.downX = event.clientX;
      S.downY = event.clientY;
      S.dragMoved = false;
      S.suppressClick = false;
      if (S.inputMode === "mouse") clearHover();
      ui.canvas.classList.add("dragging");
      try {
        ui.canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        // Pointer capture is optional; dragging still works without it.
      }
    });

    const releaseSkyPointer = (event) => {
      activeSkyPointers.delete(event.pointerId);
      if (activeSkyPointers.size < 2) pinchStartDist = 0;
      S.suppressClick = S.dragMoved || activeSkyPointers.size > 0;
      S.dragging = false;
      ui.canvas.classList.remove("dragging");
    };
    window.addEventListener("pointerup", releaseSkyPointer);
    window.addEventListener("pointercancel", releaseSkyPointer);

    window.addEventListener("pointermove", (event) => {
      if (activeSkyPointers.has(event.pointerId)) {
        activeSkyPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }
      if (activeSkyPointers.size === 2 && pinchStartDist > 10) {
        const pts = Array.from(activeSkyPointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (dist > 10) {
          S.fov = clamp(pinchStartFov * (pinchStartDist / dist), 10, 120);
          syncUi();
        }
        return;
      }
      const rect = ui.canvas.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (S.dragging) {
        const dx = event.clientX - S.dx;
        const dy = event.clientY - S.dy;
        S.dx = event.clientX;
        S.dy = event.clientY;
        if (Math.hypot(event.clientX - S.downX, event.clientY - S.downY) > (S.inputMode === "touch" ? 8 : 4)) {
          S.dragMoved = true;
        }
        S.track = false;
        S.az = nDeg(S.az - dx * 0.22 * (S.fov / 90));
        S.alt = clamp(S.alt + dy * 0.18 * (S.fov / 90), -85, 88);
        syncUi();
        return;
      }
      if (S.inputMode !== "mouse" || !inside) {
        clearHover();
        return;
      }
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const winner = pickHit(x, y, 12);
      if (winner) {
        S.hoverKey = winner.key;
        S.hoverX = x;
        S.hoverY = y;
      } else {
        clearHover();
      }
    });

    ui.canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      if (event.shiftKey) {
        stepTime(Math.sign(event.deltaY) * 900);
        return;
      }
      zoomView(Math.sign(event.deltaY) * 2.2);
    }, { passive: false });

    ui.canvas.addEventListener("click", (event) => {
      if (S.suppressClick) {
        S.suppressClick = false;
        return;
      }
      const rect = ui.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const winner = pickHit(x, y, 6);
      if (!winner) return;
      selectObject(winner);
    });

    ui.canvas.addEventListener("dblclick", (event) => {
      const rect = ui.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const winner = pickHit(x, y, 10);
      if (!winner) return;
      selectObject(winner, true);
    });

    ui.canvas.addEventListener("pointerleave", () => {
      if (!S.dragging) clearHover();
    });

    window.addEventListener("keydown", (event) => {
      const tag = (((document.activeElement && document.activeElement.tagName) || "")).toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return;
      const step = 2.8;
      if (event.key === "ArrowLeft") { S.track = false; S.az = nDeg(S.az + step); }
      if (event.key === "ArrowRight") { S.track = false; S.az = nDeg(S.az - step); }
      if (event.key === "ArrowUp") { S.track = false; S.alt = clamp(S.alt + step, -85, 88); }
      if (event.key === "ArrowDown") { S.track = false; S.alt = clamp(S.alt - step, -85, 88); }
      if (event.key === "+" || event.key === "=") S.fov = clamp(S.fov - 2, 10, 120);
      if (event.key === "-" || event.key === "_") S.fov = clamp(S.fov + 2, 10, 120);
      if (event.key === "[") S.speed = clamp(Math.max(1, Math.round(S.speed / 2)), 1, 86400);
      if (event.key === "]") S.speed = clamp(Math.max(1, Math.round(S.speed * 2)), 1, 86400);
      if (event.key.toLowerCase() === "p") S.layers.paths = !S.layers.paths;
      if (event.key.toLowerCase() === "g") S.layers.ground = !S.layers.ground;
      if (event.key.toLowerCase() === "l") S.layers.labels = !S.layers.labels;
      if (event.key.toLowerCase() === "t") toggleTrackSelected();
      if (event.key.toLowerCase() === "c" && S.selected) centerOn(S.selected);
      if (event.key === "0") jumpToNow();
      if (event.key === "Escape") clearSelection();
      if (event.key === " ") {
        event.preventDefault();
        togglePlayTime();
      }
      syncUi();
    });

    window.addEventListener("adz:settings-changed", (event) => {
      const nextLang = event.detail && event.detail.lang === "en" ? "en" : "ar";
      if (nextLang === lang) return;
      lang = nextLang;
      applyLang();
      populateSearch();
      syncUi();
      updateInfo();
      render();
    });

    coarseMedia.addEventListener("change", () => applyInputMode(true));
    window.addEventListener("resize", () => applyInputMode(true));
  }

  let lastRenderStamp = 0;
  function frame(timestamp) {
    if (document.hidden) {
      last = timestamp;
      requestAnimationFrame(frame);
      return;
    }
    if (deviceCap.targetFps === 30 && timestamp - lastRenderStamp < 31) {
      requestAnimationFrame(frame);
      return;
    }
    lastRenderStamp = timestamp;
    const dt = clamp((timestamp - last) / 1000, 0, 0.08);
    last = timestamp;

    if (S.play) {
      S.t += dt * 1000 * S.speed;
    } else if (S.now) {
      S.t = Date.now();
    }

    uiTicker += dt;
    if (uiTicker > 0.6) {
      syncDateInput();
      refreshSkyConditionUi();
      refreshEventsFeed(false);
      uiTicker = 0;
    }

    render();
    requestAnimationFrame(frame);
  }

  function init() {
    applyInputMode(true);
    applyLang();
    populateSearch();
    bind();
    if (window.ADZSettings && typeof window.ADZSettings.getCityCoords === "function") {
      const city = window.ADZSettings.getCityCoords();
      if (city && Number.isFinite(city.lat) && Number.isFinite(city.lon)) {
        S.lat = clamp(city.lat, -90, 90);
        S.lon = clamp(city.lon, -180, 180);
      }
    }
    const params = new URLSearchParams(window.location.search);
    const target = params.get("target");
    const sharedTime = params.get("time");
    const sharedLat = Number(params.get("lat"));
    const sharedLon = Number(params.get("lon"));
    if (Number.isFinite(sharedLat) && Number.isFinite(sharedLon)) {
      S.lat = clamp(sharedLat, -90, 90);
      S.lon = clamp(sharedLon, -180, 180);
    }
    if (sharedTime) {
      const date = new Date(sharedTime);
      if (!Number.isNaN(date.getTime())) {
        S.t = date.getTime();
        S.now = false;
      }
    }
    if (target && objByKey(target, jd(S.t))) {
      centerOn(target, true);
    }
    setActiveTab(S.activeTab);
    syncUi();
    syncDateInput();
    refreshSkyConditionUi();
    refreshEventsFeed(true);
    if (window.ADZLiveTelemetry && typeof window.ADZLiveTelemetry.fetchLive === "function") {
      window.ADZLiveTelemetry.fetchLive().then((live) => {
        const timeEl = document.getElementById("liveTelemetryTime");
        const issEl = document.getElementById("liveIssSummary");
        const swEl = document.getElementById("liveSpaceWeatherSummary");
        const neoEl = document.getElementById("liveNeoSummary");
        if (timeEl) timeEl.textContent = live.offline ? "وضع محلي" : "محدّث الآن ✓";
        if (issEl) {
          if (live.iss) {
            const distKm = window.ADZLiveTelemetry.computeIssDistanceFromObserverKm(live.iss, S.lat, S.lon);
            issEl.textContent = `ISS: ${live.iss.lat.toFixed(1)}°, ${live.iss.lon.toFixed(1)}° • ارتفاع ${live.iss.altitudeKm} كم${distKm !== null ? ` • تبعد ${distKm.toLocaleString("en-US")} كم عنك` : ""}`;
          } else {
            issEl.textContent = "محطة الفضاء الدولية: بانتظار الاتصال";
          }
        }
        if (swEl) {
          swEl.textContent = live.spaceWeather
            ? `النشاط المغناطيسي Kp: ${live.spaceWeather.kp} (${live.spaceWeather.gScale}) • شدة الشفق ~${Math.round(live.spaceWeather.auroraLevel * 100)}%`
            : "الطقس الفضائي: متاح عند الاتصال";
        }
        if (neoEl) {
          if (live.neoCloseApproaches?.length) {
            const first = live.neoCloseApproaches[0];
            neoEl.textContent = `☄️ أقرب كويكب قادم: ${first.name} (${first.distLunar} مسافة قمرية • ${first.velKmS} كم/ث)`;
          } else {
            neoEl.textContent = "";
          }
        }
      }).catch(() => {});
    }
    requestAnimationFrame(frame);
  }

  init();
})();
