(() => {
  const $ = (id) => document.getElementById(id);
  const ui = {
    botTitle: $("botTitle"),
    botSubtitle: $("botSubtitle"),
    detailModeLabel: $("detailModeLabel"),
    detailMode: $("detailMode"),
    aiHeading: $("aiHeading"),
    aiModeLabel: $("aiModeLabel"),
    aiMode: $("aiMode"),
    aiEndpoint: $("aiEndpoint"),
    aiModel: $("aiModel"),
    aiKey: $("aiKey"),
    aiSaveBtn: $("aiSaveBtn"),
    aiTestBtn: $("aiTestBtn"),
    aiStatus: $("aiStatus"),
    voiceStatus: $("voiceStatus"),
    syncBtn: $("syncBtn"),
    clearBtn: $("clearBtn"),
    syncStatus: $("syncStatus"),
    feedHeading: $("feedHeading"),
    homeLink: $("homeLink"),
    brandText: $("brandText"),
    messages: $("messages"),
    quickLatest: $("quickLatest"),
    quickObjects: $("quickObjects"),
    quickBlackHoles: $("quickBlackHoles"),
    quickCompare: $("quickCompare"),
    quickImage: $("quickImage"),
    quickSimulate: $("quickSimulate"),
    quickExplore: $("quickExplore"),
    quickNasa: $("quickNasa"),
    quickQuiz: $("quickQuiz"),
    quickActions: $("quickActions"),
    userInput: $("userInput"),
    sendBtn: $("sendBtn"),
    latestBtn: $("latestBtn"),
    regenBtn: $("regenBtn"),
    editLastBtn: $("editLastBtn"),
    micBtn: $("micBtn"),
    ttsBtn: $("ttsBtn"),
    missionFeed: $("missionFeed"),
    orbitCanvas: $("orbitCanvas"),
    plotOrbitBtn: $("plotOrbitBtn")
  };
  
  // Debug: check which elements are missing
  const missingElements = Object.entries(ui).filter(([key, node]) => !node).map(([key]) => key);
  if (missingElements.length) {
    console.error("Missing DOM elements:", missingElements);
  }
  if (Object.values(ui).some((node) => !node)) {
    console.error("Cannot initialize bot: some required elements are missing");
    return;
  }

  const YEAR = new Date().getUTCFullYear();
  const MAX_HISTORY = 60;
  const NEWS_TTL_MS = 1000 * 60 * 30;
  const AI_TIMEOUT_MS = 18000;
  const EARTH_GRAVITY = 9.81;
  const NEWS_HINTS = ["اخر", "آخر", "الجديد", "استكشاف", "اخبار", "news", "latest", "this year"];
  const SCIENCE_SOURCES = [
    { tags: ["نجم", "star", "planet", "moon", "كوكب", "قمر"], ar: "NASA Solar System", en: "NASA Solar System", url: "https://science.nasa.gov/solar-system/" },
    { tags: ["black hole", "ثقب", "event horizon"], ar: "NASA Black Holes", en: "NASA Black Holes", url: "https://science.nasa.gov/universe/black-holes/" },
    { tags: ["dark matter", "مظلمة"], ar: "NASA Dark Matter", en: "NASA Dark Matter", url: "https://science.nasa.gov/universe/dark-matter-dark-energy/" },
    { tags: ["big bang", "انفجار", "cosmology", "كون"], ar: "NASA Universe", en: "NASA Universe", url: "https://science.nasa.gov/universe/" },
    { tags: ["spectroscopy", "doppler", "مطياف", "طيف"], ar: "ESA Space Science", en: "ESA Space Science", url: "https://www.esa.int/Science_Exploration/Space_Science" },
    { tags: ["mars", "مريخ", "rover", "perseverance", "curiosity"], ar: "NASA Mars Exploration", en: "NASA Mars Exploration", url: "https://science.nasa.gov/mars/" },
    { tags: ["titan", "europa", "يوروبا", "تيتان", "icy"], ar: "NASA Outer Planets", en: "NASA Outer Planets", url: "https://science.nasa.gov/solar-system/planets/" },
    { tags: ["orbit", "مدار", "ephemeris"], ar: "JPL SSD", en: "JPL SSD", url: "https://ssd.jpl.nasa.gov/" },
    { tags: ["exoplanet", "كواكب خارجية"], ar: "NASA Exoplanets", en: "NASA Exoplanets", url: "https://science.nasa.gov/exoplanets/" }
  ];

  const QUIZ_QUESTIONS = [
    { q: "ما هو الجرم السماوي الذي يدور حول كوكب؟", a: "القمر", options: ["النجم", "الكوكب", "القمر", "الكويكب"] },
    { q: "ما هو الاسم العلمي للنجم الذي تدور حوله الأرض؟", a: "الشمس", options: ["القمر", "الشمس", "الزهرة", "المريخ"] },
    { q: "كم عدد الكواكب في النظام الشمسي؟", a: "8", options: ["7", "8", "9", "10"] },
    { q: "ما هو الجرم الذي يمكن أن يحتوي على محيط تحت سطح جليدي؟", a: "يوروبا", options: ["المريخ", "تيتان", "يوروبا", "الزهرة"] },
    { q: "ما هي الوحدة الأساسية لقياس المسافات في الفضاء؟", a: "السنة الضوئية", options: ["الكيلومتر", "السنة الضوئية", "الفوت", "الميل"] },
    { q: "ما هو الاسم العلمي للانفجار العظيم؟", a: "Big Bang", options: ["Big Bang", "Big Crunch", "Big Freeze", "Big Rip"] },
    { q: "أي كوكب يُعرف باسم الكوكب الأحمر؟", a: "المريخ", options: ["الزهرة", "المريخ", "المشتري", "زحل"] },
    { q: "ما هو الجرم الذي يدور حول الشمس وله حلقات؟", a: "زحل", options: ["المشتري", "زحل", "أورانوس", "نبتون"] },
    { q: "ما هي السرعة التي يجب أن يصل إليها الجسم للإفلات من جاذبية الأرض؟", a: "11.2 كم/ث", options: ["7.9 كم/ث", "11.2 كم/ث", "15.6 كم/ث", "20.1 كم/ث"] },
    { q: "ما هو الاسم العلمي للمنطقة التي قد تكون صالحة للحياة حول النجوم؟", a: "Habitable Zone", options: ["Goldilocks Zone", "Habitable Zone", "Life Belt", "Biosphere"] }
  ];

  function getRandomQuiz() {
    const q = QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)];
    return `سؤال اختبار فلكي: ${q.q}\nالخيارات: ${q.options.join(", ")}\nالإجابة الصحيحة: ${q.a}`;
  }

  function detectSpecialCommand(question) {
    const q = norm(question);
    if (q.startsWith("/image ") || q === "/image") return { type: "image", prompt: q.replace("/image", "").trim() };
    if (q.startsWith("/simulate ") || q === "/simulate") return { type: "simulate", params: q.replace("/simulate", "").trim() };
    if (q.startsWith("/explore ") || q === "/explore") return { type: "explore", target: q.replace("/explore", "").trim() };
    if (q === "/nasa") return { type: "nasa" };
    if (q === "/quiz") return { type: "quiz" };
    return null;
  }

  function applySpecialCommand(cmd, question) {
    if (!cmd) return "";
    if (cmd.type === "image") return generateImage(cmd.prompt || "صورة فلكية جميلة");
    if (cmd.type === "simulate") return applySimulate(cmd.params);
    if (cmd.type === "explore") return applyExplore(cmd.target);
    if (cmd.type === "nasa") return fetchNasaImage();
    if (cmd.type === "quiz") return getRandomQuiz();
    return "";
  }

  async function generateImage(prompt) {
    if (!isHybridConfigured()) return tt().imageError;
    try {
      const endpoint = normalizeEndpoint(hybrid.endpoint);
      if (!endpoint) return tt().imageError;
      const isOpenAI = endpoint.includes("openai.com");
      const imageEndpoint = isOpenAI ? "https://api.openai.com/v1/images/generations" : endpoint.replace("/chat/completions", "/images/generations");
      const model = isOpenAI ? "dall-e-3" : (hybrid.model || HYBRID_DEFAULT.model);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
      let res;
      try {
        res = await fetch(imageEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${hybrid.apiKey}`
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            prompt: prompt || "A beautiful astronomical image",
            n: 1,
            size: "1024x1024"
          })
        });
      } catch (err) {
        if (err?.name === "AbortError") return tt().imageError;
        return tt().imageError;
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) return tt().imageError;
      const data = await res.json();
      const url = data?.data?.[0]?.url;
      if (!url) return tt().imageError;
      return `<img src="${url}" alt="${escape(prompt)}" style="max-width:100%;border-radius:8px;margin:8px 0;">`;
    } catch {
      return tt().imageError;
    }
  }

  async function fetchNasaImage() {
    try {
      const res = await fetch("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY");
      if (!res.ok) return "فشل في جلب صورة NASA.";
      const data = await res.json();
      const url = data.url;
      const title = data.title || "صورة NASA";
      const explanation = data.explanation || "";
      return `<strong>${escape(title)}</strong><br><img src="${url}" alt="${escape(title)}" style="max-width:100%;border-radius:8px;margin:8px 0;"><br>${escape(explanation)}`;
    } catch {
      return "فشل في جلب صورة NASA.";
    }
  }

  function applySimulate(params) {
    const parts = params.split(" ");
    const body = parts[0] || "mars";
    const days = parseInt(parts[1]) || 365;
    const distance = simulateOrbit(body, days);
    return tt().simulateResult(body, days, distance);
  }

  function applyExplore(target) {
    const body = target || "moon";
    const description = getExploreDescription(body);
    return tt().exploreResult(body, description);
  }

  function simulateOrbit(body, days) {
    const b = detectObjects(body)[0];
    if (!b || !P[b]) return 0;
    const period = P[b].year;
    const distance = (days / period) * 2 * Math.PI * (X[b]?.r || 0) / 1000000; // rough AU to million km
    return Math.round(distance);
  }

  function getExploreDescription(body) {
    const b = detectObjects(body)[0];
    if (!b || !P[b]) return "لا توجد وصف متاح.";
    return P[b].note[lang] || P[b].note.en;
  }

  let settings = window.ADZSettings?.load ? window.ADZSettings.load() : { lang: "ar" };
  let lang = settings.lang === "en" ? "en" : "ar";

  const T = {
    ar: {
      title: "الموسوعة الفلكية الذكية",
      subtitle: "مساعد فلكي عربي يشرح بأسلوب مبسط أو عميق، مع دعم أحدث أخبار الاستكشافات الفضائية.",
      detailLabel: "نمط الإجابة",
      detailDeep: "تحليل عميق (أستاذ فيزياء)",
      detailBalanced: "متوازن",
      detailBrief: "مختصر",
      aiHeading: "المحرك الهجين (AI + محلي)",
      aiModeLabel: "وضع المحرك",
      aiModeAuto: "تلقائي",
      aiModeLocal: "محلي فقط",
      aiModeAi: "AI فقط",
      aiEndpointPlaceholder: "https://.../v1/chat/completions",
      aiModelPlaceholder: "gpt-4.1-mini",
      aiKeyPlaceholder: "API Key (Bearer)",
      aiSave: "حفظ إعدادات AI",
      aiTest: "اختبار AI",
      aiStatusLocalOnly: "AI: غير مهيأ (سيعمل المحرك المحلي)",
      aiStatusReady: "AI: مهيأ وجاهز",
      aiStatusSaved: "AI: تم حفظ الإعدادات",
      aiStatusTesting: "AI: جاري الاختبار...",
      aiStatusOk: "AI: الاتصال ناجح",
      aiStatusFail: "AI: فشل الاتصال، سيتم استخدام المحرك المحلي",
      aiStatusInvalid: "AI: أدخل endpoint و API key أولًا",
      mic: "MIC",
      micStop: "MIC ON",
      ttsOff: "TTS OFF",
      ttsOn: "TTS ON",
      voiceOff: "الصوت: غير مفعل",
      voiceReady: "الصوت: جاهز (إدخال/إخراج)",
      voiceNoMic: "الصوت: إدخال MIC غير مدعوم في هذا المتصفح",
      voiceListening: "الصوت: جاري الاستماع...",
      voiceError: "الصوت: حدث خطأ في الإدخال الصوتي",
      sync: "تحديث الاستكشافات",
      clear: "مسح المحادثة",
      feedHeading: "استكشافات السنة الحالية",
      home: "العودة للرئيسية",
      brand: "Astronomy DZ / Astro Bot",
      plotOrbit: "ارسم مدار",
      inputPlaceholder: "اكتب سؤالك الفلكي هنا...",
      send: "إرسال",
      yearNews: "أخبار السنة",
      regenerate: "إعادة التوليد",
      editLast: "تعديل آخر سؤال",
      editModeOn: "وضع التعديل مفعّل: عدّل السؤال ثم اضغط إرسال",
      editModeMissing: "لا توجد رسالة مستخدم سابقة لتعديلها.",
      regenerateMissing: "لا توجد رسالة سابقة لإعادة التوليد.",
      astroModeTeacher: "أستاذ فيزياء فلكية",
      astroModeObserver: "راصد سماء",
      astroModeMission: "مخطط بعثة",
      astroModeResearcher: "باحث علمي",
      astroUnitsSi: "SI",
      astroUnitsAstronomical: "فلكية",
      astroFocusAuto: "تلقائي",
      astroProfileTitle: "الملف الفلكي الحالي",
      astroProfileRole: "الدور",
      astroProfileFocus: "التركيز",
      astroProfileUnits: "الوحدات",
      astroProfileEscape: "سرعة الإفلات",
      astroProfileOrbitSpeed: "سرعة المدار",
      astroProfileHelp: "أوامر الدردشة: /astro role teacher|observer|mission|researcher | /astro focus mars | /astro units si|astro | /astro profile | /astro reset",
      astroCmdUpdated: (item, value) => `تم تحديث ${item}: ${value}`,
      astroCmdUnknown: "أمر فلكي غير واضح. اكتب: /astro help",
      astroCmdReset: "تمت إعادة التخصيص الفلكي للوضع الافتراضي.",
      q1: "آخر الاستكشافات",
      q2: "قوانين كبلر",
      q3: "مناورة هوهمان",
      q4: "منطقة الحياة",
      q5: "صورة مجرة",
      q6: "محاكاة مدار",
      q7: "استكشاف افتراضي",
      q8: "صورة NASA",
      q9: "اختبار فلكي",
      sourcesTitle: "مصادر موصى بها",
      sourcesNewsTitle: "مصادر الخبر والتحقق",
      orbitCmdNoTarget: "لم أحدد جرمًا واضحًا للأمر. اذكر مثلًا: اذهب إلى المريخ.",
      orbitCmdQueued: (verb, targetName) => `تم إرسال أمر المدار: ${verb}${targetName ? ` -> ${targetName}` : ""}. افتح واجهة المدارات لتطبيقه.`,
      orbitCmdHelp: "أوامر المدار: اذهب إلى [جرم] | تتبع [جرم] | اهبط على [جرم] | كاميرا حرة",
      p1: "ما الجديد في الاستكشافات الفضائية هذا العام؟",
      p2: "اشرح قوانين كبلر الثلاثة مع مثال عددي",
      p3: "اشرح مناورة هوهمان بين الأرض والمريخ",
      p4: "كيف نحدد منطقة الحياة حول النجوم؟",
      p5: "/image صورة للمجرة درب التبانة",
      p6: "/simulate mars 365",
      p7: "/explore moon",
      p8: "/nasa",
      p9: "/quiz",
      simulateResult: (body, days, distance) => `محاكاة مدار ${body} لمدة ${days} يومًا: المسافة التقريبية ${distance} مليون كم.`,
      exploreResult: (body, description) => `استكشاف افتراضي لـ ${body}: ${description}`,
      imageCmd: "أمر توليد الصور: /image [وصف الصورة الفلكية] - يتطلب AI مفعلًا",
      imageGenerating: "جاري توليد الصورة الفلكية...",
      imageError: "فشل في توليد الصورة. تأكد من إعدادات AI.",
      simulateCmd: "أمر المحاكاة: /simulate [جرم] [مدة بالأيام] - محاكاة مدار بسيطة",
      exploreCmd: "أمر الاستكشاف: /explore [جرم] - وصف مشاهد افتراضية",
      statusSync: "الحالة: جاري مزامنة أحدث الاستكشافات...",
      statusSyncDone: (n) => `الحالة: تمت المزامنة (${n} تحديثًا)`,
      statusFallback: "الحالة: تعذر الاتصال المباشر، تم استخدام بيانات احتياطية",
      statusFile: "الحالة: وضع ملف محلي (file://) - بيانات احتياطية",
      feedEmpty: "لا توجد بيانات متاحة الآن.",
      source: "المصدر",
      latestHeader: `أحدث استكشافات ${YEAR}:`,
      latestNone: "لم أجد تحديثات الآن. حاول مرة أخرى بعد قليل.",
      analyzing: "جاري التحليل الفيزيائي...",
      error: "حدث خطأ أثناء تجهيز الإجابة. حاول مرة أخرى.",
      greeting: "أهلًا. اسألني أي سؤال فلكي وسأشرح بأسلوب أستاذ فيزياء: الفكرة، المعادلة، التعويض العددي، ثم الخلاصة.",
      welcome: "مرحبًا، أنا البوت الفلكي. أعطيك شرحًا عميقًا بلغة الأرقام كأستاذ فيزياء: مفهوم + قانون + مثال حسابي + نتيجة. لتخصيصي من الدردشة اكتب: /astro help",
      cleared: "مرحبًا. اسألني في الفيزياء الفلكية وسأشرح لك كمدرّس: مفهوم + معادلة + مثال رقمي + خلاصة. للتخصيص السريع: /astro help",
      unclear: "اكتب السؤال بصيغة أوضح قليلًا وسأجيبك مباشرة.",
      partial: "فهمت جزءًا من السؤال. أعد صياغته مع الموضوع العلمي بدقة لأعطيك إجابة أوضح.",
      direct: "لم ألتقط محور السؤال بدقة. جرّب صيغة مباشرة مثل: اشرح الثقوب السوداء مع مثال عددي.",
      followup: "إذا أردت، أتابع بنفس السؤال بحل تفصيلي خطوة بخطوة مع تعويض كامل.",
      imageCmd: "أمر توليد الصور: /image [وصف الصورة الفلكية] - يتطلب AI مفعلًا",
      imageGenerating: "جاري توليد الصورة الفلكية...",
      imageError: "فشل في توليد الصورة. تأكد من إعدادات AI.",
      simulateCmd: "أمر المحاكاة: /simulate [جرم] [مدة بالأيام] - محاكاة مدار بسيطة",
      simulateResult: (body, days, distance) => `محاكاة مدار ${body} لمدة ${days} يومًا: المسافة التقريبية ${distance} مليون كم.`,
	      exploreCmd: "أمر الاستكشاف: /explore [جرم] - وصف مشاهد افتراضية",
      exploreResult: (body, description) => `استكشاف افتراضي لـ ${body}: ${description}`
    },
    en: {
      title: "Smart Astronomy Encyclopedia",
      subtitle: "An astronomy assistant that explains concepts in simple or deep physics style, with current-year exploration updates.",
      detailLabel: "Answer Mode",
      detailDeep: "Deep Analysis (Physics Teacher)",
      detailBalanced: "Balanced",
      detailBrief: "Brief",
      aiHeading: "Hybrid Engine (AI + Local)",
      aiModeLabel: "Engine Mode",
      aiModeAuto: "Auto",
      aiModeLocal: "Local Only",
      aiModeAi: "AI Only",
      aiEndpointPlaceholder: "https://.../v1/chat/completions",
      aiModelPlaceholder: "gpt-4.1-mini",
      aiKeyPlaceholder: "API Key (Bearer)",
      aiSave: "Save AI Settings",
      aiTest: "Test AI",
      aiStatusLocalOnly: "AI: not configured (local engine active)",
      aiStatusReady: "AI: configured and ready",
      aiStatusSaved: "AI: settings saved",
      aiStatusTesting: "AI: testing connection...",
      aiStatusOk: "AI: connection successful",
      aiStatusFail: "AI: connection failed, local engine will be used",
      aiStatusInvalid: "AI: set endpoint and API key first",
      mic: "MIC",
      micStop: "MIC ON",
      ttsOff: "TTS OFF",
      ttsOn: "TTS ON",
      voiceOff: "Voice: disabled",
      voiceReady: "Voice: ready (input/output)",
      voiceNoMic: "Voice: MIC input not supported by this browser",
      voiceListening: "Voice: listening...",
      voiceError: "Voice: speech input error",
      sync: "Refresh Discoveries",
      clear: "Clear Chat",
      feedHeading: "Current-Year Discoveries",
      home: "Back to Home",
      brand: "Astronomy DZ / Astro Bot",
      plotOrbit: "Plot Orbit",
      inputPlaceholder: "Ask your astronomy question...",
      send: "Send",
      yearNews: "Year News",
      regenerate: "Regenerate",
      editLast: "Edit Last Prompt",
      editModeOn: "Edit mode enabled: update the prompt then press Send",
      editModeMissing: "No previous user message to edit.",
      regenerateMissing: "No previous message to regenerate.",
      astroModeTeacher: "Astrophysics Teacher",
      astroModeObserver: "Sky Observer",
      astroModeMission: "Mission Planner",
      astroModeResearcher: "Scientific Researcher",
      astroUnitsSi: "SI",
      astroUnitsAstronomical: "Astronomical",
      astroFocusAuto: "Auto",
      astroProfileTitle: "Current Astro Profile",
      astroProfileRole: "Role",
      astroProfileFocus: "Focus",
      astroProfileUnits: "Units",
      astroProfileEscape: "Escape Velocity",
      astroProfileOrbitSpeed: "Orbital Speed",
      astroProfileHelp: "Chat commands: /astro role teacher|observer|mission|researcher | /astro focus mars | /astro units si|astro | /astro profile | /astro reset",
      astroCmdUpdated: (item, value) => `Updated ${item}: ${value}`,
      astroCmdUnknown: "Unclear astro command. Type: /astro help",
      astroCmdReset: "Astro profile reset to default.",
      q1: "Latest Discoveries",
      q2: "Kepler Laws",
      q3: "Hohmann Transfer",
      q4: "Habitable Zone",
      q5: "Galaxy Image",
      q6: "Orbit Simulation",
      q7: "Virtual Exploration",
      q8: "NASA Image",
      q9: "Astro Quiz",
      sourcesTitle: "Recommended Sources",
      sourcesNewsTitle: "News / Verification Sources",
      orbitCmdNoTarget: "No clear target body detected. Example: go to Mars.",
      orbitCmdQueued: (verb, targetName) => `Orbit command sent: ${verb}${targetName ? ` -> ${targetName}` : ""}. Open Orbit UI to apply.`,
      orbitCmdHelp: "Orbit commands: go to [body] | follow [body] | land on [body] | free camera",
      p1: "What are the latest space exploration updates this year?",
      p2: "Explain Kepler's three laws with a numeric example",
      p3: "Explain a Hohmann transfer from Earth to Mars",
      p4: "How do we estimate the habitable zone around stars?",
      p5: "/image image of the Milky Way galaxy",
      p6: "/simulate mars 365",
      p7: "/explore moon",
      p8: "/nasa",
	      p9: "/quiz",
      statusReady: "Status: Ready to sync",
      statusSync: "Status: Syncing latest exploration updates...",
      statusSyncDone: (n) => `Status: Synced (${n} updates)`,
      statusFallback: "Status: Live fetch failed, using fallback data",
      statusFile: "Status: local file mode (file://) - using fallback data",
      feedEmpty: "No data available right now.",
      source: "Source",
      latestHeader: `Latest ${YEAR} space discoveries:`,
      latestNone: "No updates found right now. Please try again in a moment.",
      analyzing: "Running physics analysis...",
      error: "An error occurred while preparing the answer. Please try again.",
      greeting: "Hello. Ask me any astronomy question and I will explain it like a physics instructor: concept, equation, numeric substitution, and conclusion.",
      welcome: "Hello, I am your astro bot. I provide deep, numbers-first explanations like a physics teacher: concept + law + worked example + result. To customize me in chat, type: /astro help",
      cleared: "Hi. Ask me about astrophysics and I will explain with concept + equation + numeric example + takeaway. Quick customization: /astro help",
      unclear: "Please rephrase your question a bit more clearly and I will answer directly.",
      partial: "I understood part of your question. Rephrase it with a clearer scientific target and I will give a better answer.",
      direct: "I could not detect the exact topic. Try: Explain black holes with a numeric example.",
      followup: "If you want, I can continue with a full step-by-step solved example for the same question.",
      imageCmd: "Image generation command: /image [astronomical image description] - requires AI enabled",
      imageGenerating: "Generating astronomical image...",
      imageError: "Failed to generate image. Check AI settings.",
      simulateCmd: "Simulation command: /simulate [body] [days] - simple orbital simulation",
      simulateResult: (body, days, distance) => `Orbital simulation for ${body} over ${days} days: approximate distance ${distance} million km.`,
      exploreCmd: "Exploration command: /explore [body] - virtual scene description",
      exploreResult: (body, description) => `Virtual exploration of ${body}: ${description}`
    }
  };

  const P = {
    sun: { name: { ar: "الشمس", en: "Sun" }, g: 274, day: 609.1, year: 0, moons: 0, note: { ar: "النجم المركزي للنظام الشمسي ومصدر الطاقة الأساسي للأرض.", en: "Central star of the Solar System and Earth's primary energy source." } },
    mercury: { name: { ar: "عطارد", en: "Mercury" }, g: 3.7, day: 1407.6, year: 88, moons: 0, note: { ar: "أقرب كوكب للشمس وتباينه الحراري كبير جدًا.", en: "Closest planet to the Sun with extreme thermal contrast." } },
    venus: { name: { ar: "الزهرة", en: "Venus" }, g: 8.87, day: 5832.5, year: 225, moons: 0, note: { ar: "غلاف جوي شديد الكثافة وحرارة سطح عالية جدًا.", en: "Very dense atmosphere and extreme surface temperature." } },
    earth: { name: { ar: "الأرض", en: "Earth" }, g: 9.81, day: 24, year: 365.25, moons: 1, note: { ar: "البيئة الوحيدة المعروفة حاليًا الداعمة للحياة المعقدة.", en: "The only known world currently supporting complex life." } },
    mars: { name: { ar: "المريخ", en: "Mars" }, g: 3.71, day: 24.6, year: 687, moons: 2, note: { ar: "هدف رئيسي للبحث عن آثار حياة قديمة.", en: "A key target in searching for ancient life traces." } },
    jupiter: { name: { ar: "المشتري", en: "Jupiter" }, g: 24.79, day: 9.9, year: 4333, moons: 95, note: { ar: "أكبر كواكب النظام الشمسي ومجاله المغناطيسي قوي.", en: "Largest planet with a powerful magnetic field." } },
    saturn: { name: { ar: "زحل", en: "Saturn" }, g: 10.44, day: 10.7, year: 10759, moons: 146, note: { ar: "يمتلك حلقات مميزة وعددًا كبيرًا من الأقمار.", en: "Iconic ring system with many moons." } },
    uranus: { name: { ar: "أورانوس", en: "Uranus" }, g: 8.69, day: 17.2, year: 30687, moons: 27, note: { ar: "محوره مائل بشكل حاد مقارنة ببقية الكواكب.", en: "Has an unusually tilted rotation axis." } },
    neptune: { name: { ar: "نبتون", en: "Neptune" }, g: 11.15, day: 16.1, year: 60190, moons: 14, note: { ar: "رياحه من الأسرع في النظام الشمسي.", en: "Hosts some of the fastest winds in the Solar System." } },
    pluto: { name: { ar: "بلوتو", en: "Pluto" }, g: 0.62, day: 153.3, year: 90560, moons: 5, note: { ar: "كوكب قزم بسطح جليدي متنوع.", en: "A dwarf planet with diverse icy terrain." } },
	    moon: { name: { ar: "القمر", en: "Moon" }, g: 1.62, day: 708.7, year: 27.3, moons: 0, note: { ar: "أقرب مختبر طبيعي لدراسة الجيولوجيا خارج الأرض.", en: "Nearest natural lab for off-Earth geology." } },
	    phobos: { name: { ar: "فوبوس", en: "Phobos" }, g: 0.0057, day: 7.65, year: 0.3189, moons: 0, note: { ar: "قمر المريخ القريب، يقترب تدريجيًا وقد يتمزق مستقبلًا.", en: "Mars' inner moon, slowly spiraling inward." } },
	    deimos: { name: { ar: "ديموس", en: "Deimos" }, g: 0.003, day: 30.3, year: 1.263, moons: 0, note: { ar: "قمر صغير بعيد للمريخ يشبه الكويكبات.", en: "Small outer Martian moon resembling an asteroid." } },
	    io: { name: { ar: "آيو", en: "Io" }, g: 1.8, day: 42.5, year: 1.769, moons: 0, note: { ar: "أكثر أقمار النظام الشمسي نشاطًا بركانيًا.", en: "The most volcanically active moon in the Solar System." } },
	    europa: { name: { ar: "يوروبا", en: "Europa" }, g: 1.31, day: 85.2, year: 3.55, moons: 0, note: { ar: "مرشح قوي لوجود محيط تحت السطح الجليدي.", en: "Strong candidate for a subsurface ocean." } },
	    ganymede: { name: { ar: "غانيميد", en: "Ganymede" }, g: 1.43, day: 171.7, year: 7.155, moons: 0, note: { ar: "أكبر قمر في النظام الشمسي وله مجال مغناطيسي.", en: "Largest Solar System moon, with its own magnetic field." } },
	    callisto: { name: { ar: "كاليستو", en: "Callisto" }, g: 1.24, day: 400.5, year: 16.69, moons: 0, note: { ar: "قمر جليدي قديم كثير الفوهات حول المشتري.", en: "Ancient cratered icy moon of Jupiter." } },
	    titan: { name: { ar: "تيتان", en: "Titan" }, g: 1.35, day: 382.7, year: 15.95, moons: 0, note: { ar: "قمر ذو غلاف جوي كثيف ومركبات عضوية.", en: "Moon with thick atmosphere and organic chemistry." } },
	    enceladus: { name: { ar: "إنسيلادوس", en: "Enceladus" }, g: 0.113, day: 32.9, year: 1.37, moons: 0, note: { ar: "قمر جليدي يطلق نافورات من محيط داخلي محتمل.", en: "Icy moon with plumes from a likely inner ocean." } },
	    triton: { name: { ar: "تريتون", en: "Triton" }, g: 0.78, day: 141, year: 5.877, moons: 0, note: { ar: "أكبر أقمار نبتون ويدور عكسيًا.", en: "Neptune's largest moon, with a retrograde orbit." } }
	  };
	  const X = {
    sun: { r: 696340.0, d: 1.41, v: 0 },
    mercury: { r: 2439.7, d: 5.43, v: 47.4 }, venus: { r: 6051.8, d: 5.24, v: 35.0 }, earth: { r: 6371.0, d: 5.51, v: 29.8 }, mars: { r: 3389.5, d: 3.93, v: 24.1 },
    jupiter: { r: 69911.0, d: 1.33, v: 13.1 }, saturn: { r: 58232.0, d: 0.69, v: 9.7 }, uranus: { r: 25362.0, d: 1.27, v: 6.8 }, neptune: { r: 24622.0, d: 1.64, v: 5.4 },
	    pluto: { r: 1188.3, d: 1.85, v: 4.7 }, moon: { r: 1737.4, d: 3.34, v: 1.0 }, phobos: { r: 11.1, d: 1.88, v: 2.1 }, deimos: { r: 6.2, d: 1.47, v: 1.35 }, io: { r: 1821.6, d: 3.53, v: 17.3 }, titan: { r: 2574.7, d: 1.88, v: 5.6 }, europa: { r: 1560.8, d: 3.01, v: 13.7 }, ganymede: { r: 2634.1, d: 1.94, v: 10.9 }, callisto: { r: 2410.3, d: 1.83, v: 8.2 }, enceladus: { r: 252.1, d: 1.61, v: 12.6 }, triton: { r: 1353.4, d: 2.06, v: 4.4 }
	  };

  const BODY_DETAILS = {
    mercury: {
      ar: ["الغلاف: إكسوسفير رقيق جدًا من ذرات متناثرة؛ لا يحبس الحرارة.", "السطح: فوهات وحقول حممية ومنحدرات طويلة ناتجة عن انكماش داخلي.", "الحرارة: نهار شديد السخونة وليل شديد البرودة بسبب غياب غلاف كثيف.", "فكرة متابعة: لماذا لا يبقى لعطارد غلاف جوي مثل الأرض؟"],
      en: ["Atmosphere: an extremely thin exosphere, not a heat-trapping atmosphere.", "Surface: cratered terrain, volcanic plains, and long scarps from interior contraction.", "Temperature: extreme day-night contrast.", "Follow-up idea: why Mercury cannot keep an Earth-like atmosphere."]
    },
    venus: {
      ar: ["الغلاف: ثاني أكسيد الكربون بكثافة عالية وسحب حمض كبريتيك؛ ضغط السطح نحو 92 ضعف ضغط الأرض.", "السطح: سهول بركانية واسعة وجبال وفوهات قليلة نسبيًا.", "الحرارة: نحو 464°C بسبب احتباس حراري جامح.", "فكرة متابعة: كيف تحول الزهرة إلى مختبر طبيعي للاحتباس الحراري؟"],
      en: ["Atmosphere: dense CO2 with sulfuric-acid clouds; surface pressure about 92 Earth atmospheres.", "Surface: volcanic plains, mountains, and relatively few craters.", "Temperature: about 464°C from runaway greenhouse heating.", "Follow-up idea: Venus as a natural greenhouse laboratory."]
    },
    earth: {
      ar: ["الغلاف: تروبوسفير، ستراتوسفير، ميزوسفير، ثيرموسفير، وإكسوسفير؛ الأوزون يحمي الحياة من الأشعة فوق البنفسجية.", "البنية: قشرة، وشاح، لب خارجي سائل، ولب داخلي صلب.", "الميزة الكبرى: ماء سائل مستقر وصفائح تكتونية ومجال مغناطيسي.", "فكرة متابعة: لماذا الأرض صالحة للحياة مقارنة بالزهرة والمريخ؟"],
      en: ["Atmosphere: troposphere, stratosphere, mesosphere, thermosphere, and exosphere; ozone shields life from UV.", "Interior: crust, mantle, liquid outer core, and solid inner core.", "Key feature: stable liquid water, plate tectonics, and magnetic field.", "Follow-up idea: why Earth is habitable compared with Venus and Mars."]
    },
    mars: {
      ar: ["الغلاف: رقيق وغالبًا من ثاني أكسيد الكربون؛ لا يحمي السطح كثيرًا من الإشعاع.", "السطح: براكين ضخمة، أودية قديمة، أقطاب جليدية، ودلائل على ماء قديم.", "الحرارة: بارد وجاف، ومتوسطه يقارب -65°C.", "الأقمار: فوبوس قريب وسريع، وديموس أصغر وأبعد.", "فكرة متابعة: هل كان المريخ صالحًا للحياة في الماضي؟"],
      en: ["Atmosphere: thin, mostly CO2, with weak radiation shielding.", "Surface: giant volcanoes, ancient valleys, polar ice, and evidence of past water.", "Temperature: cold and dry, average near -65°C.", "Moons: fast inner Phobos and smaller outer Deimos.", "Follow-up idea: was ancient Mars habitable?"]
    },
    jupiter: {
      ar: ["الغلاف: هيدروجين وهيليوم مع أحزمة غيوم من الأمونيا والماء وكبريتيد الهيدروجين.", "البنية: لا سطح صلب واضح؛ ضغط هائل ينتج هيدروجينًا معدنيًا يساهم في مجال مغناطيسي قوي.", "الطقس: البقعة الحمراء العظيمة عاصفة أقدم من معظم سجلاتنا الحديثة.", "الأقمار: آيو بركاني، يوروبا محيطية، غانيميد أكبر قمر، وكاليستو عالم جليدي قديم.", "فكرة متابعة: لماذا أقمار المشتري أهم من الكوكب نفسه في البحث عن الحياة؟"],
      en: ["Atmosphere: hydrogen and helium with ammonia, water, and sulfur-cloud bands.", "Interior: no clear solid surface; metallic hydrogen helps power a strong magnetic field.", "Weather: the Great Red Spot is a long-lived giant storm.", "Moons: volcanic Io, oceanic Europa, huge Ganymede, and ancient Callisto.", "Follow-up idea: why Jupiter's moons matter for habitability."]
    },
    saturn: {
      ar: ["الغلاف: هيدروجين وهيليوم مع غيوم أمونيا وماء وأحزمة رياح.", "الحلقات: جليد وغبار وصخور صغيرة وليست قرصًا صلبًا.", "البنية: عملاق غازي منخفض الكثافة مع داخل عميق عالي الضغط.", "الأقمار: تيتان بغلاف وميثان، وإنسيلادوس بنافورات ومحيط محتمل.", "فكرة متابعة: لماذا حلقات زحل مشرقة وواسعة؟"],
      en: ["Atmosphere: hydrogen and helium with ammonia/water clouds and strong winds.", "Rings: ice, dust, and small rocks, not a solid disk.", "Interior: low-density gas giant with a deep high-pressure interior.", "Moons: Titan with atmosphere and methane; Enceladus with plumes and a likely ocean.", "Follow-up idea: why Saturn's rings are bright and wide."]
    },
    uranus: {
      ar: ["الغلاف: هيدروجين وهيليوم وميثان؛ الميثان يمنحه اللون الأزرق المخضر.", "البنية: عملاق جليدي، أي أن داخله غني بماء وأمونيا وميثان تحت ضغط هائل.", "الغرابة: محور مائل جدًا، فتطول الفصول بشكل استثنائي.", "الأقمار: تيتانيا وأوبيرون وأرييل وأومبرييل وميراندا.", "فكرة متابعة: هل اصطدام قديم قلب أورانوس؟"],
      en: ["Atmosphere: hydrogen, helium, and methane; methane gives the blue-green color.", "Interior: an ice giant rich in water, ammonia, and methane under huge pressure.", "Oddity: extreme axial tilt creates very long seasons.", "Moons: Titania, Oberon, Ariel, Umbriel, and Miranda.", "Follow-up idea: did an ancient impact tip Uranus?"]
    },
    neptune: {
      ar: ["الغلاف: هيدروجين وهيليوم وميثان مع عواصف داكنة ورياح هائلة.", "البنية: عملاق جليدي يشبه أورانوس لكنه أكثر نشاطًا حراريًا.", "الطقس: رياحه من الأسرع في النظام الشمسي.", "الأقمار: تريتون يدور عكسيًا وربما أُسر من حزام كايبر.", "فكرة متابعة: لماذا نبتون نشط رغم بعده عن الشمس؟"],
      en: ["Atmosphere: hydrogen, helium, methane, dark storms, and extreme winds.", "Interior: an ice giant like Uranus but more internally active.", "Weather: some of the fastest winds in the Solar System.", "Moons: retrograde Triton was likely captured from the Kuiper Belt.", "Follow-up idea: why Neptune is active so far from the Sun."]
    },
    moon: {
      ar: ["الأطوار: محاق، هلال متزايد، تربيع أول، أحدب متزايد، بدر، أحدب متناقص، تربيع أخير، هلال متناقص.", "السطح: بحار بازلتية داكنة ومرتفعات فاتحة وفوهات كثيرة.", "الحركة: القفل المدي يجعلنا نرى الوجه نفسه تقريبًا.", "فكرة متابعة: لماذا لا تكون أطوار القمر ظل الأرض؟"],
      en: ["Phases: new, waxing crescent, first quarter, waxing gibbous, full, waning gibbous, last quarter, waning crescent.", "Surface: dark basaltic maria, bright highlands, and many craters.", "Motion: tidal locking keeps nearly the same face toward Earth.", "Follow-up idea: why Moon phases are not Earth's shadow."]
    },
    phobos: { ar: ["تابع للمريخ: قريب جدًا وسريع.", "المصير: يقترب تدريجيًا وقد يتفتت إلى حلقة مستقبلًا.", "فكرة متابعة: كيف تعمل قوى المد على فوبوس؟"], en: ["Mars moon: very close and fast.", "Fate: slowly moving inward and may become a ring.", "Follow-up idea: tidal forces on Phobos."] },
    deimos: { ar: ["تابع للمريخ: أصغر وأبعد من فوبوس.", "السطح: داكن ومغبر ويشبه الكويكبات.", "فكرة متابعة: هل قمرا المريخ كويكبان أسيران؟"], en: ["Mars moon: smaller and farther than Phobos.", "Surface: dark, dusty, asteroid-like.", "Follow-up idea: were Mars' moons captured asteroids?"] },
    io: { ar: ["تابع للمشتري: نشاط بركاني هائل.", "السبب: تسخين مدي بسبب شد المشتري والأقمار الأخرى.", "فكرة متابعة: كيف يصنع المد طاقة داخل قمر؟"], en: ["Jupiter moon: extreme volcanism.", "Cause: tidal heating from Jupiter and other moons.", "Follow-up idea: how tides heat a moon."] },
    europa: { ar: ["تابع للمشتري: قشرة جليدية ومحيط مالح محتمل.", "الأهمية: مرشح قوي لقابلية السكن بسبب الماء والطاقة الكيميائية.", "فكرة متابعة: كيف نبحث عن حياة تحت جليد يوروبا؟"], en: ["Jupiter moon: icy crust and likely salty ocean.", "Importance: strong habitability target.", "Follow-up idea: searching for life below Europa's ice."] },
    ganymede: { ar: ["تابع للمشتري: أكبر قمر في النظام الشمسي.", "التميز: له مجال مغناطيسي ومحيط داخلي محتمل.", "فكرة متابعة: لماذا غانيميد أكبر من عطارد؟"], en: ["Jupiter moon: largest moon in the Solar System.", "Special: magnetic field and possible inner ocean.", "Follow-up idea: why Ganymede is bigger than Mercury."] },
    callisto: { ar: ["تابع للمشتري: سطح قديم كثير الفوهات.", "الأهمية: سجل محفوظ من الاصطدامات ومحيط محتمل.", "فكرة متابعة: لماذا كاليستو أقل نشاطًا من آيو؟"], en: ["Jupiter moon: ancient cratered surface.", "Importance: preserved impact record and possible ocean.", "Follow-up idea: why Callisto is less active than Io."] },
    titan: { ar: ["تابع لزحل: غلاف جوي كثيف غني بالنيتروجين.", "السطح: بحيرات وبحار ميثان وإيثان ودورة طقس عضوية.", "فكرة متابعة: هل يمكن وجود كيمياء حياة مختلفة على تيتان؟"], en: ["Saturn moon: dense nitrogen-rich atmosphere.", "Surface: methane/ethane lakes and organic weather.", "Follow-up idea: could Titan host exotic chemistry?"] },
    enceladus: { ar: ["تابع لزحل: نافورات ماء وجليد من القطب الجنوبي.", "الأهمية: محيط داخلي ومواد عضوية وأملاح رصدتها كاسيني.", "فكرة متابعة: لماذا إنسيلادوس من أهم أهداف البحث الحيوي؟"], en: ["Saturn moon: water-ice plumes from the south pole.", "Importance: inner ocean, organics, and salts found by Cassini.", "Follow-up idea: why Enceladus matters for astrobiology."] },
    triton: { ar: ["تابع لنبتون: مدار عكسي غير عادي.", "الأصل: غالبًا جسم أُسر من حزام كايبر.", "فكرة متابعة: ما الشبه بين تريتون وبلوتو؟"], en: ["Neptune moon: unusual retrograde orbit.", "Origin: likely captured from the Kuiper Belt.", "Follow-up idea: Triton vs Pluto."] }
  };

  const ALIASES = [
    ["sun", ["الشمس", "sun", "sol"]],
    ["mercury", ["عطارد", "mercury"]], ["venus", ["الزهرة", "venus"]], ["earth", ["الأرض", "ارض", "earth"]], ["mars", ["المريخ", "mars"]],
    ["jupiter", ["المشتري", "jupiter"]], ["saturn", ["زحل", "saturn"]], ["uranus", ["أورانوس", "uranus"]], ["neptune", ["نبتون", "neptune"]],
	    ["pluto", ["بلوتو", "pluto"]], ["moon", ["القمر", "moon"]],
    ["phobos", ["فوبوس", "phobos"]], ["deimos", ["ديموس", "deimos"]],
    ["io", ["آيو", "ايو", "io"]], ["europa", ["يوروبا", "europa"]], ["ganymede", ["غانيميد", "ganymede"]], ["callisto", ["كاليستو", "callisto"]],
    ["titan", ["تيتان", "titan"]], ["enceladus", ["إنسيلادوس", "انسيلادوس", "enceladus"]], ["triton", ["تريتون", "triton"]]
	  ];

  const PHENOMENA_KB = [
    { k: ["كسوف", "كسوف الشمس", "solar eclipse"], arT: "كيف يحدث الكسوف الشمسي؟", enT: "How a Solar Eclipse Happens", ar: "يحدث الكسوف عندما يقع القمر بين الأرض والشمس فيحجب ضوء الشمس عن شريط ضيق من الأرض. لا يكفي أن يكون القمر محاقًا؛ يجب أن يكون قريبًا من عقدة مداره لأن مدار القمر مائل بنحو 5 درجات. الأنواع: جزئي، كلي، حلقي، وهجين. تنبيه مهم: لا ترصد الشمس مباشرة إلا بمرشح شمسي معتمد.", en: "A solar eclipse happens when the Moon passes between Earth and the Sun and casts a shadow on a narrow path across Earth. New Moon alone is not enough; the Moon must be near an orbital node because its orbit is tilted about 5 degrees. Types: partial, total, annular, and hybrid. Safety: use certified solar filters." },
    { k: ["خسوف", "خسوف القمر", "lunar eclipse"], arT: "كيف يحدث الخسوف القمري؟", enT: "How a Lunar Eclipse Happens", ar: "يحدث الخسوف عندما تكون الأرض بين الشمس والقمر فيدخل القمر في ظل الأرض وقت البدر. يظهر القمر أحمر في الخسوف الكلي لأن الغلاف الجوي للأرض يبعثر الضوء الأزرق ويمرر الأحمر نحو القمر. الخسوف آمن للرصد بالعين.", en: "A lunar eclipse happens when Earth passes between the Sun and Moon and the Moon enters Earth's shadow at Full Moon. During totality the Moon can look red because Earth's atmosphere scatters blue light and bends red light into the shadow. It is safe to observe directly." },
    { k: ["اقتران الكواكب", "اقتران بين الكواكب", "planetary conjunction"], arT: "اقتران الكواكب", enT: "Planetary Conjunction", ar: "اقتران الكواكب تقارب ظاهري بين كوكبين على قبة السماء من منظور الأرض. لا يعني أن الكوكبين قريبان فعليًا؛ بل إن خطوط النظر نحوهما متقاربة. يرصد غالبًا بعد الغروب أو قبل الشروق، ويكون أجمل عندما يكون الفصل الزاوي صغيرًا.", en: "A planetary conjunction is an apparent close approach between planets on the sky as seen from Earth. It does not mean the planets are physically close; their lines of sight are close. It is often best observed after sunset or before sunrise." },
    { k: ["اقتران القمر والكواكب", "اقتران القمر مع كوكب", "moon planet conjunction"], arT: "اقتران القمر والكواكب", enT: "Moon-Planet Conjunction", ar: "يحدث عندما يظهر القمر قريبًا من كوكب لامع مثل الزهرة أو المشتري. القمر يتحرك سريعًا بين النجوم ليلة بعد ليلة، لذلك يعمل كدليل ممتاز للمبتدئين. إذا غطى القمر الكوكب تمامًا تسمى الظاهرة احتجابًا.", en: "This happens when the Moon appears near a bright planet such as Venus or Jupiter. The Moon moves quickly against the stars, so it is an excellent guide for beginners. If the Moon covers the planet, the event is an occultation." },
    { k: ["اقتران النجوم والكواكب", "اقتران بين النجوم والكواكب", "star planet conjunction"], arT: "اقتران النجوم والكواكب", enT: "Star-Planet Conjunction", ar: "يظهر الكوكب قريبًا من نجم لامع أو عنقود نجمي مثل الثريا. النجم بعيد جدًا والكوكب داخل النظام الشمسي؛ القرب ظاهري فقط. يمكن تمييز الكوكب لأنه غالبًا لا يومض مثل النجم ويتغير موضعه خلال أيام.", en: "A planet can appear close to a bright star or cluster such as the Pleiades. The star is far away and the planet is inside the Solar System, so the closeness is apparent. Planets usually twinkle less and shift position over days." },
    { k: ["احتجاب", "occultation"], arT: "الاحتجاب الفلكي", enT: "Astronomical Occultation", ar: "الاحتجاب يحدث عندما يمر جرم قريب ظاهريًا أمام جرم أبعد فيحجبه، مثل احتجاب كوكب خلف القمر. الاحتجاب أدق من الاقتران لأنه يتطلب تطابقًا زاويًا شبه كامل.", en: "An occultation occurs when a nearer object passes in front of a farther one and hides it, such as the Moon covering a planet. It is stricter than conjunction because the angular alignment must be almost exact." },
    { k: ["اطوار القمر", "أطوار القمر", "هلال", "بدر", "moon phases"], arT: "أطوار القمر بعمق", enT: "Moon Phases in Depth", ar: "أطوار القمر تنتج من تغير زاوية الشمس والقمر والأرض، وليست ظل الأرض. الترتيب: محاق، هلال متزايد، تربيع أول، أحدب متزايد، بدر، أحدب متناقص، تربيع أخير، هلال متناقص. الدورة الاقترانية نحو 29.5 يومًا، بينما دورة القمر حول الأرض بالنسبة للنجوم نحو 27.3 يومًا.", en: "Moon phases come from the changing Sun-Moon-Earth angle, not Earth's shadow. Sequence: new, waxing crescent, first quarter, waxing gibbous, full, waning gibbous, last quarter, waning crescent. The synodic cycle is about 29.5 days; the sidereal orbit is about 27.3 days." }
  ];

		  const KB = [
    ...PHENOMENA_KB,
    { k: ["اجرام المجموعة الشمسية", "أجرام المجموعة الشمسية", "النظام الشمسي", "المجموعة الشمسية", "solar system bodies"], arT: "أجرام المجموعة الشمسية", enT: "Solar System Bodies", ar: "المجموعة الشمسية تضم الشمس، ثمانية كواكب، كواكب قزمة مثل بلوتو وسيريس وإيريس وهاوميا وماكيماكي، أقمارًا طبيعية كثيرة، كويكبات، مذنبات، نيازك، وأجسامًا جليدية وراء نبتون. الأجرام الصغيرة المكتشفة كثيرة جدًا وتتغير أعدادها مع الرصد، لذلك الأفضل سؤال البوت عن فئة محددة أو جرم محدد.", en: "The Solar System includes the Sun, eight planets, dwarf planets such as Pluto, Ceres, Eris, Haumea, and Makemake, many natural moons, asteroids, comets, meteoroids, and icy trans-Neptunian objects. The number of discovered small bodies is very large and changes with surveys, so asking by class or object gives the best answer." },
    { k: ["ظواهر كونية", "ظاهرة فلكية", "ظواهر فلكية", "cosmic phenomena", "astronomical phenomena"], arT: "الظواهر الكونية الفلكية", enT: "Cosmic Astronomical Phenomena", ar: "الظواهر الكونية هي أحداث أو أنماط نرصدها في السماء والفضاء: الكسوف والخسوف، أطوار القمر، الشفق، العواصف الشمسية، المستعرات العظمى، الثقوب السوداء، موجات الجاذبية، الانزياح الأحمر، وتمدد الكون. لفهم أي ظاهرة نبحث عن ثلاثة أشياء: ما الأجرام المشاركة؟ ما القوة أو الضوء المسؤول؟ وما الدليل الرصدي؟", en: "Cosmic phenomena are events or patterns observed in the sky and space: eclipses, Moon phases, aurorae, solar storms, supernovae, black holes, gravitational waves, redshift, and cosmic expansion. To understand any phenomenon, identify the objects involved, the force or light mechanism, and the observational evidence." },
	    { k: ["نجم", "كوكب", "قمر", "star", "planet", "moon"], arT: "الفرق بين النجم والكوكب والقمر", enT: "Difference Between Star, Planet, and Moon", ar: "النجم ينتج طاقة من الاندماج النووي. الكوكب لا يصدر ضوءًا ذاتيًا بل يعكس ضوء النجم. القمر يدور حول كوكب.", en: "A star produces energy by nuclear fusion. A planet does not emit its own light and mostly reflects starlight. A moon orbits a planet." },
    { k: ["ثقب", "اسود", "black hole", "event horizon"], arT: "الثقوب السوداء", enT: "Black Holes", ar: "الثقب الأسود منطقة جاذبية شديدة جدًا؛ بعد أفق الحدث لا يمكن حتى للضوء الإفلات.", en: "A black hole is a region of extremely strong gravity; beyond the event horizon, even light cannot escape." },
    { k: ["kepler", "كبلر", "مدار اهليجي"], arT: "قوانين كبلر", enT: "Kepler's Laws", ar: "قوانين كبلر الثلاثة تصف شكل المدار البيضوي، وثبات مساحة المسح في أزمنة متساوية، وعلاقة T² ∝ a³ بين زمن الدورة ونصف المحور الأكبر.", en: "Kepler's three laws describe elliptical orbits, equal area in equal time, and the relation T² ∝ a³ between period and semi-major axis." },
    { k: ["hohmann", "هوهمان", "transfer orbit", "مناورة"], arT: "مناورة هوهمان", enT: "Hohmann Transfer", ar: "مناورة هوهمان هي انتقال ثنائي الدفع بين مدارين دائريين: دفعة للمغادرة ودفعة للالتحام، وتعد اقتصادية في الوقود نسبيًا.", en: "A Hohmann transfer is a two-impulse transfer between circular orbits: one burn to depart and one to circularize, usually fuel-efficient." },
    { k: ["escape velocity", "سرعة الافلات", "سرعة الإفلات"], arT: "سرعة الإفلات", enT: "Escape Velocity", ar: "سرعة الإفلات تُعطى بالعلاقة v = √(2GM/R)، وهي أقل سرعة ابتدائية تمكّن الجسم من مغادرة مجال الجاذبية دون دفع إضافي.", en: "Escape velocity is given by v = √(2GM/R), the minimum initial speed required to leave a body's gravity without extra thrust." },
    { k: ["habitable zone", "منطقة الحياة", "goldilocks"], arT: "منطقة الحياة", enT: "Habitable Zone", ar: "منطقة الحياة هي نطاق المسافات حول نجم حيث يمكن - مبدئيًا - بقاء الماء سائلاً على سطح كوكب، مع اعتماد قوي على الغلاف الجوي.", en: "The habitable zone is the distance range around a star where liquid water can potentially persist on a planet's surface, strongly atmosphere-dependent." },
    { k: ["tidal lock", "locked rotation", "مقيد مديا", "مدي"], arT: "القفل المدي", enT: "Tidal Locking", ar: "القفل المدي يحدث عندما تتساوى فترة دوران الجرم حول نفسه مع فترة دورانه حول الجرم الأم، مثل حالة القمر مع الأرض.", en: "Tidal locking occurs when a body's rotation period matches its orbital period around its primary, like Earth's Moon." },
    { k: ["مادة", "مظلمة", "dark matter"], arT: "المادة المظلمة", enT: "Dark Matter", ar: "المادة المظلمة لا تُرصد مباشرة بالضوء، لكن تأثيرها الجاذبي ضروري لتفسير دوران المجرات وبنية الكون.", en: "Dark matter is not directly observed in light, but its gravity explains galaxy rotation and large-scale structure." },
    { k: ["انفجار", "عظيم", "big bang"], arT: "الانفجار العظيم", enT: "Big Bang", ar: "الانفجار العظيم يصف بداية تمدد الكون قبل نحو 13.8 مليار سنة.", en: "The Big Bang model describes the beginning of cosmic expansion about 13.8 billion years ago." },
    { k: ["مطياف", "طيف", "spectroscopy", "doppler"], arT: "التحليل الطيفي", enT: "Spectroscopy", ar: "التحليل الطيفي يكشف التركيب الكيميائي والسرعات ودرجة الحرارة عبر خطوط الامتصاص والانبعاث.", en: "Spectroscopy reveals composition, velocity, and temperature from absorption and emission lines." },
    { k: ["مريخ", "mars", "rover", "perseverance", "curiosity"], arT: "استكشاف المريخ", enT: "Mars Exploration", ar: "استكشاف المريخ يركز على الجيولوجيا القديمة وإمكان آثار الحياة الميكروبية وتحضير بعثات بشرية.", en: "Mars exploration targets ancient geology, potential biosignatures, and preparation for human missions." },
    { k: ["كسوف", "خسوف", "eclipse", "solar eclipse", "lunar eclipse"], arT: "الكسوف والخسوف", enT: "Solar and Lunar Eclipses", ar: "الكسوف يحدث عندما يحجب القمر قرص الشمس عن جزء من الأرض، أما الخسوف فيحدث عندما يدخل القمر في ظل الأرض. شرطهما الأساسي اصطفاف الشمس والأرض والقمر قرب عقدتي مدار القمر.", en: "A solar eclipse occurs when the Moon blocks the Sun from part of Earth, while a lunar eclipse occurs when the Moon enters Earth's shadow. Both require Sun-Earth-Moon alignment near the Moon's orbital nodes." },
    { k: ["اطوار", "أطوار", "هلال", "بدر", "phases", "moon phase", "new moon", "full moon"], arT: "أطوار القمر", enT: "Moon Phases", ar: "أطوار القمر تنتج من تغير زاوية الشمس والقمر كما نراهما من الأرض. الدورة الاقترانية من هلال إلى هلال تستغرق نحو 29.5 يومًا، لذلك لا يساوي الشهر القمري تمامًا زمن دوران القمر النجمي.", en: "Moon phases come from the changing Sun-Moon angle as seen from Earth. The synodic cycle from new Moon to new Moon is about 29.5 days, so it differs from the Moon's sidereal orbital period." },
    { k: ["فصول", "محور", "ميل", "seasons", "axis tilt", "axial tilt"], arT: "سبب الفصول", enT: "Cause of Seasons", ar: "الفصول لا تنتج أساسًا من قرب الأرض أو بعدها عن الشمس، بل من ميل محور الأرض بنحو 23.5 درجة. عندما يميل نصف الكرة نحو الشمس يستقبل ضوءًا أكثر مباشرة ونهارًا أطول، فيحدث الصيف.", en: "Seasons are not mainly caused by Earth's distance from the Sun, but by Earth's 23.5-degree axial tilt. The hemisphere tilted toward the Sun receives more direct light and longer days, producing summer." },
    { k: ["مد", "جزر", "tide", "tides", "tidal force"], arT: "المد والجزر", enT: "Tides", ar: "المد والجزر ينتجان من فرق قوة الجاذبية عبر قطر الأرض، خصوصًا بفعل القمر ثم الشمس. عندما تصطف الشمس والقمر تقوى الظاهرة في المد الربيعي، وعند التعامد تضعف في المد المحاقي.", en: "Tides are caused by differences in gravity across Earth's diameter, mainly from the Moon and then the Sun. Alignment produces stronger spring tides, while right-angle geometry produces weaker neap tides." },
    { k: ["مذنب", "كويكب", "شهاب", "نيزك", "comet", "asteroid", "meteor", "meteorite"], arT: "المذنب والكويكب والشهاب", enT: "Comets, Asteroids, and Meteors", ar: "الكويكب جسم صخري أو معدني غالبًا، والمذنب غني بالجليد ويكوّن ذيلًا عند اقترابه من الشمس. الشهاب هو الوميض في الغلاف الجوي، أما النيزك فهو الجزء الذي يصل إلى سطح الأرض.", en: "An asteroid is mostly rocky or metallic, while a comet is ice-rich and can form a tail near the Sun. A meteor is the atmospheric streak; a meteorite is the surviving fragment that reaches the ground." },
    { k: ["كواكب خارجية", "كوكب خارجي", "exoplanet", "transit", "radial velocity"], arT: "اكتشاف الكواكب الخارجية", enT: "Finding Exoplanets", ar: "تُكتشف الكواكب الخارجية غالبًا بطريقة العبور عندما تخف إضاءة النجم قليلًا، أو بطريقة السرعة الشعاعية عندما يجعل الكوكب نجمه يتأرجح طيفيًا. العبور يعطي نصف القطر تقريبًا، والسرعة الشعاعية تساعد في تقدير الكتلة.", en: "Exoplanets are often found by the transit method, where a star dims slightly, or by radial velocity, where a planet makes its star wobble spectroscopically. Transit gives size; radial velocity helps estimate mass." },
    { k: ["دورة حياة النجم", "تطور النجوم", "stellar evolution", "main sequence", "red giant"], arT: "دورة حياة النجوم", enT: "Stellar Evolution", ar: "يولد النجم من سحابة غاز وغبار، ثم يدخل مرحلة النسق الأساسي حيث يدمج الهيدروجين. الكتلة هي العامل الحاسم: النجوم الصغيرة تنتهي كأقزام بيضاء، أما الضخمة فقد تنفجر كمستعرات عظمى وتترك نجمًا نيوترونيًا أو ثقبًا أسود.", en: "A star forms from gas and dust, then spends most of its life on the main sequence fusing hydrogen. Mass is decisive: low-mass stars end as white dwarfs, while massive stars may explode as supernovae and leave neutron stars or black holes." },
    { k: ["مستعر", "سوبرنوفا", "supernova", "nova"], arT: "المستعر الأعظم", enT: "Supernova", ar: "المستعر الأعظم انفجار نجمي شديد يحرر طاقة هائلة وينثر عناصر ثقيلة في الفضاء. هذه العناصر تدخل لاحقًا في تكوين نجوم وكواكب جديدة، لذلك ترتبط السوبرنوفا بتاريخ المادة التي تكوّن الكواكب والحياة.", en: "A supernova is an extreme stellar explosion that releases enormous energy and spreads heavy elements into space. Those elements later help form new stars and planets, linking supernovae to the material history of planets and life." },
    { k: ["نجم نيوتروني", "نباض", "neutron star", "pulsar"], arT: "النجوم النيوترونية والنباضات", enT: "Neutron Stars and Pulsars", ar: "النجم النيوتروني بقايا شديدة الكثافة لنجم ضخم. إذا كان يدور بسرعة وله حزمة إشعاع تمر باتجاه الأرض نراه كنباض، أي مصدر ومضات منتظمة بدقة عالية.", en: "A neutron star is an ultra-dense remnant of a massive star. If it spins rapidly with radiation beams sweeping past Earth, we observe it as a pulsar: a highly regular pulse source." },
    { k: ["مجرة", "درب التبانة", "galaxy", "milky way"], arT: "المجرات ودرب التبانة", enT: "Galaxies and the Milky Way", ar: "المجرة نظام ضخم من نجوم وغاز وغبار ومادة مظلمة. درب التبانة مجرة حلزونية قضيبية قطرها يقارب 100 ألف سنة ضوئية، والشمس تقع في أحد أذرعها لا في المركز.", en: "A galaxy is a huge system of stars, gas, dust, and dark matter. The Milky Way is a barred spiral about 100,000 light-years across, and the Sun lies in one of its arms rather than at the center." },
    { k: ["انزياح احمر", "انزياح أحمر", "redshift", "hubble"], arT: "الانزياح الأحمر وتمدد الكون", enT: "Redshift and Cosmic Expansion", ar: "الانزياح الأحمر يعني زيادة طول موجة الضوء القادم من جسم بعيد. في المقاييس الكونية الكبيرة يرتبط غالبًا بتمدد الفضاء نفسه، وكلما كانت المجرة أبعد كان انزياحها الأحمر أكبر في المتوسط.", en: "Redshift means light from a distant object is stretched to longer wavelengths. On large cosmic scales it is usually tied to the expansion of space itself, so more distant galaxies tend to show larger redshift." },
    { k: ["اشعاع الخلفية", "الخلفية الكونية", "cmb", "cosmic microwave background"], arT: "إشعاع الخلفية الكونية", enT: "Cosmic Microwave Background", ar: "إشعاع الخلفية الكونية هو ضوء قديم جدًا بقي من مرحلة كان الكون فيها حارًا وكثيفًا. نرصده اليوم كإشعاع ميكروي بارد يحمل بصمة مبكرة عن كثافة الكون وبذور تشكل المجرات.", en: "The cosmic microwave background is ancient light from when the universe was hot and dense. Today it appears as cold microwave radiation carrying early density patterns that seeded galaxy formation." },
    { k: ["موجات جاذبية", "موجات ثقالية", "gravitational waves", "ligo"], arT: "موجات الجاذبية", enT: "Gravitational Waves", ar: "موجات الجاذبية تموجات في الزمكان تنتج من تسارع كتل هائلة، مثل اندماج ثقبين أسودين أو نجمين نيوترونيين. قياسها يفتح طريقة رصد لا تعتمد على الضوء.", en: "Gravitational waves are ripples in spacetime produced by accelerating massive objects, such as merging black holes or neutron stars. Detecting them gives astronomy a messenger that does not rely on light." },
    { k: ["نقطة لاغرانج", "لاغرانج", "lagrange", "l1", "l2"], arT: "نقاط لاغرانج", enT: "Lagrange Points", ar: "نقاط لاغرانج مواضع في نظام جسمين كبيرين يمكن لجسم صغير أن يحافظ قربها على هندسة ثابتة نسبيًا. تستخدم نقطة L2 مثلًا للمراصد الفضائية لأنها تمنح رؤية مستقرة وحماية حرارية مناسبة.", en: "Lagrange points are locations in a two-body system where a small object can maintain a relatively fixed geometry. L2 is useful for space observatories because it offers stable viewing and good thermal conditions." },
    { k: ["حد روش", "roche limit", "roche"], arT: "حد روش", enT: "Roche Limit", ar: "حد روش هو المسافة التي تصبح عندها قوى المد من جسم كبير كافية لتفكيك جسم أضعف متماسك بالجاذبية فقط. يساعد هذا المفهوم في فهم الحلقات حول الكواكب وتمزق بعض الأقمار أو المذنبات.", en: "The Roche limit is the distance where tidal forces from a massive body can tear apart a weaker object held together mostly by gravity. It helps explain planetary rings and disrupted moons or comets." },
    { k: ["رياح شمسية", "شفق", "aurora", "solar wind", "magnetosphere"], arT: "الرياح الشمسية والشفق", enT: "Solar Wind and Aurora", ar: "الرياح الشمسية تيار من جسيمات مشحونة يخرج من الشمس. عندما توجهها الأرض عبر المجال المغناطيسي نحو المناطق القطبية تصطدم بالغلاف الجوي وتنتج أضواء الشفق.", en: "The solar wind is a stream of charged particles from the Sun. Earth's magnetic field guides some particles toward polar regions, where atmospheric collisions produce aurora." },
    { k: ["منظر السماء", "قدر ظاهري", "سطوع", "magnitude", "apparent magnitude"], arT: "القدر الظاهري وسطوع الأجرام", enT: "Apparent Magnitude", ar: "القدر الظاهري مقياس لسطوع الجرم كما نراه من الأرض، والقيم الأصغر تعني جسمًا أسطع. لذلك قد يكون جرم قريب متوسط اللمعان أشد ظهورًا من نجم بعيد شديد الطاقة.", en: "Apparent magnitude measures how bright an object looks from Earth, with smaller values meaning brighter objects. A nearby moderate object can therefore appear brighter than a distant energetic star." },
    { k: ["اختلاف المنظر", "منظر", "parallax", "distance"], arT: "اختلاف المنظر وقياس المسافات", enT: "Parallax and Distance", ar: "اختلاف المنظر هو تغير موضع النجم ظاهريًا عند رصده من نقطتين مختلفتين في مدار الأرض. كلما كان الاختلاف أصغر كان النجم أبعد، ويستعمل لقياس المسافات القريبة نسبيًا داخل المجرة.", en: "Parallax is the apparent shift of a star when observed from two different points in Earth's orbit. Smaller parallax means greater distance, making it a key method for nearby stellar distances." },
    { k: ["تلسكوب", "مرصد", "فتحة", "دقة", "telescope", "aperture", "resolution"], arT: "التلسكوبات والدقة", enT: "Telescopes and Resolution", ar: "التلسكوب يجمع الضوء ويفصل التفاصيل. الفتحة الأكبر تجمع ضوءًا أكثر وتزيد القدرة على رؤية الأجسام الخافتة، بينما ترتبط الدقة بقطر الفتحة وطول موجة الضوء واضطراب الغلاف الجوي.", en: "A telescope gathers light and separates detail. Larger aperture collects more light for faint objects, while resolution depends on aperture diameter, wavelength, and atmospheric turbulence." }
  ];

  let latestItems = [];
  const HYBRID_KEY = "astro_ai_hybrid_v1";
  const ASTRO_PROFILE_KEY = "astro_chat_profile_v1";
  const HYBRID_DEFAULT = {
    mode: "auto",
    endpoint: "",
    model: "gpt-4.1-mini",
    apiKey: ""
  };
  const ASTRO_DEFAULT = {
    role: "teacher",
    focus: "auto",
    units: "si"
  };
  const ORBIT_CMD_KEY = "adz_orbit_command_v1";
  const VOICE_KEY = "astro_voice_pref_v1";
  const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let hybrid = { ...HYBRID_DEFAULT };
  const voice = {
    ttsEnabled: false,
    recognition: null,
    micSupported: !!SpeechRecognitionCtor,
    listening: false
  };
  const chatState = {
    busy: false,
    editingLast: false,
    streamRunId: 0
  };
  let astroProfile = { ...ASTRO_DEFAULT };

  const keyNews = () => `astro_news_${YEAR}_v3_${lang}`;
  const keyChat = () => `astro_chat_v3_${lang}`;
  const tt = () => T[lang];
  const num = (v, p = 2) => Number.isFinite(v) ? new Intl.NumberFormat(lang === "en" ? "en-US" : "ar-DZ", { maximumFractionDigits: p }).format(v) : "-";
  const escape = (s) => (s || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
  const safeExternalUrl = (url) => {
    const raw = String(url || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw) || raw.startsWith("./") || raw.startsWith("/")) return raw;
    return "";
  };
  const parseHtmlPlain = (html) => {
    try {
      if (typeof DOMParser === "function") {
        const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
        return doc.body ? (doc.body.textContent || "") : "";
      }
    } catch {}
    return String(html || "").replace(/<[^>]+>/g, " ");
  };
  const sanitizeBotHtml = (html) => {
    const raw = String(html || "");
    if (!raw) return "";
    if (typeof DOMParser !== "function") return escape(raw);
    try {
      const doc = new DOMParser().parseFromString(raw, "text/html");
      const root = doc.body;
      if (!root) return "";
      root.querySelectorAll("script, iframe, object, embed, svg, math, style, form, input, button, link, meta, base").forEach((el) => {
        if (el.tagName === "BUTTON" && el.closest(".assistant-card-suggestions, .action-buttons")) return;
        el.remove();
      });
      root.querySelectorAll("*").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim();
          if (name.startsWith("on") || name === "srcdoc") {
            el.removeAttribute(attr.name);
          } else if ((name === "href" || name === "src" || name === "action") && (/^(javascript|vbscript|data\s*:\s*text\/html)/i.test(val))) {
            el.removeAttribute(attr.name);
          }
        });
      });
      return root.innerHTML;
    } catch {
      return escape(raw);
    }
  };
  const norm = (s) => (s || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const digits = (s) => (s || "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const has = (q, arr) => arr.some((w) => norm(q).includes(norm(w)));
  const STOP_WORDS = new Set(["ما", "ماذا", "هو", "هي", "هل", "عن", "على", "في", "من", "الى", "كيف", "لماذا", "كم", "اشرح", "اخبرني", "the", "is", "are", "a", "an", "of", "about", "what", "how", "why", "tell", "me"].map(norm));
  const hasStrict = (q, arr) => {
    const source = norm(q);
    if (!source) return false;
    const sourceTokens = source.split(" ").filter(Boolean);
    const padded = ` ${source} `;
    return arr.some((w) => {
      const term = norm(w);
      if (!term) return false;
      if (term.includes(" ")) return padded.includes(` ${term} `);
      return sourceTokens.includes(term);
    });
  };
  const astroRoleSystemStyle = (role = astroProfile.role) => {
    if (role === "observer") {
      return lang === "en"
        ? "Write with observational skywatch style: practical observing tips, visibility, and orientation cues."
        : "اكتب بأسلوب الراصد: نصائح رصد عملية، قابلية الرؤية، واتجاهات السماء.";
    }
    if (role === "mission") {
      return lang === "en"
        ? "Write like a mission planner: stages, constraints, delta-v mindset, risk-aware checklist."
        : "اكتب كأسلوب مخطط بعثة: مراحل، قيود، عقلية delta-v، وقائمة تحقق للمخاطر.";
    }
    if (role === "researcher") {
      return lang === "en"
        ? "Write like a scientific researcher: assumptions, equations, uncertainty notes, and references."
        : "اكتب كأسلوب الباحث العلمي: افتراضات، معادلات، ملاحظات عدم يقين، ومراجع.";
    }
    return lang === "en"
      ? "Write like an astrophysics teacher: concept, equation, worked numeric example, conclusion."
      : "اكتب كأسلوب أستاذ فيزياء فلكية: مفهوم، معادلة، مثال عددي محلول، ثم خلاصة.";
  };
  const normalizeEndpoint = (value) => {
    const v = (value || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) return "";
    return v;
  };
  const isHybridConfigured = () => !!(hybrid.endpoint && hybrid.apiKey);

  function escapeVelocityKmS(bodyId) {
    const body = P[bodyId];
    const ex = X[bodyId];
    if (!body || !ex || !Number.isFinite(body.g) || !Number.isFinite(ex.r)) return null;
    return Math.sqrt(2 * body.g * ex.r * 1000) / 1000;
  }

  function formatGravity(g) {
    if (!Number.isFinite(g)) return "-";
    if (astroProfile.units === "astro") return `${num(g / EARTH_GRAVITY, 2)} g⊕ (${num(g, 2)} m/s²)`;
    return `${num(g, 2)} m/s²`;
  }

  function formatSpeedKmS(v) {
    if (!Number.isFinite(v)) return "-";
    if (astroProfile.units === "astro") return `${num(v, 2)} km/s (${num(v / 29.78, 2)} v⊕)`;
    return `${num(v, 2)} km/s`;
  }

  function loadHybridConfig() {
    try {
      const raw = localStorage.getItem(HYBRID_KEY);
      if (!raw) return { ...HYBRID_DEFAULT };
      const parsed = JSON.parse(raw);
      return {
        mode: ["auto", "local", "ai"].includes(parsed?.mode) ? parsed.mode : HYBRID_DEFAULT.mode,
        endpoint: normalizeEndpoint(parsed?.endpoint || ""),
        model: (parsed?.model || HYBRID_DEFAULT.model).trim() || HYBRID_DEFAULT.model,
        apiKey: (parsed?.apiKey || "").trim()
      };
    } catch {
      return { ...HYBRID_DEFAULT };
    }
  }

  function saveHybridConfig() {
    try {
      localStorage.setItem(HYBRID_KEY, JSON.stringify(hybrid));
    } catch {
      // Ignore storage errors in restricted browser contexts.
    }
  }

  function loadAstroProfile() {
    try {
      const raw = localStorage.getItem(ASTRO_PROFILE_KEY);
      if (!raw) return { ...ASTRO_DEFAULT };
      const parsed = JSON.parse(raw);
      return {
        role: ["teacher", "observer", "mission", "researcher"].includes(parsed?.role) ? parsed.role : ASTRO_DEFAULT.role,
        focus: (parsed?.focus === "auto" || !!P[parsed?.focus]) ? parsed.focus : ASTRO_DEFAULT.focus,
        units: ["si", "astro"].includes(parsed?.units) ? parsed.units : ASTRO_DEFAULT.units
      };
    } catch {
      return { ...ASTRO_DEFAULT };
    }
  }

  function saveAstroProfile() {
    try {
      localStorage.setItem(ASTRO_PROFILE_KEY, JSON.stringify(astroProfile));
    } catch {
      // Ignore storage restrictions.
    }
  }

  function astroRoleLabel(role = astroProfile.role) {
    if (role === "observer") return tt().astroModeObserver;
    if (role === "mission") return tt().astroModeMission;
    if (role === "researcher") return tt().astroModeResearcher;
    return tt().astroModeTeacher;
  }

  function astroUnitsLabel(units = astroProfile.units) {
    return units === "astro" ? tt().astroUnitsAstronomical : tt().astroUnitsSi;
  }

  function setAiStatus(text, active = false) {
    ui.aiStatus.textContent = text;
    ui.aiStatus.style.color = active ? "#c6ecff" : "#9fc5e8";
    ui.aiStatus.style.borderColor = active ? "rgba(128, 216, 255, 0.45)" : "rgba(117, 213, 255, 0.2)";
  }

  function applyHybridUiTexts() {
    const t = tt();
    ui.aiHeading.textContent = t.aiHeading;
    ui.aiModeLabel.textContent = t.aiModeLabel;
    if (ui.aiMode.options[0]) ui.aiMode.options[0].textContent = t.aiModeAuto;
    if (ui.aiMode.options[1]) ui.aiMode.options[1].textContent = t.aiModeLocal;
    if (ui.aiMode.options[2]) ui.aiMode.options[2].textContent = t.aiModeAi;
    ui.aiEndpoint.placeholder = t.aiEndpointPlaceholder;
    ui.aiModel.placeholder = t.aiModelPlaceholder;
    ui.aiKey.placeholder = t.aiKeyPlaceholder;
    ui.aiSaveBtn.textContent = t.aiSave;
    ui.aiTestBtn.textContent = t.aiTest;
  }

  function renderHybridUiState() {
    ui.aiMode.value = hybrid.mode;
    ui.aiEndpoint.value = hybrid.endpoint;
    ui.aiModel.value = hybrid.model;
    ui.aiKey.value = hybrid.apiKey;
    setAiStatus(isHybridConfigured() ? tt().aiStatusReady : tt().aiStatusLocalOnly, isHybridConfigured());
  }

  function setVoiceStatus(text, active = false) {
    ui.voiceStatus.textContent = text;
    ui.voiceStatus.style.color = active ? "#c6ecff" : "#9fc5e8";
    ui.voiceStatus.style.borderColor = active ? "rgba(128, 216, 255, 0.45)" : "rgba(117, 213, 255, 0.2)";
  }

  function loadVoicePrefs() {
    try {
      const raw = localStorage.getItem(VOICE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      voice.ttsEnabled = !!parsed?.ttsEnabled;
    } catch {
      voice.ttsEnabled = false;
    }
  }

  function saveVoicePrefs() {
    try {
      localStorage.setItem(VOICE_KEY, JSON.stringify({ ttsEnabled: voice.ttsEnabled }));
    } catch {
      // Ignore storage restrictions.
    }
  }

  function updateVoiceUi() {
    ui.micBtn.textContent = voice.listening ? tt().micStop : tt().mic;
    ui.micBtn.classList.toggle("active", voice.listening);
    ui.ttsBtn.textContent = voice.ttsEnabled ? tt().ttsOn : tt().ttsOff;
    ui.ttsBtn.classList.toggle("active", voice.ttsEnabled);
    if (!voice.micSupported) setVoiceStatus(tt().voiceNoMic);
    else if (voice.listening) setVoiceStatus(tt().voiceListening, true);
    else setVoiceStatus(voice.ttsEnabled ? tt().voiceReady : tt().voiceOff, voice.ttsEnabled);
  }

  function ensureVoiceRecognition() {
    if (!voice.micSupported || voice.recognition) return;
    voice.recognition = new SpeechRecognitionCtor();
    voice.recognition.continuous = false;
    voice.recognition.interimResults = false;
    voice.recognition.maxAlternatives = 1;
    voice.recognition.onresult = (event) => {
      const transcript = event?.results?.[0]?.[0]?.transcript?.trim() || "";
      if (!transcript) return;
      ui.userInput.value = ui.userInput.value ? `${ui.userInput.value} ${transcript}` : transcript;
      ui.userInput.focus();
    };
    voice.recognition.onend = () => {
      voice.listening = false;
      updateVoiceUi();
    };
    voice.recognition.onerror = () => {
      voice.listening = false;
      setVoiceStatus(tt().voiceError);
      updateVoiceUi();
    };
  }

  function toggleMic() {
    if (!voice.micSupported) {
      setVoiceStatus(tt().voiceNoMic);
      return;
    }
    ensureVoiceRecognition();
    if (!voice.recognition) return;
    if (voice.listening) {
      voice.recognition.stop();
      voice.listening = false;
      updateVoiceUi();
      return;
    }
    try {
      voice.recognition.lang = lang === "en" ? "en-US" : "ar-DZ";
      voice.recognition.start();
      voice.listening = true;
      updateVoiceUi();
    } catch {
      voice.listening = false;
      setVoiceStatus(tt().voiceError);
      updateVoiceUi();
    }
  }

  function toggleTts() {
    voice.ttsEnabled = !voice.ttsEnabled;
    saveVoicePrefs();
    updateVoiceUi();
  }

  function htmlToSpeechText(html) {
    return parseHtmlPlain(html).replace(/\s+/g, " ").trim();
  }

  function speakResponse(html) {
    if (!voice.ttsEnabled || !("speechSynthesis" in window)) return;
    const text = htmlToSpeechText(html).slice(0, 900);
    if (!text) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "en" ? "en-US" : "ar-DZ";
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis failures.
    }
  }

  function setStatus(text, active = false) {
    ui.syncStatus.textContent = text;
    ui.syncStatus.style.color = active ? "#bce7ff" : "#aed6ff";
    ui.syncStatus.style.borderColor = active ? "rgba(142, 213, 255, 0.45)" : "rgba(136, 194, 255, 0.24)";
  }

  function setEditMode(active) {
    chatState.editingLast = !!active;
    ui.editLastBtn.classList.toggle("active", chatState.editingLast);
    if (chatState.editingLast) setStatus(tt().editModeOn, true);
    else if (!chatState.busy) setStatus(tt().statusReady);
  }

  function setChatBusy(active) {
    chatState.busy = !!active;
    ui.sendBtn.disabled = chatState.busy;
    ui.latestBtn.disabled = chatState.busy;
    ui.regenBtn.disabled = chatState.busy;
    ui.editLastBtn.disabled = chatState.busy;
    ui.quickActions.querySelectorAll("button[data-prompt]").forEach((btn) => { btn.disabled = chatState.busy; });
  }

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function getLastMessageNode(role) {
    const all = ui.messages.querySelectorAll(`.message.${role}`);
    return all.length ? all[all.length - 1] : null;
  }

  function dropMessagesAfter(node) {
    if (!node || !node.parentNode) return;
    while (ui.messages.lastElementChild && ui.messages.lastElementChild !== node) {
      ui.messages.removeChild(ui.messages.lastElementChild);
    }
  }

  function htmlToStreamText(html) {
    return parseHtmlPlain((html || "").replace(/<br\s*\/?>/gi, "\n")).replace(/\n{3,}/g, "\n\n").trim();
  }

  async function streamBotMessage(node, html) {
    const plain = htmlToStreamText(html);
    if (!plain) {
      node.innerHTML = sanitizeBotHtml(html);
      return;
    }

    const runId = ++chatState.streamRunId;
    const delay = plain.length > 1200 ? 5 : plain.length > 600 ? 8 : 11;
    const chunk = plain.length > 900 ? 6 : plain.length > 400 ? 3 : 2;
    node.textContent = "";
    for (let i = 0; i < plain.length; i += chunk) {
      if (runId !== chatState.streamRunId) return;
      node.textContent = plain.slice(0, i + chunk);
      ui.messages.scrollTop = ui.messages.scrollHeight;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
    if (runId !== chatState.streamRunId) return;
    node.innerHTML = sanitizeBotHtml(html);
    ui.messages.scrollTop = ui.messages.scrollHeight;
  }

  function applyTexts() {
    const t = tt();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "الموسوعة الفلكية الذكية | Astronomy DZ" : "Smart Astronomy Encyclopedia | Astronomy DZ";
    ui.botTitle.textContent = t.title;
    ui.botSubtitle.textContent = t.subtitle;
    ui.detailModeLabel.textContent = t.detailLabel;
    ui.detailMode.options[0].textContent = t.detailDeep;
    ui.detailMode.options[1].textContent = t.detailBalanced;
    ui.detailMode.options[2].textContent = t.detailBrief;
    applyHybridUiTexts();
    ui.syncBtn.textContent = t.sync;
    ui.clearBtn.textContent = t.clear;
    ui.feedHeading.textContent = t.feedHeading;
    ui.homeLink.textContent = t.home;
    ui.brandText.textContent = t.brand;
    ui.plotOrbitBtn.textContent = t.plotOrbit;
    ui.userInput.placeholder = t.inputPlaceholder;
    ui.sendBtn.textContent = t.send;
    ui.latestBtn.textContent = t.yearNews;
    ui.regenBtn.textContent = t.regenerate;
    ui.editLastBtn.textContent = t.editLast;
    ui.quickImage.textContent = t.q5;
    ui.quickSimulate.textContent = t.q6;
    ui.quickExplore.textContent = t.q7;
    ui.quickNasa.textContent = t.q8;
    ui.quickQuiz.textContent = t.q9;
    ui.quickLatest.dataset.prompt = t.p1;
    ui.quickObjects.dataset.prompt = t.p2;
    ui.quickBlackHoles.dataset.prompt = t.p3;
    ui.quickCompare.dataset.prompt = t.p4;
    ui.quickImage.dataset.prompt = t.p5;
    ui.quickSimulate.dataset.prompt = t.p6;
    ui.quickExplore.dataset.prompt = t.p7;
    ui.quickNasa.dataset.prompt = t.p8;
    ui.quickQuiz.dataset.prompt = t.p9;
    updateVoiceUi();
    setStatus(t.statusReady);
    setEditMode(chatState.editingLast);
    renderFeed(latestItems);
  }

  function saveHistory() {
    const items = Array.from(ui.messages.querySelectorAll(".message")).map((node) => ({ role: node.classList.contains("user") ? "user" : "bot", html: node.innerHTML }));
    safeStorageSet(keyChat(), JSON.stringify(items.slice(-MAX_HISTORY)));
  }
  function addMessage(role, html) {
    const div = document.createElement("div");
    div.className = `message ${role}`;
    div.innerHTML = sanitizeBotHtml(html);
    ui.messages.appendChild(div);
    ui.messages.scrollTop = ui.messages.scrollHeight;
    saveHistory();
    return div;
  }
  function loadHistory() {
    const raw = safeStorageGet(keyChat());
    if (!raw) return false;
    try {
      const items = JSON.parse(raw);
      if (!Array.isArray(items) || !items.length) return false;
      ui.messages.innerHTML = "";
      items.forEach((item) => item?.role && item?.html && addMessage(item.role === "user" ? "user" : "bot", item.html));
      return true;
    } catch { return false; }
  }
  function clearChat() {
    chatState.streamRunId += 1;
    setEditMode(false);
    ui.messages.innerHTML = "";
    safeStorageRemove(keyChat());
    addMessage("bot", tt().cleared);
  }

  function renderFeed(items) {
    if (!items.length) { ui.missionFeed.innerHTML = `<div class='feed-item'>${tt().feedEmpty}</div>`; return; }
    ui.missionFeed.innerHTML = items.slice(0, 10).map((it) => {
      const title = escape(it.title);
      const source = escape(it.source || "Unknown");
      const date = escape((it.published || "").slice(0, 10));
      const safeUrl = safeExternalUrl(it.url);
      const link = safeUrl ? `<a href="${escape(safeUrl)}" target="_blank" rel="noopener noreferrer">${title}</a>` : title;
      return `<div class="feed-item">${link}<br><span style="color:#9fc4e9;">${source} - ${date}</span></div>`;
    }).join("");
  }

  function parseNewsCache() {
    try {
      const raw = safeStorageGet(keyNews());
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || typeof parsed.savedAt !== "number") return null;
      if (Date.now() - parsed.savedAt > NEWS_TTL_MS) return null;
      return parsed.items;
    } catch { return null; }
  }
  const saveNewsCache = (items) => safeStorageSet(keyNews(), JSON.stringify({ savedAt: Date.now(), items }));
  async function fetchJson(url, timeoutMs = 12000) {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: c.signal });
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  const fallback = () => lang === "en"
    ? [
      { title: "Artemis lunar program updates", source: "NASA", published: `${YEAR}-01-15`, url: "https://www.nasa.gov/" },
      { title: "Improved exoplanet observation instrumentation", source: "ESA", published: `${YEAR}-02-02`, url: "https://www.esa.int/" },
      { title: "Trajectory updates for icy-moon missions", source: "JPL", published: `${YEAR}-03-08`, url: "https://www.jpl.nasa.gov/" }
    ]
    : [
      { title: "تحديثات برامج القمر ضمن Artemis", source: "NASA", published: `${YEAR}-01-15`, url: "https://www.nasa.gov/" },
      { title: "تحسين أدوات رصد الكواكب الخارجية", source: "ESA", published: `${YEAR}-02-02`, url: "https://www.esa.int/" },
      { title: "تحديث مسارات بعثات الأقمار الجليدية", source: "JPL", published: `${YEAR}-03-08`, url: "https://www.jpl.nasa.gov/" }
    ];

  async function fetchLatest(force = false) {
    if (location.protocol === "file:") { setStatus(tt().statusFile); return fallback(); }
    if (!force) { const c = parseNewsCache(); if (c?.length) return c; }
    try {
      setStatus(tt().statusSync, true);
      const json = await fetchJson("https://api.spaceflightnewsapi.net/v4/articles/?limit=40&ordering=-published_at");
      const records = Array.isArray(json?.results) ? json.results : [];
      const normalized = records.map((x) => ({ title: x.title || "", source: x.news_site || "Spaceflight News", published: x.published_at || "", url: x.url || "" }));
      const filtered = normalized.filter((x) => x.title && x.published.startsWith(String(YEAR)));
      const final = (filtered.length ? filtered : normalized.slice(0, 12)).slice(0, 12);
      if (!final.length) throw new Error("No records");
      saveNewsCache(final);
      setStatus(tt().statusSyncDone(final.length), true);
      return final;
    } catch { setStatus(tt().statusFallback); return fallback(); }
  }

  function toSafeHtml(text) {
    return escape(text).replace(/\n{2,}/g, "\n\n").replace(/\n/g, "<br>");
  }

  function buildHybridSystemPrompt(mode) {
    const t = tt();
    const newsContext = latestItems.slice(0, 5)
      .map((x, i) => `${i + 1}) ${x.title || "-"} | ${(x.source || "-")} | ${(x.published || "").slice(0, 10)}`)
      .join("\n");
    const focusId = astroProfile.focus !== "auto" ? astroProfile.focus : "";
    const focusName = focusId ? getBodyName(focusId) : (lang === "en" ? "Auto by user question" : "تلقائي حسب سؤال المستخدم");
    const focusBody = focusId ? P[focusId] : null;
    const focusEx = focusId ? X[focusId] : null;
    const style = (
      mode === "brief"
        ? "Keep answer concise and practical."
        : (mode === "balanced"
          ? "Use balanced depth with key numbers."
          : "Answer as a physics teacher: concept + law + numeric worked example + takeaway.")
    );
    return [
      lang === "en"
        ? "You are Astro Bot inside Astronomy DZ app."
        : "أنت Astro Bot داخل تطبيق Astronomy DZ.",
      lang === "en"
        ? `Current UTC year: ${YEAR}.`
        : `السنة الحالية UTC: ${YEAR}.`,
      lang === "en"
        ? "Prefer verified physics facts, SI units, and clear assumptions."
        : "اعتمد حقائق فيزيائية موثوقة، ووحدات SI، واذكر الافتراضات بوضوح.",
      astroRoleSystemStyle(),
      style,
      lang === "en"
        ? `Preferred units: ${astroUnitsLabel()}.`
        : `الوحدات المفضلة: ${astroUnitsLabel()}.`,
      lang === "en"
        ? `Preferred focus target: ${focusName}.`
        : `التركيز المفضل: ${focusName}.`,
      (focusBody && focusEx)
        ? (lang === "en"
          ? `Focus body data: gravity=${focusBody.g} m/s^2, radius=${focusEx.r} km, orbital speed=${focusEx.v} km/s.`
          : `بيانات جرم التركيز: الجاذبية=${focusBody.g} m/s^2، نصف القطر=${focusEx.r} km، سرعة المدار=${focusEx.v} km/s.`)
        : "",
      lang === "en"
        ? "If uncertain, say uncertainty explicitly instead of hallucinating."
        : "إذا لم تكن متأكدًا فاذكر عدم اليقين صراحةً بدل اختلاق معلومات.",
      newsContext
        ? (lang === "en" ? `Recent exploration context:\n${newsContext}` : `سياق الاستكشافات الحديثة:\n${newsContext}`)
        : "",
      lang === "en"
        ? `If asked for latest news, prioritize this year's items (${YEAR}) and mention date.`
        : `إذا طُلبت أحدث الأخبار فركّز على عناصر سنة ${YEAR} واذكر التاريخ.`
    ].filter(Boolean).join("\n\n");
  }

  async function queryHybridAi(question, mode) {
    if (!isHybridConfigured()) throw new Error("AI_NOT_CONFIGURED");
    const endpoint = normalizeEndpoint(hybrid.endpoint);
    if (!endpoint) throw new Error("AI_ENDPOINT_INVALID");
    const model = (hybrid.model || HYBRID_DEFAULT.model).trim() || HYBRID_DEFAULT.model;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    let res;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${hybrid.apiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: mode === "deep" ? 0.25 : 0.35,
          max_tokens: mode === "brief" ? 360 : 900,
          messages: [
            { role: "system", content: buildHybridSystemPrompt(mode) },
            { role: "user", content: question }
          ]
        })
      });
    } catch (err) {
      if (err?.name === "AbortError") throw new Error("AI_TIMEOUT");
      throw err;
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`AI_HTTP_${res.status}:${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content
      || data?.output_text
      || "";
    const trimmed = String(content || "").trim();
    if (!trimmed) throw new Error("AI_EMPTY_RESPONSE");
    return toSafeHtml(trimmed);
  }
  function formatLatest(items) {
    if (!items.length) return tt().latestNone;
    const rows = items.slice(0, 6).map((it, i) => {
      const date = (it.published || "").slice(0, 10);
      const src = it.source || "Source";
      const title = escape(it.title);
      const srcLink = it.url ? ` <a href="${it.url}" target="_blank" rel="noopener noreferrer">${tt().source}</a>` : "";
      return `${i + 1}. ${title} <span style="color:#9ec7ef;">(${src} - ${date})</span>${srcLink}`;
    });
    return `<strong>${tt().latestHeader}</strong><br>${rows.join("<br>")}`;
  }

  function pickCitations(question, opts = {}) {
    const q = norm(question);
    const out = [];
    const seen = new Set();
    const push = (label, url) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      out.push({ label, url });
    };

    if (opts.preferNews && Array.isArray(latestItems)) {
      latestItems.slice(0, 3).forEach((item) => {
        if (!item?.url) return;
        push(item.source || "Space News", item.url);
      });
    }

    SCIENCE_SOURCES.forEach((s) => {
      if (s.tags.some((tag) => q.includes(norm(tag)))) {
        push(lang === "en" ? s.en : s.ar, s.url);
      }
    });

    if (!out.length) {
      push("NASA Science", "https://science.nasa.gov/");
      push("ESA Science", "https://www.esa.int/Science_Exploration/Space_Science");
      push("JPL", "https://www.jpl.nasa.gov/");
    }

    if (opts.preferNews && !seen.has("https://api.spaceflightnewsapi.net/v4/articles/")) {
      push("Spaceflight News API", "https://api.spaceflightnewsapi.net/v4/articles/");
    }

    return out.slice(0, opts.preferNews ? 5 : 4);
  }

  function appendCitationBlock(html, question, opts = {}) {
    const citations = pickCitations(question, opts);
    if (!citations.length) return html;
    const title = opts.preferNews ? tt().sourcesNewsTitle : tt().sourcesTitle;
    const lines = citations.map(
      (c, i) => `${i + 1}. <a href="${c.url}" target="_blank" rel="noopener noreferrer">${escape(c.label)}</a>`
    );
    return `${html}<br><br><strong>${title}:</strong><br>${lines.join("<br>")}`;
  }

  function extractMass(question) {
    const m = digits(question).replace(/,/g, ".").match(/(\d+(?:\.\d+)?)/);
    const v = m ? Number(m[1]) : 70;
    return Number.isFinite(v) && v >= 20 && v <= 300 ? v : 70;
  }
  function detectObjects(question) {
    const q = norm(question);
    return ALIASES.filter(([, words]) => words.some((w) => q.includes(norm(w)))).map(([k]) => k);
  }
  const getBodyName = (id) => (P[id]?.name?.[lang] || id || "");

  function detectAstroRole(text) {
    const q = norm(text);
    if (has(q, ["observer", "sky", "راصد"])) return "observer";
    if (has(q, ["mission", "planner", "بعثه", "بعثة", "مهمه", "مهمة"])) return "mission";
    if (has(q, ["research", "scientific", "باحث", "بحث"])) return "researcher";
    if (has(q, ["teacher", "prof", "physics", "استاذ", "أستاذ", "مدرس"])) return "teacher";
    return "";
  }

  function detectAstroUnits(text) {
    const q = norm(text);
    if (has(q, ["astro", "astronomical", "فلك", "g⊕"])) return "astro";
    if (has(q, ["si", "metric", "متر", "معياري"])) return "si";
    return "";
  }

  function detectAstroCommand(question) {
    const q = norm(question);
    const isAstroPrefix = q === "astro" || q.startsWith("astro ") || q === "فلك" || q.startsWith("فلك ");
    if (!isAstroPrefix) return null;
    const payload = q.replace(/^(astro|فلك)\s*/, "").trim();

    if (!payload || has(payload, ["profile", "حاله", "حالة", "ملف"])) return { action: "profile" };
    if (has(payload, ["help", "مساعده", "مساعدة"])) return { action: "help" };
    if (has(payload, ["reset", "default", "افتراضي"])) return { action: "reset" };

    if (has(payload, ["role", "mode", "دور", "وضع"])) {
      const role = detectAstroRole(payload);
      return role ? { action: "role", value: role } : { action: "unknown" };
    }
    if (has(payload, ["focus", "target", "تركيز", "هدف"])) {
      if (has(payload, ["auto", "تلقائي"])) return { action: "focus", value: "auto" };
      const target = detectObjects(payload)[0] || "";
      return target ? { action: "focus", value: target } : { action: "unknown" };
    }
    if (has(payload, ["units", "وحدات"])) {
      const units = detectAstroUnits(payload);
      return units ? { action: "units", value: units } : { action: "unknown" };
    }

    const roleFallback = detectAstroRole(payload);
    if (roleFallback) return { action: "role", value: roleFallback };
    return { action: "unknown" };
  }

  function buildAstroProfileHtml(question = "") {
    const qTarget = detectObjects(question)[0] || "";
    const focusId = qTarget || (astroProfile.focus !== "auto" ? astroProfile.focus : "");
    const focusName = focusId ? getBodyName(focusId) : tt().astroFocusAuto;
    const body = focusId ? P[focusId] : null;
    const ex = focusId ? X[focusId] : null;
    const esc = focusId ? escapeVelocityKmS(focusId) : null;
    const lines = [
      `<strong>${tt().astroProfileTitle}</strong>`,
      `- ${tt().astroProfileRole}: ${escape(astroRoleLabel())}`,
      `- ${tt().astroProfileFocus}: ${escape(focusName)}`,
      `- ${tt().astroProfileUnits}: ${escape(astroUnitsLabel())}`
    ];
    if (body) lines.push(`- g: ${formatGravity(body.g)}`);
    if (ex?.v) lines.push(`- ${tt().astroProfileOrbitSpeed}: ${formatSpeedKmS(ex.v)}`);
    if (Number.isFinite(esc)) lines.push(`- ${tt().astroProfileEscape}: ${formatSpeedKmS(esc)}`);
    return lines.join("<br>");
  }

  function applyAstroCommand(cmd, question = "") {
    if (!cmd) return tt().astroCmdUnknown;
    if (cmd.action === "help") return `${tt().astroProfileHelp}<br><br>${buildAstroProfileHtml(question)}`;
    if (cmd.action === "profile") return `${buildAstroProfileHtml(question)}<br><br>${tt().astroProfileHelp}`;
    if (cmd.action === "reset") {
      astroProfile = { ...ASTRO_DEFAULT };
      saveAstroProfile();
      return `${tt().astroCmdReset}<br><br>${buildAstroProfileHtml(question)}`;
    }
    if (cmd.action === "role" && cmd.value) {
      astroProfile.role = cmd.value;
      saveAstroProfile();
      return `${tt().astroCmdUpdated(tt().astroProfileRole, astroRoleLabel())}<br><br>${buildAstroProfileHtml(question)}`;
    }
    if (cmd.action === "focus" && cmd.value) {
      astroProfile.focus = cmd.value;
      saveAstroProfile();
      const valueText = cmd.value === "auto" ? tt().astroFocusAuto : getBodyName(cmd.value);
      return `${tt().astroCmdUpdated(tt().astroProfileFocus, valueText)}<br><br>${buildAstroProfileHtml(question)}`;
    }
    if (cmd.action === "units" && cmd.value) {
      astroProfile.units = cmd.value;
      saveAstroProfile();
      return `${tt().astroCmdUpdated(tt().astroProfileUnits, astroUnitsLabel())}<br><br>${buildAstroProfileHtml(question)}`;
    }
    return tt().astroCmdUnknown;
  }

  function appendAstroContext(html, question, mode) {
    if (!html) return html;
    if (mode === "brief" && astroProfile.focus === "auto" && astroProfile.role === "teacher" && astroProfile.units === "si") return html;
    return `${html}<br><br>${buildAstroProfileHtml(question)}`;
  }

  function pushOrbitCommand(cmd) {
    try {
      localStorage.setItem(ORBIT_CMD_KEY, JSON.stringify({
        ...cmd,
        issuedAt: Date.now(),
        lang
      }));
      return true;
    } catch {
      return false;
    }
  }

  function detectOrbitCommand(question) {
    const q = norm(question);
    const target = detectObjects(question)[0] || "";
    const hasGo = hasStrict(q, ["اذهب", "اذهب الى", "روح", "انتقل", "go to", "goto", "focus", "focus on"]);
    const hasFollow = hasStrict(q, ["تتبع", "تابع", "follow", "track"]);
    const hasLand = hasStrict(q, ["اهبط", "هبوط", "land", "land on"]);
    const hasFree = hasStrict(q, ["كاميرا حرة", "free camera", "freecam"]);
    const hasTraverseOn = hasStrict(q, ["تنقل", "traverse on", "surface traverse", "start traverse"]);
    const hasTraverseOff = hasStrict(q, ["اوقف التنقل", "وقف التنقل", "stop traverse", "traverse off"]);

    if (hasFree) return { action: "free", targetId: "" };
    if (hasTraverseOff) return { action: "traverse_off", targetId: "" };
    if (hasTraverseOn) return { action: "traverse_on", targetId: target || "" };
    if (hasLand) return target ? { action: "land", targetId: target } : { action: "land", targetId: "" };
    if (hasFollow) return target ? { action: "follow", targetId: target } : { action: "follow", targetId: "" };
    if (hasGo) return target ? { action: "focus", targetId: target } : { action: "focus", targetId: "" };
    return null;
  }

  function orbitCommandResponse(cmd) {
    if (!cmd) return "";
    const needsTarget = ["focus", "follow", "land", "traverse_on"].includes(cmd.action);
    if (needsTarget && !cmd.targetId) return tt().orbitCmdNoTarget;
    const ok = pushOrbitCommand(cmd);
    if (!ok) return tt().error;
    const verb = (
      cmd.action === "focus" ? (lang === "en" ? "Focus" : "تركيز")
        : cmd.action === "follow" ? (lang === "en" ? "Follow" : "تتبع")
          : cmd.action === "land" ? (lang === "en" ? "Land" : "هبوط")
            : cmd.action === "traverse_on" ? (lang === "en" ? "Traverse ON" : "تنقل ON")
              : cmd.action === "traverse_off" ? (lang === "en" ? "Traverse OFF" : "تنقل OFF")
                : (lang === "en" ? "Free Camera" : "كاميرا حرة")
    );
    const targetName = cmd.targetId ? getBodyName(cmd.targetId) : "";
    const openOrbit = `<br><a href="./orbit.html" target="_blank" rel="noopener noreferrer">${lang === "en" ? "Open Orbit Interface" : "فتح واجهة المدارات"}</a>`;
    return `${tt().orbitCmdQueued(verb, targetName)}<br>${tt().orbitCmdHelp}${openOrbit}`;
  }

	  function physicsDrill(question) {
    const q = norm(question);
    if (q.includes("black hole") || q.includes("ثقب")) {
      const ms = 10;
      const rs = (2 * 6.674e-11 * ms * 1.98847e30) / (299792458 ** 2);
      return lang === "en"
        ? `- Schwarzschild radius: R<sub>s</sub>=2GM/c²<br>- Example (10 M☉): R<sub>s</sub>≈${num(rs / 1000, 1)} km`
        : `- نصف قطر شفارتزشيلد: R<sub>s</sub>=2GM/c²<br>- مثال (10 كتلة شمسية): R<sub>s</sub>≈${num(rs / 1000, 1)} كم`;
    }
    return lang === "en"
      ? "- Tell me the target quantity (mass/speed/time/distance), and I will compute it step by step."
      : "- اذكر الكمية المطلوب حسابها (كتلة/سرعة/زمن/مسافة) وسأحسبها لك خطوة بخطوة.";
	  }

  function meaningfulTokens(question) {
    return norm(question).split(" ").filter((token) => token.length > 1 && !STOP_WORDS.has(token));
  }

  function scoreKnowledgeEntry(entry, question) {
    const q = norm(question);
    const tokens = meaningfulTokens(question);
    const haystack = norm(`${entry.arT} ${entry.enT} ${entry.k.join(" ")} ${entry.ar} ${entry.en}`);
    let score = 0;

    entry.k.forEach((keyword) => {
      const term = norm(keyword);
      if (!term) return;
      if (q === term) score += 80 + term.length;
      else if ((` ${q} `).includes(` ${term} `)) score += term.includes(" ") ? 45 + term.length : 18;
      else if (haystack.includes(term) && tokens.some((token) => term.includes(token))) score += 8;
    });

    tokens.forEach((token) => {
      if (haystack.includes(token)) score += 3;
    });

    return score;
  }

  function topicFollowups(entry) {
    const title = norm(`${entry.arT} ${entry.enT} ${entry.k.join(" ")}`);
    const ar = (...items) => `<br><br><span style='color:#9ec7ef;'>أسئلة تالية:</span><br>${items.map((x) => `- ${escape(x)}`).join("<br>")}`;
    const en = (...items) => `<br><br><span style='color:#9ec7ef;'>Next questions:</span><br>${items.map((x) => `- ${escape(x)}`).join("<br>")}`;

	    if (title.includes("ثقب") || title.includes("black hole")) {
      return lang === "en"
        ? en("How do we detect black holes?", "What is the event horizon?", "Can a black hole evaporate?")
	        : ar("كيف نرصد الثقب الأسود إذا كان لا يضيء؟", "ما معنى أفق الحدث؟", "هل يمكن أن يتبخر الثقب الأسود؟");
	    }
    if (title.includes("كسوف") || title.includes("خسوف") || title.includes("eclipse")) {
      return lang === "en"
        ? en("Why do eclipses not happen every month?", "What is the difference between solar and lunar eclipses?", "How can I observe safely?")
        : ar("لماذا لا يحدث كسوف أو خسوف كل شهر؟", "ما الفرق بين الكسوف والخسوف؟", "كيف أرصد الكسوف بأمان؟");
    }
    if (title.includes("اقتران") || title.includes("conjunction") || title.includes("احتجاب") || title.includes("occultation")) {
      return lang === "en"
        ? en("How is conjunction different from occultation?", "How do I know whether the bright dot is a planet?", "Does conjunction affect Earth?")
        : ar("ما الفرق بين الاقتران والاحتجاب؟", "كيف أعرف أن النقطة اللامعة كوكب؟", "هل يؤثر الاقتران على الأرض؟");
    }
    if (title.includes("قمر") || title.includes("moon")) {
      return lang === "en"
        ? en("Why do Moon phases happen?", "How does the Moon cause tides?", "Why do eclipses not happen every month?")
        : ar("لماذا تتغير أطوار القمر؟", "كيف يسبب القمر المد والجزر؟", "لماذا لا يحدث خسوف كل شهر؟");
    }
    if (title.includes("كوكب") || title.includes("planet") || title.includes("مريخ")) {
      return lang === "en"
        ? en("How do planets form?", "Why are inner and outer planets different?", "Which moons may host oceans?")
        : ar("كيف تتكون الكواكب؟", "ما الفرق بين الكواكب الداخلية والخارجية؟", "أي الأقمار قد تمتلك محيطات؟");
    }
    if (title.includes("نجم") || title.includes("star") || title.includes("supernova")) {
      return lang === "en"
        ? en("How are stars born?", "Why do massive stars die faster?", "What remains after a supernova?")
        : ar("كيف تولد النجوم داخل السدم؟", "لماذا تموت النجوم الضخمة أسرع؟", "ماذا يبقى بعد المستعر الأعظم؟");
    }
    if (title.includes("مجر") || title.includes("كون") || title.includes("galaxy") || title.includes("cosmic")) {
      return lang === "en"
        ? en("How do we measure cosmic distances?", "What evidence supports the Big Bang?", "What is dark matter?")
        : ar("كيف نقيس المسافات الكونية؟", "ما أدلة الانفجار العظيم؟", "ما المادة المظلمة؟");
    }
    return lang === "en"
      ? en("Would you like the simple version or a physics example?", "Do you want a comparison with another object?")
      : ar("هل تريد نسخة مبسطة أم مثالًا فيزيائيًا؟", "هل تريد مقارنة هذا الموضوع بجرم آخر؟");
  }

  function conversationCard(title, answer, entry, mode, question) {
    const parts = [`<strong>${escape(title)}</strong>`, escape(answer)];
    if (mode === "deep") parts.push(physicsDrill(question));
    parts.push(topicFollowups(entry));
    return parts.join("<br>");
  }

  function bodyDetailHtml(id) {
    const detail = BODY_DETAILS[id]?.[lang];
    if (!Array.isArray(detail) || !detail.length) return "";
    const title = lang === "en" ? "Deeper profile" : "ملف تفصيلي";
    return `<br><br><strong>${title}</strong><br>${detail.map((line) => `- ${escape(line)}`).join("<br>")}`;
  }

  function objectAnswer(keys, mode, question) {
    const uniq = [...new Set(keys)].slice(0, 2);
    if (!uniq.length) return "";
    const deep = mode === "deep";
    const m = extractMass(question);
    if (uniq.length === 2) {
      const a = P[uniq[0]], b = P[uniq[1]];
      if (!a || !b) return "";
      const an = a.name[lang], bn = b.name[lang];
      if (deep) {
        const aw = m * a.g, bw = m * b.g;
        const ax = X[uniq[0]], bx = X[uniq[1]];
        return lang === "en"
          ? [`<strong>Deep physics comparison: ${an} vs ${bn}</strong>`, "- Weight law: W = m × g", `- At ${num(m, 1)} kg -> ${an}: ${num(aw, 1)} N, ${bn}: ${num(bw, 1)} N`, `- Gravity ratio: ${num(a.g / b.g, 2)}`, ax && bx ? `- Radius: ${num(ax.r, 1)} km vs ${num(bx.r, 1)} km` : "", `- Summary: ${a.note.en} | ${b.note.en}`].filter(Boolean).join("<br>")
          : [`<strong>مقارنة فيزيائية معمقة: ${an} مقابل ${bn}</strong>`, "- قانون الوزن: W = m × g", `- عند ${num(m, 1)} كغ -> ${an}: ${num(aw, 1)} نيوتن، ${bn}: ${num(bw, 1)} نيوتن`, `- نسبة الجاذبية: ${num(a.g / b.g, 2)}`, ax && bx ? `- نصف القطر: ${num(ax.r, 1)} كم مقابل ${num(bx.r, 1)} كم` : "", `- خلاصة: ${a.note.ar} | ${b.note.ar}`].filter(Boolean).join("<br>");
      }
      return lang === "en"
        ? `<strong>Quick comparison: ${an} vs ${bn}</strong><br>- Gravity: ${formatGravity(a.g)} vs ${formatGravity(b.g)}<br>- Day length: ${num(a.day, 2)} vs ${num(b.day, 2)} h<br>- Moons: ${a.moons} vs ${b.moons}`
        : `<strong>مقارنة سريعة: ${an} vs ${bn}</strong><br>- الجاذبية: ${formatGravity(a.g)} مقابل ${formatGravity(b.g)}<br>- طول اليوم: ${num(a.day, 2)} مقابل ${num(b.day, 2)} ساعة<br>- عدد الأقمار: ${a.moons} مقابل ${b.moons}`;
    }
    const item = P[uniq[0]]; if (!item) return "";
    const n = item.name[lang], ex = X[uniq[0]];
    if (deep) {
      const w = m * item.g, ew = m * EARTH_GRAVITY;
	      const base = lang === "en"
	        ? [`<strong>${n} | Deep physics analysis</strong>`, "- W = m × g", `- At ${num(m, 1)} kg:`, `  • Weight on ${n}: ${num(w, 1)} N`, `  • Weight on Earth: ${num(ew, 1)} N`, ex ? `- Radius: ${num(ex.r, 1)} km | Density: ${num(ex.d, 2)} g/cm³` : "", `- Note: ${item.note.en}`].filter(Boolean).join("<br>")
	        : [`<strong>${n} | شرح فيزيائي عميق</strong>`, "- W = m × g", `- عند ${num(m, 1)} كغ:`, `  • الوزن على ${n}: ${num(w, 1)} نيوتن`, `  • الوزن على الأرض: ${num(ew, 1)} نيوتن`, ex ? `- نصف القطر: ${num(ex.r, 1)} كم | الكثافة: ${num(ex.d, 2)} غ/سم³` : "", `- ملاحظة: ${item.note.ar}`].filter(Boolean).join("<br>");
      return `${base}${bodyDetailHtml(uniq[0])}`;
	    }
	    const escapeV = escapeVelocityKmS(uniq[0]);
	    const base = lang === "en"
	      ? `<strong>${n}</strong><br>- Gravity: ${formatGravity(item.g)}<br>- Day length: ${num(item.day, 2)} h<br>- Orbital year: ${item.year > 0 ? `${num(item.year, 2)} d` : "N/A"}<br>- ${tt().astroProfileOrbitSpeed}: ${ex ? formatSpeedKmS(ex.v) : "-"}<br>- ${tt().astroProfileEscape}: ${Number.isFinite(escapeV) ? formatSpeedKmS(escapeV) : "-"}<br>- Moons: ${item.moons}<br>- Note: ${item.note.en}`
	      : `<strong>${n}</strong><br>- الجاذبية: ${formatGravity(item.g)}<br>- طول اليوم: ${num(item.day, 2)} ساعة<br>- طول السنة المدارية: ${item.year > 0 ? `${num(item.year, 2)} يوم` : "غير متاح"}<br>- ${tt().astroProfileOrbitSpeed}: ${ex ? formatSpeedKmS(ex.v) : "-"}<br>- ${tt().astroProfileEscape}: ${Number.isFinite(escapeV) ? formatSpeedKmS(escapeV) : "-"}<br>- عدد الأقمار: ${item.moons}<br>- ملاحظة: ${item.note.ar}`;
    return `${base}${bodyDetailHtml(uniq[0])}`;
	  }

  function kbAnswer(question, mode) {
    const tokens = meaningfulTokens(question);
    if (!tokens.length) return tt().unclear;
    const detectedBodies = detectObjects(question);
    const oAns = objectAnswer(detectedBodies.length ? detectedBodies : (astroProfile.focus !== "auto" ? [astroProfile.focus] : []), mode, question);
    if (oAns) return oAns;
    let best = null, bestScore = 0;
    KB.forEach((entry) => {
      const s = scoreKnowledgeEntry(entry, question);
      if (s > bestScore) { bestScore = s; best = entry; }
    });
    if (!best || bestScore < 6) return mode === "brief" ? tt().partial : tt().direct;
    const title = lang === "en" ? best.enT : best.arT;
    const ans = lang === "en" ? best.en : best.ar;
    if (mode === "deep") return conversationCard(title, ans, best, mode, question);
    if (mode === "brief") return `${(lang === "en" ? ans.split(".").slice(0, 2).join(".") : ans.split("،").slice(0, 2).join("،")).trim()}.`;
    return conversationCard(title, ans, best, mode, question);
  }

  function detectSpecialCommand(text) {
    const q = norm(text);
    if (q.startsWith("/image ")) return { type: "image", prompt: text.slice(7).trim() };
    if (q.startsWith("/simulate ")) {
      const parts = text.slice(10).trim().split(" ");
      const body = parts[0];
      const days = parseInt(parts[1]) || 30;
      return { type: "simulate", body, days };
    }
    if (q.startsWith("/explore ")) {
      const body = text.slice(9).trim();
      return { type: "explore", body };
    }
    if (q.startsWith("/plot ")) {
      const body = text.slice(6).trim();
      return { type: "plot", body };
    }
    if (q.startsWith("/nasa ")) {
      const date = text.slice(6).trim();
      return { type: "nasa", date };
    }
    if (q === "/quiz") return { type: "quiz" };
    return null;
  }

  async function applySpecialCommand(cmd, question) {
    if (cmd.type === "image") {
      if (!isHybridConfigured()) return tt().imageError;
      try {
        setAiStatus(tt().imageGenerating, true);
        const imageUrl = await generateImage(cmd.prompt);
        setAiStatus(tt().aiStatusOk, true);
        return `<img src="${imageUrl}" alt="${escape(cmd.prompt)}" style="max-width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" />`;
      } catch {
        setAiStatus(tt().aiStatusFail);
        return tt().imageError;
      }
    }
    if (cmd.type === "simulate") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      const bodyName = getBodyName(bodyId);
      const distance = simulateOrbit(bodyId, cmd.days);
      return tt().simulateResult(bodyName, cmd.days, num(distance / 1e6, 1));
    }
    if (cmd.type === "explore") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      const bodyName = getBodyName(bodyId);
      const description = exploreVirtual(bodyId);
      return tt().exploreResult(bodyName, description);
    }
    if (cmd.type === "plot") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      plotOrbit(bodyId);
      return `تم رسم مدار ${getBodyName(bodyId)} على اللوحة.`;
    }
    if (cmd.type === "nasa") {
      try {
        const data = await fetchNasaImage(cmd.date);
        return `<strong>${escape(data.title)}</strong><br><img src="${data.url}" alt="${escape(data.title)}" style="max-width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" /><br>${escape(data.explanation)}`;
      } catch {
        return "فشل في جلب صورة من NASA.";
      }
    }
    if (cmd.type === "quiz") {
      const quiz = getRandomQuiz();
      return `سؤال اختبار: ${quiz.q}<br>الخيارات: ${quiz.options.join(", ")}<br>الإجابة الصحيحة: ${quiz.a}`;
    }
    return tt().astroCmdUnknown;
  }

  async function generateImage(prompt) {
    const endpoint = normalizeEndpoint(hybrid.endpoint);
    if (!endpoint.includes("openai.com")) {
      throw new Error("Only OpenAI DALL-E supported for images");
    }
    const response = await fetch(`${endpoint.replace("/v1/chat/completions", "/v1/images/generations")}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${hybrid.apiKey}`
      },
      body: JSON.stringify({
        prompt: `Astronomical image: ${prompt}`,
        n: 1,
        size: "512x512"
      })
    });
    if (!response.ok) throw new Error("Image generation failed");
    const data = await response.json();
    return data.data[0].url;
  }

  function simulateOrbit(bodyId, days) {
    const body = P[bodyId];
    if (!body || !body.year || body.year <= 0) return 0;
    const orbitalPeriod = body.year * 24 * 3600; // seconds
    const distance = (days * 24 * 3600) / orbitalPeriod * 2 * Math.PI * 1.5e11; // rough AU to km
    return distance;
  }

  function plotOrbit(bodyId) {
    const canvas = ui.orbitCanvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#6be8ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#ff6b6b";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#4ecdc4";
    ctx.beginPath();
    ctx.arc(centerX + radius * Math.cos(0), centerY + radius * Math.sin(0), 3, 0, 2 * Math.PI);
    ctx.fill();
  }

  async function fetchNasaImage(date = "") {
    const apiKey = "DEMO_KEY"; // Use demo key or user's key
    const url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}${date ? `&date=${date}` : ""}`;
    const data = await fetchJson(url);
    if (data.media_type === "image") {
      return { url: data.url, title: data.title, explanation: data.explanation };
    }
    throw new Error("No image available");
  }

  const BASIC_QUIZ_QUESTIONS = [
    { q: "What is the largest planet in the Solar System?", a: "Jupiter", options: ["Saturn", "Jupiter", "Neptune", "Earth"] },
    { q: "How many moons does Earth have?", a: "1", options: ["0", "1", "2", "3"] },
    { q: "What is the closest star to Earth?", a: "Sun", options: ["Sirius", "Sun", "Vega", "Betelgeuse"] }
  ];

  function getRandomQuiz() {
    const q = BASIC_QUIZ_QUESTIONS[Math.floor(Math.random() * BASIC_QUIZ_QUESTIONS.length)];
    return q;
  }

  function detectSpecialCommand(text) {
    const q = norm(text);
    if (q.startsWith("/image ")) return { type: "image", prompt: text.slice(7).trim() };
    if (q.startsWith("/simulate ")) {
      const parts = text.slice(10).trim().split(" ");
      const body = parts[0];
      const days = parseInt(parts[1]) || 30;
      return { type: "simulate", body, days };
    }
    if (q.startsWith("/explore ")) {
      const body = text.slice(9).trim();
      return { type: "explore", body };
    }
    if (q.startsWith("/plot ")) {
      const body = text.slice(6).trim();
      return { type: "plot", body };
    }
    if (q.startsWith("/nasa ")) {
      const date = text.slice(6).trim();
      return { type: "nasa", date };
    }
    if (q === "/quiz") return { type: "quiz" };
    return null;
  }

  async function applySpecialCommand(cmd, question) {
    if (cmd.type === "image") {
      if (!isHybridConfigured()) return tt().imageError;
      try {
        setAiStatus(tt().imageGenerating, true);
        const imageUrl = await generateImage(cmd.prompt);
        setAiStatus(tt().aiStatusOk, true);
        return `<img src="${imageUrl}" alt="${escape(cmd.prompt)}" style="max-width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" />`;
      } catch {
        setAiStatus(tt().aiStatusFail);
        return tt().imageError;
      }
    }
    if (cmd.type === "simulate") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      const bodyName = getBodyName(bodyId);
      const distance = simulateOrbit(bodyId, cmd.days);
      return tt().simulateResult(bodyName, cmd.days, num(distance / 1e6, 1));
    }
    if (cmd.type === "explore") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      const bodyName = getBodyName(bodyId);
      const description = exploreVirtual(bodyId);
      return tt().exploreResult(bodyName, description);
    }
    if (cmd.type === "plot") {
      const bodyId = detectObjects(cmd.body)[0] || cmd.body;
      plotOrbit(bodyId);
      return `تم رسم مدار ${getBodyName(bodyId)} على اللوحة.`;
    }
    if (cmd.type === "nasa") {
      try {
        const data = await fetchNasaImage(cmd.date);
        return `<strong>${escape(data.title)}</strong><br><img src="${data.url}" alt="${escape(data.title)}" style="max-width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" /><br>${escape(data.explanation)}`;
      } catch {
        return "فشل في جلب صورة من NASA.";
      }
    }
    if (cmd.type === "quiz") {
      const quiz = getRandomQuiz();
      return `سؤال اختبار: ${quiz.q}<br>الخيارات: ${quiz.options.join(", ")}<br>الإجابة الصحيحة: ${quiz.a}`;
    }
    return tt().astroCmdUnknown;
  }

  async function answerLocal(question, mode) {
    console.log("Answering question:", question, "mode:", mode);
    const astroCmd = detectAstroCommand(question);
    if (astroCmd) return applyAstroCommand(astroCmd, question);
    const specialCmd = detectSpecialCommand(question);
    if (specialCmd) return applySpecialCommand(specialCmd, question);
    if (hasStrict(question, ["السلام", "مرحبا", "اهلا", "hi", "hello", "hey"])) return tt().greeting;
    const orbitCmd = detectOrbitCommand(question);
    if (orbitCmd) return orbitCommandResponse(orbitCmd);
    if (has(question, [...NEWS_HINTS, String(YEAR)])) {
      latestItems = await fetchLatest(false);
      renderFeed(latestItems);
      return appendCitationBlock(formatLatest(latestItems), question, { preferNews: true });
    }
    const core = appendAstroContext(kbAnswer(question, mode), question, mode);
    return appendCitationBlock(core, question);
  }

  async function answer(question) {
    const mode = resolveMode(question);
    const isNewsQuery = has(question, [...NEWS_HINTS, String(YEAR)]);
    const isOrbitCmd = !!detectOrbitCommand(question);
    const isAstroCmd = !!detectAstroCommand(question);
    const localResult = await answerLocal(question, mode);
    if (isNewsQuery || isOrbitCmd || isAstroCmd) return localResult;
    if (hybrid.mode === "local") return localResult;

    if (!isHybridConfigured()) {
      if (hybrid.mode === "ai") setAiStatus(tt().aiStatusInvalid);
      return localResult;
    }

    const localPlain = htmlToSpeechText(localResult);
    const localLooksWeak = [tt().partial, tt().direct, tt().unclear].some((msg) => localPlain.includes(msg));
    const tokenCount = norm(question).split(" ").filter(Boolean).length;
    const asksMath = has(question, ["equation", "derive", "proof", "احسب", "معادلة", "برهان", "حل"]);
    const shouldTryAi = (
      hybrid.mode === "ai"
      || (hybrid.mode === "auto" && (localLooksWeak || tokenCount >= 9 || asksMath))
    );
    if (!shouldTryAi) return localResult;

    try {
      setAiStatus(tt().aiStatusTesting, true);
      const aiHtml = await queryHybridAi(question, mode);
      setAiStatus(tt().aiStatusOk, true);
      return appendCitationBlock(appendAstroContext(aiHtml, question, mode), question);
    } catch {
      setAiStatus(tt().aiStatusFail);
      return localResult;
    }
  }

  async function send(forcedPrompt = "") {
    console.log("Send function called with:", forcedPrompt);
    if (chatState.busy) {
      console.log("Chat is busy, returning");
      return;
    }
    const raw = forcedPrompt || ui.userInput.value;
    const text = raw.trim();
    console.log("Text to send:", text);
    if (!text) {
      console.log("Text is empty, returning");
      return;
    }

    const isEditFlow = !forcedPrompt && chatState.editingLast;
    if (!isEditFlow && chatState.editingLast) setEditMode(false);
    if (!forcedPrompt) ui.userInput.value = "";
    setChatBusy(true);

    let ph = null;
    try {
      if (isEditFlow) {
        const lastUser = getLastMessageNode("user");
        if (!lastUser) {
          setEditMode(false);
          addMessage("bot", tt().editModeMissing);
          return;
        }
        lastUser.innerHTML = escape(text);
        dropMessagesAfter(lastUser);
        setEditMode(false);
      } else {
        addMessage("user", escape(text));
      }

      ph = addMessage("bot", `<span style='color:#a5d3ff;'>${tt().analyzing}</span>`);
      const html = await answer(text);
      await streamBotMessage(ph, html);
      speakResponse(html);
    } catch (error) {
      console.error("Error in send:", error);
      if (ph) ph.innerHTML = tt().error;
      else addMessage("bot", tt().error);
      speakResponse(tt().error);
    } finally {
      setChatBusy(false);
      saveHistory();
    }
  }

  async function regenerateLastAnswer() {
    if (chatState.busy) return;
    const lastUser = getLastMessageNode("user");
    if (!lastUser) {
      addMessage("bot", tt().regenerateMissing);
      return;
    }
    const prompt = (lastUser.textContent || "").trim();
    if (!prompt) {
      addMessage("bot", tt().regenerateMissing);
      return;
    }

    setEditMode(false);
    dropMessagesAfter(lastUser);
    setChatBusy(true);

    let ph = null;
    try {
      ph = addMessage("bot", `<span style='color:#a5d3ff;'>${tt().analyzing}</span>`);
      const html = await answer(prompt);
      await streamBotMessage(ph, html);
      speakResponse(html);
    } catch {
      if (ph) ph.innerHTML = tt().error;
      else addMessage("bot", tt().error);
      speakResponse(tt().error);
    } finally {
      setChatBusy(false);
      saveHistory();
    }
  }

  function startEditLastUser() {
    if (chatState.busy) return;
    const lastUser = getLastMessageNode("user");
    if (!lastUser) {
      addMessage("bot", tt().editModeMissing);
      return;
    }
    const text = (lastUser.textContent || "").trim();
    if (!text) {
      addMessage("bot", tt().editModeMissing);
      return;
    }
    ui.userInput.value = text;
    ui.userInput.focus();
    ui.userInput.select();
    setEditMode(true);
  }

  async function sync(force = true) {
    latestItems = await fetchLatest(force);
    renderFeed(latestItems);
  }

  function readHybridUi() {
    return {
      mode: ["auto", "local", "ai"].includes(ui.aiMode.value) ? ui.aiMode.value : HYBRID_DEFAULT.mode,
      endpoint: normalizeEndpoint(ui.aiEndpoint.value),
      model: (ui.aiModel.value || HYBRID_DEFAULT.model).trim() || HYBRID_DEFAULT.model,
      apiKey: (ui.aiKey.value || "").trim()
    };
  }

  function saveHybridFromUi() {
    hybrid = readHybridUi();
    saveHybridConfig();
    setAiStatus(isHybridConfigured() ? tt().aiStatusSaved : tt().aiStatusLocalOnly, isHybridConfigured());
  }

  async function testHybridFromUi() {
    hybrid = readHybridUi();
    if (!isHybridConfigured()) {
      setAiStatus(tt().aiStatusInvalid);
      return;
    }
    setAiStatus(tt().aiStatusTesting, true);
    try {
      await queryHybridAi(
        lang === "en" ? "Reply with one line: AI link ok." : "رد بسطر واحد: تم ربط الذكاء الاصطناعي بنجاح.",
        "brief"
      );
      setAiStatus(tt().aiStatusOk, true);
    } catch {
      setAiStatus(tt().aiStatusFail);
    }
  }

  function bind() {
    ui.sendBtn.addEventListener("click", () => send());
    ui.latestBtn.addEventListener("click", () => send(tt().p1));
    ui.regenBtn.addEventListener("click", regenerateLastAnswer);
    ui.editLastBtn.addEventListener("click", startEditLastUser);
    ui.clearBtn.addEventListener("click", clearChat);
    ui.syncBtn.addEventListener("click", () => sync(true));
    ui.aiSaveBtn.addEventListener("click", saveHybridFromUi);
    ui.aiTestBtn.addEventListener("click", () => testHybridFromUi());
    ui.micBtn.addEventListener("click", toggleMic);
    ui.ttsBtn.addEventListener("click", toggleTts);
    ui.userInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        send();
      } else if (e.key === "Escape" && chatState.editingLast) {
        setEditMode(false);
      }
    });
    ui.quickActions.querySelectorAll("button[data-prompt]").forEach((btn) => btn.addEventListener("click", () => send(btn.dataset.prompt || "")));
    ui.plotOrbitBtn.addEventListener("click", () => {
      const body = prompt(lang === "en" ? "Enter body name (e.g., earth):" : "أدخل اسم الجرم (مثل: earth):");
      if (body) plotOrbit(body);
    });
  }

  async function refreshLanguage(newSettings = null) {
    settings = newSettings || (window.ADZSettings?.load ? window.ADZSettings.load() : settings);
    const next = settings.lang === "en" ? "en" : "ar";
    const changed = next !== lang;
    lang = next;
    applyTexts();
    renderHybridUiState();
    if (changed) {
      const restored = loadHistory();
      if (!restored) addMessage("bot", tt().welcome);
      await sync(false);
    }
  }

  async function init() {
    hybrid = loadHybridConfig();
    astroProfile = loadAstroProfile();
    loadVoicePrefs();
    applyTexts();
    setChatBusy(false);
    setEditMode(false);
    renderHybridUiState();
    bind();
    const restored = loadHistory();
    if (!restored) addMessage("bot", tt().welcome);
    await sync(false);
    window.addEventListener("adz:settings-changed", (e) => e.detail && refreshLanguage(e.detail));
  }

  init();
})();
