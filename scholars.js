(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "adz_scholars_mastery_v2";

  const RANKS = [
    { minXp: 0, title: "طالب علم في بيت الحكمة" },
    { minXp: 25, title: "معاير الأسطرلاب والزيج" },
    { minXp: 55, title: "مهندس مراغة الجيوديسي" },
    { minXp: 85, title: "كبير الموقتين والمستكشفين" }
  ];

  const CITIES = {
    algiers: { name: "الجزائر", lat: 36.7 },
    baghdad: { name: "بغداد", lat: 33.3 },
    toledo: { name: "طليطلة", lat: 39.8 },
    samarkand: { name: "سمرقند", lat: 39.6 },
    cairo: { name: "القاهرة", lat: 30.0 }
  };

  const ASTRO_STARS = {
    vega: { name: "النسر الواقع (Vega)", dec: 38.8, color: "#79ffb7" },
    altair: { name: "النسر الطائر (Altair)", dec: 8.9, color: "#84d9ff" },
    aldebaran: { name: "الدبران (Aldebaran)", dec: 16.5, color: "#ffd47b" }
  };

  const SUFI_SKY_OBJECTS = [
    {
      id: "m31",
      name: "مجرة المرأة المسلسلة (M31)",
      arabicHistorical: "اللطخة السحابية في صورة المرأة المسلسلة",
      year: "964 م — كتاب صور الكواكب الثابتة",
      x: 0.28,
      y: 0.34,
      r: 18,
      isAndromeda: true,
      modernFact: "أقرب مجرة حلزونية عملاقة إلى درب التبانة على بُعد 2.5 مليون سنة ضوئية؛ رصدها الصوفي بالعين المجردة قبل اختراع التلسكوب بـ 6 قرون!"
    },
    {
      id: "aldebaran",
      name: "نجم الدبران (Aldebaran)",
      arabicHistorical: "الدبران — «الذي يتبع الثريا» في برج الثور",
      year: "القرن 10 م — التسمية العربية المعتمدة دوليًا (IAU)",
      x: 0.56,
      y: 0.62,
      r: 13,
      isAndromeda: false,
      modernFact: "عملاق أحمر برتقالي على بُعد 65 سنة ضوئية؛ حافظ فهرس الاتحاد الفلكي الدولي (IAU) على اسمه العربي حتى اليوم."
    },
    {
      id: "vega",
      name: "النسر الواقع (Vega)",
      arabicHistorical: "النسر الواقع — مرجع سطوع النجوم في الفهارس",
      year: "القرن 10 م — القدر الظاهري الأول",
      x: 0.77,
      y: 0.29,
      r: 14,
      isAndromeda: false,
      modernFact: "نجم أزرق-أبيض ساطع يُستخدم تاريخيًا كمرجع صفري لمقياس القدر الظاهري (Magnitude 0) وعلى بُعد 25 سنة ضوئية."
    },
    {
      id: "algol",
      name: "رأس الغول (Algol)",
      arabicHistorical: "رأس الغول في كوكبة حامل رأس الغول (برساوس)",
      year: "رُصد تقلب لمعانه في التراث العربي قبل توثيقه أوروبيًا",
      x: 0.38,
      y: 0.72,
      r: 12,
      isAndromeda: false,
      modernFact: "نظام نجمي ثنائي كاسف يتغيّر لمعانه دوريًا كل 2.86 يوم عندما يمر النجم الخافت أمام الساطع."
    }
  ];

  const MISSIONS = [
    {
      id: "case_astrolabe",
      xp: 25,
      title: "1) معايرة الأسطرلاب في طليطلة",
      desc: "اختر مدينة طليطلة (39.8°)، واضبط دوران الشبكة قرب ساعة الزوال (11:45–12:15) لرصد ذروة «النسر الواقع» فوق 87°."
    },
    {
      id: "case_biruni",
      xp: 30,
      title: "2) لغز جبل ناندانا للبيروني",
      desc: "اضبط زاوية الانخفاض البصرية θ يدوياً على جبل ناندانا حتى تقع قيمة نصف قطر الأرض المحسوب بين 6,180 و6,560 كم."
    },
    {
      id: "case_tusi",
      xp: 25,
      title: "3) تفكيك خدعة بطليموس بزوج الطوسي",
      desc: "فعّل وضع المقارنة مع معدل المسير (Equant) وتأكد أن الدائرة الداخلية تدور بضعف سرعة الخارجية لتوليد خط مستقيم."
    },
    {
      id: "case_sufi",
      xp: 20,
      title: "4) اصطياد «لطخة الصوفي السحابية»",
      desc: "انقر على الرصد الصحيح لمجرة المرأة المسلسلة (M31) داخل خريطة الصوفي النجمية دون تلسكوب."
    }
  ];

  const HINTS = {
    case_astrolabe: [
      "تلميح 1: افتح قائمة المدن واختر «طليطلة (39.8°)»، وتأكد أن النجم المختار هو «النسر الواقع (Vega)».",
      "تلميح 2: حرّك منزلق دوران الشبكة حتى يصل المؤشر إلى الزاوية 180° (حوالي الساعة 12:00 ظهراً فلكياً) لبلوغ الذروة قرب 89°."
    ],
    case_biruni: [
      "تلميح 1: المعادلة دقيقة جداً لدرجة أن خطأ 0.1° في الزاوية θ يغيّر نصف القطر بآلاف الكيلومترات!",
      "تلميح 2: عند ارتفاع 652 م (ارتفاع جبل ناندانا)، تقع الزاوية الدقيقة قرب 0.819°؛ وإذا غيرت الارتفاع لاحظ تغير علامة الخط الأخضر «الأفق الهندسي» على الرسم."
    ],
    case_tusi: [
      "تلميح 1: اضغط زر «مقارنة بنموذج بطليموس» ثم زر «إظهار مسار الأثر» لترى كيف يتحرك المركز دون كسر الانتظام الدائري.",
      "تلميح 2: راقب النقطة الخضراء وهي تعبر القطر ذهاباً وإياباً في خط مستقيم تام."
    ],
    case_sufi: [
      "تلميح 1: وصف الصوفي مجرة M31 بأنها «لطخة سحابية باهتة» بيضاوية الشكل وليست نجماً نقطياً.",
      "تلميح 2: ابحث في الربع العلوي الأيسر من خريطة الصوفي عن الهالة البيضاوية المائلة."
    ]
  };

  const dom = {
    rankBadge: $("scholarsRankBadge"),
    xpBadge: $("scholarsXpBadge"),
    depthSwitch: $("scholarsDepthSwitch"),
    missionsSummary: $("missionsSummary"),
    missionList: $("scholarsMissionList"),
    searchInput: $("searchInput"),
    eraFilters: $("eraFilters"),
    astroCitySelect: $("astroCitySelect"),
    astroStarSelect: $("astroStarSelect"),
    astroLat: $("astroLat"),
    astroHour: $("astroHour"),
    astroLatVal: $("astroLatVal"),
    astroHourVal: $("astroHourVal"),
    astroCanvas: $("astrolabeCanvas"),
    astroAltOut: $("astroAltOut"),
    astroDirOut: $("astroDirOut"),
    astroPoleOut: $("astroPoleOut"),
    astroQuestBanner: $("astroQuestBanner"),
    zarqaliWhatIfBtn: $("zarqaliWhatIfBtn"),
    zarqaliWhatIfBox: $("zarqaliWhatIfBox"),
    biruniCanvas: $("biruniCanvas"),
    biruniHeight: $("biruniHeight"),
    biruniDip: $("biruniDip"),
    biruniHeightVal: $("biruniHeightVal"),
    biruniDipVal: $("biruniDipVal"),
    biruniThetaOut: $("biruniThetaOut"),
    biruniRadiusOut: $("biruniRadiusOut"),
    biruniErrorOut: $("biruniErrorOut"),
    biruniAutoSnapBtn: $("biruniAutoSnapBtn"),
    biruniWhatIfBtn: $("biruniWhatIfBtn"),
    biruniWhatIfBox: $("biruniWhatIfBox"),
    biruniQuestBanner: $("biruniQuestBanner"),
    tusiCanvas: $("tusiCanvas"),
    tusiSpeed: $("tusiSpeed"),
    tusiSpeedVal: $("tusiSpeedVal"),
    tusiTrailBtn: $("tusiTrailBtn"),
    tusiCompareBtn: $("tusiCompareBtn"),
    tusiFreezeBtn: $("tusiFreezeBtn"),
    tusiReadout: $("tusiReadout"),
    tusiQuestBanner: $("tusiQuestBanner"),
    sufiCanvas: $("sufiCanvas"),
    sufiSelectNote: $("sufiSelectNote"),
    sufiQuestBanner: $("sufiQuestBanner"),
    battaniYears: $("battaniYears"),
    battaniYearsVal: $("battaniYearsVal"),
    battaniOut: $("battaniOut"),
    quizCount: $("quizCount"),
    quizScore: $("quizScore"),
    quizQuestion: $("quizQuestion"),
    quizOptions: $("quizOptions"),
    quizFeedback: $("quizFeedback"),
    quizNextBtn: $("quizNextBtn"),
    quizGenBtn: $("quizGenBtn")
  };

  const state = {
    depth: "simple",
    done: new Set(),
    hintTier: {},
    currentEra: "all",
    astroCity: "algiers",
    astroStar: "vega",
    tusiAngle: 0.4,
    tusiFrozen: false,
    tusiTrail: true,
    tusiCompareEquant: false,
    tusiEquantAngle: 0,
    sufiSelectedId: null,
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    quizMode: "curated",
    activeChallenge: null
  };

  function safeLoad() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.done)) {
        parsed.done.forEach((id) => {
          if (MISSIONS.some((m) => m.id === id)) state.done.add(id);
        });
      }
      if (parsed.depth === "deep" || parsed.depth === "simple") state.depth = parsed.depth;
    } catch {
      // ignore storage issues
    }
  }

  function safeSave() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ done: Array.from(state.done), depth: state.depth })
      );
    } catch {
      // ignore storage issues
    }
  }

  function totalXp() {
    return MISSIONS.reduce((sum, m) => (state.done.has(m.id) ? sum + m.xp : sum), 0);
  }

  function currentRank(xp) {
    let best = RANKS[0];
    for (const r of RANKS) {
      if (xp >= r.minXp) best = r;
    }
    return best.title;
  }

  function syncMasteryUI() {
    const xp = totalXp();
    const rank = currentRank(xp);
    if (dom.xpBadge) dom.xpBadge.textContent = `النقاط العلمية: ${xp} XP`;
    if (dom.rankBadge) dom.rankBadge.textContent = `الرتبة: ${rank}`;
    if (dom.missionsSummary) {
      dom.missionsSummary.textContent =
        state.done.size >= MISSIONS.length
          ? `🏆 أتقنت كل مهام المختبر التاريخي (${MISSIONS.length}/${MISSIONS.length})!`
          : `مهام التحقيق المكتملة: ${state.done.size} / ${MISSIONS.length}`;
    }

    if (dom.missionList) {
      dom.missionList.replaceChildren(
        ...MISSIONS.map((m) => {
          const item = document.createElement("div");
          const ok = state.done.has(m.id);
          item.className = `mission-row${ok ? " is-done" : ""}`;
          const t = document.createElement("strong");
          t.textContent = `${ok ? "✅" : "🎯"} ${m.title} (+${m.xp} XP)`;
          const d = document.createElement("span");
          d.textContent = m.desc;
          item.append(t, d);
          return item;
        })
      );
    }

    syncQuestBanner(dom.astroQuestBanner, "case_astrolabe");
    syncQuestBanner(dom.biruniQuestBanner, "case_biruni");
    syncQuestBanner(dom.tusiQuestBanner, "case_tusi");
    syncQuestBanner(dom.sufiQuestBanner, "case_sufi");
  }

  function syncQuestBanner(bannerEl, missionId) {
    if (!bannerEl) return;
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    const isDone = state.done.has(missionId);
    bannerEl.classList.toggle("is-solved", isDone);
    const titleEl = bannerEl.querySelector(".quest-title");
    const descEl = bannerEl.querySelector(".quest-desc");
    if (titleEl) {
      titleEl.textContent = isDone
        ? `✅ أُنجزت: ${mission.title} (+${mission.xp} XP)`
        : `🎯 مهمة نشطة: ${mission.title}`;
    }
    if (descEl) {
      descEl.textContent = isDone
        ? "تحققت المعايرة التاريخية بنجاح! يمكنك استمرار التجربة بقيم مختلفة أو كشف التناقضات."
        : mission.desc;
    }
  }

  function completeMission(missionId) {
    if (state.done.has(missionId)) return;
    state.done.add(missionId);
    try { window.ADZPassport?.recordMission?.(`scholar:${missionId}`, 25); } catch { /* ignore */ }
    safeSave();
    syncMasteryUI();
  }

  function showHint(missionId, bannerEl) {
    const hints = HINTS[missionId];
    if (!hints || !bannerEl) return;
    const tier = state.hintTier[missionId] || 0;
    const msg = hints[Math.min(tier, hints.length - 1)];
    state.hintTier[missionId] = (tier + 1) % hints.length;
    const hintBox = bannerEl.querySelector(".quest-hint");
    if (hintBox) {
      hintBox.textContent = msg;
      hintBox.hidden = false;
    }
  }

  function setDepth(depth) {
    state.depth = depth === "deep" ? "deep" : "simple";
    safeSave();
    if (dom.depthSwitch) {
      dom.depthSwitch.querySelectorAll("button[data-depth]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.depth === state.depth);
      });
    }
    document.querySelectorAll("[data-simple-note]").forEach((el) => {
      el.textContent = state.depth === "deep" ? el.dataset.deepNote || el.dataset.simpleNote : el.dataset.simpleNote;
    });
    renderAstrolabe();
    renderBiruni();
    renderBattaniDrift();
  }

  // 1. Animated Counters + Card Search & Filters
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count || "0");
    const start = typeof performance !== "undefined" ? performance.now() : 0;
    const tick = (now) => {
      const p = typeof performance !== "undefined" ? Math.min((now - start) / 650, 1) : 1;
      el.textContent = Math.floor(end * p).toLocaleString("ar-DZ");
      if (p < 1 && typeof requestAnimationFrame === "function") requestAnimationFrame(tick);
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(tick);
    else el.textContent = end.toLocaleString("ar-DZ");
  });

  const scholarCards = Array.from(document.querySelectorAll("#scholarCards .card"));
  function applyCardFilters() {
    const q = (dom.searchInput?.value || "").trim().toLowerCase();
    scholarCards.forEach((card) => {
      const matchEra = state.currentEra === "all" || card.dataset.era === state.currentEra;
      const text = (card.dataset.search || "").toLowerCase();
      const matchQuery = !q || text.includes(q);
      card.classList.toggle("hidden", !(matchEra && matchQuery));
    });
  }
  if (dom.searchInput) dom.searchInput.addEventListener("input", applyCardFilters);
  if (dom.eraFilters) {
    dom.eraFilters.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-era]");
      if (!btn) return;
      state.currentEra = btn.dataset.era || "all";
      dom.eraFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      applyCardFilters();
    });
  }

  // 2. Interactive Astrolabe Lab (City presets + Direct click/drag Rete + Quest)
  function computeAstrolabeMetrics(lat, angleDeg, starId) {
    const star = ASTRO_STARS[starId] || ASTRO_STARS.vega;
    const dec = (star.dec * Math.PI) / 180;
    const latR = (lat * Math.PI) / 180;
    const ha = ((angleDeg - 180) * Math.PI) / 180;
    const sinAlt = Math.max(-1, Math.min(1, Math.sin(latR) * Math.sin(dec) + Math.cos(latR) * Math.cos(dec) * Math.cos(ha)));
    const altDeg = (Math.asin(sinAlt) * 180) / Math.PI;
    const hourFloat = (angleDeg / 360) * 24;
    const hour = Math.floor(hourFloat);
    const mins = Math.round((hourFloat - hour) * 60) % 60;
    const dir = ha < -0.18 ? "نحو الشرق (صعود)" : ha > 0.18 ? "نحو الغرب (أفول)" : "الذروة العلوية (الزوال)";
    return { star, altDeg, hour, mins, haDeg: ((angleDeg - 180)) };
  }

  function renderAstrolabe() {
    const lat = Number(dom.astroLat?.value || 36.7);
    const angleDeg = Number(dom.astroHour?.value || 315);
    const metrics = computeAstrolabeMetrics(lat, angleDeg, state.astroStar);

    if (dom.astroLatVal) {
      const cityName = CITIES[state.astroCity]?.name || "مخصص";
      dom.astroLatVal.textContent = `${lat.toFixed(1)}° شمال (${cityName})`;
    }
    if (dom.astroHourVal) {
      dom.astroHourVal.textContent = `${String(metrics.hour).padStart(2, "0")}:${String(metrics.mins).padStart(2, "0")} (${angleDeg}°)`;
    }
    if (dom.astroAltOut) {
      dom.astroAltOut.textContent =
        metrics.altDeg >= 0
          ? `${metrics.altDeg.toFixed(1)}° فوق الأفق`
          : `${metrics.altDeg.toFixed(1)}° (تحت الأفق)`;
    }
    if (dom.astroDirOut) dom.astroDirOut.textContent = metrics.dir;
    if (dom.astroPoleOut) {
      dom.astroPoleOut.textContent =
        state.depth === "deep"
          ? `φ = ${lat.toFixed(1)}° | δ = +${metrics.star.dec.toFixed(1)}°`
          : `${lat.toFixed(1)}° ارتفاعًا`;
    }

    // Quest check: Toledo (~39.8° +/- 1.5°), Vega, altitude >= 86.5° near transit
    if (
      Math.abs(lat - 39.8) <= 1.5 &&
      state.astroStar === "vega" &&
      metrics.altDeg >= 86.5
    ) {
      completeMission("case_astrolabe");
    }

    const canvas = dom.astroCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle night sky backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.6);
    bg.addColorStop(0, "rgba(255, 212, 123, 0.12)");
    bg.addColorStop(1, "rgba(3, 9, 20, 0.96)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.53;
    const R = Math.min(W, H) * 0.41;

    // Brass Limb + Degree Ticks
    ctx.save();
    ctx.strokeStyle = "#ffd47b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    for (let d = 0; d < 360; d += 15) {
      const a = (d * Math.PI) / 180;
      ctx.strokeStyle = d % 45 === 0 ? "#ffd47b" : "rgba(255,212,123,0.45)";
      ctx.lineWidth = d % 45 === 0 ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();
    }

    // Suspension Ring (Kursi)
    ctx.strokeStyle = "#ffd47b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - R - 7, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    // Tympan / Almucantar Circles shifted by latitude
    const horizonShift = (90 - lat) * 0.25;
    ctx.strokeStyle = "rgba(132, 217, 255, 0.34)";
    ctx.lineWidth = 1;
    [0.82, 0.62, 0.42, 0.22].forEach((f) => {
      ctx.beginPath();
      ctx.arc(cx, cy - horizonShift * (1 - f), R * f, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Meridian & East-West Axes
    ctx.strokeStyle = "rgba(132, 217, 255, 0.26)";
    ctx.beginPath();
    ctx.moveTo(cx - R, cy);
    ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // Rotating Rete + Ecliptic Circle + Target Star Pointer
    const rad = ((angleDeg - 180) * Math.PI) / 180;
    ctx.translate(cx, cy);
    ctx.rotate(rad);

    ctx.strokeStyle = "#f7bf70";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -R * 0.17, R * 0.54, 0, Math.PI * 2);
    ctx.stroke();

    // Alidade Bar
    ctx.strokeStyle = "rgba(255, 224, 155, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-R * 0.92, 0);
    ctx.lineTo(R * 0.92, 0);
    ctx.stroke();

    // Selected Star Pointer (shaziyya)
    const starDist = R * Math.max(0.2, Math.min(0.84, (90 - metrics.star.dec) / 95));
    ctx.fillStyle = metrics.star.color;
    ctx.beginPath();
    ctx.arc(0, -starDist, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Horizon Altitude Bar on left side
    const barX = 24;
    const barTop = 26;
    const barH = H - 52;
    ctx.fillStyle = "rgba(132,217,255,0.12)";
    ctx.fillRect(barX, barTop, 10, barH);
    const normAlt = Math.max(0, Math.min(1, metrics.altDeg / 90));
    ctx.fillStyle = metrics.altDeg >= 0 ? metrics.star.color : "#ff7e88";
    ctx.fillRect(barX, barTop + barH * (1 - normAlt), 10, barH * normAlt);
    ctx.fillStyle = "#cfe6ff";
    ctx.font = "11px Cairo, Tahoma, sans-serif";
    ctx.fillText(`h = ${metrics.altDeg.toFixed(1)}°`, barX - 6, barTop - 8);
  }

  if (dom.astroCitySelect) {
    dom.astroCitySelect.addEventListener("change", () => {
      const key = dom.astroCitySelect.value;
      if (CITIES[key]) {
        state.astroCity = key;
        if (dom.astroLat) dom.astroLat.value = String(CITIES[key].lat);
        renderAstrolabe();
      }
    });
  }
  if (dom.astroStarSelect) {
    dom.astroStarSelect.addEventListener("change", () => {
      state.astroStar = dom.astroStarSelect.value || "vega";
      renderAstrolabe();
    });
  }
  if (dom.astroLat) {
    dom.astroLat.addEventListener("input", () => {
      renderAstrolabe();
    });
  }
  if (dom.astroHour) dom.astroHour.addEventListener("input", renderAstrolabe);
  if (dom.astroCanvas && dom.astroHour) {
    let astroDragging = false;
    const setHourFromPointer = (ev) => {
      const rect = dom.astroCanvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / Math.max(rect.width, 1)) * dom.astroCanvas.width;
      const y = ((ev.clientY - rect.top) / Math.max(rect.height, 1)) * dom.astroCanvas.height;
      const dx = x - dom.astroCanvas.width * 0.5;
      const dy = y - dom.astroCanvas.height * 0.53;
      const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 270 + 360) % 360;
      dom.astroHour.value = String(Math.round(deg / 2) * 2);
      renderAstrolabe();
    };
    dom.astroCanvas.addEventListener("pointerdown", (ev) => {
      astroDragging = true;
      setHourFromPointer(ev);
    });
    dom.astroCanvas.addEventListener("pointermove", (ev) => {
      if (astroDragging) setHourFromPointer(ev);
    });
    window.addEventListener("pointerup", () => { astroDragging = false; });
  }
  if (dom.zarqaliWhatIfBtn && dom.zarqaliWhatIfBox) {
    dom.zarqaliWhatIfBtn.addEventListener("click", () => {
      const mBaghdad = computeAstrolabeMetrics(33.3, 180, "vega");
      const mToledo = computeAstrolabeMetrics(39.8, 180, "vega");
      const diff = Math.abs(mToledo.altDeg - mBaghdad.altDeg).toFixed(1);
      dom.zarqaliWhatIfBox.hidden = false;
      dom.zarqaliWhatIfBox.textContent =
        `ماذا لو سافر رصدك من بغداد (33.3°) إلى طليطلة (39.8°) بنفس صفيحة الأسطرلاب؟ يتغير ارتفاع ذروة النسر الواقع بمقدار ${diff}°، مما يُحدث خطأ زمنيًا يصل لنصف ساعة إذا لم تُبدَّل الصفيحة — حتى اخترع الزرقالي «الصفيحة الشاملة» لتعمل في أي عرض جغرافي!`;
    });
  }

  // 3. Al-Biruni Real Measurement Lab (Independent dip slider θ!)
  const R_TRUE_KM = 6371;
  function computeBiruniMeasurement(hMeters, thetaDeg) {
    const hKm = hMeters / 1000;
    const trueCos = R_TRUE_KM / (R_TRUE_KM + hKm);
    const trueThetaDeg = (Math.acos(Math.min(1, trueCos)) * 180) / Math.PI;
    const thetaRad = (Math.max(0.05, thetaDeg) * Math.PI) / 180;
    const cosT = Math.cos(thetaRad);
    const rCalc = (hKm * cosT) / Math.max(1e-9, 1 - cosT);
    const errorPct = ((rCalc - R_TRUE_KM) / R_TRUE_KM) * 100;
    const horizonKm = Math.sqrt(2 * R_TRUE_KM * hKm + hKm * hKm);
    return { hKm, thetaDeg, trueThetaDeg, rCalc, errorPct, horizonKm };
  }

  function renderBiruni() {
    const hMeters = Number(dom.biruniHeight?.value || 652);
    const thetaDeg = Number(dom.biruniDip?.value || 0.95);
    const res = computeBiruniMeasurement(hMeters, thetaDeg);

    if (dom.biruniHeightVal) dom.biruniHeightVal.textContent = `${hMeters.toLocaleString("ar-DZ")} م`;
    if (dom.biruniDipVal) dom.biruniDipVal.textContent = `${res.thetaDeg.toFixed(3)}°`;
    if (dom.biruniThetaOut) {
      dom.biruniThetaOut.textContent =
        state.depth === "deep"
          ? `المقاسة ${res.thetaDeg.toFixed(3)}° (النظرية ${res.trueThetaDeg.toFixed(3)}°)`
          : `${res.thetaDeg.toFixed(3)}°`;
    }
    if (dom.biruniRadiusOut) {
      dom.biruniRadiusOut.textContent = `${Math.round(res.rCalc).toLocaleString("ar-DZ")} كم`;
    }
    if (dom.biruniErrorOut) {
      const absErr = Math.abs(res.errorPct);
      dom.biruniErrorOut.textContent =
        absErr <= 3
          ? `دقة ممتازة (${res.errorPct >= 0 ? "+" : ""}${res.errorPct.toFixed(1)}%)`
          : `${res.errorPct >= 0 ? "+" : ""}${res.errorPct.toFixed(0)}% انحراف عن 6,371 كم`;
    }

    if (res.rCalc >= 6180 && res.rCalc <= 6560) {
      completeMission("case_biruni");
    }

    const canvas = dom.biruniCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Visual curved Earth
    const earthCx = W * 0.44;
    const earthCy = H * 1.92;
    const earthR = H * 1.3;

    ctx.fillStyle = "rgba(38, 114, 188, 0.22)";
    ctx.strokeStyle = "#84d9ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, Math.PI * 1.24, Math.PI * 1.76);
    ctx.stroke();

    // Mountain peak
    const mScale = 18 + ((hMeters - 200) / 3800) * 44;
    const mx = earthCx - 64;
    const myBase = earthCy - Math.sqrt(earthR * earthR - 64 * 64);
    const peakY = myBase - mScale;

    ctx.fillStyle = "#c9a568";
    ctx.beginPath();
    ctx.moveTo(mx - 28, myBase + 3);
    ctx.lineTo(mx, peakY);
    ctx.lineTo(mx + 28, myBase + 3);
    ctx.closePath();
    ctx.fill();

    // Horizontal reference
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mx, peakY);
    ctx.lineTo(mx + 220, peakY);
    ctx.stroke();
    ctx.setLineDash([]);

    // True Geometric Horizon Tangent Point
    const hx = earthCx + 96;
    const hy = earthCy - Math.sqrt(earthR * earthR - 96 * 96);
    ctx.fillStyle = "#79ffb7";
    ctx.beginPath();
    ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "11px Cairo, Tahoma, sans-serif";
    ctx.fillText("الأفق الحقيقي", hx - 22, hy + 16);

    // User's Sighting Beam scaled visually against true theta
    const trueBeamAngle = Math.atan2(hy - peakY, hx - mx);
    const ratio = res.thetaDeg / Math.max(0.05, res.trueThetaDeg);
    const userBeamAngle = trueBeamAngle * Math.max(0.35, Math.min(2.1, ratio));
    const beamLen = 215;
    const ux = mx + Math.cos(userBeamAngle) * beamLen;
    const uy = peakY + Math.sin(userBeamAngle) * beamLen;

    const matched = Math.abs(res.errorPct) <= 3;
    ctx.strokeStyle = matched ? "#79ffb7" : "#ffd47b";
    ctx.lineWidth = matched ? 2.5 : 2;
    ctx.beginPath();
    ctx.moveTo(mx, peakY);
    ctx.lineTo(ux, uy);
    ctx.stroke();

    ctx.fillStyle = matched ? "#79ffb7" : "#ffe7a8";
    ctx.fillText(`زاوية العضادة θ = ${res.thetaDeg.toFixed(3)}°`, mx + 44, peakY + 18);
  }

  if (dom.biruniHeight) dom.biruniHeight.addEventListener("input", renderBiruni);
  if (dom.biruniDip) dom.biruniDip.addEventListener("input", renderBiruni);
  if (dom.biruniAutoSnapBtn) {
    dom.biruniAutoSnapBtn.addEventListener("click", () => {
      const hMeters = Number(dom.biruniHeight?.value || 652);
      const trueTheta = computeBiruniMeasurement(hMeters, 1).trueThetaDeg;
      if (dom.biruniDip) dom.biruniDip.value = trueTheta.toFixed(3);
      renderBiruni();
    });
  }
  if (dom.biruniWhatIfBtn && dom.biruniWhatIfBox) {
    dom.biruniWhatIfBtn.addEventListener("click", () => {
      const seaLevel = computeBiruniMeasurement(2, 0.045);
      dom.biruniWhatIfBox.hidden = false;
      dom.biruniWhatIfBox.textContent =
        `ماذا لو قاس البيروني من شاطئ البحر (ارتفاع 2 م فقط)؟ تصغر زاوية الانخفاض إلى ${seaLevel.trueThetaDeg.toFixed(3)}° فقط — وهي أصغر من تأثير الانكسار الضوئي في الغلاف الجوي وأدق تدرجات الأسطرلاب، لذا كان الصعود إلى جبل ناندانا (652 م) شرطًا عبقريًا للنجاح!`;
    });
  }

  // 4. Expanded Interactive Tusi-Couple & Equant Comparison
  function drawTusiStep() {
    if (!state.tusiFrozen) {
      const speed = Number(dom.tusiSpeed?.value || 1.0);
      state.tusiAngle += 0.028 * speed;
      // Non-uniform equant speed effect
      state.tusiEquantAngle += (0.028 + 0.015 * Math.cos(state.tusiEquantAngle)) * speed;
    }
    const canvas = dom.tusiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const R = Math.min(W, H) * 0.36;
    const r = R / 2;
    const cx = state.tusiCompareEquant ? W * 0.3 : W * 0.5;
    const cy = H * 0.52;

    // Outer Circle
    ctx.strokeStyle = "rgba(132, 217, 255, 0.48)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Linear Axis
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx - R, cy);
    ctx.lineTo(cx + R, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Optional Linear Trail Glow
    if (state.tusiTrail) {
      ctx.strokeStyle = "rgba(121, 255, 183, 0.48)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - R, cy);
      ctx.lineTo(cx + R, cy);
      ctx.stroke();
    }

    // Inner rolling circle (center moves at theta, inner point rotates -2*theta)
    const sx = cx + r * Math.cos(state.tusiAngle);
    const sy = cy + r * Math.sin(state.tusiAngle);
    ctx.strokeStyle = "#ffd47b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Point P oscillating purely linearly along diameter!
    const px = cx + R * Math.cos(state.tusiAngle);
    ctx.strokeStyle = "rgba(255,212,123,0.4)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    ctx.fillStyle = "#79ffb7";
    ctx.beginPath();
    ctx.arc(px, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d9ecff";
    ctx.font = "11px Cairo, Tahoma, sans-serif";
    ctx.fillText("زوج الطوسي (دوران منتظم)", cx - 54, cy + R + 16);

    // Optional Ptolemy Equant side-by-side comparison
    if (state.tusiCompareEquant) {
      const ex = W * 0.74;
      const ey = H * 0.52;
      const eR = R * 0.92;
      const equantOffset = eR * 0.34;
      ctx.strokeStyle = "rgba(255, 132, 132, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, eR, 0, Math.PI * 2);
      ctx.stroke();

      // Earth & Equant point
      ctx.fillStyle = "#84d9ff";
      ctx.beginPath();
      ctx.arc(ex - equantOffset, ey, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8585";
      ctx.beginPath();
      ctx.arc(ex + equantOffset, ey, 3.5, 0, Math.PI * 2);
      ctx.fill();

      const epX = ex + eR * Math.cos(state.tusiEquantAngle);
      const epY = ey + eR * Math.sin(state.tusiEquantAngle);
      ctx.strokeStyle = "rgba(255,132,132,0.4)";
      ctx.beginPath();
      ctx.moveTo(ex + equantOffset, ey);
      ctx.lineTo(epX, epY);
      ctx.stroke();

      ctx.fillStyle = "#ff8585";
      ctx.beginPath();
      ctx.arc(epX, epY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffc9c9";
      ctx.fillText("بطليموس: سرعة متغيرة!", ex - 52, ey + R + 16);
    }

    if (dom.tusiSpeedVal && dom.tusiSpeed) {
      dom.tusiSpeedVal.textContent = `${Number(dom.tusiSpeed.value).toFixed(1)}×`;
    }
    if (dom.tusiReadout) {
      const disp = (Math.cos(state.tusiAngle) * 100).toFixed(0);
      dom.tusiReadout.textContent = state.tusiCompareEquant
        ? `الموضع الخطي لزوج الطوسي: ${disp}% | نموذج بطليموس يكسر انتظام الدوران بتسارع غير متماثل`
        : `إزاحة النقطة الخضراء على المحور: ${disp}% (حركة خطية خالصة من دائرتين منتظمتين!)`;
    }
  }

  if (dom.tusiTrailBtn) {
    dom.tusiTrailBtn.addEventListener("click", () => {
      state.tusiTrail = !state.tusiTrail;
      dom.tusiTrailBtn.classList.toggle("active", state.tusiTrail);
      drawTusiStep();
    });
  }
  if (dom.tusiCompareBtn) {
    dom.tusiCompareBtn.addEventListener("click", () => {
      state.tusiCompareEquant = !state.tusiCompareEquant;
      dom.tusiCompareBtn.classList.toggle("active", state.tusiCompareEquant);
      if (state.tusiCompareEquant && state.tusiTrail) {
        completeMission("case_tusi");
      }
      drawTusiStep();
    });
  }
  if (dom.tusiFreezeBtn) {
    dom.tusiFreezeBtn.addEventListener("click", () => {
      state.tusiFrozen = !state.tusiFrozen;
      dom.tusiFreezeBtn.textContent = state.tusiFrozen ? "▶ استئناف" : "⏸ تجميد اللحظة";
      drawTusiStep();
    });
  }

  // 5. Al-Sufi Star Catalog + Al-Battani Calendar Drift
  function renderSufiChart() {
    const canvas = dom.sufiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Parchment-Cosmos chart style
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, "rgba(18, 42, 78, 0.96)");
    bg.addColorStop(1, "rgba(4, 10, 22, 0.99)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Faint constellation grid lines
    ctx.strokeStyle = "rgba(255, 212, 123, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 65) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 35; y < H; y += 55) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Background tiny stars
    for (let i = 0; i < 42; i += 1) {
      const sx = ((i * 89 + 23) % (W - 20)) + 10;
      const sy = ((i * 53 + 17) % (H - 20)) + 10;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,212,123,0.48)" : "rgba(215,235,255,0.42)";
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    // Catalog Objects
    SUFI_SKY_OBJECTS.forEach((obj) => {
      const px = obj.x * W;
      const py = obj.y * H;
      const selected = state.sufiSelectedId === obj.id;
      if (obj.isAndromeda) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.42);
        const neb = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
        neb.addColorStop(0, "rgba(255, 232, 175, 0.86)");
        neb.addColorStop(0.5, "rgba(132, 217, 255, 0.34)");
        neb.addColorStop(1, "rgba(132, 217, 255, 0)");
        ctx.fillStyle = neb;
        ctx.scale(1.6, 0.65);
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = obj.id === "aldebaran" ? "#ffbe73" : "#d8eeff";
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = selected ? "#79ffb7" : "rgba(255, 212, 123, 0.5)";
      ctx.lineWidth = selected ? 2 : 1;
      ctx.beginPath();
      ctx.arc(px, py, obj.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = selected ? "#79ffb7" : "#dbeeff";
      ctx.font = "11px Cairo, Tahoma, sans-serif";
      ctx.fillText(obj.id === "m31" ? "لطخة سحابية؟" : obj.name.split(" ")[0], px - 24, py + obj.r + 13);
    });
  }

  function inspectSufiAt(normX, normY) {
    let best = null;
    let bestD = Infinity;
    SUFI_SKY_OBJECTS.forEach((obj) => {
      const d = Math.hypot(obj.x - normX, obj.y - normY);
      if (d < bestD) {
        bestD = d;
        best = obj;
      }
    });
    if (!best || bestD > 0.16) return null;
    state.sufiSelectedId = best.id;
    renderSufiChart();
    if (dom.sufiSelectNote) {
      dom.sufiSelectNote.textContent = `${best.name} (${best.arabicHistorical}): ${best.modernFact}`;
    }
    if (best.id === "m31") completeMission("case_sufi");
    return best;
  }

  if (dom.sufiCanvas) {
    dom.sufiCanvas.addEventListener("click", (ev) => {
      const rect = dom.sufiCanvas.getBoundingClientRect();
      const nx = (ev.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (ev.clientY - rect.top) / Math.max(rect.height, 1);
      inspectSufiAt(nx, ny);
    });
  }

  function renderBattaniDrift() {
    if (!dom.battaniYears || !dom.battaniOut) return;
    const years = Number(dom.battaniYears.value || 500);
    if (dom.battaniYearsVal) dom.battaniYearsVal.textContent = `${years} سنة`;
    const MODERN_YEAR = 365.24219;
    const BATTANI_YEAR = 365 + (5 * 3600 + 46 * 60 + 24) / 86400; // 365.2405556 d
    const JULIAN_YEAR = 365.25;
    const battaniDriftDays = Math.abs(BATTANI_YEAR - MODERN_YEAR) * years;
    const julianDriftDays = Math.abs(JULIAN_YEAR - MODERN_YEAR) * years;
    dom.battaniOut.textContent =
      `بعد ${years} سنة: خطأ البتاني = ${battaniDriftDays.toFixed(2)} يومًا فقط، مقابل خطأ التقويم اليولياني = ${julianDriftDays.toFixed(2)} يومًا!`;
  }
  if (dom.battaniYears) dom.battaniYears.addEventListener("input", renderBattaniDrift);

  // 6. Curated + Endless Procedural Quiz
  const CURATED_QUIZ = [
    {
      q: "من هو العالم الذي رصد مجرة المرأة المسلسلة (M31) ووصفها في كتاب «صور الكواكب الثابتة» قبل التلسكوب؟",
      options: ["عبد الرحمن الصوفي", "ابن الشاطر", "الزرقالي"],
      ans: 0,
      info: "وثق الصوفي أندروميدا كـ «لطخة سحابية» عام 964م في شيراز."
    },
    {
      q: "أي أداة ابتكرها الزرقالي في الأندلس لتعمل في أي خط عرض جغرافي دون تبديل الصفائح؟",
      options: ["الربع المجيب", "الصفيحة الشاملة (الزرقالية)", "الزيج الإيلخاني"],
      ans: 1,
      info: "الصفيحة الشاملة ألغت الحاجة لحمل عدة صفائح نحاسية عند السفر."
    },
    {
      q: "كيف حسب أبو الريحان البيروني نصف قطر الأرض في القرن الحادي عشر؟",
      options: ["بحفر نفق عميق", "من قمة جبل بقياس ارتفاعه وزاوية انخفاض الأفق", "بمراقبة خسوف القمر فقط"],
      ans: 1,
      info: "استخدم المثلثات وقياس ارتفاع جبل ناندانا في الهند ليصل لدقة تفوق 99%."
    },
    {
      q: "ما المشكلة الفيزيائية التي عالجها نصير الدين الطوسي باختراع «زوج الطوسي»؟",
      options: ["سرعة الضوء", "نقطة معدل المسير (Equant) غير المنتظمة في نموذج بطليموس", "انكسار الشهب"],
      ans: 1,
      info: "حوّل الحركة الدائرية المنتظمة المزدوجة إلى حركة خطية مترددة دون كسر المبادئ الهندسية."
    },
    {
      q: "من الذي قاس طول السنة الشمسية بدقة استثنائية (365 يومًا و5 ساعات و46 دقيقة و24 ثانية)؟",
      options: ["أبو عبد الله البتاني", "الخوارزمي", "الصوفي"],
      ans: 0,
      info: "بلغ خطأ البتاني في طول السنة أقل من دقيقتين فقط مقارنة بالقياس الحديث."
    },
    {
      q: "أين عمل علاء الدين ابن الشاطر عندما طوّر نماذجه الكوكبية والقمرية الدقيقة؟",
      options: ["مرصد مراغة", "دمشق", "قرطبة"],
      ans: 1,
      info: "عمل ابن الشاطر رئيسًا للموقتين بالجامع الأموي في دمشق في القرن 14م."
    }
  ];

  function generateProceduralQuestion() {
    const pick = Math.floor(Math.random() * 3);
    if (pick === 0) {
      const cityKeys = Object.keys(CITIES);
      const city = CITIES[cityKeys[Math.floor(Math.random() * cityKeys.length)]];
      const wrongA = (city.lat + 14.5).toFixed(1);
      const wrongB = Math.max(8, city.lat - 12.0).toFixed(1);
      return {
        q: `إذا نصبت الأسطرلاب ليلاً في مدينة «${city.name}» (خط عرض ${city.lat.toFixed(1)}° شمال)، فما ارتفاع نجم القطب تقريبًا فوق الأفق؟`,
        options: [`${city.lat.toFixed(1)}°`, `${wrongA}°`, `${wrongB}°`],
        ans: 0,
        info: "قاعدة الأسطرلاب الأساسية: ارتفاع نجم القطب يساوي خط عرض الراصد الجغرافي."
      };
    }
    if (pick === 1) {
      const star = SUFI_SKY_OBJECTS[Math.floor(Math.random() * SUFI_SKY_OBJECTS.length)];
      const others = SUFI_SKY_OBJECTS.filter((s) => s.id !== star.id).slice(0, 2);
      return {
        q: `أي جرم سماوي وثّقه عبد الرحمن الصوفي بهذا الوصف أو الاسم: «${star.arabicHistorical}»؟`,
        options: [others[0].name, star.name, others[1].name],
        ans: 1,
        info: star.modernFact
      };
    }
    const h = 450 + Math.floor(Math.random() * 8) * 150;
    const trueTheta = computeBiruniMeasurement(h, 1).trueThetaDeg;
    return {
      q: `في تجربة البيروني من جبل ارتفاعه ${h} مترًا، إذا صَغُرت زاوية انخفاض الأفق θ قليلاً عن قيمتها الصحيحة (${trueTheta.toFixed(2)}°)، فماذا يحدث لنصف قطر الأرض المحسوب؟`,
      options: [
        "يكبر القطر المحسوب بسرعة عن 6,371 كم",
        "ينقص القطر ليصبح قريبًا من الصفر",
        "يبقى ثابتًا دائمًا عند 6,371 كم"
      ],
      ans: 0,
      info: "لأن المقام (1 - cos θ) يصغر بتربيع الزاوية، فأي نقصان في θ يضخّم الناتج بشكل حاد."
    };
  }

  function renderQuiz() {
    const item = state.quizMode === "procedural" && state.activeChallenge
      ? state.activeChallenge
      : CURATED_QUIZ[state.quizIndex];
    state.quizAnswered = false;
    if (dom.quizCount) {
      dom.quizCount.textContent =
        state.quizMode === "procedural"
          ? "🎲 تحدٍّ حسابي وتاريخي مُولَّد"
          : `السؤال ${state.quizIndex + 1} / ${CURATED_QUIZ.length}`;
    }
    if (dom.quizScore) dom.quizScore.textContent = `النقاط: ${state.quizScore}`;
    if (dom.quizQuestion) dom.quizQuestion.textContent = item.q;
    if (dom.quizFeedback) dom.quizFeedback.textContent = "اختر الإجابة الصحيحة للتحقق الفوري:";
    if (!dom.quizOptions) return;

    dom.quizOptions.replaceChildren(
      ...item.options.map((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-opt";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          if (state.quizAnswered) return;
          state.quizAnswered = true;
          const isCorrect = idx === item.ans;
          if (isCorrect) state.quizScore += 1;
          if (dom.quizScore) dom.quizScore.textContent = `النقاط: ${state.quizScore}`;
          Array.from(dom.quizOptions.children).forEach((child, cIdx) => {
            if (cIdx === item.ans) child.classList.add("is-correct");
            else if (cIdx === idx && !isCorrect) child.classList.add("is-wrong");
          });
          if (dom.quizFeedback) {
            dom.quizFeedback.textContent = `${isCorrect ? "✅ إجابة صحيحة! " : "❌ غير دقيقة — "}${item.info}`;
          }
        });
        return btn;
      })
    );
  }

  if (dom.quizNextBtn) {
    dom.quizNextBtn.addEventListener("click", () => {
      state.quizMode = "curated";
      state.quizIndex = (state.quizIndex + 1) % CURATED_QUIZ.length;
      if (state.quizIndex === 0) state.quizScore = 0;
      renderQuiz();
    });
  }
  if (dom.quizGenBtn) {
    dom.quizGenBtn.addEventListener("click", () => {
      state.quizMode = "procedural";
      state.activeChallenge = generateProceduralQuestion();
      renderQuiz();
    });
  }

  // Event wiring for depth switch & hints
  if (dom.depthSwitch) {
    dom.depthSwitch.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-depth]");
      if (btn) setDepth(btn.dataset.depth);
    });
  }

  document.querySelectorAll("button[data-hint]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.hint;
      const banner = btn.closest(".quest-banner");
      showHint(id, banner);
    });
  });

  // Expose lightweight state helper for deterministic verification scripts
  if (typeof window !== "undefined") {
    window.__SCHOLARS_LAB__ = {
      computeAstrolabeMetrics,
      computeBiruniMeasurement,
      inspectSufiAt,
      generateProceduralQuestion,
      getState: () => ({
        depth: state.depth,
        xp: totalXp(),
        done: Array.from(state.done),
        rank: currentRank(totalXp())
      })
    };
  }

  // Boot
  safeLoad();
  setDepth(state.depth);
  syncMasteryUI();
  renderAstrolabe();
  renderBiruni();
  renderSufiChart();
  renderBattaniDrift();
  renderQuiz();

  let tusiVisible = true;
  const tusiEl = document.getElementById("tusiCanvas");
  if (typeof IntersectionObserver === "function" && tusiEl) {
    new IntersectionObserver((entries) => {
      tusiVisible = entries.some((e) => e.isIntersecting);
    }, { threshold: 0.05 }).observe(tusiEl);
  }

  const animateTusiLoop = () => {
    if (!document.hidden && tusiVisible) drawTusiStep();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(animateTusiLoop);
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(animateTusiLoop);
  else drawTusiStep();
})();
