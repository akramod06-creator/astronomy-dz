import { normalizeArabic, splitWords } from "./utils.js";

const SYNONYMS = {
  mars: ["المريخ", "الكوكب الاحمر", "الكوكب الأحمر", "mars", "red planet"],
  earth: ["الأرض", "الارض", "الكوكب الازرق", "الكوكب الأزرق", "earth"],
  moon: ["القمر", "قمر الارض", "أطوار القمر", "moon", "lunar", "moon phases"],
  sun: ["الشمس", "sun", "solar"],
  star: ["نجم", "نجوم", "الشمس", "star", "stars", "stellar"],
  galaxy: ["مجرة", "مجرات", "درب التبانة", "galaxy", "galaxies", "milky way"],
  blackhole: ["ثقب اسود", "ثقب أسود", "الثقب الأسود", "الثقوب السوداء", "black hole", "event horizon"],
  comet: ["مذنب", "مذنبات", "comet"],
  asteroid: ["كويكب", "كويكبات", "asteroid"],
  nebula: ["سديم", "سدم", "nebula"],
  exoplanet: ["كوكب خارجي", "كواكب خارجية", "exoplanet"],
  telescope: ["تلسكوب", "مرصد", "جيمس ويب", "telescope", "observatory", "jwst"],
  gravity: ["جاذبية", "ثقالة", "gravity"],
  orbit: ["مدار", "مدارات", "orbit"],
  cosmology: ["الكون", "الانفجار العظيم", "مادة مظلمة", "cosmology", "big bang", "dark matter"],
  phenomena: ["ظاهرة", "ظواهر", "كسوف", "خسوف", "اقتران", "احتجاب", "أطوار القمر", "solar eclipse", "lunar eclipse", "conjunction", "occultation"],
  majorMoons: ["فوبوس", "ديموس", "آيو", "ايو", "غانيميد", "كاليستو", "إنسيلادوس", "انسيلادوس", "تريتون", "phobos", "deimos", "io", "ganymede", "callisto", "enceladus", "triton"]
};

const STOP_WORDS = new Set([
  "ما", "ماذا", "هو", "هي", "هل", "عن", "على", "في", "من", "الى", "إلى", "كيف", "لماذا", "كم",
  "the", "is", "are", "a", "an", "of", "about", "what", "how", "why", "tell", "me"
].map(normalizeArabic));

function meaningfulTokens(text) {
  return splitWords(text).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function expandQuery(query) {
  const normalized = normalizeArabic(query);
  const tokens = meaningfulTokens(normalized);
  const expanded = new Set(tokens);

  Object.values(SYNONYMS).forEach((values) => {
    const normalizedValues = values.map(normalizeArabic);
    const matched = normalizedValues.some((value) =>
      value && (normalized.includes(value) || tokens.some((token) => value.includes(token) || token.includes(value)))
    );
    if (matched) normalizedValues.forEach((value) => value && expanded.add(value));
  });

  return [...expanded];
}

function phraseHitScore(topic, normalizedQuery) {
  const names = [topic.nameAr, topic.nameEn, ...(topic.aliases || [])].filter(Boolean);
  return names.reduce((score, name) => {
    const term = normalizeArabic(name);
    if (!term) return score;
    if (normalizedQuery === term) return Math.max(score, 80 + term.length);
    if ((` ${normalizedQuery} `).includes(` ${term} `)) return Math.max(score, 45 + term.length);
    return score;
  }, 0);
}

function scoreTopic(topic, query, normalizedQuery) {
  const queryTokens = meaningfulTokens(normalizedQuery);
  const expanded = expandQuery(query);
  const topicText = [
    topic.nameAr,
    topic.nameEn,
    ...(topic.aliases || []),
    ...(topic.facts || []),
    topic.description,
    topic.type,
    topic.category
  ].join(" ");
  const normalizedTopic = normalizeArabic(topicText);
  const topicTokens = new Set(meaningfulTokens(normalizedTopic));

  const phraseScore = phraseHitScore(topic, normalizedQuery);
  const overlap = queryTokens.filter((token) => topicTokens.has(token)).length * 3;
  const semanticMatches = expanded.filter((token) => {
    if (!token || STOP_WORDS.has(token)) return false;
    return normalizedTopic.includes(token);
  }).length * 2;
  const categoryBoost = normalizedTopic.includes(normalizeArabic(topic.category)) ? 1 : 0;

  return phraseScore + overlap + semanticMatches + categoryBoost;
}

function searchKnowledge(message, knowledgeBase, options = {}) {
  const normalized = normalizeArabic(message || "");
  if (!normalized || !knowledgeBase?.allTopics?.length) return [];

  const limit = options.limit || 3;
  const scored = knowledgeBase.allTopics
    .map((topic) => ({ topic, score: scoreTopic(topic, message, normalized) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((entry) => ({
    topic: entry.topic,
    score: entry.score,
    facts: (entry.topic.facts || []).slice(0, 2),
    explanation: entry.topic.description || ""
  }));
}

export { searchKnowledge, expandQuery };
