import { buildPhysicsCard } from "./physicsCalculator.js";
import { isFavorite } from "./conversationMemory.js";

const CATEGORY_ICONS = {
  black_hole: "⚫",
  star: "⭐",
  galaxy: "🌌",
  nebula: "☁️",
  nebulae: "☁️",
  planet: "🪐",
  moon: "🌙",
  exoplanet: "🔭",
  cosmology: "🌠",
  asteroid: "☄️",
  comet: "☄️",
  telescope: "🔭",
  physics: "🔬",
  solar_system: "☀️"
};

const ORBIT_BODY_THUMBS = {
  sun: "./assets/textures/sun.jpg",
  mercury: "./assets/images/thumbs/mercury.jpg",
  venus: "./assets/images/thumbs/venus.jpg",
  earth: "./assets/images/thumbs/earth.jpg",
  moon: "./assets/textures/moon.jpg",
  mars: "./assets/images/thumbs/mars.jpg",
  jupiter: "./assets/images/thumbs/jupiter.jpg",
  saturn: "./assets/images/thumbs/saturn.jpg",
  uranus: "./assets/images/thumbs/uranus.jpg",
  neptune: "./assets/images/thumbs/neptune.jpg",
  pluto: "./assets/images/thumbs/pluto.jpg",
  ceres: "./assets/images/thumbs/ceres.jpg",
  eris: "./assets/images/thumbs/eris.jpg",
  haumea: "./assets/images/thumbs/haumea.jpg",
  makemake: "./assets/images/thumbs/makemake.jpg"
};

const LANDABLE_ORBIT_BODIES = new Set([
  "mercury", "venus", "earth", "moon", "mars", "pluto", "ceres",
  "io", "europa", "ganymede", "callisto", "titan", "enceladus", "triton", "phobos", "deimos"
]);

const EXPLORABLE_ORBIT_BODIES = new Set([
  ...Object.keys(ORBIT_BODY_THUMBS),
  "io", "europa", "ganymede", "callisto", "titan", "enceladus", "triton", "phobos", "deimos"
]);

function normUiLang(lang) {
  return lang === "en" ? "en" : (lang === "fr" ? "fr" : "ar");
}

const FIELD_LABELS = {
  ar: {
    category: "الفئة",
    type: "النوع",
    diameter: "القطر",
    distance: "المسافة",
    mass: "الكتلة",
    temperature: "الحرارة",
    moons: "عدد الأقمار",
    stars: "عدد النجوم",
    age: "العمر",
    facts: "حقائق",
    description: "الوصف",
    sources: "مصادر"
  },
  en: {
    category: "Category",
    type: "Type",
    diameter: "Diameter",
    distance: "Distance",
    mass: "Mass",
    temperature: "Temperature",
    moons: "Moons",
    stars: "Stars",
    age: "Age",
    facts: "Facts",
    description: "Description",
    sources: "Sources"
  },
  fr: {
    category: "Catégorie",
    type: "Type",
    diameter: "Diamètre",
    distance: "Distance",
    mass: "Masse",
    temperature: "Température",
    moons: "Lunes",
    stars: "Étoiles",
    age: "Âge",
    facts: "Faits",
    description: "Description",
    sources: "Sources"
  }
};

function formatMetric(label, value, unit = "") {
  if (value === undefined || value === null) return null;
  if (typeof value === "number") {
    return `${label}: ${Number.isInteger(value) ? value.toLocaleString() : value.toExponential(2)}${unit}`;
  }
  return `${label}: ${value}${unit}`;
}

function getTopicMetrics(topic, lang) {
  const labels = FIELD_LABELS[normUiLang(lang)] || FIELD_LABELS.en;
  const rows = [];

  rows.push(formatMetric(labels.type, topic.type || (lang === "ar" ? "غير محدد" : "Unknown")));
  rows.push(formatMetric(labels.diameter, topic.diameter_km ? `${topic.diameter_km.toLocaleString()} كم` : topic.diameter_ly ? `${topic.diameter_ly.toLocaleString()} سنة ضوئية` : null));
  rows.push(formatMetric(labels.mass, topic.mass_kg ? `${topic.mass_kg.toExponential(2)} كغم` : null));
  rows.push(formatMetric(labels.distance, topic.distance_from_earth_km ? `${topic.distance_from_earth_km.toLocaleString()} كم من الأرض` : topic.distance_from_earth_ly ? `${topic.distance_from_earth_ly.toLocaleString()} سنة ضوئية من الأرض` : topic.distance_from_sun_ly ? `${topic.distance_from_sun_ly.toLocaleString()} سنة ضوئية من الشمس` : null));
  rows.push(formatMetric(labels.temperature, topic.temperature_c !== undefined ? `${topic.temperature_c}°C` : topic.surface_temperature_c !== undefined ? `${topic.surface_temperature_c}°C` : null));
  rows.push(formatMetric(labels.moons, topic.moons !== undefined ? topic.moons : null));
  rows.push(formatMetric(labels.stars, topic.star_count !== undefined ? topic.star_count.toLocaleString() : null));
  rows.push(formatMetric(labels.age, topic.age_years !== undefined ? `${topic.age_years.toLocaleString()} سنة` : null));

  return rows.filter(Boolean);
}

function getBestFacts(topic, count = 2) {
  const facts = topic.facts || [];
  return facts.slice(0, count);
}

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || "🌌";
}

function buildNumericSection(topic, lang) {
  const labels = FIELD_LABELS[normUiLang(lang)] || FIELD_LABELS.en;
  const relevant = [
    formatMetric(labels.moons, topic.moons !== undefined ? topic.moons : null),
    formatMetric(labels.distance, topic.distance_from_earth_km ? `${topic.distance_from_earth_km.toLocaleString()} كم` : topic.distance_from_earth_ly ? `${topic.distance_from_earth_ly.toLocaleString()} سنة ضوئية` : null),
    formatMetric(labels.mass, topic.mass_kg ? `${topic.mass_kg.toExponential(2)} كغم` : null),
    formatMetric(labels.diameter, topic.diameter_km ? `${topic.diameter_km.toLocaleString()} كم` : topic.diameter_ly ? `${topic.diameter_ly.toLocaleString()} سنة ضوئية` : null),
    formatMetric(labels.temperature, topic.temperature_c !== undefined ? `${topic.temperature_c}°C` : topic.surface_temperature_c !== undefined ? `${topic.surface_temperature_c}°C` : null)
  ].filter(Boolean);
  return `<div class="assistant-card-section"><strong>${lang === "ar" ? "إجابات رقمية" : "Numeric facts"}</strong>${relevant.map((line) => `<div>${line}</div>`).join("")}</div>`;
}

function buildExplanationSection(topic, lang) {
  const facts = getBestFacts(topic, 3);
  const factsHtml = facts.length ? `<ul>${facts.map((fact) => `<li>${fact}</li>`).join("")}</ul>` : "";
  return `<div class="assistant-card-section"><strong>${lang === "ar" ? "تفسير" : "Explanation"}</strong><p>${topic.description}</p>${factsHtml}</div>`;
}

function buildDeepSections(topic, lang) {
  const labels = {
    atmosphere: lang === "ar" ? "الغلاف الجوي" : "Atmosphere",
    interior: lang === "ar" ? "البنية الداخلية" : "Interior",
    notableMoons: lang === "ar" ? "الأقمار التابعة المهمة" : "Important moons",
    geology: lang === "ar" ? "الجيولوجيا والسطح" : "Geology and surface",
    parentPlanet: lang === "ar" ? "الكوكب التابع له" : "Parent planet",
    mechanism: lang === "ar" ? "كيف تحدث الظاهرة؟" : "How it happens",
    types: lang === "ar" ? "الأنواع" : "Types",
    observation: lang === "ar" ? "طريقة الرصد" : "How to observe",
    safety: lang === "ar" ? "تنبيه رصدي" : "Observing safety"
  };
  const fields = ["atmosphere", "interior", "notableMoons", "geology", "parentPlanet", "mechanism", "types", "observation", "safety"];
  const sections = fields
    .filter((field) => topic[field])
    .map((field) => `<div class="assistant-card-section"><strong>${labels[field]}</strong><p>${topic[field]}</p></div>`);
  return sections.join("");
}

function buildComparisonSection(topic, lang) {
  const metrics = getTopicMetrics(topic, lang);
  return `<div class="assistant-card-section"><strong>${lang === "ar" ? "ملخص المقارنة" : "Comparison summary"}</strong>${metrics.map((line) => `<div>${line}</div>`).join("")}</div>`;
}

function buildFavoriteButton(topicId, isFav, lang = "ar") {
  const label = isFav ? (lang === "ar" ? "⭐ مفضل" : "⭐ Favorited") : (lang === "ar" ? "☆ أضفه للمفضلة" : "☆ Add to favorites");
  const className = isFav ? "favorite-btn active" : "favorite-btn";
  return `<button class="${className}" type="button" data-action="toggle-favorite" data-topic-id="${topicId}">${label}</button>`;
}

function buildActionButtons(topicId, lang = "ar") {
  const l = normUiLang(lang);
  const favLabel = buildFavoriteButton(topicId, isFavorite(topicId), l);
  const noteLabel = l === "ar" ? "📝 ملاحظة" : "📝 Note";
  const shareLabel = l === "ar" ? "📤 شارك" : (l === "fr" ? "📤 Partager" : "📤 Share");
  const buttons = [
    favLabel,
    `<button class="action-btn" type="button" data-action="add-note" data-topic-id="${topicId}">${noteLabel}</button>`,
    `<button class="action-btn" type="button" data-action="share" data-topic-id="${topicId}">${shareLabel}</button>`
  ];
  if (EXPLORABLE_ORBIT_BODIES.has(topicId)) {
    const view3dLabel = l === "ar" ? "🛸 شاهد في 3D" : (l === "fr" ? "🛸 Voir en 3D" : "🛸 View in 3D");
    buttons.push(`<button class="action-btn orbit-cta-btn" type="button" data-orbit-action="focus" data-target="${topicId}">${view3dLabel}</button>`);
  }
  if (LANDABLE_ORBIT_BODIES.has(topicId)) {
    const landLabel = l === "ar" ? "🚀 اهبط على السطح" : (l === "fr" ? "🚀 Atterrir" : "🚀 Land on Surface");
    buttons.push(`<button class="action-btn orbit-cta-btn" type="button" data-orbit-action="land" data-target="${topicId}">${landLabel}</button>`);
  }
  return `<div class="action-buttons">${buttons.join("")}</div>`;
}

function escapeAttribute(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildSuggestionButtons(topic, lang) {
  const suggestions = Array.isArray(topic.suggestions) ? topic.suggestions : [];
  if (!suggestions.length) return "";

  const label = lang === "ar" ? "أسئلة مقترحة" : "Suggested questions";
  const items = suggestions
    .map((prompt) => `<button class="assistant-card-chip" type="button" data-prompt="${escapeAttribute(prompt)}">${escapeAttribute(prompt)}</button>`)
    .join("");

  return `<div class="assistant-card-section"><strong>${label}</strong><div class="assistant-card-suggestions">${items}</div></div>`;
}

function buildCommandCard(command, lang = "ar") {
  const content = {
    ar: {
      help: {
        title: "دليل المساعد الفلكي",
        subtitle: "أوامر سريعة للاستكشاف",
        body: "يمكنك التفاعل مع البوت عبر الأوامر أو الأسئلة الطبيعية. جرّب سؤالاً مثل: ما الفرق بين النجم والكوكب؟",
        icon: "🚀",
        actions: ["أخبرني عن المريخ", "كيف تتكون النجوم؟", "/fact"]
      },
      fact: {
        title: "معلومة فلكية سريعة",
        subtitle: "اكتشف حقيقة جديدة",
        body: "الفضاء مليء بالمفاجآت. يمكن للبوت أن يشرح لك الكواكب، الأقمار، والثقوب السوداء بطرق مبسطة وتفاعلية.",
        icon: "🌠",
        actions: ["أشرح لي النظام الشمسي", "ما الفرق بين المذنب والكويكب؟", "/help"]
      },
      planets: {
        title: "الكواكب في متناول يدك",
        subtitle: "استكشف الكواكب الرئيسية",
        body: "كل كوكب له ملامح فريدة من حيث الحجم والحرارة والاقتراب من الشمس.",
        icon: "🪐",
        actions: ["أخبرني عن الأرض", "قارن بين المريخ والمشتري", "أريد معلومة عن زحل"]
      },
      moon: {
        title: "القمر وملامحه",
        subtitle: "أنشطة وأفكار تفاعلية",
        body: "القمر يضيف للناس قصصاً علمية وشعبية، ويُعد مثالاً ممتازاً لتعلم الفيزياء والفضاء.",
        icon: "🌙",
        actions: ["كيف تتغير مراحل القمر؟", "ما أثر القمر على المد والجزر؟", "أريد سؤالاً عن تيتان"]
      },
      mars: {
        title: "المريخ في بؤرة الاستكشاف",
        subtitle: "أجوبة سريعة ومقترحات",
        body: "المريخ من أكثر الكواكب التي تثير الفضول، خاصة مع المهمات الحالية والمستقبلية.",
        icon: "🔴",
        actions: ["هل يمكن للإنسان أن يعيش على المريخ؟", "ما هي أكبر ميزات المريخ؟", "أخبرني عن الكوكب الأحمر"]
      }
    },
    en: {
      help: {
        title: "Astronomy assistant guide",
        subtitle: "Quick commands and prompts",
        body: "You can interact with the bot using natural questions or shortcuts. Try asking: What is the difference between a star and a planet?",
        icon: "🚀",
        actions: ["Tell me about Mars", "How do stars form?", "/fact"]
      },
      fact: {
        title: "Fast space fact",
        subtitle: "Discover something new",
        body: "Space is full of surprises. The bot can explain planets, moons, black holes, and more in a simple way.",
        icon: "🌠",
        actions: ["Explain the solar system", "What is the difference between a comet and an asteroid?", "/help"]
      },
      planets: {
        title: "Planet explorer",
        subtitle: "Explore the major worlds",
        body: "Each planet has unique traits in size, temperature, and distance from the Sun.",
        icon: "🪐",
        actions: ["Tell me about Earth", "Compare Mars and Jupiter", "I want a Saturn fact"]
      },
      moon: {
        title: "Moon guide",
        subtitle: "Interactive ideas",
        body: "The Moon offers a great way to learn about astronomy, tides, and how celestial motion works.",
        icon: "🌙",
        actions: ["How do moon phases change?", "How does the Moon affect tides?", "Tell me about Titan"]
      },
      mars: {
        title: "Mars mission hub",
        subtitle: "Quick answers and prompts",
        body: "Mars is one of the most exciting planets for exploration because of its geology and future missions.",
        icon: "🔴",
        actions: ["Can humans live on Mars?", "What makes Mars special?", "Tell me about the Red Planet"]
      }
    }
  };

  const uiLang = normUiLang(lang);
  const langContent = content[uiLang] || content.en;
  const entry = langContent[command] || langContent.help;
  const actions = entry.actions
    .map((prompt) => `<button class="assistant-card-chip" type="button" data-prompt="${escapeAttribute(prompt)}">${escapeAttribute(prompt)}</button>`)
    .join("");

  return `
    <div class="assistant-card-card">
      <div class="assistant-card-header">
        <span class="assistant-card-icon">${entry.icon}</span>
        <div>
          <strong>${entry.title}</strong>
          <div class="assistant-card-type">${entry.subtitle}</div>
        </div>
      </div>
      <div class="assistant-card-body">
        <p>${entry.body}</p>
      </div>
      <div class="assistant-card-section">
        <strong>${uiLang === "ar" ? "ابدأ الآن" : (uiLang === "fr" ? "Commencer" : "Start now")}</strong>
        <div class="assistant-card-suggestions">${actions}</div>
      </div>
    </div>
  `;
}

function buildTopicCard(topic, intent, lang = "ar") {
  const l = normUiLang(lang);
  const title = l === "ar" ? topic.nameAr : topic.nameEn;
  const icon = getCategoryIcon(topic.category);
  const thumbUrl = ORBIT_BODY_THUMBS[topic.id] || "";
  const thumbHtml = thumbUrl
    ? `<img class="assistant-card-thumb" src="${thumbUrl}" alt="${escapeAttribute(title)}" loading="lazy" />`
    : `<span class="assistant-card-icon">${icon}</span>`;
  const metrics = getTopicMetrics(topic, l);
  const facts = getBestFacts(topic, 2);
  const specialSection = (() => {
    switch (intent.id) {
      case "numeric_fact":
        return buildNumericSection(topic, l);
      case "comparison":
        return buildComparisonSection(topic, l);
      case "explanation":
        return buildExplanationSection(topic, l);
      default:
        return facts.length
          ? `<div class="assistant-card-section"><strong>${l === "ar" ? "حقائق سريعة" : (l === "fr" ? "Faits rapides" : "Quick facts")}</strong><ul>${facts.map((fact) => `<li>${fact}</li>`).join("")}</ul></div>`
          : "";
    }
  })();

  return `
    <div class="assistant-card-card">
      <div class="assistant-card-header">
        ${thumbHtml}
        <div>
          <strong>${title}</strong>
          <div class="assistant-card-type">${topic.type || (l === "ar" ? "نوع غير محدد" : (l === "fr" ? "Type inconnu" : "Unknown type"))}</div>
        </div>
      </div>
      <div class="assistant-card-body">
        <p>${topic.description}</p>
        <div class="assistant-card-grid">${metrics.map((line) => `<div>${line}</div>`).join("")}</div>
        ${topic.mass_kg && topic.diameter_km ? buildPhysicsCard(topic, l) : ""}
      </div>
      ${buildDeepSections(topic, l)}
      ${specialSection}
      ${buildSuggestionButtons(topic, l)}
      ${buildActionButtons(topic.id, l)}
      ${topic.sources && topic.sources.length ? `<div class="assistant-card-sources"><strong>${l === "ar" ? "مصادر:" : (l === "fr" ? "Sources :" : "Sources:")}</strong> ${topic.sources.join(", ")}</div>` : ""}
    </div>
  `;
}

function buildComparisonCard(topics, lang = "ar") {
  if (!topics || topics.length < 2) return "";
  const l = normUiLang(lang);
  const labels = FIELD_LABELS[l] || FIELD_LABELS.en;
  const [a, b] = topics;
  const unitKm = l === "ar" ? "كم" : "km";
  const unitKg = l === "ar" ? "كغم" : "kg";
  const rows = [
    [labels.type, a.type || "-", b.type || "-"],
    [labels.diameter, a.diameter_km ? `${a.diameter_km.toLocaleString()} ${unitKm}` : "-", b.diameter_km ? `${b.diameter_km.toLocaleString()} ${unitKm}` : "-"],
    [labels.mass, a.mass_kg ? `${a.mass_kg.toExponential(2)} ${unitKg}` : "-", b.mass_kg ? `${b.mass_kg.toExponential(2)} ${unitKg}` : "-"],
    [labels.temperature, a.temperature_c ?? a.surface_temperature_c ?? "-", b.temperature_c ?? b.surface_temperature_c ?? "-"],
    [labels.moons, a.moons ?? "-", b.moons ?? "-"]
  ];
  const an = l === "ar" ? a.nameAr : a.nameEn;
  const bn = l === "ar" ? b.nameAr : b.nameEn;
  const body = rows
    .map(([label, av, bv]) => `<tr><th>${label}</th><td>${av}</td><td>${bv}</td></tr>`)
    .join("");

  return `
    <div class="assistant-card-card">
      <div class="assistant-card-header">
        <span class="assistant-card-icon">⚖️</span>
        <div>
          <strong>${l === "ar" ? `مقارنة بين ${an} و${bn}` : `${an} vs ${bn}`}</strong>
          <div class="assistant-card-type">${l === "ar" ? "مقارنة فيزيائية مختصرة" : (l === "fr" ? "Comparaison physique" : "Concise physical comparison")}</div>
        </div>
      </div>
      <div class="comparison-table-container">
        <table class="comparison-table">
          <thead><tr><th>${l === "ar" ? "الخاصية" : (l === "fr" ? "Propriété" : "Property")}</th><th>${an}</th><th>${bn}</th></tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      <div class="assistant-card-section">
        <strong>${l === "ar" ? "الخلاصة" : (l === "fr" ? "Résumé" : "Takeaway")}</strong>
        <p>${a.description}</p>
        <p>${b.description}</p>
      </div>
    </div>
  `;
}

function buildQuizCard(quizItem, lang = "ar") {
  const l = normUiLang(lang);
  const title = l === "ar" ? "تحدي المعرفة الفلكية" : (l === "fr" ? "Défi d'astronomie" : "Astronomy Quiz Challenge");
  const subtitle = l === "ar" ? "اختر الإجابة الصحيحة للتحقق الفوري" : (l === "fr" ? "Choisissez une réponse" : "Pick an option for instant feedback");
  const optsHtml = (quizItem.options || []).map((opt) =>
    `<button type="button" class="quiz-option-btn" data-quiz-option="${escapeAttribute(opt)}" data-quiz-answer="${escapeAttribute(quizItem.answer)}" data-quiz-explain="${escapeAttribute(quizItem.explain || "")}">${escapeAttribute(opt)}</button>`
  ).join("");
  return `
    <div class="assistant-card-card quiz-card">
      <div class="assistant-card-header">
        <span class="assistant-card-icon">🧠</span>
        <div><strong>${title}</strong><div class="assistant-card-type">${subtitle}</div></div>
      </div>
      <div class="assistant-card-body">
        <p><strong>${escapeAttribute(quizItem.question)}</strong></p>
        <div class="quiz-options-grid">${optsHtml}</div>
        <div class="quiz-feedback" aria-live="polite"></div>
      </div>
    </div>
  `;
}

function buildEventsCard(events = [], lang = "ar") {
  const l = normUiLang(lang);
  const title = l === "ar" ? "أقرب الأحداث الفلكية القادمة" : (l === "fr" ? "Prochains événements astronomiques" : "Upcoming Astronomical Events");
  const subtitle = l === "ar" ? "محسوبة آنياً من محرك الرصد التفاعلي" : (l === "fr" ? "Calculé en direct" : "Calculated live from the Observatory Engine");
  const listHtml = events.length
    ? events.slice(0, 5).map((ev) => {
        const name = l === "ar" ? (ev.titleAr || ev.title || ev.name) : (ev.titleEn || ev.title || ev.name);
        const dateStr = ev.dateStr || (ev.date ? new Date(ev.date).toLocaleDateString(l === "ar" ? "ar-DZ" : (l === "fr" ? "fr-FR" : "en-US"), { month: "short", day: "numeric", year: "numeric" }) : "");
        const tip = l === "ar" ? (ev.tipAr || ev.detailAr || "") : (ev.tipEn || ev.detailEn || "");
        return `<li class="astro-md-li"><strong>${escapeAttribute(name)}</strong> ${dateStr ? `— <em>${escapeAttribute(dateStr)}</em>` : ""}${tip ? `<br><small style="color:#9cb7d3">${escapeAttribute(tip)}</small>` : ""}</li>`;
      }).join("")
    : `<li>${l === "ar" ? "افتح صفحة المرصد التفاعلي لعرض تقويم الأحداث الفلكية الحية." : "Open the Interactive Sky Observatory to browse the live sky calendar."}</li>`;
  const btnText = l === "ar" ? "🔭 افتح صفحة المرصد التفاعلي" : (l === "fr" ? "🔭 Ouvrir l'Observatoire" : "🔭 Open Sky Observatory");
  return `
    <div class="assistant-card-card">
      <div class="assistant-card-header">
        <span class="assistant-card-icon">📅</span>
        <div><strong>${title}</strong><div class="assistant-card-type">${subtitle}</div></div>
      </div>
      <div class="assistant-card-body">
        <ul class="astro-md-ul">${listHtml}</ul>
        <div class="action-buttons" style="margin-top:10px;">
          <a class="action-btn orbit-cta-btn" href="./space-explorer.html" style="text-decoration:none;">${btnText}</a>
          <button class="action-btn" type="button" data-prompt="/quiz">${l === "ar" ? "🧠 اختبار سريع" : (l === "fr" ? "🧠 Quiz" : "🧠 Quick Quiz")}</button>
        </div>
      </div>
    </div>
  `;
}

function buildClarificationMessage(lang = "ar") {
  const l = normUiLang(lang);
  if (l === "fr") {
    return "Je comprends que votre question concerne l'astronomie, mais précisez un sujet : planète, étoile, lune, galaxie, trou noir ou télescope.";
  }
  return l === "ar"
    ? "فهمت أن سؤالك فلكي، لكن أحتاج كلمة أوضح عن الموضوع: كوكب، نجم، قمر، مجرة، ثقب أسود، تلسكوب، أو استكشاف فضائي. اكتب مثلًا: كيف تتكون النجوم؟"
    : "I can tell this is astronomy-related, but I need a clearer target: planet, star, moon, galaxy, black hole, telescope, or space exploration. For example: How do stars form?";
}

function buildOutsideAstronomyMessage(lang = "ar") {
  const l = normUiLang(lang);
  if (l === "fr") return "Je suis spécialisé uniquement en astronomie et sciences spatiales. Posez une question astronomique.";
  return l === "ar"
    ? "أنا مختص في علم الفلك والفضاء فقط. يرجى طرح سؤال فلكي."
    : "I specialize in astronomy and space only. Please ask an astronomy-related question.";
}

function buildUnknownTopicMessage(lang = "ar") {
  const l = normUiLang(lang);
  if (l === "fr") return "Cette question dépasse la base locale actuelle. Essayez sur les étoiles, planètes, galaxies ou trous noirs.";
  return l === "ar"
    ? "هذا السؤال خارج نطاق المعرفة الفلكية المتاحة. هل يمكنك طرح سؤال عن نجوم أو كواكب أو مجرات أو ثقوب سوداء؟"
    : "This question is outside the available astronomy knowledge. Can you ask about stars, planets, galaxies, or black holes?";
}

export { buildTopicCard, buildCommandCard, buildClarificationMessage, buildOutsideAstronomyMessage, buildUnknownTopicMessage, buildComparisonCard, buildActionButtons, buildFavoriteButton, buildQuizCard, buildEventsCard };
