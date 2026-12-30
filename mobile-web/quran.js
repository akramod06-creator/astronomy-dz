(() => {
  const $ = (id) => document.getElementById(id);
  const PROGRESS_KEY = "adz_ramadan_progress_v1";
  const KHATMA_KEY = "adz_ramadan_khatma_day_v1";
  const MASTERY_KEY = "adz_quran_contemplation_v2";

  const RANKS = [
    { minXp: 0, title: "متأمّل في آفاق السماء" },
    { minXp: 25, title: "راصد المنازل والأفلاك" },
    { minXp: 55, title: "باحث في السنن الكونية" },
    { minXp: 85, title: "متقن المختبر الكوني والتدبري" }
  ];

  const MISSIONS = [
    {
      id: "q_moon_cradle",
      xp: 25,
      title: "1) منزلة العرجون القديم (يس: 39)",
      desc: "في وضع «أطوار القمر»، حرّك الشريط نحو أواخر الشهر القمري (يوم 26.0 – 28.5) لمشاهدة الهلال المتناقص الدقيق كالعرجون."
    },
    {
      id: "q_orbit_balance",
      xp: 25,
      title: "2) اتزان الفلك (الأنبياء: 33 / يس: 40)",
      desc: "في وضع «الميكانيكا المدارية»، اضبط السرعة المدارية قرب الاتزان (0.95× – 1.08×) وأطلق المدار دون سقوط أو إفلات."
    },
    {
      id: "q_atmos_shield",
      xp: 25,
      title: "3) اختبار السقف المحفوظ (الأنبياء: 32)",
      desc: "في وضع «درع الغلاف الجوي»، اجعل كثافة الغلاف ≥ 80% وأطلق موجة شهب لمشاهدة احتراقها وحجب الأشعة الضارة."
    },
    {
      id: "q_cosmic_redshift",
      xp: 25,
      title: "4) الانزياح الأحمر للتوسع (الذاريات: 47)",
      desc: "في وضع «اتساع الكون»، مدّد معامل المقياس إلى ≥ 2.20× لترصد تباعد المجرات وانزياح الطيف نحو الأحمر."
    }
  ];

  const HINTS = {
    q_moon_cradle: [
      "تلميح 1: اختر تبويب «أطوار القمر»، واسحب شريط عمر القمر نحو اليمين بعد البدر والتربيع الأخير.",
      "تلميح 2: عندما يصل عمر القمر بين 26 و28.5 يوماً تصبح زاوية الشمس حادة فتراه هلالاً نحيلاً مقوّساً."
    ],
    q_orbit_balance: [
      "تلميح 1: إذا كانت السرعة أقل من 0.8× يغلب الجذب، وإذا تجاوزت 1.4× تفلت الأرض من جاذبية الشمس.",
      "تلميح 2: اضبط شريط السرعة المدارية قرب 1.00× لتبقى الحركة منتظمة في فلك مستقر."
    ],
    q_atmos_shield: [
      "تلميح 1: افتح تبويب «السقف المحفوظ والشهب»، وتأكد أن شريط كثافة الغلاف فوق 80%.",
      "تلميح 2: اضغط زر «☄️ إطلاق موجة شهب» لمراقبة توهج الشهب وتبخرها في الميزوسفير."
    ],
    q_cosmic_redshift: [
      "تلميح 1: اختر تبويب «اتساع الكون»، ثم حرّك شريط معامل التمدد فوق 2.20×.",
      "تلميح 2: لاحظ كيف يتمدد طول الموجة في الشريط السفلي من الأزرق نحو الأحمر مع ابتعاد المجرات."
    ]
  };

  const CARD_VLAB_MAP = [
    { topic: "cosmos", mode: "expand", badge: "مقاربة كونية معاصرة" },
    { topic: "cosmos", mode: "orbit", badge: "حقيقة مدارية رصدية" },
    { topic: "sunmoon", mode: "moon", badge: "ظاهرة ضوئية ورصدية" },
    { topic: "sunmoon", mode: "daynight", badge: "ظاهرة فلكية يومية" },
    { topic: "earth", mode: "shield", badge: "حماية فيزيائية جوية" },
    { topic: "cosmos", mode: "expand", badge: "قراءة تدبرية معاصرة" },
    { topic: "sunmoon", mode: "orbit", badge: "حركة مجرّية رصدية" },
    { topic: "sunmoon", mode: "orbit", badge: "اتزان الميكانيكا المدارية" },
    { topic: "sunmoon", mode: "moon", badge: "تقويم فلكي ومنازل" },
    { topic: "stars", mode: "lighttime", badge: "ملاحة نجمية وفضائية" },
    { topic: "stars", mode: "lighttime", badge: "فيزياء سرعة الضوء" },
    { topic: "stars", mode: "shield", badge: "احتراق الشهب الجوي" },
    { topic: "stars", mode: "lighttime", badge: "خرائط الكوكبات السماوية" }
  ];

  const cards = [...document.querySelectorAll(".cards .card")];
  const stats = [...document.querySelectorAll("[data-count]")];
  const dom = {
    rankBadge: $("quranRankBadge"),
    xpBadge: $("quranXpBadge"),
    depthSwitch: $("quranDepthSwitch"),
    missionsSummary: $("quranMissionsSummary"),
    missionList: $("quranMissionList"),
    ramadanBadge: $("ramadanBadge"),
    ramadanHijri: $("ramadanHijri"),
    ramadanMoon: $("ramadanMoon"),
    ramadanIllum: $("ramadanIllum"),
    ramadanMoonCanvas: $("ramadanMoonCanvas"),
    ramadanPlanDay: $("ramadanPlanDay"),
    ramadanPlanProgress: $("ramadanPlanProgress"),
    ramadanPlanHint: $("ramadanPlanHint"),
    dailyBtn: $("ramadanDailyBtn"),
    doneBtn: $("ramadanDoneBtn"),
    continueBtn: $("ramadanContinueBtn"),
    resetBtn: $("ramadanResetBtn"),
    qFilters: $("quranFilters"),
    vTabs: $("vlabTabs"),
    vCanvas: $("vlabCanvas"),
    vCaption: $("vlabCaption"),
    vQuestBanner: $("vlabQuestBanner"),
    vMoonWrap: $("vlabMoonSliderWrap"),
    vMoonSlider: $("vlabMoonSlider"),
    vMoonLabel: $("vlabMoonDayLabel"),
    vMoonSyncBtn: $("vlabMoonSyncBtn"),
    vOrbitWrap: $("vlabOrbitWrap"),
    vOrbitSlider: $("vlabOrbitSlider"),
    vOrbitLabel: $("vlabOrbitVal"),
    vDayWrap: $("vlabDayWrap"),
    vDaySpeedSlider: $("vlabDaySpeedSlider"),
    vDaySpeedVal: $("vlabDaySpeedVal"),
    vShieldWrap: $("vlabShieldWrap"),
    vShieldSlider: $("vlabShieldSlider"),
    vShieldVal: $("vlabShieldVal"),
    vMeteorBtn: $("vlabMeteorBtn"),
    vLightWrap: $("vlabLightWrap"),
    vLightDistSlider: $("vlabLightDistSlider"),
    vLightDistVal: $("vlabLightDistVal"),
    vLightPulseBtn: $("vlabLightPulseBtn"),
    vExpandWrap: $("vlabExpandWrap"),
    vExpandSlider: $("vlabExpandSlider"),
    vExpandVal: $("vlabExpandVal"),
    qQuizCount: $("qQuizCount"),
    qQuizScore: $("qQuizScore"),
    qQuizQuestion: $("qQuizQuestion"),
    qQuizOptions: $("qQuizOptions"),
    qQuizFeedback: $("qQuizFeedback"),
    qQuizNextBtn: $("qQuizNextBtn"),
    qQuizGenBtn: $("qQuizGenBtn")
  };

  const state = {
    depth: "simple",
    done: new Set(),
    hintTier: {},
    vMode: "moon",
    tick: 0,
    orbitAngle: 0,
    orbitRadius: 56,
    orbitLog: "",
    dayPhase: 0.4,
    meteors: [],
    shieldTriggered: false,
    lightPulseProgress: 0.35,
    lightPulseActive: true,
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    quizMode: "curated",
    activeChallenge: null
  };

  // Ramadan Persistence Helpers (100% preserved)
  function toLatinDigits(value) {
    return (value || "")
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  }

  function animateCount(item, target) {
    const start = typeof performance !== "undefined" ? performance.now() : 0;
    const duration = 700;
    const step = (now) => {
      const p = typeof performance !== "undefined" ? Math.min((now - start) / duration, 1) : 1;
      item.textContent = Math.floor(target * p).toLocaleString("ar-DZ");
      if (p < 1 && typeof requestAnimationFrame === "function") requestAnimationFrame(step);
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(step);
    else item.textContent = target.toLocaleString("ar-DZ");
  }

  function refreshHud() {
    const cardCount = cards.length;
    const linksCount = document.querySelectorAll(".cards .sources a").length;
    if (stats[0]) stats[0].dataset.count = String(cardCount);
    if (stats[1]) stats[1].dataset.count = String(linksCount);
    if (stats[2]) stats[2].dataset.count = String(cardCount);
    stats.forEach((item) => animateCount(item, Number(item.dataset.count || "0")));
  }

  function readProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  function saveProgress(nextIndex) {
    try {
      localStorage.setItem(PROGRESS_KEY, String(nextIndex));
    } catch {
      // ignore
    }
  }

  function clampKhatmaDay(day) {
    return Math.min(30, Math.max(1, Number(day) || 1));
  }

  function readKhatmaDay(defaultDay = 1) {
    try {
      const raw = localStorage.getItem(KHATMA_KEY);
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 30) return parsed;
    } catch {
      // ignore
    }
    return clampKhatmaDay(defaultDay);
  }

  function saveKhatmaDay(day) {
    try {
      localStorage.setItem(KHATMA_KEY, String(clampKhatmaDay(day)));
    } catch {
      // ignore
    }
  }

  function hasKhatmaDay() {
    try {
      return localStorage.getItem(KHATMA_KEY) !== null;
    } catch {
      return false;
    }
  }

  function safeLoadMastery() {
    try {
      const raw = localStorage.getItem(MASTERY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.done)) {
        parsed.done.forEach((id) => {
          if (MISSIONS.some((m) => m.id === id)) state.done.add(id);
        });
      }
      if (parsed.depth === "deep" || parsed.depth === "simple") state.depth = parsed.depth;
    } catch {
      // ignore
    }
  }

  function safeSaveMastery() {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify({ done: Array.from(state.done), depth: state.depth }));
    } catch {
      // ignore
    }
  }

  function totalXp() {
    return MISSIONS.reduce((acc, m) => (state.done.has(m.id) ? acc + m.xp : acc), 0);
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
    if (dom.xpBadge) dom.xpBadge.textContent = `النقاط المعرفية: ${xp} XP`;
    if (dom.rankBadge) dom.rankBadge.textContent = `الرتبة: ${currentRank(xp)}`;
    if (dom.missionsSummary) {
      dom.missionsSummary.textContent =
        state.done.size >= MISSIONS.length
          ? `🏆 أتممت كل تجارب التدبر الكوني (${MISSIONS.length}/${MISSIONS.length})!`
          : `تجارب الاستكشاف المنجزة: ${state.done.size} / ${MISSIONS.length}`;
    }

    if (dom.missionList) {
      dom.missionList.replaceChildren(
        ...MISSIONS.map((m) => {
          const row = document.createElement("div");
          const ok = state.done.has(m.id);
          row.className = `mission-row${ok ? " is-done" : ""}`;
          const t = document.createElement("strong");
          t.textContent = `${ok ? "✅" : "🔭"} ${m.title} (+${m.xp} XP)`;
          const d = document.createElement("span");
          d.textContent = m.desc;
          row.append(t, d);
          return row;
        })
      );
    }
    syncModeQuestBanner();
  }

  function completeMission(id) {
    if (state.done.has(id)) return;
    state.done.add(id);
    try { window.ADZPassport?.recordMission?.(`quran:${id}`, 20); } catch { /* ignore */ }
    safeSaveMastery();
    syncMasteryUI();
  }

  function activeMissionForMode(mode) {
    if (mode === "moon") return "q_moon_cradle";
    if (mode === "orbit") return "q_orbit_balance";
    if (mode === "shield") return "q_atmos_shield";
    if (mode === "expand") return "q_cosmic_redshift";
    return null;
  }

  function syncModeQuestBanner() {
    if (!dom.vQuestBanner) return;
    const mId = activeMissionForMode(state.vMode);
    if (!mId) {
      dom.vQuestBanner.hidden = true;
      return;
    }
    dom.vQuestBanner.hidden = false;
    const m = MISSIONS.find((x) => x.id === mId);
    const done = state.done.has(mId);
    dom.vQuestBanner.classList.toggle("is-solved", done);
    const tEl = dom.vQuestBanner.querySelector(".quest-title");
    const dEl = dom.vQuestBanner.querySelector(".quest-desc");
    const hBtn = dom.vQuestBanner.querySelector("button[data-vlab-hint]");
    if (tEl) tEl.textContent = done ? `✅ مكتمل: ${m.title}` : `🎯 تحدّي هذا المختبر: ${m.title}`;
    if (dEl) dEl.textContent = m.desc;
    if (hBtn) hBtn.dataset.vlabHint = mId;
  }

  function partNumber(parts, type) {
    const raw = parts.find((p) => p.type === type)?.value || "";
    const n = Number(toLatinDigits(raw).replace(/[^\d-]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }

  function getHijri(date = new Date()) {
    try {
      const arFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      const enFormatter = new Intl.DateTimeFormat("en-u-ca-islamic", {
        day: "numeric",
        month: "numeric",
        year: "numeric"
      });
      const parts = enFormatter.formatToParts(date);
      return {
        day: partNumber(parts, "day"),
        month: partNumber(parts, "month"),
        year: partNumber(parts, "year"),
        text: arFormatter.format(date)
      };
    } catch {
      return { day: 0, month: 0, year: 0, text: "غير متاح في هذا المتصفح" };
    }
  }

  function daysUntilNextRamadan() {
    const today = new Date();
    for (let i = 0; i <= 390; i += 1) {
      const d = new Date(today.getTime() + i * 86400000);
      const h = getHijri(d);
      if (h.month === 9 && h.day === 1) return i;
    }
    return null;
  }

  function moonPhaseInfo(date = new Date()) {
    const daySinceJ2000 = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
    const synodic = 29.530588853;
    const Ddeg = (297.8502 + 12.19074912 * daySinceJ2000) % 360;
    const Ms = ((357.5291 + 0.98560028 * daySinceJ2000) * Math.PI) / 180;
    const Mm = ((134.9634 + 13.06499295 * daySinceJ2000) * Math.PI) / 180;
    const elongDeg = (((Ddeg + 6.289 * Math.sin(Mm) - 2.1 * Math.sin(Ms)) % 360) + 360) % 360;
    const age = (elongDeg / 360) * synodic;
    const illumination = Math.round(((1 - Math.cos((elongDeg * Math.PI) / 180)) / 2) * 100);

    let phase = "محاق";
    if (age >= 1.2 && age < 6.4) phase = "هلال متزايد";
    else if (age >= 6.4 && age < 8.4) phase = "تربيع أول";
    else if (age >= 8.4 && age < 13.6) phase = "أحدب متزايد";
    else if (age >= 13.6 && age < 16.0) phase = "بدر مكتمل";
    else if (age >= 16.0 && age < 21.1) phase = "أحدب متناقص";
    else if (age >= 21.1 && age < 23.2) phase = "تربيع أخير";
    else if (age >= 23.2 && age < 28.3) phase = "هلال متناقص (كالعرجون القديم)";
    return { phase, illumination, age, elongDeg };
  }

  function drawLunarDiscAt(ctx, cx, cy, r, elongDeg) {
    ctx.fillStyle = "#111b2e";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const rad = (elongDeg * Math.PI) / 180;
    const waxing = elongDeg <= 180;
    const cosE = Math.cos(rad);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#f4dfb8";
    ctx.beginPath();
    ctx.arc(cx, cy, r, waxing ? -Math.PI / 2 : Math.PI / 2, waxing ? Math.PI / 2 : Math.PI * 1.5);
    ctx.fill();

    ctx.fillStyle = cosE > 0 ? "#111b2e" : "#f4dfb8";
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0.5, Math.abs(cosE) * r), r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(247, 193, 114, 0.52)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function renderRamadanBox() {
    const hijri = getHijri(new Date());
    if (!dom.ramadanBadge || !dom.ramadanHijri || !dom.ramadanMoon || !dom.ramadanIllum) return hijri;
    const moon = moonPhaseInfo(new Date());
    const days = daysUntilNextRamadan();
    dom.ramadanHijri.textContent = hijri.text;
    dom.ramadanMoon.textContent = moon.phase;
    dom.ramadanIllum.textContent = `${moon.illumination.toLocaleString("ar-DZ")}%`;
    if (dom.ramadanMoonCanvas) {
      const mCtx = dom.ramadanMoonCanvas.getContext("2d");
      mCtx.clearRect(0, 0, dom.ramadanMoonCanvas.width, dom.ramadanMoonCanvas.height);
      drawLunarDiscAt(mCtx, dom.ramadanMoonCanvas.width / 2, dom.ramadanMoonCanvas.height / 2, dom.ramadanMoonCanvas.width * 0.42, moon.elongDeg);
    }

    if (hijri.month === 9) dom.ramadanBadge.textContent = `رمضان: اليوم ${hijri.day.toLocaleString("ar-DZ")}`;
    else if (Number.isFinite(days)) dom.ramadanBadge.textContent = `متبقي تقريبًا ${days.toLocaleString("ar-DZ")} يوم لرمضان`;
    else dom.ramadanBadge.textContent = "وضع رمضان الفلكي جاهز";
    return hijri;
  }

  function dayToCardIndex(day) {
    if (!cards.length) return 0;
    return (clampKhatmaDay(day) - 1) % cards.length;
  }

  function cardTitle(index) {
    return cards[index]?.querySelector("h2")?.textContent?.trim() || `بطاقة ${index + 1}`;
  }

  function focusCard(index, save = true) {
    if (!cards.length) return;
    const safeIndex = ((index % cards.length) + cards.length) % cards.length;
    cards.forEach((card) => card.classList.remove("ramadan-focus"));
    const target = cards[safeIndex];
    if (!target) return;
    target.classList.add("ramadan-focus");
    if (typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (save) saveProgress(safeIndex + 1);
  }

  function renderKhatmaPlan(hijri = getHijri(new Date())) {
    const fallback = hijri?.month === 9 && hijri?.day >= 1 && hijri?.day <= 30 ? hijri.day : 1;
    const day = readKhatmaDay(fallback);
    const progressPct = Math.round((day / 30) * 100);
    if (dom.ramadanPlanDay) dom.ramadanPlanDay.textContent = `اليوم ${day.toLocaleString("ar-DZ")} / 30`;
    if (dom.ramadanPlanProgress) dom.ramadanPlanProgress.style.width = `${Math.max(2, progressPct)}%`;
    if (dom.ramadanPlanHint) dom.ramadanPlanHint.textContent = `ورد اليوم: ${cardTitle(dayToCardIndex(day))}`;
  }

  if (dom.dailyBtn) {
    dom.dailyBtn.addEventListener("click", () => {
      const h = getHijri(new Date());
      const fallback = h.month === 9 && h.day >= 1 && h.day <= 30 ? h.day : 1;
      focusCard(dayToCardIndex(readKhatmaDay(fallback)), true);
    });
  }
  if (dom.doneBtn) {
    dom.doneBtn.addEventListener("click", () => {
      const next = Math.min(30, readKhatmaDay(1) + 1);
      saveKhatmaDay(next);
      renderKhatmaPlan();
      focusCard(dayToCardIndex(next), true);
      if (dom.ramadanBadge && next === 30) dom.ramadanBadge.textContent = "مبارك! وصلت لليوم 30 من الخطة الرمضانية";
    });
  }
  if (dom.continueBtn) {
    dom.continueBtn.addEventListener("click", () => {
      focusCard(readProgress() % Math.max(cards.length, 1), true);
    });
  }
  if (dom.resetBtn) {
    dom.resetBtn.addEventListener("click", () => {
      saveKhatmaDay(1);
      renderKhatmaPlan();
      focusCard(0, true);
    });
  }

  // Decorate each card with Epistemic Provenance badge + Launch Interactive Lab button
  cards.forEach((card, i) => {
    const info = CARD_VLAB_MAP[i] || { topic: "cosmos", mode: "expand", badge: "ربط معرفي" };
    card.dataset.topic = info.topic;
    const h2 = card.querySelector("h2");
    if (h2 && !card.querySelector(".card-epistemic")) {
      const tag = document.createElement("span");
      tag.className = "card-epistemic";
      tag.textContent = info.badge;
      h2.insertAdjacentElement("afterend", tag);
    }
    const sources = card.querySelector(".sources");
    if (sources && !card.querySelector(".card-launch-btn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card-launch-btn";
      btn.textContent = "🔭 محاكاة هذه الظاهرة";
      btn.addEventListener("click", () => {
        setVLabMode(info.mode);
        if (dom.vCanvas && typeof dom.vCanvas.scrollIntoView === "function") {
          dom.vCanvas.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
      sources.appendChild(btn);
    }
  });

  if (dom.qFilters) {
    dom.qFilters.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-topic]");
      if (!btn) return;
      const topic = btn.dataset.topic || "all";
      dom.qFilters.querySelectorAll(".q-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      cards.forEach((card) => {
        card.classList.toggle("is-hidden", topic !== "all" && card.dataset.topic !== topic);
      });
    });
  }

  // Visual Contemplation Lab (6 Scientific Interactive Engines)
  const VLAB_META = {
    moon: {
      simple: "يسار: هندسة الشمس والأرض والقمر من الأعلى | يمين: منظر الطور من الأرض حتى «العرجون القديم».",
      deep: "الطور القمري دالة في زاوية الاستطالة θ: الإضاءة I = (1 - cos θ)/2 خلال شهر اقتراني = 29.53 يوماً."
    },
    orbit: {
      simple: "راقب توازن الجذب الشمسي مع السرعة المماسية؛ إذا بطأت يسقط الجسم وإذا زادت عن حد الإفلات يغادر المدار!",
      deep: "السرعة المدارية الدائرية v = √(GM/r)؛ وعند v ≥ √2·v_circ تتحقق سرعة الإفلات الهذلولية (e ≥ 1)."
    },
    daynight: {
      simple: "دوران الأرض حول محورها المائل 23.4° يكوّر النهار والليل باستمرار دون أن يسبق أحدهما الآخر.",
      deep: "الفاصل الضوئي (Terminator) منحنى كروي ناتج عن تعامد أشعة الشمس المتوازية على كرة مائلة المحور."
    },
    shield: {
      simple: "حرّك كثافة الغلاف وأطلق شهباً لترى كيف يحرق الميزوسفير الشهب ويحجب الأوزون أشعة UV كـ «سقف محفوظ».",
      deep: "تمتص طبقة الأوزون نحو 97-99% من الأشعة فوق البنفسجية المتوسطة UV-B بينما تتبخر الشهب بالاحتكاك الجوي على ارتفاع ~80 كم."
    },
    lighttime: {
      simple: "لضخامة المسافات الكونية، يصل ضوء النجم بعد سنوات أو ملايين السنين؛ ما تراه هو «موقعه في الماضي».",
      deep: "عند مسافة d (بالسنة الضوئية) يصبح زمن الوصول Δt = d/c، وبسبب الحركة الخاصة يتحرك النجم فعلياً عن الموضع المرصود."
    },
    expand: {
      simple: "حرّك معامل التوسع الكوني لترى كيف يتمدد الفضاء بين المجرات وينزاح طيف الضوء نحو الأحمر.",
      deep: "قانون هابل–لوميتر v = H₀·d وتمدد الطول الموجي (1 + z) = λ_obs / λ₀ = a₀ / a_emit."
    }
  };

  function setVLabMode(mode) {
    state.vMode = mode || "moon";
    if (dom.vTabs) {
      dom.vTabs.querySelectorAll(".vlab-tab").forEach((b) => b.classList.toggle("active", b.dataset.mode === state.vMode));
    }
    if (dom.vMoonWrap) dom.vMoonWrap.style.display = state.vMode === "moon" ? "grid" : "none";
    if (dom.vOrbitWrap) dom.vOrbitWrap.style.display = state.vMode === "orbit" ? "grid" : "none";
    if (dom.vDayWrap) dom.vDayWrap.style.display = state.vMode === "daynight" ? "grid" : "none";
    if (dom.vShieldWrap) dom.vShieldWrap.style.display = state.vMode === "shield" ? "grid" : "none";
    if (dom.vLightWrap) dom.vLightWrap.style.display = state.vMode === "lighttime" ? "grid" : "none";
    if (dom.vExpandWrap) dom.vExpandWrap.style.display = state.vMode === "expand" ? "grid" : "none";
    updateCaption();
    syncModeQuestBanner();
    const hBox = dom.vQuestBanner?.querySelector(".quest-hint");
    if (hBox) hBox.hidden = true;
  }

  function updateCaption() {
    if (!dom.vCaption) return;
    const entry = VLAB_META[state.vMode] || VLAB_META.moon;
    dom.vCaption.textContent = state.depth === "deep" ? entry.deep : entry.simple;
  }

  function checkMoonQuest(age) {
    if (age >= 26.0 && age <= 28.5) completeMission("q_moon_cradle");
  }

  function spawnMeteorWave() {
    const density = Number(dom.vShieldSlider?.value || 90);
    for (let i = 0; i < 4; i += 1) {
      state.meteors.push({
        x: 30 + i * 75 + Math.random() * 20,
        y: 10 + Math.random() * 14,
        vx: 1.1 + Math.random() * 0.5,
        vy: 1.55 + Math.random() * 0.4,
        life: 1,
        burned: false
      });
    }
    state.shieldTriggered = true;
    if (density >= 80) completeMission("q_atmos_shield");
  }

  function checkExpandQuest(scaleFactor) {
    if (scaleFactor >= 2.2) completeMission("q_cosmic_redshift");
  }

  function renderVLabFrame() {
    state.tick += 0.03;
    const canvas = dom.vCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (state.vMode === "moon") {
      const age = Number(dom.vMoonSlider ? dom.vMoonSlider.value : 7);
      const elongDeg = (age / 29.53) * 360;
      const rad = (elongDeg * Math.PI) / 180;
      checkMoonQuest(age);

      // Left: Top-Down Orbital Geometry
      const ecx = W * 0.28;
      const ecy = H * 0.52;
      const orbitR = 52;
      // Sun rays coming from left edge
      ctx.fillStyle = "rgba(255, 212, 123, 0.16)";
      ctx.fillRect(0, 0, 14, H);
      ctx.fillStyle = "#ffd47b";
      ctx.font = "10px Cairo, Tahoma, sans-serif";
      ctx.fillText("أشعة الشمس →", 16, 18);

      ctx.strokeStyle = "rgba(132, 217, 255, 0.3)";
      ctx.beginPath();
      ctx.arc(ecx, ecy, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#4fa4ff";
      ctx.beginPath();
      ctx.arc(ecx, ecy, 12, 0, Math.PI * 2);
      ctx.fill();

      const mx = ecx + Math.cos(Math.PI + rad) * orbitR;
      const my = ecy - Math.sin(Math.PI + rad) * orbitR;
      ctx.fillStyle = "#f4dfb8";
      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, Math.PI * 2);
      ctx.fill();

      // Right: Earth View Lunar Disc
      drawLunarDiscAt(ctx, W * 0.74, H * 0.48, 44, elongDeg);
      const illum = Math.round(((1 - Math.cos(rad)) / 2) * 100);
      ctx.fillStyle = "#ffe6bf";
      ctx.fillText(`إضاءة ${illum}% | عمر ${age.toFixed(1)} يوم`, W * 0.56, H - 14);
      if (age >= 26.0 && age <= 28.5) {
        ctx.fillStyle = "#79ffb7";
        ctx.fillText("العرجون القديم", W * 0.66, 20);
      }
    } else if (state.vMode === "orbit") {
      const vMult = Number(dom.vOrbitSlider?.value || 1.0);
      if (dom.vOrbitLabel) dom.vOrbitLabel.textContent = `${vMult.toFixed(2)}×`;
      const cx = W * 0.5;
      const cy = H * 0.52;
      const baseR = 58;
      // Orbital physics response: balanced ~1.0 -> stable ellipse, <0.8 -> spiral in, >1.41 -> escape!
      state.orbitAngle += 0.04 * (2 - Math.min(1.4, vMult * 0.6));
      if (vMult >= 1.41) {
        state.orbitRadius = Math.min(145, state.orbitRadius + 0.55);
      } else if (vMult <= 0.75) {
        state.orbitRadius = Math.max(18, state.orbitRadius - 0.35);
      } else {
        const targetR = baseR * Math.min(1.45, vMult * vMult);
        state.orbitRadius += (targetR - state.orbitRadius) * 0.08;
      }

      if (vMult >= 0.95 && vMult <= 1.08) completeMission("q_orbit_balance");

      // Sun
      const sunGrad = ctx.createRadialGradient(cx, cy, 3, cx, cy, 24);
      sunGrad.addColorStop(0, "#fff2bd");
      sunGrad.addColorStop(0.5, "#ffae44");
      sunGrad.addColorStop(1, "rgba(255,140,30,0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();

      // Reference Orbit Ring
      ctx.strokeStyle = "rgba(132, 217, 255, 0.25)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Planet
      const px = cx + Math.cos(state.orbitAngle) * state.orbitRadius;
      const py = cy + Math.sin(state.orbitAngle) * state.orbitRadius * 0.78;
      ctx.fillStyle = vMult >= 1.41 ? "#ff9b7d" : vMult <= 0.75 ? "#ffd47b" : "#79ffb7";
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#dbeeff";
      ctx.font = "11px Cairo, Tahoma, sans-serif";
      const statusText =
        vMult >= 1.41
          ? "⚠️ سرعة الإفلات! الجرم يغادر المدار"
          : vMult <= 0.75
            ? "⚠️ سرعة منخفضة جداً! الغلبة للجاذبية"
            : "✅ اتزان فلكي: كلٌّ في فلك يسبحون";
      ctx.fillText(statusText, 16, 22);
    } else if (state.vMode === "daynight") {
      const spinSpeed = Number(dom.vDaySpeedSlider?.value || 1.0);
      if (dom.vDaySpeedVal) dom.vDaySpeedVal.textContent = `${spinSpeed.toFixed(1)}×`;
      state.dayPhase += 0.025 * spinSpeed;

      const cx = W * 0.45;
      const cy = H * 0.52;
      const r = 64;

      // Tilted axial line (23.4°)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((23.4 * Math.PI) / 180);
      ctx.strokeStyle = "rgba(255, 212, 123, 0.5)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(0, -r - 14);
      ctx.lineTo(0, r + 14);
      ctx.stroke();
      ctx.setLineDash([]);

      // Earth disc
      ctx.fillStyle = "#164682";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();

      // Rotating continents
      ctx.fillStyle = "#5ee39a";
      const shift = ((state.dayPhase * 32) % (r * 2.4)) - r * 1.2;
      ctx.beginPath();
      ctx.ellipse(shift, -14, 18, 11, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(shift - 44, 18, 14, 16, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Solar Terminator shading (Sun on right)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
      grad.addColorStop(0, "rgba(2, 7, 18, 0.94)");
      grad.addColorStop(0.46, "rgba(8, 22, 48, 0.62)");
      grad.addColorStop(0.56, "rgba(255, 212, 123, 0.08)");
      grad.addColorStop(1, "rgba(132, 217, 255, 0.2)");
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      // Sun
      ctx.fillStyle = "#ffd47b";
      ctx.beginPath();
      ctx.arc(W - 44, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe6b8";
      ctx.font = "11px Cairo, Tahoma, sans-serif";
      ctx.fillText("محور مائل 23.4° | يكوّر الليل على النهار", 14, 20);
    } else if (state.vMode === "shield") {
      const density = Number(dom.vShieldSlider?.value || 90);
      if (dom.vShieldVal) dom.vShieldVal.textContent = `${density}%`;
      const groundY = H - 24;
      const atmoTop = groundY - 20 - (density / 100) * 95;

      // Ground
      ctx.fillStyle = "#19334d";
      ctx.fillRect(0, groundY, W, H - groundY);

      // Atmosphere + Ozone Band
      if (density > 5) {
        const gAtmo = ctx.createLinearGradient(0, atmoTop, 0, groundY);
        gAtmo.addColorStop(0, `rgba(132, 217, 255, ${(density / 100) * 0.14})`);
        gAtmo.addColorStop(0.4, `rgba(121, 255, 183, ${(density / 100) * 0.22})`);
        gAtmo.addColorStop(1, `rgba(60, 140, 230, ${(density / 100) * 0.36})`);
        ctx.fillStyle = gAtmo;
        ctx.fillRect(0, atmoTop, W, groundY - atmoTop);
      }

      // Meteors animation
      state.meteors = state.meteors.filter((m) => m.life > 0.05 && m.y < groundY + 4);
      state.meteors.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        const insideAtmo = density >= 45 && m.y >= atmoTop + 12;
        if (insideAtmo) {
          m.life -= (density / 100) * 0.045;
        }
        ctx.strokeStyle = insideAtmo ? "rgba(255, 196, 108, 0.92)" : "#b5d8ff";
        ctx.lineWidth = insideAtmo ? 2.8 : 1.5;
        ctx.beginPath();
        ctx.moveTo(m.x - m.vx * 8, m.y - m.vy * 8);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();

        ctx.fillStyle = insideAtmo ? "#fff2bd" : "#9ec6f2";
        ctx.beginPath();
        ctx.arc(m.x, m.y, insideAtmo ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = "#dbeeff";
      ctx.font = "11px Cairo, Tahoma, sans-serif";
      ctx.fillText(
        density >= 80
          ? "🛡️ درع الأوزون والميزوسفير فعّال: الشهب تتبخر قبل الأرض"
          : "⚠️ غلاف ضعيف: الشهب والإشعاعات تصل السطح!",
        14,
        20
      );
    } else if (state.vMode === "lighttime") {
      const distLy = Number(dom.vLightDistSlider?.value || 25);
      if (dom.vLightDistVal) dom.vLightDistVal.textContent = `${distLy} سنة ضوئية`;
      if (state.lightPulseActive) {
        state.lightPulseProgress = (state.lightPulseProgress + 0.014) % 1;
      }

      const earthX = 48;
      const earthY = H * 0.6;
      const starPastX = W - 62;
      const starPastY = H * 0.34;
      // Actual moved star position due to proper motion while light traveled!
      const driftShift = Math.min(72, distLy * 0.9);
      const starNowY = starPastY + driftShift * 0.55;

      // Dashed line of past light
      ctx.strokeStyle = "rgba(255, 212, 123, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(starPastX, starPastY);
      ctx.lineTo(earthX, earthY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Past Star Ghost (Where we see it!)
      ctx.strokeStyle = "#ffd47b";
      ctx.beginPath();
      ctx.arc(starPastX, starPastY, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffe5ad";
      ctx.font = "10.5px Cairo, Tahoma, sans-serif";
      ctx.fillText("الموقع المرصود (الماضي)", starPastX - 90, starPastY - 14);

      // True current star position
      ctx.fillStyle = "#79ffb7";
      ctx.beginPath();
      ctx.arc(starPastX - driftShift * 0.3, starNowY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText("مكانه الفعلي الآن", starPastX - driftShift * 0.3 - 78, starNowY + 18);

      // Photon traveling toward Earth
      const px = starPastX + (earthX - starPastX) * state.lightPulseProgress;
      const py = starPastY + (earthY - starPastY) * state.lightPulseProgress;
      ctx.fillStyle = "#fff5cc";
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Earth
      ctx.fillStyle = "#4fa4ff";
      ctx.beginPath();
      ctx.arc(earthX, earthY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cde6ff";
      ctx.fillText(`الزمن الضوئي = ${distLy} سنة للوصول`, 14, 20);
    } else {
      // Cosmic Expansion + Live Redshift Spectrometer
      const scaleFactor = Number(dom.vExpandSlider?.value || 1.6);
      if (dom.vExpandVal) dom.vExpandVal.textContent = `${scaleFactor.toFixed(2)}×`;
      checkExpandQuest(scaleFactor);

      const cx = W * 0.5;
      const cy = H * 0.44;
      ctx.strokeStyle = "rgba(132, 212, 255, 0.16)";
      for (let k = -3; k <= 3; k += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 24 * scaleFactor, 0);
        ctx.lineTo(cx + k * 24 * scaleFactor, H - 40);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, cy + k * 18 * scaleFactor);
        ctx.lineTo(W, cy + k * 18 * scaleFactor);
        ctx.stroke();
      }

      const galaxies = [[-1.5, -1], [1.4, -0.8], [-1.2, 1.0], [1.6, 0.9], [0, -1.3]];
      const zVal = Math.max(0, scaleFactor - 1);
      galaxies.forEach(([gx, gy]) => {
        ctx.fillStyle = zVal > 1.0 ? "#ff8a75" : "#ffd47b";
        ctx.beginPath();
        ctx.arc(cx + gx * 24 * scaleFactor, cy + gy * 18 * scaleFactor, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Bottom Spectral Redshift Bar
      const specY = H - 30;
      const barGrad = ctx.createLinearGradient(20, specY, W - 20, specY);
      barGrad.addColorStop(0, "#4c7eff");
      barGrad.addColorStop(0.5, "#7effa4");
      barGrad.addColorStop(1, "#ff4d4d");
      ctx.fillStyle = barGrad;
      ctx.fillRect(20, specY, W - 40, 8);

      const markerX = 20 + Math.min(1, zVal / 2.2) * (W - 44);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(markerX, specY - 4, 4, 16);
      ctx.font = "11px Cairo, Tahoma, sans-serif";
      ctx.fillText(`الانزياح الأحمر z = ${zVal.toFixed(2)}`, 20, specY - 8);
    }
  }

  if (dom.vTabs) {
    dom.vTabs.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-mode]");
      if (btn) setVLabMode(btn.dataset.mode);
    });
  }
  if (dom.vMoonSlider) {
    const initAge = Number(moonPhaseInfo().age.toFixed(1));
    dom.vMoonSlider.value = String(initAge);
    if (dom.vMoonLabel) dom.vMoonLabel.textContent = `يوم ${initAge}`;
    dom.vMoonSlider.addEventListener("input", () => {
      const val = Number(dom.vMoonSlider.value);
      if (dom.vMoonLabel) dom.vMoonLabel.textContent = `يوم ${val.toFixed(1)}`;
      renderVLabFrame();
    });
  }
  if (dom.vMoonSyncBtn && dom.vMoonSlider) {
    dom.vMoonSyncBtn.addEventListener("click", () => {
      const nowAge = Number(moonPhaseInfo().age.toFixed(1));
      dom.vMoonSlider.value = String(nowAge);
      if (dom.vMoonLabel) dom.vMoonLabel.textContent = `يوم ${nowAge} (الليلة)`;
      renderVLabFrame();
    });
  }
  if (dom.vOrbitSlider) dom.vOrbitSlider.addEventListener("input", renderVLabFrame);
  if (dom.vDaySpeedSlider) dom.vDaySpeedSlider.addEventListener("input", renderVLabFrame);
  if (dom.vShieldSlider) dom.vShieldSlider.addEventListener("input", renderVLabFrame);
  if (dom.vMeteorBtn) dom.vMeteorBtn.addEventListener("click", spawnMeteorWave);
  if (dom.vLightDistSlider) dom.vLightDistSlider.addEventListener("input", renderVLabFrame);
  if (dom.vLightPulseBtn) {
    dom.vLightPulseBtn.addEventListener("click", () => {
      state.lightPulseProgress = 0;
      state.lightPulseActive = true;
      renderVLabFrame();
    });
  }
  if (dom.vExpandSlider) dom.vExpandSlider.addEventListener("input", renderVLabFrame);

  // Quest Hints
  if (dom.vQuestBanner) {
    const hBtn = dom.vQuestBanner.querySelector("button[data-vlab-hint]");
    if (hBtn) {
      hBtn.addEventListener("click", () => {
        const mId = hBtn.dataset.vlabHint;
        const arr = HINTS[mId];
        if (!arr) return;
        const tier = state.hintTier[mId] || 0;
        const box = dom.vQuestBanner.querySelector(".quest-hint");
        if (box) {
          box.textContent = arr[Math.min(tier, arr.length - 1)];
          box.hidden = false;
        }
        state.hintTier[mId] = (tier + 1) % arr.length;
      });
    }
  }

  // Depth Switch
  if (dom.depthSwitch) {
    dom.depthSwitch.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-depth]");
      if (!btn) return;
      state.depth = btn.dataset.depth === "deep" ? "deep" : "simple";
      safeSaveMastery();
      dom.depthSwitch.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.depth === state.depth));
      updateCaption();
    });
  }

  // Curated + Procedural Contemplative Quiz
  const Q_QUIZ = [
    {
      q: "ما التمييز المنهجي الدقيق الذي تعتمده هذه الواجهة عند ربط الآيات بالظواهر الكونية؟",
      options: [
        "اعتمادها تقاطعاً معرفياً وتدبرياً يحترم أهل التفسير",
        "إلغاء التفاسير والاعتماد على رقم واحد فقط",
        "اعتبار كل صورة فنية حقيقة رصدية نهائية"
      ],
      ans: 0,
      info: "نربط النص بالتدبر والرصد الفلكي الحديث مع حفظ اختصاص أهل التفسير."
    },
    {
      q: "لماذا يبدو الهلال في آخر الشهر القمري شبيهاً بـ «العرجون القديم»؟",
      options: [
        "لأن القمر يتقلص حجمه المادي فعلياً",
        "بسبب زاوية الإضاءة الشمسية الضيقة جداً قبيل المحاق",
        "بسبب مرور القمر داخل ظل المريخ"
      ],
      ans: 1,
      info: "المساحة المضاءة الظاهرية تنكمش لقوس رفيع حين يقترب القمر من اتجاه الشمس في السماء."
    },
    {
      q: "كيف يظهر توسّع الكون رصدياً في تلسكوبات مثل هابل وجيمس ويب؟",
      options: [
        "الانزياح الأحمر لطيف المجرات البعيدة وتباعد المسافات",
        "اقتراب الشمس من القمر كل عام",
        "اختفاء طبقة الأوزون نهاراً"
      ],
      ans: 0,
      info: "تمدد نسيج الفضاء يطيل الموجات الضوئية القادمة من المجرات البعيدة نحو الأحمر."
    },
    {
      q: "أي طبقة وظاهرة جوية تجعل الأرض «سقفاً محفوظاً» أمام النيازك الدقيقة؟",
      options: [
        "انعدام الجاذبية كلياً",
        "الاحتكاك الهوائي في الغلاف الجوي وامتصاص الأوزون لـ UV",
        "دوران المشتري فقط"
      ],
      ans: 1,
      info: "يتبخر معظم الشهب في الميزوسفير بفعل الحرارة الاحتكاكية ويمتص الأوزون الإشعاع الضار."
    }
  ];

  function generateProceduralContemplation() {
    const bank = [
      () => {
        const d = 15 + Math.floor(Math.random() * 8) * 10;
        return {
          q: `إذا رصدنا اليوم نجماً يبعد عنا ${d} سنة ضوئية («فَلَا أُقْسِمُ بِمَوَاقِعِ النُّجُومِ»)، فمتى غادر هذا الضوء النجم؟`,
          options: [`قبل ${d} سنة أرضية`, `في هذه الثانية نفسها`, `بعد ${d} سنة قادمة`],
          ans: 0,
          info: `الضوء يقطع سنة ضوئية واحدة في سنة، لذا نرى النجم على حالته وموقعه قبل ${d} سنة.`
        };
      },
      () => {
        const v = Math.random() > 0.5 ? 1.5 : 0.6;
        const msg = v > 1.4 ? "يفلت الكوكب من الجاذبية" : "يسحب الجذب الشمسي الكوكب للداخل";
        return {
          q: `في محاكاة «كُلٌّ فِي فَلَكٍ يَسْبَحُونَ»، إذا ارتفعت أو انخفضت السرعة المدارية إلى ${v.toFixed(1)}× عن الاتزان، فماذا يحدث للمسار؟`,
          options: [msg, "يتوقف الزمن تماماً", "يبقى المدار دائرياً دون تغير"],
          ans: 0,
          info: "المدار المستقر يوازن بين قوة الجذب المركزية والسرعة المماسية المحددة."
        };
      }
    ];
    return bank[Math.floor(Math.random() * bank.length)]();
  }

  function renderQuranQuiz() {
    const item = state.quizMode === "procedural" && state.activeChallenge
      ? state.activeChallenge
      : Q_QUIZ[state.quizIndex];
    state.quizAnswered = false;
    if (dom.qQuizCount) {
      dom.qQuizCount.textContent = state.quizMode === "procedural" ? "🎲 تحدٍّ معرفي مُولَّد" : `السؤال ${state.quizIndex + 1} / ${Q_QUIZ.length}`;
    }
    if (dom.qQuizScore) dom.qQuizScore.textContent = `النقاط: ${state.quizScore}`;
    if (dom.qQuizQuestion) dom.qQuizQuestion.textContent = item.q;
    if (dom.qQuizFeedback) dom.qQuizFeedback.textContent = "اختر التفسير العلمي والمنهجي الأدق:";
    if (!dom.qQuizOptions) return;

    dom.qQuizOptions.replaceChildren(
      ...item.options.map((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-opt";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          if (state.quizAnswered) return;
          state.quizAnswered = true;
          const ok = idx === item.ans;
          if (ok) state.quizScore += 1;
          if (dom.qQuizScore) dom.qQuizScore.textContent = `النقاط: ${state.quizScore}`;
          Array.from(dom.qQuizOptions.children).forEach((ch, cIdx) => {
            if (cIdx === item.ans) ch.classList.add("is-correct");
            else if (cIdx === idx && !ok) ch.classList.add("is-wrong");
          });
          if (dom.qQuizFeedback) dom.qQuizFeedback.textContent = `${ok ? "✅ صحيح! " : "❌ راجع الفكرة: "}${item.info}`;
        });
        return btn;
      })
    );
  }

  if (dom.qQuizNextBtn) {
    dom.qQuizNextBtn.addEventListener("click", () => {
      state.quizMode = "curated";
      state.quizIndex = (state.quizIndex + 1) % Q_QUIZ.length;
      if (state.quizIndex === 0) state.quizScore = 0;
      renderQuranQuiz();
    });
  }
  if (dom.qQuizGenBtn) {
    dom.qQuizGenBtn.addEventListener("click", () => {
      state.quizMode = "procedural";
      state.activeChallenge = generateProceduralContemplation();
      renderQuranQuiz();
    });
  }

  if (typeof window !== "undefined") {
    window.__QURAN_LAB__ = {
      moonPhaseInfo,
      setVLabMode,
      spawnMeteorWave,
      generateProceduralContemplation,
      getState: () => ({
        vMode: state.vMode,
        depth: state.depth,
        xp: totalXp(),
        done: Array.from(state.done),
        rank: currentRank(totalXp())
      })
    };
  }

  // Boot
  refreshHud();
  const hijriNow = renderRamadanBox();
  if (!hasKhatmaDay()) {
    saveKhatmaDay(hijriNow?.month === 9 && hijriNow?.day >= 1 && hijriNow?.day <= 30 ? hijriNow.day : 1);
  }
  renderKhatmaPlan(hijriNow);
  safeLoadMastery();
  syncMasteryUI();
  setVLabMode("moon");
  renderQuranQuiz();

  const animateLoop = () => {
    renderVLabFrame();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(animateLoop);
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(animateLoop);
  else renderVLabFrame();
})();
