(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "adz_astrophysics_lab_v2";

  const dom = {
    rankBadge: $("rankBadge"),
    xpBadge: $("xpBadge"),
    depthSwitch: $("depthSwitch"),
    levelBar: $("levelBar"),
    modScale: $("modScale"),
    modSpectrum: $("modSpectrum"),
    modStellar: $("modStellar"),
    modBlackHole: $("modBlackHole"),
    scaleWhatIfBtn: $("scaleWhatIfBtn"),
    scaleQuestBanner: $("scaleQuestBanner"),
    scaleCanvas: $("scaleCanvas"),
    scaleBadge: $("scaleBadge"),
    scaleSlider: $("scaleSlider"),
    scaleExpReadout: $("scaleExpReadout"),
    scaleJumpRow: $("scaleJumpRow"),
    scaleMetrics: $("scaleMetrics"),
    scaleWhatIfBox: $("scaleWhatIfBox"),
    scaleExplain: $("scaleExplain"),
    specTargetRow: $("specTargetRow"),
    specQuestBanner: $("specQuestBanner"),
    specCanvas: $("specCanvas"),
    specBandBadge: $("specBandBadge"),
    specScanNote: $("specScanNote"),
    specLensBtn: $("specLensBtn"),
    specSlider: $("specSlider"),
    specReadout: $("specReadout"),
    specMetrics: $("specMetrics"),
    specExplain: $("specExplain"),
    starPlayBtn: $("starPlayBtn"),
    starWhatIfBtn: $("starWhatIfBtn"),
    starQuestBanner: $("starQuestBanner"),
    starViewCanvas: $("starViewCanvas"),
    starPhaseBadge: $("starPhaseBadge"),
    hrCanvas: $("hrCanvas"),
    hrInspectNote: $("hrInspectNote"),
    starMassSlider: $("starMassSlider"),
    starMassReadout: $("starMassReadout"),
    starStageSlider: $("starStageSlider"),
    starAgeReadout: $("starAgeReadout"),
    starMetrics: $("starMetrics"),
    starWhatIfBox: $("starWhatIfBox"),
    starExplain: $("starExplain"),
    bhPulseBtn: $("bhPulseBtn"),
    bhWhatIfBtn: $("bhWhatIfBtn"),
    bhQuestBanner: $("bhQuestBanner"),
    bhCanvas: $("bhCanvas"),
    bhHintBadge: $("bhHintBadge"),
    bhPhotonResult: $("bhPhotonResult"),
    bhAimSlider: $("bhAimSlider"),
    bhAimReadout: $("bhAimReadout"),
    bhPresetSlider: $("bhPresetSlider"),
    bhMassReadout: $("bhMassReadout"),
    bhAlignSlider: $("bhAlignSlider"),
    bhAlignReadout: $("bhAlignReadout"),
    bhDistSlider: $("bhDistSlider"),
    bhOrbitReadout: $("bhOrbitReadout"),
    bhMetrics: $("bhMetrics"),
    bhWhatIfBox: $("bhWhatIfBox"),
    bhExplain: $("bhExplain"),
    missionList: $("missionList"),
    missionSummary: $("missionSummary"),
    astroQuizQ: $("astroQuizQ"),
    astroQuizOpts: $("astroQuizOpts"),
    astroQuizFlash: $("astroQuizFlash"),
    astroQuizStart: $("astroQuizStart"),
    astroQuizScore: $("astroQuizScore")
  };

  if (!dom.scaleCanvas || !dom.bhCanvas) return;

  const DPR = Math.min(window.devicePixelRatio || 1, 1.75);

  const RANKS = [
    { minXp: 0, title: "متدرّب فضائي" },
    { minXp: 25, title: "راصد أطياف" },
    { minXp: 60, title: "محلّل نجوم H-R" },
    { minXp: 100, title: "باحث نسبي في الثقوب السوداء" },
    { minXp: 160, title: "عالم فيزياء فلكية متمرّس" }
  ];

  const SCALE_ANCHORS = [
    { exp: 0.23, name: "الإنسان", desc: "مقياسنا اليومي على الأرض", color: "#7bd6ff" },
    { exp: 7.10, name: "كوكب الأرض", desc: "القطر 12,742 كم", color: "#4da3ff" },
    { exp: 8.58, name: "مدار القمر", desc: "يبعد 384,400 كم عن الأرض", color: "#cbd5e1" },
    { exp: 11.17, name: "الوحدة الفلكية (1 AU)", desc: "متوسط المسافة بين الأرض والشمس", color: "#ffd27a" },
    { exp: 13.00, name: "النظام الشمسي", desc: "حتى مدار نبتون وحزام كايبر", color: "#f6c270" },
    { exp: 15.98, name: "سنة ضوئية واحدة (1 ly)", desc: "المسافة التي يقطعها الضوء في عام كامل", color: "#9bf6ff" },
    { exp: 18.45, name: "نطاق المئات إلى آلاف السنين الضوئية", desc: "أقرب العناقيد النجمية في ذراع الجبار", color: "#7dd3fc" },
    { exp: 19.30, name: "سديم الجبار M42", desc: "حاضنة نجوم تبعد ~1,344 سنة ضوئية", color: "#f48fb1" },
    { exp: 21.00, name: "مجرة درب التبانة", desc: "قطرها ~100,000 سنة ضوئية وتضم مئات المليارات من النجوم", color: "#b894ff" },
    { exp: 22.38, name: "مجرة أندروميدا (M31)", desc: "أقرب مجرة حلزونية كبرى إلينا (2.54 مليون سنة ضوئية)", color: "#a5b4fc" },
    { exp: 26.94, name: "الكون المرصود", desc: "نصف قطره ~46.5 مليار سنة ضوئية بسبب التمدد الكوني", color: "#fde68a" }
  ];

  // Hidden anomalies inside dark cosmic dust clouds for direct IR/X-Ray hunting
  const SPECTRUM_TARGETS = {
    m42: {
      name: "سديم الجبار (M42)",
      dist: "1,344 سنة ضوئية",
      type: "حاضنة نجوم نشطة",
      visDesc: "غيوم غاز الهيدروجين والغبار تحجب قلب السديم ولا يظهر سوى النجوم الأمامية.",
      irDesc: "عدسة الأشعة تحت الحمراء تخترق الغبار الكثيف وتكشف النجم الجنيني المختبئ وقرصه الكوكبي!",
      xDesc: "أشعة X (شاندرا) تلتقط التوهجات المغناطيسية الحارقة للنجوم الشابة عند ملايين الدرجات.",
      paletteVis: ["#e8648c", "#5b86e5"],
      paletteIr: ["#ff9f43", "#ff4757"],
      paletteX: ["#a29bfe", "#00d2d3"],
      hasJets: false,
      hiddenCore: { nx: 0.57, ny: 0.44, label: "نجم أولي جنيني (HOPS 383)", info: "نجم حديث الولادة لا يزال يلتهم الغبار — غير مرئي تماماً بالضوء العادي لكنه يتوهج في تحت الحمراء!" }
    },
    m31: {
      name: "مجرة أندروميدا (M31)",
      dist: "2.54 مليون سنة ضوئية",
      type: "مجرة حلزونية كبرى",
      visDesc: "تتألق الأذرع الحلزونية بالنجوم الزرقاء وتقطعها أشرطة غبار مظلمة.",
      irDesc: "تحت الحمراء تضيء خيوط الغبار الدافئة وتكشف حاضنات النجوم في الأذرع.",
      xDesc: "أشعة X تكشف ثنائيات نجمية نشطة والنواة الحارة للمجرة.",
      paletteVis: ["#8db4ff", "#ffe5b4"],
      paletteIr: ["#ff793f", "#ffb142"],
      paletteX: ["#706fd3", "#34ace0"],
      hasJets: false,
      hiddenCore: { nx: 0.41, ny: 0.53, label: "عنقود ثنائي نجمي مشع X", info: "قزم أبيض أو نجم نيوتروني يسحب مادة رفيقه مطلقاً أشعة سينية عالية الطاقة." }
    },
    crab: {
      name: "سديم السرطان (M1)",
      dist: "6,500 سنة ضوئية",
      type: "بقايا مستعر أعظم (1054م)",
      visDesc: "خيوط غاز متمددة بسرعة 1,500 كم/ث من انفجار نجمي رُصد عام 1054م.",
      irDesc: "الأشعة تحت الحمراء تُظهر الغبار الكوني المتكوّن حديثاً.",
      xDesc: "في القلب يقبع نجم نيوتروني نابض يدور 30 مرة/ثانية مع نفّاثين قطبيين!",
      paletteVis: ["#ff7675", "#74b9ff"],
      paletteIr: ["#ffa502", "#ff6348"],
      paletteX: ["#00d2d3", "#ffffff"],
      hasJets: true,
      hiddenCore: { nx: 0.50, ny: 0.50, label: "نابض السرطان (Pulsar)", info: "قلب نجم منهار بقطر ~20 كم فقط يدور 30 دورة في الثانية ويشع أشعة X!" }
    },
    sgra: {
      name: "مركز درب التبانة (Sgr A*)",
      dist: "26,670 سنة ضوئية",
      type: "ثقب أسود فائق الكتلة محجوب بالغبار",
      visDesc: "في الضوء المرئي: ظلام شبه تام! سحب الغبار تحجب 99.9999999% من الضوء.",
      irDesc: "تحت الحمراء تخترق الستار وتكشف النجم S2 يدور بسرعة تقارب 7,650 كم/ث حول الثقب الأسود!",
      xDesc: "أشعة X تلتقط ومضات البلازما الساخنة الناتجة عن ابتلاع المادة قرب أفق حدث Sagittarius A*.",
      paletteVis: ["#2c2a3a", "#5c4d63"],
      paletteIr: ["#ff9f43", "#ffeaa7"],
      paletteX: ["#74b9ff", "#e84393"],
      hasJets: true,
      hiddenCore: { nx: 0.53, ny: 0.48, label: "النجم S2 قرب Sagittarius A*", info: "نجم يمر قرب أفق الحدث بسرعة ~2.5% من سرعة الضوء؛ رصده بالأشعة تحت الحمراء أثبت وجود الثقب الأسود المركزي!" }
    }
  };

  // Interactive real catalog stars plotted & inspectable on the H-R canvas
  const HR_NAMED_STARS = [
    { id: "sun", name: "الشمس (Sun)", temp: 5778, lum: 1.0, kind: "قزم أصفر — النسق الأساسي", note: "المرجع الكوني للنجوم: حرارة متوسطة وتعيش ~10 مليارات سنة." },
    { id: "betelgeuse", name: "منكب الجوزاء (Betelgeuse)", temp: 3500, lum: 126000, kind: "عملاق أحمر فائق (أعلى اليمين)", note: "حجمه أكبر من مدار المريخ لكن سطحه بارد نسبياً (3,500 K) لذا يبدو أحمر!" },
    { id: "rigel", name: "رجل الجبار (Rigel)", temp: 12100, lum: 120000, kind: "عملاق أزرق فائق (أعلى اليسار)", note: "ساخن جداً ولونه أزرق، يستهلك وقوده خلال ملايين السنين فقط." },
    { id: "sirius_b", name: "الشعرى اليمانية B", temp: 25200, lum: 0.056, kind: "قزم أبيض (أسفل اليسار)", note: "حار جداً (25,200 K) لكنه بحجم الأرض فقط فإضاءته خافتة — هذا هو مصير شمسنا!" },
    { id: "proxima", name: "بروكسيما قنطورس", temp: 3042, lum: 0.0017, kind: "قزم أحمر (أسفل اليمين)", note: "أقرب نجم إلينا (4.24 سنة ضوئية)؛ بارد واقتصادي جداً ويعيش تريليونات السنين!" }
  ];

  const BH_PRESETS = [
    { name: "ثقب أسود نجمي (Cygnus X-1)", massSolar: 21.2, rsKm: 62.6, desc: "نتج عن انهيار نجم ضخم — كتلته 21 ضعف الشمس في قطر مدينة!" },
    { name: "Sagittarius A* (مركز مجرتنا)", massSolar: 4.3e6, rsKm: 1.27e7, desc: "ثقبنا الأسود المركزي — يبلغ نصف قطر أفقه ~12.7 مليون كم." },
    { name: "M87* (قلب مجرة عملاقة)", massSolar: 6.5e9, rsKm: 1.92e10, desc: "أحد أضخم الثقوب السوداء المصوّرة؛ قطره أكبر من كامل مدار بلوتو!" },
    { name: "تجربة ماذا لو: شمسنا ثقباً أسود (1 M☉)", massSolar: 1.0, rsKm: 2.95, desc: "نفس كتلة الشمس مضغوطة في كرة نصف قطرها ~2.95 كم فقط!" }
  ];

  const MISSIONS = [
    { id: "case_scale", label: "📏 قضية 1: اضبط السُلّم على النطاق الذي يستغرق فيه الضوء 100 – 5,000 سنة" },
    { id: "case_spec", label: "🔭 قضية 2: التقط الجرم المختبئ خلف الغبار بعدسة المسح تحت الحمراء" },
    { id: "case_hr", label: "🌟 قضية 3: افحص القزم الأبيض (الشعرى B) أو أوصل نجماً < 8 M☉ لنهاية القزم الأبيض" },
    { id: "case_bh", label: "🕳️ قضية 4: أطلق فوتوناً بمعامل تصويب حرج (2.60 – 2.95 Rₛ) ليدور قرب كرة الفوتون" }
  ];

  const HINTS = {
    scale: "تذكّر: 1 سنة ضوئية تقع عند 10¹⁶ م؛ لذا فمسافة 100 إلى 5,000 سنة ضوئية تقع بين 10¹⁸ و 10¹⁹·⁷ م (جرّب زر سديم الجبار أو حرّك المنزلق!).",
    spectrum: "تأكّد من تفعيل زر (عدسة مسح تفاعلية)، ثم مرّر الفأرة/أصبعك فوق قلب السديم المظلم وانقر على النقطة المضيئة المكتشفة!",
    stellar: "انقر على النقطة البيضاء/الزرقاء أسفل يسار مخطط H-R (الشعرى اليمانية B)، أو اضبط الكتلة على 1.0 M☉ واسحب العمر إلى > 88%.",
    blackhole: "القيمة النظرية الحرجة للأسر في نسبية أينشتاين هي b ≈ 2.598 Rₛ: ضع شريط معامل التصويب b بين 2.60 و 2.95 Rₛ ثم اضغط (☄️ أطلق الفوتون)!"
  };

  const BG_STARS = Array.from({ length: 85 }, (_, i) => ({
    x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
    y: ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1,
    s: 0.7 + (i % 3) * 0.65,
    hue: i % 5 === 0 ? "#ffd4a3" : (i % 3 === 0 ? "#bde0fe" : "#ffffff")
  }));

  const HR_POP = [];
  for (let i = 0; i < 120; i += 1) {
    const t = i / 119;
    const temp = 2800 + Math.pow(t, 1.8) * 26000;
    const lum = Math.pow(temp / 5778, 5.2);
    HR_POP.push({ temp, lum, c: t > 0.7 ? "#9cc9ff" : (t > 0.45 ? "#fff4dc" : "#ff9b70"), r: 1.7 });
  }
  for (let i = 0; i < 20; i += 1) {
    HR_POP.push({ temp: 3100 + i * 70, lum: 60 + i * 18, c: "#ff8866", r: 2.2 });
    HR_POP.push({ temp: 9000 + i * 850, lum: 0.002 + (i % 5) * 0.003, c: "#cce9ff", r: 1.6 });
  }

  const saved = loadProgress();
  const state = {
    activeModule: "scale",
    depth: "simple",
    xp: saved.xp || 0,
    streak: saved.streak || 0,
    missions: saved.missions || {},
    scaleExp: 7.1,
    specTarget: "m42",
    specValue: 0,
    specLensActive: true,
    specLensPos: { nx: 0.5, ny: 0.5 },
    specFound: {},
    starMass: 1.0,
    starStage: 18,
    starPlaying: false,
    inspectedHrStar: null,
    bhPreset: 1,
    bhWhatIfSolar: false,
    bhAlign: 8,
    bhDist: 3.0,
    bhAimB: 2.80,
    photons: [],
    lastPhotonStatus: "",
    currentChallenge: null,
    lastRafTs: 0,
    simTime: 0
  };

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        xp: state.xp,
        streak: state.streak,
        missions: state.missions
      }));
    } catch {
      // ignore
    }
  }

  function syncRankBadge() {
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (state.xp >= r.minXp) rank = r;
    }
    if (dom.rankBadge) dom.rankBadge.textContent = `الرتبة: ${rank.title}`;
    if (dom.xpBadge) dom.xpBadge.textContent = `النقاط العلمية: ${state.xp} XP`;
  }

  function completeMission(id, xpReward = 25) {
    if (state.missions[id]) return false;
    state.missions[id] = true;
    state.xp += xpReward;
    try { window.ADZPassport?.recordMission?.(`lab:${id}`, xpReward); } catch { /* ignore */ }
    saveProgress();
    syncRankBadge();
    renderMissions();
    return true;
  }

  function renderMissions() {
    if (!dom.missionList) return;
    let doneCount = 0;
    dom.missionList.innerHTML = MISSIONS.map((m) => {
      const done = !!state.missions[m.id];
      if (done) doneCount += 1;
      return `
        <div class="mission-item ${done ? "done" : ""}">
          <span>${m.label}</span>
          <span class="mission-status-icon">${done ? "✅" : "🔎"}</span>
        </div>
      `;
    }).join("");
    if (dom.missionSummary) {
      dom.missionSummary.textContent = doneCount === MISSIONS.length
        ? `🏆 أتممت كل قضايا التحقيق الـ 4 (${doneCount}/${MISSIONS.length})!`
        : `القضايا المحلولة: ${doneCount} / ${MISSIONS.length}`;
    }

    const bannerMap = {
      case_scale: dom.scaleQuestBanner,
      case_spec: dom.specQuestBanner,
      case_hr: dom.starQuestBanner,
      case_bh: dom.bhQuestBanner
    };
    Object.entries(bannerMap).forEach(([id, el]) => {
      if (el) el.classList.toggle("solved", !!state.missions[id]);
    });
  }

  function syncCanvasSize(canvas) {
    if (!canvas) return { ctx: null, w: 0, h: 0 };
    const rect = canvas.getBoundingClientRect?.();
    const cssW = Math.max(260, Math.round(rect?.width || 620));
    const cssH = Math.max(220, Math.round(rect?.height || 340));
    const w = Math.round(cssW * DPR);
    const h = Math.round(cssH * DPR);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (ctx?.setTransform) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx, w: cssW, h: cssH };
  }

  function drawBgStars(ctx, w, h, alpha = 0.8) {
    ctx.save();
    for (let i = 0; i < BG_STARS.length; i += 1) {
      const st = BG_STARS[i];
      ctx.globalAlpha = alpha * (0.45 + 0.55 * ((i % 4) / 3));
      ctx.fillStyle = st.hue;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== MODULE 1: COSMIC SCALE ====================
  function formatDistanceArabic(meters) {
    if (meters < 1000) return `${meters.toFixed(1)} متر`;
    if (meters < 1e9) return `${(meters / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} كم`;
    const ly = meters / 9.4607e15;
    if (ly < 0.01) return `${(meters / 1.496e11).toFixed(2)} وحدة فلكية (AU)`;
    if (ly < 1e6) return `${ly.toLocaleString("en-US", { maximumFractionDigits: 2 })} سنة ضوئية`;
    if (ly < 1e9) return `${(ly / 1e6).toFixed(2)} مليون سنة ضوئية`;
    return `${(ly / 1e9).toFixed(2)} مليار سنة ضوئية`;
  }

  function formatLightTime(meters) {
    const sec = meters / 299792458;
    if (sec < 60) return `${sec.toExponential(2)} ثانية`;
    if (sec < 3600) return `${(sec / 60).toFixed(1)} دقيقة`;
    if (sec < 86400) return `${(sec / 3600).toFixed(1)} ساعة`;
    if (sec < 31557600) return `${(sec / 86400).toFixed(1)} يوم`;
    const yrs = sec / 31557600;
    if (yrs < 1e6) return `${yrs.toLocaleString("en-US", { maximumFractionDigits: 1 })} سنة`;
    return `${(yrs / 1e6).toFixed(2)} مليون سنة`;
  }

  function updateCosmicScale() {
    const exp = Number(state.scaleExp);
    const meters = Math.pow(10, exp);
    const lightYears = meters / 9.4607e15;
    if (lightYears >= 100 && lightYears <= 5000) completeMission("case_scale");

    let nearest = SCALE_ANCHORS[0];
    let bestD = Infinity;
    SCALE_ANCHORS.forEach((a) => {
      const d = Math.abs(a.exp - exp);
      if (d < bestD) { bestD = d; nearest = a; }
    });

    if (dom.scaleExpReadout) dom.scaleExpReadout.textContent = `10^${exp.toFixed(1)} متر`;
    if (dom.scaleBadge) dom.scaleBadge.textContent = `${nearest.name} • ${formatDistanceArabic(meters)}`;

    const probeYears = meters / (176500 * 31557600);
    const probeText = probeYears < 1
      ? `${Math.max(0.01, probeYears * 365.25).toFixed(1)} يوم`
      : (probeYears > 1e9 ? `${(probeYears / 1e9).toFixed(1)} مليار سنة` : `${Math.round(probeYears).toLocaleString("en-US")} سنة`);

    if (dom.scaleMetrics) {
      dom.scaleMetrics.innerHTML = [
        { k: "المقياس الحالي", v: formatDistanceArabic(meters) },
        { k: "زمن وصول الضوء", v: formatLightTime(meters) },
        { k: "أسرع مسبار بشري (باركر)", v: probeText },
        { k: "أقرب معلم كوني", v: nearest.name }
      ].map((m) => `<div class="metric-box"><small>${m.k}</small><strong>${m.v}</strong></div>`).join("");
    }

    if (dom.scaleExplain) {
      dom.scaleExplain.innerHTML = state.depth === "simple"
        ? `<strong>الفكرة المبسّطة:</strong> كل زيادة بمقدار <span class="formula-pill">+1</span> تعني تكبيراً بـ <strong>10 أضعاف</strong>! عند نطاق <span style="color:#ffd27a">${nearest.name}</span> (${nearest.desc}) يقطع الضوء المسافة في <strong>${formatLightTime(meters)}</strong>، بينما يحتاج أسرع صاروخ صنعه البشر إلى <b>${probeText}</b>.`
        : `<strong>التحليل اللوغاريتمي والفيزيائي:</strong> نعتمد المقياس اللوغاريتمي <span class="formula-pill">D = 10ˣ m</span> لأن نسبة حجم الكون المرصود إلى جسم الإنسان تبلغ 27 رتبة عشريّة. بين <span class="formula-pill">x = 18.0</span> و<span class="formula-pill">x = 19.7</span> نعبر مئات إلى آلاف السنين الضوئية داخل ذراع الجبار في مجرتنا.`;
    }

    const { ctx, w, h } = syncCanvasSize(dom.scaleCanvas);
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    drawBgStars(ctx, w, h, Math.min(1, 0.35 + exp / 28));

    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.43;

    SCALE_ANCHORS.forEach((anc) => {
      const diff = anc.exp - exp;
      if (diff < -2.6 || diff > 2.4) return;
      const r = maxR * Math.pow(10, diff * 0.58);
      if (r < 3 || r > maxR * 3.8) return;
      const fade = Math.max(0.1, 1 - Math.abs(diff) / 2.5);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.strokeStyle = anc.color;
      ctx.lineWidth = Math.abs(diff) < 0.45 ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      if (anc.exp >= 20.5 && anc.exp <= 23.0) {
        ctx.strokeStyle = `${anc.color}66`;
        for (let arm = 0; arm < 2; arm += 1) {
          ctx.beginPath();
          for (let t = 0; t < 24; t += 1) {
            const ang = arm * Math.PI + t * 0.25 + state.simTime * 0.25;
            const sr = (t / 24) * r * 0.92;
            const px = cx + Math.cos(ang) * sr;
            const py = cy + Math.sin(ang) * sr * 0.58;
            if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      if (r > 18 && r < maxR * 1.45) {
        ctx.fillStyle = "#eef6ff";
        ctx.font = "700 12px Cairo, sans-serif";
        ctx.fillText(anc.name, cx + r * 0.65, cy - r * 0.65);
      }
      ctx.restore();
    });

    // Animated light-pulse race indicator along horizontal bar
    const pulseFrac = (state.simTime * 0.55) % 1;
    ctx.fillStyle = "rgba(123, 214, 255, 0.24)";
    ctx.fillRect(24, h - 18, w - 48, 3);
    ctx.fillStyle = "#fff4b8";
    ctx.beginPath();
    ctx.arc(24 + pulseFrac * (w - 48), h - 16.5, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // ==================== MODULE 2: SPECTRUM + MOVABLE SCANNER LENS ====================
  function drawSpectrumSceneLayer(ctx, w, h, tgt, modeVal, hiddenFoundHere) {
    const irFrac = modeVal <= 50 ? modeVal / 50 : Math.max(0, 1 - (modeVal - 50) / 50);
    const xFrac = modeVal > 50 ? (modeVal - 50) / 50 : 0;
    const visFrac = modeVal < 50 ? 1 - modeVal / 50 : 0;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rad = Math.min(w, h) * 0.38;

    drawBgStars(ctx, w, h, 0.5 + 0.4 * (1 - visFrac));

    const cMain = visFrac > 0.5 ? tgt.paletteVis[0] : (irFrac > xFrac ? tgt.paletteIr[0] : tgt.paletteX[0]);
    const cSec = visFrac > 0.5 ? tgt.paletteVis[1] : (irFrac > xFrac ? tgt.paletteIr[1] : tgt.paletteX[1]);

    for (let k = 0; k < 4; k += 1) {
      const ox = Math.sin(k * 1.9 + 0.5) * rad * 0.28;
      const oy = Math.cos(k * 2.3) * rad * 0.18;
      const g = ctx.createRadialGradient(cx + ox, cy + oy, 6, cx + ox, cy + oy, rad * (0.9 - k * 0.1));
      g.addColorStop(0, `${k % 2 === 0 ? cMain : cSec}aa`);
      g.addColorStop(0.55, `${k % 2 === 0 ? cSec : cMain}33`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    const hiddenAlpha = Math.min(1, irFrac * 1.2 + xFrac * 0.85);
    if (hiddenAlpha > 0.06) {
      ctx.save();
      ctx.globalAlpha = hiddenAlpha;
      for (let p = 0; p < 14; p += 1) {
        const ang = p * 2.39996;
        const rr = Math.sqrt(p / 14) * rad * 0.65;
        const sx = cx + Math.cos(ang) * rr;
        const sy = cy + Math.sin(ang) * rr * 0.72;
        ctx.fillStyle = modeVal > 65 ? "#bae6fd" : "#ffd27a";
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (p % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      // Special hidden anomaly target revealed cleanly under IR/X-ray!
      const hx = tgt.hiddenCore.nx * w;
      const hy = tgt.hiddenCore.ny * h;
      const hg = ctx.createRadialGradient(hx, hy, 2, hx, hy, 22);
      hg.addColorStop(0, "#ffffff");
      hg.addColorStop(0.4, "#ffd27a");
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, hy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hiddenFoundHere ? "#6ef2b4" : "#f6c270";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (tgt.hasJets && xFrac > 0.08) {
      ctx.save();
      ctx.globalAlpha = xFrac * 0.92;
      const jg = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
      jg.addColorStop(0, "rgba(0,0,0,0)");
      jg.addColorStop(0.45, "#38bdf8");
      jg.addColorStop(0.5, "#ffffff");
      jg.addColorStop(0.55, "#38bdf8");
      jg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.strokeStyle = jg;
      ctx.lineWidth = 4 + xFrac * 4;
      ctx.beginPath();
      ctx.moveTo(cx - rad, cy - rad * 0.8);
      ctx.lineTo(cx + rad, cy + rad * 0.8);
      ctx.stroke();
      ctx.restore();
    }

    const dustOpacity = visFrac * 0.86 + irFrac * 0.14;
    if (dustOpacity > 0.04) {
      ctx.save();
      ctx.globalAlpha = dustOpacity;
      ctx.fillStyle = "#04060d";
      for (let d = 0; d < 7; d += 1) {
        const dx = cx + Math.sin(d * 1.4) * rad * 0.42;
        const dy = cy + Math.cos(d * 2.1) * rad * 0.20;
        ctx.beginPath();
        ctx.ellipse(dx, dy, rad * 0.34, rad * 0.14, d * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function updateSpectrum() {
    const val = Number(state.specValue);
    const tgt = SPECTRUM_TARGETS[state.specTarget] || SPECTRUM_TARGETS.m42;
    const foundHere = !!state.specFound[state.specTarget];

    const bandName = val < 25
      ? "الضوء المرئي — تلسكوب هابل (400–700 nm)"
      : (val < 75 ? "الأشعة تحت الحمراء — تلسكوب جيمس ويب (1–28 μm)" : "الأشعة السينية العالية — مرصد شاندرا (0.1–10 keV)");

    if (dom.specBandBadge) {
      dom.specBandBadge.textContent = state.specLensActive
        ? `${bandName} + 🔭 عدسة مسح نشطة`
        : bandName;
    }
    if (dom.specReadout) dom.specReadout.textContent = bandName;

    const visFrac = val < 50 ? 1 - val / 50 : 0;
    if (dom.specMetrics) {
      dom.specMetrics.innerHTML = [
        { k: "الجرم المرصود", v: tgt.name },
        { k: "المسافة", v: tgt.dist },
        { k: "نفاذية الغبار", v: state.specLensActive ? "98% (داخل العدسة)" : `${Math.round((1 - visFrac * 0.88) * 100)}%` },
        { k: "هدف التحقيق", v: foundHere ? `✅ ${tgt.hiddenCore.label}` : "مختبئ خلف الغبار 🔍" }
      ].map((m) => `<div class="metric-box"><small>${m.k}</small><strong>${m.v}</strong></div>`).join("");
    }

    if (dom.specExplain) {
      const desc = foundHere
        ? `<b>اكتشاف علمي — ${tgt.hiddenCore.label}:</b> ${tgt.hiddenCore.info}`
        : (val < 25 ? tgt.visDesc : (val < 75 ? tgt.irDesc : tgt.xDesc));
      dom.specExplain.innerHTML = state.depth === "simple"
        ? `<strong>التحقيق الطيفي:</strong> ${desc}`
        : `<strong>الفيزياء الطيفية:</strong> حسب قانون فين (<span class="formula-pill">λ_max ≈ 2.9×10⁶ / T nm</span>)، تمتص حبيبات الغبار (<span class="formula-pill">~0.1–1 μm</span>) الضوء المرئي فتخفي الأجنة النجمية، بينما تمرّ الأشعة تحت الحمراء (<span class="formula-pill">JWST 1–28 μm</span>) عبرها بانكسارٍ ضئيل.`;
    }

    const { ctx, w, h } = syncCanvasSize(dom.specCanvas);
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    drawSpectrumSceneLayer(ctx, w, h, tgt, val, foundHere);

    // Interactive Infrared/X-Ray Telescope Lens Loupe!
    if (state.specLensActive) {
      const lx = state.specLensPos.nx * w;
      const ly = state.specLensPos.ny * h;
      const lr = Math.min(w, h) * 0.21;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#040814";
      ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      // Inside lens: always reveal Infrared/X-Ray truth (val = 62 for m42/m31, 95 for crab/sgra)!
      drawSpectrumSceneLayer(ctx, w, h, tgt, tgt.hasJets ? 92 : 55, foundHere);
      ctx.restore();

      ctx.strokeStyle = "#f6c270";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // ==================== MODULE 3: STELLAR EVOLUTION & CLICKABLE H-R ====================
  function computeStarPhysics(mass, stagePct) {
    const m = Math.max(0.4, Math.min(26, Number(mass) || 1.0));
    const s = Math.max(0, Math.min(100, Number(stagePct) || 0));
    const lifeGyr = 10.0 * Math.pow(m, -2.5);
    const msTemp = 5778 * Math.pow(m, 0.55);
    const msLum = Math.pow(m, 3.5);

    let phase = "ولادة سديمية (نجم أولي)";
    let tempK = 3600;
    let lum = msLum * 0.7;
    let radVisual = 0.24;
    const remnant = m < 8 ? "قزم أبيض + سديم كوكبي" : (m < 20 ? "مستعر أعظم ← نجم نيوتروني" : "انهيار فائق ← ثقب أسود");
    let color = "#ffad70";

    if (s < 12) {
      phase = "انهيار سحابة جزيئية (نجم أولي)";
      tempK = 3200 + (s / 12) * (msTemp - 3200);
      lum = msLum * (2.2 - s / 12);
      radVisual = 0.25 + (1 - s / 12) * 0.14;
      color = "#ff995e";
    } else if (s < 65) {
      phase = "مرحلة النسق الأساسي (اندماج الهيدروجين)";
      tempK = msTemp;
      lum = msLum;
      radVisual = Math.min(0.42, 0.16 + Math.log10(m + 1) * 0.16);
      color = msTemp > 9500 ? "#9ecbff" : (msTemp > 6400 ? "#eef6ff" : (msTemp > 4800 ? "#ffe39c" : "#ff9b6a"));
    } else if (s < 85) {
      const gFrac = (s - 65) / 20;
      phase = m >= 8 ? "عملاق أحمر فائق (Supergiant)" : "عملاق أحمر متمدّد (Red Giant)";
      tempK = msTemp - gFrac * (msTemp - 3350);
      lum = msLum * (1 + gFrac * (m >= 8 ? 35 : 85));
      radVisual = 0.42 + gFrac * 0.46;
      color = "#ff6347";
    } else {
      const rFrac = (s - 85) / 15;
      if (m < 8) {
        phase = "قزم أبيض محاط بسديم كوكبي";
        tempK = 24000 - rFrac * 7000;
        lum = 0.015;
        radVisual = 0.09;
        color = "#c7ebff";
      } else if (m < 20) {
        phase = rFrac < 0.35 ? "انفجار مستعر أعظم (Supernova!)" : "نجم نيوتروني نابض";
        tempK = 48000;
        lum = rFrac < 0.35 ? msLum * 2000 : 0.08;
        radVisual = rFrac < 0.35 ? 0.85 : 0.06;
        color = "#74d3ff";
      } else {
        phase = rFrac < 0.35 ? "انفجار فائق (Hypernova)" : "ثقب أسود نجمي";
        tempK = 55000;
        lum = rFrac < 0.35 ? msLum * 3000 : 0.004;
        radVisual = rFrac < 0.35 ? 0.9 : 0.11;
        color = "#b894ff";
      }
    }

    const specClass = tempK >= 28000 ? "O" : (tempK >= 10000 ? "B" : (tempK >= 7500 ? "A" : (tempK >= 6000 ? "F" : (tempK >= 5200 ? "G" : (tempK >= 3700 ? "K" : "M")))));
    return { m, s, lifeGyr, tempK, lum, radVisual, phase, remnant, color, specClass };
  }

  function hrCoords(w, h) {
    const padL = 36; const padR = 16; const padT = 20; const padB = 26;
    const mapX = (temp) => {
      const tNorm = (Math.log10(Math.min(48000, Math.max(2400, temp))) - Math.log10(2400)) / (Math.log10(48000) - Math.log10(2400));
      return padL + (1 - tNorm) * (w - padL - padR);
    };
    const mapY = (lum) => {
      const lNorm = (Math.log10(Math.min(1e6, Math.max(1e-4, lum))) + 4) / 10;
      return h - padB - lNorm * (h - padT - padB);
    };
    return { padL, padR, padT, padB, mapX, mapY };
  }

  function updateStellar() {
    const p = computeStarPhysics(state.starMass, state.starStage);
    if (p.m < 8 && p.s >= 86) completeMission("case_hr");

    if (dom.starMassReadout) dom.starMassReadout.textContent = `${p.m.toFixed(1)} M☉ (${p.specClass})`;
    if (dom.starAgeReadout) dom.starAgeReadout.textContent = p.phase;
    if (dom.starPhaseBadge) dom.starPhaseBadge.textContent = p.phase;

    const lifeText = p.lifeGyr >= 1
      ? `${p.lifeGyr.toFixed(2)} مليار سنة`
      : `${Math.round(p.lifeGyr * 1000).toLocaleString("en-US")} مليون سنة`;

    if (dom.starMetrics) {
      dom.starMetrics.innerHTML = [
        { k: "العمر التقديري", v: lifeText },
        { k: "حرارة السطح", v: `${Math.round(p.tempK).toLocaleString("en-US")} K (${p.specClass})` },
        { k: "اللمعان (L☉)", v: p.lum >= 10 ? p.lum.toExponential(1) : p.lum.toFixed(3) },
        { k: "المصير النهائي", v: p.remnant }
      ].map((m) => `<div class="metric-box"><small>${m.k}</small><strong>${m.v}</strong></div>`).join("");
    }

    if (dom.starExplain) {
      const selInfo = state.inspectedHrStar
        ? `<b>نجم حقيقي مرصود — ${state.inspectedHrStar.name} (${state.inspectedHrStar.kind}):</b> ${state.inspectedHrStar.note}`
        : (state.depth === "simple"
          ? `<strong>الفكرة المبسّطة:</strong> يعيش النجم صراعاً بين <strong>الجاذبية</strong> للداخل و<strong>الاندماج النووي</strong> للخارج. النجم الأثقل (${p.m.toFixed(1)} M☉) يحرق وقوده أسرع ولا يعيش إلا ${lifeText}.`
          : `<strong>المعادلات الفيزيائية:</strong> علاقة الكتلة–اللمعان <span class="formula-pill">L ∝ M³·⁵</span> تفرض العمر <span class="formula-pill">τ ∝ M⁻²·⁵</span>. الأثقل من حد شاندراسيخار (~1.44 M☉ للنواة، أو ~8 M☉ للنجم الأصلي) لا تستقر كأقزام بيضاء بل تنفجر كمستعر أعظم.`);
      dom.starExplain.innerHTML = selInfo;
    }

    const sv = syncCanvasSize(dom.starViewCanvas);
    if (sv.ctx) {
      const ctx = sv.ctx;
      ctx.clearRect(0, 0, sv.w, sv.h);
      drawBgStars(ctx, sv.w, sv.h, 0.75);
      const cx = sv.w * 0.5;
      const cy = sv.h * 0.5;
      const r = Math.min(sv.w, sv.h) * 0.42 * p.radVisual;

      if (p.s >= 85 && p.m < 8) {
        const neb = ctx.createRadialGradient(cx, cy, r * 1.4, cx, cy, Math.min(sv.w, sv.h) * 0.42);
        neb.addColorStop(0, "rgba(0,0,0,0)");
        neb.addColorStop(0.55, "rgba(86, 224, 255, 0.38)");
        neb.addColorStop(0.8, "rgba(236, 100, 148, 0.25)");
        neb.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = neb;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(sv.w, sv.h) * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      if (p.s >= 90 && p.m >= 20) {
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#b894ff";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.2);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.38, p.color);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, r), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const hv = syncCanvasSize(dom.hrCanvas);
    if (hv.ctx) {
      const ctx = hv.ctx;
      const w = hv.w;
      const h = hv.h;
      ctx.clearRect(0, 0, w, h);
      const { padL, padR, padT, padB, mapX, mapY } = hrCoords(w, h);

      ctx.strokeStyle = "rgba(125,200,255,0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(padL, padT, w - padL - padR, h - padT - padB);
      ctx.fillStyle = "#9eb9db";
      ctx.font = "600 10.5px Cairo, sans-serif";
      ctx.fillText("أسخن (O/B)", padL + 4, h - 8);
      ctx.fillText("أبرد (K/M)", w - padR - 55, h - 8);
      ctx.fillText("اللمعان", 4, padT + 10);

      HR_POP.forEach((st) => {
        ctx.fillStyle = st.c;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.arc(mapX(st.temp), mapY(st.lum), st.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Interactive real named catalog stars!
      HR_NAMED_STARS.forEach((ns) => {
        const nx = mapX(ns.temp);
        const ny = mapY(ns.lum);
        const isSel = state.inspectedHrStar?.id === ns.id;
        ctx.fillStyle = isSel ? "#6ef2b4" : "#f6c270";
        ctx.beginPath();
        ctx.arc(nx, ny, isSel ? 6 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Evolutionary track line for simulated star
      ctx.strokeStyle = "rgba(123, 214, 255, 0.78)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let st = 0; st <= p.s; st += 4) {
        const pt = computeStarPhysics(p.m, st);
        const px = mapX(pt.tempK);
        const py = mapY(pt.lum);
        if (st === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const sx = mapX(p.tempK);
      const sy = mapY(p.lum);
      ctx.fillStyle = "#7bd6ff";
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  // ==================== MODULE 4: BLACK HOLE SPACETIME & PHOTON SLINGSHOT ====================
  function launchPhoton() {
    const bVal = Number(state.bhAimB);
    // Real Schwarzschild critical capture impact parameter b_crit = (3*sqrt(3)/2) * Rs ≈ 2.598 Rs
    let outcome = "deflect";
    if (bVal < 2.598) {
      outcome = "capture";
      if (dom.bhPhotonResult) dom.bhPhotonResult.textContent = `☄️ b = ${bVal.toFixed(2)} Rₛ (< 2.60 Rₛ): ابتلع أفق الحدث الفوتون!`;
    } else if (bVal <= 2.95) {
      outcome = "orbit";
      completeMission("case_bh");
      if (dom.bhPhotonResult) dom.bhPhotonResult.textContent = `🏆 نجاح! b = ${bVal.toFixed(2)} Rₛ: الفوتون التفّ قرب كرة الفوتون وانحرف كعدسة قوية!`;
    } else {
      if (dom.bhPhotonResult) dom.bhPhotonResult.textContent = `↗️ b = ${bVal.toFixed(2)} Rₛ: انحراف جاذبي لطيف (جرّب الاقتراب من 2.60–2.95 Rₛ!).`;
    }

    state.photons.push({
      bRs: bVal,
      x: -2.4,
      y: -bVal * 0.48,
      vx: 0.036,
      vy: 0,
      alive: true,
      outcome,
      trail: []
    });
  }

  function updateBlackHole(dt = 0.016) {
    const presetIdx = state.bhWhatIfSolar ? 3 : (Number(state.bhPreset) || 0);
    const preset = BH_PRESETS[presetIdx] || BH_PRESETS[1];
    const align = Number(state.bhAlign);
    const distRs = Math.max(1.02, Number(state.bhDist));
    const bAim = Number(state.bhAimB);

    const timeDilFactor = Math.sqrt(Math.max(0.001, 1 - 1 / distRs));
    const earthMinPerLocalMin = 1 / timeDilFactor;

    if (dom.bhAimReadout) {
      dom.bhAimReadout.textContent = bAim < 2.6
        ? `${bAim.toFixed(2)} Rₛ (منطقة الأسر — سيسقط داخل الثقب!)`
        : (bAim <= 2.95 ? `${bAim.toFixed(2)} Rₛ (النطاق الحرج — كرة الفوتون!)` : `${bAim.toFixed(2)} Rₛ (انحراف ضعيف)`);
    }
    if (dom.bhMassReadout) dom.bhMassReadout.textContent = preset.name;
    if (dom.bhAlignReadout) {
      dom.bhAlignReadout.textContent = Math.abs(align) <= 12
        ? "محاذاة شبه تامة — حلقة أينشتاين مكتملة!"
        : `انحراف ${align}%`;
    }
    if (dom.bhOrbitReadout) dom.bhOrbitReadout.textContent = `${distRs.toFixed(2)} Rₛ`;

    if (dom.bhMetrics) {
      dom.bhMetrics.innerHTML = [
        { k: "نصف قطر أفق الحدث (Rₛ)", v: preset.rsKm > 1e6 ? `${(preset.rsKm / 1e6).toFixed(1)} مليون كم` : `${preset.rsKm.toFixed(2)} كم` },
        { k: "حد الأسر الحرج للفوتون", v: "2.598 Rₛ" },
        { k: "ساعة عندك = على الأرض", v: `${earthMinPerLocalMin.toFixed(2)} ساعة` },
        { k: "حالة العدسة الجاذبية", v: Math.abs(align) <= 14 ? "حلقة أينشتاين 💍" : "أقواس متمددة" }
      ].map((m) => `<div class="metric-box"><small>${m.k}</small><strong>${m.v}</strong></div>`).join("");
    }

    if (dom.bhExplain) {
      dom.bhExplain.innerHTML = state.depth === "simple"
        ? `<strong>الفكرة المبسّطة:</strong> ${preset.desc} تخيّل شبكة الزمكان كغشاء مشدود تثنيه كتلة الثقب الأسود. إذا أطلقت شعاع ضوء بعيداً قليلاً (b > 2.60 Rₛ) ينحني فقط، أما إن اقترب أكثر فيبتلعه الأفق للأبد!`
        : `<strong>النسبية العامة:</strong> في هندسة شوارتزشيلد، نصف قطر الأسر الحرج للضوء هو <span class="formula-pill">b_crit = (3√3/2) Rₛ ≈ 2.598 Rₛ</span>، وتدور الفوتونات غير المستقرة عند <span class="formula-pill">1.5 Rₛ</span>. تباطؤ الزمن يخضع للمعادلة <span class="formula-pill">Δt = Δτ / √(1 - Rₛ/r)</span>.`;
    }

    const { ctx, w, h } = syncCanvasSize(dom.bhCanvas);
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const horizonR = Math.min(w, h) * 0.14;
    const einsteinR = horizonR * 1.65;

    // 1. Warped Spacetime Grid (visualizes Einstein gravitational well directly!)
    ctx.save();
    ctx.strokeStyle = "rgba(123, 214, 255, 0.16)";
    ctx.lineWidth = 1;
    const cols = 14;
    const rows = 10;
    for (let c = 0; c <= cols; c += 1) {
      ctx.beginPath();
      for (let r = 0; r <= rows; r += 1) {
        const gx = (c / cols - 0.5) * w;
        const gy = (r / rows - 0.5) * h;
        const d = Math.max(horizonR * 0.9, Math.hypot(gx, gy));
        const pull = Math.min(0.75, (horizonR * 1.9) / d);
        const wx = cx + gx * (1 - pull * 0.25);
        const wy = cy + gy * (1 - pull * 0.25) + pull * horizonR * 0.65;
        if (r === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r += 1) {
      ctx.beginPath();
      for (let c = 0; c <= cols; c += 1) {
        const gx = (c / cols - 0.5) * w;
        const gy = (r / rows - 0.5) * h;
        const d = Math.max(horizonR * 0.9, Math.hypot(gx, gy));
        const pull = Math.min(0.75, (horizonR * 1.9) / d);
        const wx = cx + gx * (1 - pull * 0.25);
        const wy = cy + gy * (1 - pull * 0.25) + pull * horizonR * 0.65;
        if (c === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Lensed Background Starfield
    ctx.save();
    for (let i = 0; i < BG_STARS.length; i += 1) {
      const st = BG_STARS[i];
      const bx = (st.x - 0.5) * w;
      const by = (st.y - 0.5) * h;
      const d = Math.max(12, Math.hypot(bx, by));
      const scale = 1 + Math.min(1.4, (einsteinR * einsteinR) / (d * d * 0.9));
      const sx = cx + bx * scale;
      const sy = cy + by * scale;
      if (Math.hypot(sx - cx, sy - cy) > horizonR * 1.05) {
        ctx.fillStyle = st.hue;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(sx, sy, st.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 3. Einstein Ring / Gravitational Lensing Arcs
    const srcD = Math.abs(align) / 100;
    ctx.save();
    if (srcD < 0.14) {
      const ringAlpha = 1 - srcD / 0.14;
      ctx.strokeStyle = `rgba(147, 215, 255, ${0.85 * ringAlpha})`;
      ctx.lineWidth = 4.5;
      ctx.shadowColor = "#7bd6ff";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, einsteinR, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const sign = align >= 0 ? 1 : -1;
      ctx.strokeStyle = "rgba(147, 215, 255, 0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      const angSpan = Math.max(0.45, 1.3 - srcD * 0.8);
      ctx.arc(cx, cy, einsteinR + srcD * 18, (sign > 0 ? -angSpan : Math.PI - angSpan), (sign > 0 ? angSpan : Math.PI + angSpan));
      ctx.stroke();
    }
    ctx.restore();

    // 4. Doppler-Beamed Accretion Disk + Horizon Shadow
    const drawDiskHalf = (front) => {
      ctx.save();
      ctx.translate(cx, cy);
      const grad = ctx.createLinearGradient(-horizonR * 3.1, 0, horizonR * 3.1, 0);
      grad.addColorStop(0.0, "#fff8e7");
      grad.addColorStop(0.28, "#ffd27a");
      grad.addColorStop(0.5, "#ff9944");
      grad.addColorStop(0.8, "#c24b24");
      grad.addColorStop(1.0, "#6e1d14");
      ctx.strokeStyle = grad;
      for (let r = 0; r < 4; r += 1) {
        const rx = horizonR * (1.75 + r * 0.38);
        const ry = rx * 0.28;
        ctx.lineWidth = 4.2 - r * 0.7;
        ctx.globalAlpha = 0.85 - r * 0.14;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, -0.1, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawDiskHalf(false);

    const phGlow = ctx.createRadialGradient(cx, cy, horizonR * 0.96, cx, cy, horizonR * 1.55);
    phGlow.addColorStop(0, "rgba(255, 224, 150, 0.92)");
    phGlow.addColorStop(0.35, "rgba(255, 148, 56, 0.38)");
    phGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = phGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, horizonR * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(cx, cy, horizonR, 0, Math.PI * 2);
    ctx.fill();

    drawDiskHalf(true);

    // Subtle aiming guide line showing impact parameter b before firing
    const aimY = cy - bAim * 0.48 * horizonR;
    ctx.strokeStyle = bAim <= 2.95 && bAim >= 2.60 ? "rgba(110, 242, 180, 0.48)" : "rgba(255, 212, 122, 0.32)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(16, aimY);
    ctx.lineTo(cx, aimY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 5. Photon Ray Integration
    if (state.photons.length) {
      state.photons.forEach((ph) => {
        if (!ph.alive) return;
        for (let step = 0; step < 3; step += 1) {
          const px = ph.x * horizonR;
          const py = ph.y * horizonR;
          const rDist = Math.hypot(px, py);
          if (rDist < horizonR * 0.98) {
            ph.alive = false;
            break;
          }
          // Capture vs strong deflection force tuned cleanly to b_crit ≈ 2.60 Rs
          const kGrav = ph.bRs < 2.598 ? 1.85 : (ph.bRs <= 2.95 ? 1.48 : 1.05);
          const acc = (kGrav * horizonR * horizonR) / Math.max(horizonR * horizonR * 0.6, rDist * rDist * rDist) * horizonR * 0.045;
          ph.vx -= (px / rDist) * acc * dt * 60;
          ph.vy -= (py / rDist) * acc * dt * 60;
          const spd = Math.hypot(ph.vx, ph.vy) || 0.036;
          ph.vx = (ph.vx / spd) * 0.036;
          ph.vy = (ph.vy / spd) * 0.036;
          ph.x += ph.vx;
          ph.y += ph.vy;
          ph.trail.push([cx + ph.x * horizonR, cy + ph.y * horizonR]);
          if (ph.trail.length > 110) ph.trail.shift();
          if (Math.abs(ph.x) > 4.2 || Math.abs(ph.y) > 3.5) ph.alive = false;
        }
        if (ph.trail.length > 1) {
          ctx.strokeStyle = ph.outcome === "orbit" ? "#6ef2b4" : (ph.outcome === "capture" ? "#ff8e85" : "#fff5b8");
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ph.trail.forEach(([tx, ty], idx) => (idx === 0 ? ctx.moveTo(tx, ty) : ctx.lineTo(tx, ty)));
          ctx.stroke();
        }
      });
      state.photons = state.photons.filter((ph) => ph.alive || ph.trail.length > 0).slice(-8);
    }
  }

  // ==================== INFINITE PROCEDURAL ASTROPHYSICS CHALLENGE GENERATOR ====================
  function generateProceduralChallenge() {
    const typePick = Math.floor(Math.random() * 4);
    if (typePick === 0) {
      // Schwarzschild Radius calculation challenge
      const mSolar = [5, 10, 20, 100][Math.floor(Math.random() * 4)];
      const rs = (2.95 * mSolar).toFixed(1);
      const wrong1 = (2.95 * mSolar * 4).toFixed(1);
      const wrong2 = (0.5 * mSolar).toFixed(1);
      return {
        level: "باحث (تحدٍ مولّد)",
        q: `تخيّل ضغط نجم كتلته ${mSolar} أضعاف الشمس ليصبح ثقباً أسود. كم يبلغ نصف قطر أفق حدثه تقريباً (علماً أن Rₛ ≈ 2.95 × M/M☉ كم)؟`,
        options: [`~${rs} كم`, `~${wrong1} كم`, `~${wrong2} كم`],
        answer: `~${rs} كم`,
        why: `يتناسب نصف قطر شوارتزشيلد طردياً مع الكتلة: ${mSolar} × 2.95 ≈ ${rs} كم فقط!`
      };
    }
    if (typePick === 1) {
      // Stellar lifetime vs Mass challenge
      const m = [2, 4, 10][Math.floor(Math.random() * 3)];
      const lifeRatio = Math.round(Math.pow(m, 2.5));
      const yearsText = (10000 / lifeRatio) >= 1000
        ? `${(10 / lifeRatio).toFixed(2)} مليار سنة`
        : `${Math.round(10000 / lifeRatio)} مليون سنة`;
      return {
        level: "متقدّم (تحدٍ مولّد)",
        q: `إذا كان عمر الشمس ~10 مليارات سنة، فالنجم ذو الكتلة ${m} M☉ يعيش أقصر بنحو ${lifeRatio} مرة (وفق τ ∝ M⁻²·⁵). ما عمره المتوقع؟`,
        options: [yearsText, `${10 * m} مليار سنة`, "أطول من عمر الكون (100 مليار سنة)"],
        answer: yearsText,
        why: "النجوم الأثقل تحرق الهيدروجين بمعدل أعلى بكثير فتنهار سريعاً مقارنةً بالشمس."
      };
    }
    if (typePick === 2) {
      // Multi-wavelength spectroscopy challenge
      const scenarios = [
        { q: "تريد رصد نجم جنيني جديد مدفون خلف سحابة غبار كثيفة في سديم الجبار، أي مرصد يراه بوضوح؟", a: "جيمس ويب (الأشعة تحت الحمراء)", o: ["جيمس ويب (الأشعة تحت الحمراء)", "تلسكوب ضوئي مرئي عادي", "منظار يدوي في المدينة"], w: "الأشعة تحت الحمراء تتجاوز حبيبات الغبار بفضل طول موجتها الأكبر." },
        { q: "تريد كشف غاز فائق السخونة (ملايين الدرجات) ينطلق حول ثقب أسود نشط، أي نطاق تختار؟", a: "الأشعة السينية (X-Ray)", o: ["الأشعة السينية (X-Ray)", "موجات راديو باردة", "الضوء الأحمر المنخفض الطاقة"], w: "العمليات عالية الطاقة والبلازما بملايين الكلفن تشع بقوة في نطاق X-Ray." }
      ];
      const pick = scenarios[Math.floor(Math.random() * scenarios.length)];
      return { level: "مستكشف (تحدٍ مولّد)", q: pick.q, options: pick.o, answer: pick.a, why: pick.w };
    }
    // Cosmic light-time distance challenge
    const lyDist = [4.24, 25, 1344, 2540000][Math.floor(Math.random() * 4)];
    const label = lyDist >= 1e6 ? "2.54 مليون سنة" : `${lyDist} سنة`;
    return {
      level: "مبتدئ (تحدٍ مولّد)",
      q: `انفجر نجم أو أرسل وميضاً ضوئياً على بُعد ${lyDist.toLocaleString("en-US")} سنة ضوئية منا. كم استغرق الضوء ليصل إلى عيوننا اليوم؟`,
      options: [label, "يصل في اللحظة نفسها (0 ثانية)", "يحتاج ثانية واحدة لكل ألف سنة ضوئية"],
      answer: label,
      why: "كل سنة ضوئية واحدة تعادل مسافة يقطعها الضوء في عام كامل، لذا فالنظر بعيداً في الفضاء هو نظر إلى الماضي!"
    };
  }

  function renderGeneratedChallenge() {
    const c = state.currentChallenge;
    if (!c) {
      if (dom.astroQuizQ) dom.astroQuizQ.textContent = "اضغط \"تحدٍّ جديد\" لاستلام مسألة فلكية متجددة.";
      if (dom.astroQuizOpts) dom.astroQuizOpts.innerHTML = "";
      return;
    }
    if (dom.astroQuizQ) dom.astroQuizQ.innerHTML = `<span style="color:#f6c270;font-size:11.5px;">[${c.level}]</span><br />${c.q}`;
    const opts = [...c.options].sort(() => Math.random() - 0.5);
    if (dom.astroQuizOpts) {
      dom.astroQuizOpts.replaceChildren(...opts.map((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = opt;
        b.addEventListener("click", () => {
          const all = [...dom.astroQuizOpts.querySelectorAll("button")];
          all.forEach((btn) => (btn.disabled = true));
          if (opt === c.answer) {
            state.streak += 1;
            state.xp += 15;
            b.classList.add("correct");
            if (dom.astroQuizFlash) dom.astroQuizFlash.textContent = `إجابة ممتازة (+15 XP)! ${c.why}`;
          } else {
            state.streak = 0;
            b.classList.add("wrong");
            const right = all.find((btn) => btn.textContent === c.answer);
            if (right) right.classList.add("correct");
            if (dom.astroQuizFlash) dom.astroQuizFlash.textContent = `الحل الدقيق: ${c.answer} — ${c.why}`;
          }
          saveProgress();
          syncRankBadge();
          if (dom.astroQuizScore) dom.astroQuizScore.textContent = `السلسلة: ${state.streak}`;
        });
        return b;
      }));
    }
  }

  // ==================== SWITCHER, WHAT-IFS & POINTER INTERACTIONS ====================
  function switchModule(modId) {
    state.activeModule = modId;
    const map = {
      scale: dom.modScale,
      spectrum: dom.modSpectrum,
      stellar: dom.modStellar,
      blackhole: dom.modBlackHole
    };
    Object.entries(map).forEach(([k, node]) => {
      if (node) node.hidden = k !== modId;
    });
    dom.levelBar?.querySelectorAll(".level-btn").forEach((b) => b.classList.toggle("active", b.dataset.module === modId));
    renderActiveModule(0.016);
  }

  function renderActiveModule(dt = 0.016) {
    if (state.activeModule === "scale") updateCosmicScale();
    else if (state.activeModule === "spectrum") updateSpectrum();
    else if (state.activeModule === "stellar") updateStellar();
    else if (state.activeModule === "blackhole") updateBlackHole(dt);
  }

  let labPausedByVisibility = false;
  function loop(ts) {
    if (document.hidden || labPausedByVisibility) {
      state.lastRafTs = ts;
      requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.004, (ts - (state.lastRafTs || ts)) / 1000));
    state.lastRafTs = ts;
    state.simTime += dt;

    if (state.activeModule === "stellar" && state.starPlaying) {
      state.starStage = (Number(state.starStage) + dt * 11) % 100;
      if (dom.starStageSlider) dom.starStageSlider.value = String(Math.round(state.starStage));
      updateStellar();
    } else if (state.activeModule === "blackhole" || state.activeModule === "scale") {
      renderActiveModule(dt);
    }
    requestAnimationFrame(loop);
  }
  if (typeof IntersectionObserver === "function" && dom.modScale?.parentElement) {
    const labHost = dom.modScale.closest("main, .lab-shell, section") || document.body;
    const io = new IntersectionObserver((entries) => {
      labPausedByVisibility = !entries.some((e) => e.isIntersecting);
    }, { threshold: 0.02 });
    if (labHost) io.observe(labHost);
  }

  function bindEvents() {
    dom.levelBar?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-module]") || (e.target.dataset?.module ? e.target : null);
      if (btn?.dataset?.module) switchModule(btn.dataset.module);
    });

    dom.depthSwitch?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-depth]") || (e.target.dataset?.depth ? e.target : null);
      if (!btn?.dataset?.depth) return;
      state.depth = btn.dataset.depth;
      dom.depthSwitch.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      renderActiveModule(0.016);
    });

    // Hint buttons per investigation case
    document.querySelectorAll?.("button[data-hint]")?.forEach?.((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.hint;
        if (dom.astroQuizFlash) dom.astroQuizFlash.textContent = `💡 تلميح: ${HINTS[key] || ""}`;
      });
    });

    // Module 1 handlers + What-If
    dom.scaleSlider?.addEventListener("input", () => {
      state.scaleExp = Number(dom.scaleSlider.value);
      updateCosmicScale();
    });
    dom.scaleJumpRow?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-scale]") || (e.target.dataset?.scale ? e.target : null);
      if (!btn?.dataset?.scale) return;
      state.scaleExp = Number(btn.dataset.scale);
      if (dom.scaleSlider) dom.scaleSlider.value = String(state.scaleExp);
      updateCosmicScale();
    });
    dom.scaleWhatIfBtn?.addEventListener("click", () => {
      if (!dom.scaleWhatIfBox) return;
      dom.scaleWhatIfBox.hidden = !dom.scaleWhatIfBox.hidden;
      dom.scaleWhatIfBox.innerHTML =
        `<b>⚡ تجربة فكرية — لو سافرنا بسرعة الضوء 100 عام:</b> ستقطع نحو <span class="formula-pill">9.46×10¹⁷ م</span>، أي أقل من <b>1% من عرض مجرة درب التبانة وحدها!</b> لذا فالمسافات الكونية أوسع بكثير مما يتخيّله العقل اليومي.`;
    });

    // Module 2 handlers + Direct Lens Sweep & Target Click
    dom.specSlider?.addEventListener("input", () => {
      state.specValue = Number(dom.specSlider.value);
      updateSpectrum();
    });
    dom.specTargetRow?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-target]") || (e.target.dataset?.target ? e.target : null);
      if (!btn?.dataset?.target) return;
      state.specTarget = btn.dataset.target;
      dom.specTargetRow.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      updateSpectrum();
    });
    dom.specLensBtn?.addEventListener("click", () => {
      state.specLensActive = !state.specLensActive;
      dom.specLensBtn.classList.toggle("active", state.specLensActive);
      updateSpectrum();
    });
    dom.modSpectrum?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-band]") || (e.target.dataset?.band !== undefined ? e.target : null);
      if (btn?.dataset?.band !== undefined) {
        state.specValue = Number(btn.dataset.band);
        if (dom.specSlider) dom.specSlider.value = String(state.specValue);
        updateSpectrum();
      }
    });
    dom.specCanvas?.addEventListener("pointermove", (e) => {
      const rect = dom.specCanvas.getBoundingClientRect();
      state.specLensPos.nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      state.specLensPos.ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      const tgt = SPECTRUM_TARGETS[state.specTarget];
      if (tgt && dom.specScanNote) {
        const d = Math.hypot(state.specLensPos.nx - tgt.hiddenCore.nx, state.specLensPos.ny - tgt.hiddenCore.ny);
        dom.specScanNote.textContent = d < 0.09
          ? `✨ رصدتُ إشارة حارة: انقر الآن لتثبيت ${tgt.hiddenCore.label}!`
          : `امسح فوق السحابة المظلمة للعثور على المصدر المخفي... 🔍`;
      }
      if (state.activeModule === "spectrum") updateSpectrum();
    });
    dom.specCanvas?.addEventListener("click", (e) => {
      const rect = dom.specCanvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      state.specLensPos = { nx, ny };
      const tgt = SPECTRUM_TARGETS[state.specTarget];
      if (!tgt) return;
      const d = Math.hypot(nx - tgt.hiddenCore.nx, ny - tgt.hiddenCore.ny);
      if (d < 0.14 && (state.specLensActive || state.specValue >= 35)) {
        state.specFound[state.specTarget] = true;
        completeMission("case_spec");
        if (dom.specScanNote) dom.specScanNote.textContent = `✅ تم توثيق: ${tgt.hiddenCore.label}`;
        updateSpectrum();
      }
    });

    // Module 3 handlers + Clickable H-R Stars + What-If
    dom.starMassSlider?.addEventListener("input", () => {
      state.starMass = Number(dom.starMassSlider.value);
      state.inspectedHrStar = null;
      updateStellar();
    });
    dom.starStageSlider?.addEventListener("input", () => {
      state.starStage = Number(dom.starStageSlider.value);
      state.inspectedHrStar = null;
      updateStellar();
    });
    dom.modStellar?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("button[data-mass]") || (e.target.dataset?.mass ? e.target : null);
      if (btn?.dataset?.mass) {
        state.starMass = Number(btn.dataset.mass);
        state.inspectedHrStar = null;
        if (dom.starMassSlider) dom.starMassSlider.value = String(state.starMass);
        updateStellar();
      }
    });
    dom.starPlayBtn?.addEventListener("click", () => {
      state.starPlaying = !state.starPlaying;
      dom.starPlayBtn.textContent = state.starPlaying ? "⏸ إيقاف التطوّر" : "▶ تشغيل دورة الحياة";
    });
    dom.starWhatIfBtn?.addEventListener("click", () => {
      state.starMass = 20.0;
      state.starStage = 94;
      state.inspectedHrStar = null;
      if (dom.starMassSlider) dom.starMassSlider.value = "20.0";
      if (dom.starStageSlider) dom.starStageSlider.value = "94";
      if (dom.starWhatIfBox) {
        dom.starWhatIfBox.hidden = false;
        dom.starWhatIfBox.innerHTML =
          `<b>⚡ ماذا لو كانت شمسنا 20 M☉؟</b> عمرها لن يتجاوز <b>~5.6 مليون سنة</b> (مقابل 10 مليارات للشمس الحقيقية!)، فتنتهي بانفجار مستعر أعظم فائق قبل أن تتشكّل أي حياة معقدة أصلاً.`;
      }
      updateStellar();
    });
    dom.hrCanvas?.addEventListener("click", (e) => {
      const rect = dom.hrCanvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const { mapX, mapY } = hrCoords(Math.max(260, rect.width || 620), Math.max(220, rect.height || 310));
      let best = null;
      let bestDist = Infinity;
      HR_NAMED_STARS.forEach((ns) => {
        const d = Math.hypot(cx - mapX(ns.temp), cy - mapY(ns.lum));
        if (d < bestDist) { bestDist = d; best = ns; }
      });
      if (best && bestDist < 34) {
        state.inspectedHrStar = best;
        if (dom.hrInspectNote) dom.hrInspectNote.textContent = `⭐ ${best.name} — ${best.kind}`;
        if (best.id === "sirius_b") completeMission("case_hr");
        updateStellar();
      }
    });

    // Module 4 handlers + Photon Slingshot + Solar Black Hole What-If
    dom.bhAimSlider?.addEventListener("input", () => {
      state.bhAimB = Number(dom.bhAimSlider.value);
      updateBlackHole(0.016);
    });
    dom.bhPresetSlider?.addEventListener("input", () => {
      state.bhWhatIfSolar = false;
      state.bhPreset = Number(dom.bhPresetSlider.value);
      updateBlackHole(0.016);
    });
    dom.bhAlignSlider?.addEventListener("input", () => {
      state.bhAlign = Number(dom.bhAlignSlider.value);
      updateBlackHole(0.016);
    });
    dom.bhDistSlider?.addEventListener("input", () => {
      state.bhDist = Number(dom.bhDistSlider.value);
      updateBlackHole(0.016);
    });
    dom.bhPulseBtn?.addEventListener("click", launchPhoton);
    dom.bhWhatIfBtn?.addEventListener("click", () => {
      state.bhWhatIfSolar = !state.bhWhatIfSolar;
      if (dom.bhWhatIfBox) {
        dom.bhWhatIfBox.hidden = !state.bhWhatIfSolar;
        if (state.bhWhatIfSolar) {
          dom.bhWhatIfBox.innerHTML =
            `<b>⚡ ماذا لو استُبدلت الشمس بثقب أسود بنفس كتلتها (1 M☉)؟</b><br />سيكون نصف قطر أفقه <b>2.95 كم فقط</b> (أصغر من حي سكني!). والأمر المذهل: <b>الأرض لن تُبتلع أبداً</b> لأن الجاذبية على مسافة 1 AU تعتمد على الكتلة فقط، لكن ضوء الشمس سيختفي فوراً وتتجمد المحيطات!`;
        }
      }
      updateBlackHole(0.016);
    });

    dom.bhCanvas?.addEventListener("pointermove", (e) => {
      if (e.buttons !== 1 && e.pointerType === "mouse") return;
      const rect = dom.bhCanvas.getBoundingClientRect();
      const rel = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 200;
      state.bhAlign = Math.max(-100, Math.min(100, Math.round(rel)));
      if (dom.bhAlignSlider) dom.bhAlignSlider.value = String(state.bhAlign);
    });

    dom.astroQuizStart?.addEventListener("click", () => {
      state.currentChallenge = generateProceduralChallenge();
      if (dom.astroQuizFlash) dom.astroQuizFlash.textContent = "";
      renderGeneratedChallenge();
    });
  }

  function init() {
    syncRankBadge();
    renderMissions();
    state.currentChallenge = generateProceduralChallenge();
    renderGeneratedChallenge();
    bindEvents();
    switchModule("scale");
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(loop);
  }

  init();
})();
