import { loadKnowledgeBase } from "./knowledgeBase.js";
import { normalizeArabic } from "./utils.js";
import { detectIntent } from "./intentDetection.js";
import { classifyTopic, isAstronomyRelated } from "./topicClassifier.js";
import { extractEntities } from "./entityExtraction.js";
import { updateContext, getCurrentTopicId, resolveFollowUp, resolveContextualReference } from "./contextMemory.js";
import { buildTopicCard, buildCommandCard, buildClarificationMessage, buildOutsideAstronomyMessage, buildComparisonCard, buildQuizCard, buildEventsCard } from "./responseBuilder.js";
import { validateAnswer } from "./validation.js";
import { searchKnowledge } from "./knowledgeSearch.js";
import { rememberTurn, buildContextSummary, getFavorites, addFavorite } from "./conversationMemory.js";
import { composeResponse } from "./responseComposer.js";

const CATEGORY_ALIASES = {
  planet: "planets",
  star: "stars",
  moon: "moons",
  galaxy: "galaxies",
  asteroid: "asteroids",
  comet: "comets",
  nebula: "nebulae",
  black_hole: "black_hole",
  exoplanet: "exoplanets",
  phenomena: "phenomena"
};

function includesAny(normalized, words) {
  return words.some((word) => normalized.includes(normalizeArabic(word)));
}

function buildGeneralAstronomyResponse(question, lang = "ar") {
  const normalized = normalizeArabic(question);

  if (includesAny(normalized, ["من برمجك", "من طورك", "من صنعك", "صاحب", "المطور", "من انشاك", "من انشأك", "شكون برمجك", "شكون طورك", "who created you", "who made you", "who developed you", "creator", "developer"])) {
    return lang === "ar"
      ? `<div class="assistant-card-card" style="border: 1px solid #7ed6ff;">
          <div class="assistant-card-header"><span class="assistant-card-icon">👨‍💻</span><div><strong>مطور المنصة</strong><div class="assistant-card-type">معلومات المطور والصفحة</div></div></div>
          <div class="assistant-card-body">
            تمت برمجتي وتطويري بواسطة <b>المطور أكرم أولاد داود</b>، صاحب ومؤسس صفحة ومنصة <b>Astronomy DZ</b>.<br><br>
            يمكنكم متابعة حساباته ومنصاته الفلكية الرسمية عبر الروابط التالية:
            <ul style="margin: 12px 0; padding-right: 20px; line-height: 2;">
              <li>📸 <b>إنستغرام:</b> <a href="https://www.instagram.com/astronomy_dz?fbclid=IwY2xjawVvteZleHRuA2FlbQIxMABwZG9mBWJyaWQRMTFLeDQzQjJnWlFRbjhFQWVzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfGH1x9NVI0RjeyadgZCDcpsZTgo1zVybFXapj4KGpFxGjeCe5kJdMhiYw7qs_aem_J5Xj22iGJY3ay2DbESVpAw" target="_blank" rel="noopener">Astronomy DZ على Instagram</a></li>
              <li>🎵 <b>تيك توك:</b> <a href="https://www.tiktok.com/@k.m1691?is_from_webapp=1&sender_device=pc" target="_blank" rel="noopener">حساب @k.m1691 على TikTok</a></li>
              <li>📘 <b>فيسبوك:</b> <a href="https://web.facebook.com/akram.toriino.75?locale=fr_FR" target="_blank" rel="noopener">الملف الشخصي للمطور أكرم أولاد داود</a></li>
            </ul>
          </div>
        </div>`
      : `<div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">👨‍💻</span><div><strong>Lead Developer</strong><div class="assistant-card-type">Developer Info</div></div></div>
          <div class="assistant-card-body">
            I was programmed and developed by <b>Akram Ouled Daoud</b>, founder and owner of <b>Astronomy DZ</b>.<br><br>
            Follow his official astronomy channels:
            <ul style="margin: 12px 0; padding-left: 20px; line-height: 2;">
              <li>📸 <a href="https://www.instagram.com/astronomy_dz?fbclid=IwY2xjawVvteZleHRuA2FlbQIxMABwZG9mBWJyaWQRMTFLeDQzQjJnWlFRbjhFQWVzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfGH1x9NVI0RjeyadgZCDcpsZTgo1zVybFXapj4KGpFxGjeCe5kJdMhiYw7qs_aem_J5Xj22iGJY3ay2DbESVpAw" target="_blank" rel="noopener">Instagram: Astronomy DZ</a></li>
              <li>🎵 <a href="https://www.tiktok.com/@k.m1691?is_from_webapp=1&sender_device=pc" target="_blank" rel="noopener">TikTok: @k.m1691</a></li>
              <li>📘 <a href="https://web.facebook.com/akram.toriino.75?locale=fr_FR" target="_blank" rel="noopener">Facebook Profile</a></li>
            </ul>
          </div>
        </div>`;
  }

  if (includesAny(normalized, ["مرحبا", "من انت", "كيف حالك", "من تكون", "hello", "who are you", "شكون"])) {
    return lang === "ar"
      ? `<div class="assistant-card-card" style="border: 1px solid #7ed6ff;"><div class="assistant-card-header"><span class="assistant-card-icon">🤖</span><div><strong>المستكشف الفلكي الذكي</strong><div class="assistant-card-type">الموسوعة الفلكية التفاعلية</div></div></div><div class="assistant-card-body">مرحباً! أنا <b>Astronomy DZ AI</b>، معلمك ومستكشفك الفلكي.<br><br>أستطيع شرح الكواكب، الثقوب السوداء، المجرات، مواعيد الظواهر الفلكية، ومساعدتك في التنقل المباشر نحو المحاكاة ثلاثية الأبعاد والمرصد السماوي مع بطاقات حساب فيزيائي تفاعلية! 🚀</div><div class="assistant-card-section"><strong>جرّب سؤالاً تفاعلياً</strong><div class="assistant-card-suggestions"><button class="assistant-card-chip" type="button" data-prompt="حدثني عن كوكب المريخ">🪐 كوكب المريخ</button><button class="assistant-card-chip" type="button" data-prompt="اشرح الثقوب السوداء بمثال عددي">🕳️ الثقوب السوداء</button><button class="assistant-card-chip" type="button" data-prompt="ما هي الأحداث الفلكية القادمة؟">📅 أحداث السماء</button></div></div></div>`
      : `<div class="assistant-card-card"><div class="assistant-card-header"><span class="assistant-card-icon">🤖</span><div><strong>Astronomy DZ AI</strong><div class="assistant-card-type">Interactive Astronomy Tutor</div></div></div><div class="assistant-card-body">Hello! I am Astronomy DZ AI, your interactive space & physics mentor. Ask about any planet, black hole, sky event, or launch directly into the 3D observatory!</div></div>`;
  }

  if (includesAny(normalized, ["ظواهر كونيه", "ظواهر كونية", "ظاهره فلكيه", "ظاهرة فلكية", "cosmic phenomena", "astronomical phenomena"])) {
    return lang === "ar"
      ? `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🌌</span><div><strong>الظواهر الكونية الفلكية</strong><div class="assistant-card-type">خريطة ذكية للبدء</div></div></div>
          <div class="assistant-card-body">
            <p>الظواهر الكونية تشمل ما يحدث للأجرام والضوء والجاذبية عبر الكون: كسوف وخسوف، أطوار القمر، الشفق القطبي، المستعرات العظمى، الثقوب السوداء، موجات الجاذبية، تمدد الكون، وتكوّن النجوم والكواكب.</p>
          </div>
          <div class="assistant-card-section"><strong>اختر مسارًا</strong><div class="assistant-card-suggestions">
            <button class="assistant-card-chip" type="button" data-prompt="اشرح الثقوب السوداء بمثال عددي">الثقوب السوداء</button>
            <button class="assistant-card-chip" type="button" data-prompt="ما الفرق بين الكسوف والخسوف؟">الكسوف والخسوف</button>
            <button class="assistant-card-chip" type="button" data-prompt="كيف تتكون النجوم؟">تكوّن النجوم</button>
            <button class="assistant-card-chip" type="button" data-prompt="ما هي موجات الجاذبية؟">موجات الجاذبية</button>
          </div></div>
        </div>`
      : `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🌌</span><div><strong>Cosmic phenomena</strong><div class="assistant-card-type">Smart starting map</div></div></div>
          <div class="assistant-card-body"><p>Cosmic phenomena include eclipses, Moon phases, aurorae, supernovae, black holes, gravitational waves, cosmic expansion, and the formation of stars and planets.</p></div>
        </div>`;
  }

  if (includesAny(normalized, ["اسالني", "اقترح", "اختبرني", "سؤال", "quiz me", "suggest"])) {
    return lang === "ar"
      ? `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🧭</span><div><strong>أسئلة فلكية أستطيع شرحها</strong><div class="assistant-card-type">للمحادثة الطويلة والاستكشاف</div></div></div>
          <div class="assistant-card-body"><p>اختر سؤالًا وسأبني عليه شرحًا ثم أسألك متابعة مناسبة لمستواك.</p></div>
          <div class="assistant-card-section"><strong>ابدأ من هنا</strong><div class="assistant-card-suggestions">
            <button class="assistant-card-chip" type="button" data-prompt="لماذا لا يستطيع الضوء الهروب من الثقب الأسود؟">لماذا لا يهرب الضوء؟</button>
            <button class="assistant-card-chip" type="button" data-prompt="كيف نعرف أن هناك كواكب خارجية؟">رصد الكواكب الخارجية</button>
            <button class="assistant-card-chip" type="button" data-prompt="ما الذي سيحدث للشمس في نهاية عمرها؟">مصير الشمس</button>
            <button class="assistant-card-chip" type="button" data-prompt="كيف نقيس عمر الكون؟">عمر الكون</button>
          </div></div>
        </div>`
      : `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🧭</span><div><strong>Questions I can explore</strong><div class="assistant-card-type">Conversation starters</div></div></div>
          <div class="assistant-card-body"><p>Pick a question and I will explain it, then offer a useful follow-up.</p></div>
        </div>`;
  }

  if (includesAny(normalized, ["الجديد", "اخر", "آخر", "استكشافات", "مهمات", "بعثات", "latest", "news", "missions"])) {
    return lang === "ar"
      ? `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🚀</span><div><strong>أحدث اتجاهات الاستكشاف الفضائي</strong><div class="assistant-card-type">ملخص ذكي بدون اتصال مباشر بالأخبار</div></div></div>
          <div class="assistant-card-body">
            <p>أهم محاور الاستكشاف الحديثة تدور حول القمر عبر برنامج Artemis، والمريخ عبر تحليل العينات والبحث عن آثار حياة قديمة، والكواكب الخارجية عبر قياس أغلفتها الجوية، إضافة إلى مراصد الفضاء مثل James Webb التي تكشف نجومًا ومجرات مبكرة.</p>
          </div>
          <div class="assistant-card-section"><strong>اسألني بعمق عن محور محدد</strong><div class="assistant-card-suggestions"><button class="assistant-card-chip" type="button" data-prompt="اشرح برنامج أرتميس">برنامج أرتميس</button><button class="assistant-card-chip" type="button" data-prompt="كيف نبحث عن الحياة على المريخ؟">الحياة على المريخ</button><button class="assistant-card-chip" type="button" data-prompt="كيف يدرس جيمس ويب المجرات؟">جيمس ويب</button></div></div>
        </div>`
      : `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🚀</span><div><strong>Current space exploration themes</strong><div class="assistant-card-type">Smart offline summary</div></div></div>
          <div class="assistant-card-body"><p>Major current themes include Artemis lunar exploration, Mars sample analysis and biosignature studies, exoplanet atmosphere measurements, and space observatories such as James Webb revealing early stars and galaxies.</p></div>
        </div>`;
  }

  const asksObjectDifference = includesAny(normalized, ["فرق", "الفرق", "جرم", "اجرام", "star planet moon"])
    || (includesAny(normalized, ["نجم", "star"]) && includesAny(normalized, ["كوكب", "planet"]) && includesAny(normalized, ["قمر", "moon"]));

  if (asksObjectDifference) {
    return lang === "ar"
      ? `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🌌</span><div><strong>الفرق بين النجم والكوكب والقمر</strong><div class="assistant-card-type">أساسيات الأجرام السماوية</div></div></div>
          <div class="assistant-card-body">
            <p><strong>النجم</strong> جرم ينتج طاقته من الاندماج النووي مثل الشمس. <strong>الكوكب</strong> يدور حول نجم ولا يضيء بذاته بل يعكس الضوء. <strong>القمر</strong> يدور حول كوكب أو كوكب قزم.</p>
          </div>
          <div class="assistant-card-section"><strong>مثال سريع</strong><p>الشمس نجم، الأرض كوكب، والقمر تابع طبيعي للأرض. لذلك العلاقة هي: نجم في المركز، كواكب حوله، وأقمار حول بعض الكواكب.</p></div>
        </div>`
      : `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🌌</span><div><strong>Star vs planet vs moon</strong><div class="assistant-card-type">Celestial basics</div></div></div>
          <div class="assistant-card-body"><p>A star produces energy by nuclear fusion. A planet orbits a star and mostly reflects light. A moon orbits a planet or dwarf planet.</p></div>
        </div>`;
  }

  if (includesAny(normalized, ["حياه", "الحياه", "سكن", "habitable", "life"])) {
    return lang === "ar"
      ? `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🧬</span><div><strong>البحث عن الحياة في الفضاء</strong><div class="assistant-card-type">ماء، طاقة، وكيمياء</div></div></div>
          <div class="assistant-card-body"><p>يركز العلماء على ثلاثة شروط: وجود ماء سائل أو مذيبات مناسبة، مصدر طاقة مستقر، وكيمياء عضوية قادرة على بناء جزيئات معقدة. لذلك نهتم بالمريخ، يوروبا، إنسيلادوس، تيتان، والكواكب الخارجية داخل منطقة السكن.</p></div>
        </div>`
      : `
        <div class="assistant-card-card">
          <div class="assistant-card-header"><span class="assistant-card-icon">🧬</span><div><strong>Searching for life in space</strong><div class="assistant-card-type">Water, energy, and chemistry</div></div></div>
          <div class="assistant-card-body"><p>Scientists look for liquid water or suitable solvents, stable energy sources, and organic chemistry capable of building complex molecules. That is why Mars, Europa, Enceladus, Titan, and habitable-zone exoplanets matter.</p></div>
        </div>`;
  }

  return null;
}

/**
 * createAssistantResponse - main orchestrator enforcing strict pipeline rules:
 * 1) Intent detection
 * 2) Topic classification + entity extraction
 * 3) Knowledge lookup
 * 4) Validation (detectedTopic === answerTopic)
 * 5) Response building
 */
const INTERACTIVE_QUIZZES = {
  ar: [
    { question: "ما هو أكبر بركان معروف في النظام الشمسي؟", options: ["أوليمبوس مونس (المريخ)", "مونا كيا (الأرض)", "ماكسويل مونتس (الزهرة)", "جبل شارل (القمر)"], answer: "أوليمبوس مونس (المريخ)", explain: "يصل ارتفاع أوليمبوس مونس على المريخ إلى نحو 21.9 كم، أي قرابة 2.5 ضعف ارتفاع قمة إيفرست." },
    { question: "أي قمر يمتلك غلافاً جوياً كثيفاً من النيتروجين وبحيرات ميثان سائل؟", options: ["يوروبا", "تيتان", "آيو", "فوبوس"], answer: "تيتان", explain: "تيتان قمر زحل هو القمر الوحيد المعروف بغلاف جوي كثيف (نحو 1.45 بار) وبحيرات هيدروكربونية." },
    { question: "ما سر لون السماء الزرقاء عند الغروب على المريخ؟", options: ["كثرة الأكسجين", "تشتت مي في الغبار الناعم", "انعكاس الجليد القطبي", "المحيطات الجوفية"], answer: "تشتت مي في الغبار الناعم", explain: "جزيئات الغبار المريخية الناعمة تشتت الضوء الأحمر بزاوية واسعة وتسمح للأزرق بالمرور قرب قرص الشمس." },
    { question: "كم يستغرق ضوء الشمس تقريباً للوصول إلى الأرض؟", options: ["8.3 ثانية", "8.3 دقيقة", "8.3 ساعة", "8.3 يوم"], answer: "8.3 دقيقة", explain: "يبعد مسار الضوء 149.6 مليون كم بسرعة 300,000 كم/ث تقريباً، أي نحو 499 ثانية (8 دقائق و19 ثانية)." },
    { question: "أي كوكب يملك أسرع دوران يومي حول نفسه (أقل من 10 ساعات)؟", options: ["المريخ", "الزهرة", "المشتري", "نبتون"], answer: "المشتري", explain: "يدور المشتري حول محوره خلال ~9 ساعات و55 دقيقة رغم ضخامته الهائلة." }
  ],
  en: [
    { question: "What is the tallest known volcano in the Solar System?", options: ["Olympus Mons (Mars)", "Mauna Kea (Earth)", "Maxwell Montes (Venus)", "Mons Hadley (Moon)"], answer: "Olympus Mons (Mars)", explain: "Olympus Mons rises ~21.9 km above the Martian datum — roughly 2.5 times Mount Everest's height." },
    { question: "Which moon has a dense nitrogen atmosphere and liquid methane lakes?", options: ["Europa", "Titan", "Io", "Phobos"], answer: "Titan", explain: "Saturn's largest moon Titan hosts a ~1.45 bar nitrogen-methane atmosphere and surface hydrocarbon seas." },
    { question: "Roughly how long does sunlight take to reach Earth?", options: ["8.3 seconds", "8.3 minutes", "8.3 hours", "8.3 days"], answer: "8.3 minutes", explain: "Light travels ~149.6 million km at ~300,000 km/s in about 499 seconds." }
  ],
  fr: [
    { question: "Quel est le plus haut volcan connu du Système solaire ?", options: ["Olympus Mons (Mars)", "Mauna Kea (Terre)", "Maxwell Montes (Vénus)", "Mons Hadley (Lune)"], answer: "Olympus Mons (Mars)", explain: "Olympus Mons culmine à environ 21,9 km d'altitude sur Mars." },
    { question: "Quelle lune possède une atmosphère dense et des lacs de méthane liquide ?", options: ["Europe", "Titan", "Io", "Phobos"], answer: "Titan", explain: "Titan, lune de Saturne, possède une atmosphère d'azote (~1,45 bar) et des mers d'hydrocarbures." }
  ]
};

function getQuizResponse(lang = "ar") {
  const pool = INTERACTIVE_QUIZZES[lang] || INTERACTIVE_QUIZZES.en;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return buildQuizCard(pick, lang);
}

function getEventsResponse(lang = "ar") {
  let events = [];
  try {
    if (typeof window !== "undefined" && window.ADZSpaceEvents?.getUpcomingEvents) {
      events = window.ADZSpaceEvents.getUpcomingEvents(new Date(), 5) || [];
    }
  } catch {}
  return buildEventsCard(events, lang);
}

export async function createAssistantResponse(question, lang = "ar", history = [], imageBase64 = null, onStreamChunk = null, options = {}) {
  try {
    const q = (question || "").trim();
    const { engineMode = "auto", detailLevel = "balanced", abortSignal = null } = options || {};
    const command = q.split(/\s+/)[0].toLowerCase();

    if (command === "/quiz") return getQuizResponse(lang);
    if (command === "/events") return getEventsResponse(lang);

    let fallbackNotice = "";

    // 0. If Gemini API is enabled and mode allows AI, stream live via SSE directly
    if (engineMode !== "local" && window.astroAiApi && window.astroAiApi.isEnabled()) {
      try {
        const streamFn = window.astroAiApi.askAiStream || window.astroAiApi.askAi;
        const response = await streamFn(q, history, imageBase64, onStreamChunk, { detailLevel, signal: abortSignal });
        return {
          isStreamed: Boolean(onStreamChunk),
          text: response,
          html: response
        };
      } catch (err) {
        if (err?.name === "AbortError") throw err;
        console.warn("Gemini API streaming unavailable, using local engine:", err?.message || err);
        fallbackNotice = lang === "ar"
          ? `<div class="assistant-card-fallback-badge" data-speech-ignore="true">⚡ الوضع المحلي النشط حالياً (ضغط مؤقت على الخوادم السحابية)</div>`
          : (lang === "fr"
            ? `<div class="assistant-card-fallback-badge" data-speech-ignore="true">⚡ Mode local actif (serveurs cloud temporairement saturés)</div>`
            : `<div class="assistant-card-fallback-badge" data-speech-ignore="true">⚡ Local knowledge engine active (cloud servers temporarily busy)</div>`);
      }
    }

    const normalized = normalizeArabic(q);
    if (!normalized && imageBase64) {
      return lang === "ar"
        ? `<div class="assistant-card-card"><div class="assistant-card-header"><span class="assistant-card-icon">🖼️</span><div><strong>تحليل الصور الفلكية</strong><div class="assistant-card-type">يتطلب الذكاء الاصطناعي التوليدي</div></div></div><div class="assistant-card-body">لتحليل وتحديد الأجرام والصور الفلكية بالرؤية الحاسوبية (Gemini Vision)، يرجى التحقق من تفعيل محرك الذكاء الاصطناعي من الإعدادات.<br><br>يمكنك حالياً سؤالي نصياً عن أي كوكب أو ظاهرة وسأجيبك فوراً! 🚀</div></div>`
        : `<div class="assistant-card-card"><div class="assistant-card-header"><span class="assistant-card-icon">🖼️</span><div><strong>Astronomical Image Analysis</strong><div class="assistant-card-type">Requires Generative AI</div></div></div><div class="assistant-card-body">To analyze celestial images using AI Vision, please enable a valid API key in Settings. You can ask text questions right away! 🚀</div></div>`;
    }
    if (!normalized && !imageBase64) return buildClarificationMessage(lang);

    // Handle direct commands
    const commandMap = {
      "/help": buildCommandCard("help", lang),
      "/fact": buildCommandCard("fact", lang),
      "/planets": buildCommandCard("planets", lang),
      "/moon": buildCommandCard("moon", lang),
      "/mars": buildCommandCard("mars", lang),
      "/today": buildCommandCard("fact", lang)
    };
    if (commandMap[command]) return commandMap[command];
    if (includesAny(normalized, ["احداث", "الاحداث القادمة", "ظواهر قادمة", "تقويم فلكي", "upcoming events", "sky events"])) {
      return getEventsResponse(lang);
    }

    const earlyGeneralResponse = buildGeneralAstronomyResponse(q, lang);
    if (earlyGeneralResponse) return earlyGeneralResponse;

    const kb = await loadKnowledgeBase();

    const intent = typeof detectIntent === "function" ? detectIntent(q) : "unknown";

    let entities = [];
    try {
      entities = typeof extractEntities === "function" ? extractEntities(q, kb) : [];
    } catch (e) {
      entities = [];
    }

    if (intent?.id === "comparison" && entities.length >= 2) {
      const comparisonTopics = entities
        .slice(0, 2)
        .map((entity) => kb.getTopicById ? kb.getTopicById(entity.id || entity) : null)
        .filter(Boolean);
      if (comparisonTopics.length >= 2) {
        return buildComparisonCard(comparisonTopics, lang);
      }
    }

    let topic = null;
    if (entities && entities.length) {
      const tid = entities[0].id || entities[0];
      topic = (kb && typeof kb.getTopicById === "function") ? kb.getTopicById(tid) : null;
    }

    let contextSummary = null;
    try {
      contextSummary = buildContextSummary();
    } catch (e) {
      contextSummary = null;
    }

    if (!topic) {
      const current = typeof getCurrentTopicId === "function" ? getCurrentTopicId() : null;
      const contextual = typeof resolveContextualReference === "function" ? resolveContextualReference(q, current) : null;
      if (typeof resolveFollowUp === "function" && resolveFollowUp(q) && current && contextual?.useCurrentTopic) {
        topic = kb.getTopicById ? kb.getTopicById(current) : null;
      }
    }

    if (!topic) {
      const cat = typeof classifyTopic === "function" ? classifyTopic(q, kb) : null;
      if (cat) {
        const categoryKey = CATEGORY_ALIASES[cat] || cat;
        const candidates = (kb && kb.topicsByCategory && kb.topicsByCategory[categoryKey])
          || (kb && kb.allTopics && kb.allTopics.filter((item) => item.category === cat || item.category === categoryKey))
          || [];
        topic = Array.isArray(candidates) && candidates.length ? candidates[0] : null;
      }
    }

    if (!topic) {
      const searchResults = searchKnowledge(q, kb, { limit: 1 });
      if (searchResults && searchResults.length) {
        topic = searchResults[0].topic;
      }
    }

    if (!topic) {
      const generalResponse = buildGeneralAstronomyResponse(q, lang);
      if (generalResponse) return generalResponse;
      if (typeof isAstronomyRelated === "function" && !isAstronomyRelated(q, kb)) {
        return buildOutsideAstronomyMessage(lang);
      }
      return buildClarificationMessage(lang);
    }

    const answerHtml = buildTopicCard(topic, intent, lang);
    const answerText = topic.nameAr || topic.nameEn || "";

    if (typeof validateAnswer === "function" && !validateAnswer(answerText, topic)) {
      return buildClarificationMessage(lang);
    }

    try {
      updateContext && updateContext({ topicId: topic.id, intentId: intent, question: q });
      rememberTurn({ question: q, answer: topic.description, topicId: topic.id, intent: intent.id || intent });
    } catch (e) {
      // non-fatal
    }

    return fallbackNotice ? `${fallbackNotice}\n${answerHtml}` : answerHtml;
  } catch (error) {
    console.error("AI pipeline error:", error);
    return buildClarificationMessage(lang);
  }
}
