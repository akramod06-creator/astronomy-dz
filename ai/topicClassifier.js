import { normalizeArabic } from "./utils.js";

const TOPIC_KEYWORDS = [
  {
    category: "black_hole",
    keywords: ["ثقب اسود", "ثقب أسود", "الثقب الاسود", "الثقب الأسود", "الثقوب السوداء", "black hole", "event horizon"]
  },
  {
    category: "star",
    keywords: ["نجم", "نجوم", "الشمس", "تكون النجوم", "دورة حياة النجم", "star", "stellar", "sun"]
  },
  {
    category: "galaxy",
    keywords: ["مجرة", "مجرات", "درب التبانة", "اندروميدا", "galaxy", "milky way", "andromeda"]
  },
  {
    category: "nebulae",
    keywords: ["سديم", "سدم", "سديم الجبار", "nebula", "nebulae", "orion nebula"]
  },
  {
    category: "planet",
    keywords: ["كوكب", "كواكب", "عطارد", "الزهرة", "الأرض", "المريخ", "المشتري", "زحل", "أورانوس", "نبتون", "planet"]
  },
  {
    category: "moon",
    keywords: ["قمر", "القمر", "أقمار", "تيتان", "يوروبا", "غانيميد", "كاليستو", "آيو", "إنسيلادوس", "تريتون", "فوبوس", "ديموس", "moon", "lunar", "titan", "europa", "ganymede", "callisto", "io", "enceladus", "triton", "phobos", "deimos"]
  },
  {
    category: "exoplanet",
    keywords: ["كوكب خارجي", "كواكب خارجية", "خارج النظام الشمسي", "exoplanet", "trappist", "kepler"]
  },
  {
    category: "cosmology",
    keywords: ["الكون", "علم الكون", "الانفجار العظيم", "مادة مظلمة", "طاقة مظلمة", "تمدد الكون", "cosmology", "big bang", "dark matter"]
  },
  {
    category: "asteroid",
    keywords: ["كويكب", "كويكبات", "حزام الكويكبات", "سيريس", "asteroid", "ceres"]
  },
  {
    category: "comet",
    keywords: ["مذنب", "مذنبات", "هالي", "comet", "halley"]
  },
  {
    category: "telescope",
    keywords: ["تلسكوب", "مرصد", "جيمس ويب", "هابل", "telescope", "observatory", "jwst", "webb", "hubble"]
  },
  {
    category: "physics",
    keywords: ["جاذبية", "ثقالة", "مدار", "مد وجزر", "نسبية", "موجات جاذبية", "gravity", "orbit", "relativity", "gravitational waves"]
  },
  {
    category: "solar_system",
    keywords: ["النظام الشمسي", "المجموعة الشمسية", "كواكب النظام", "solar system"]
  },
  {
    category: "phenomena",
    keywords: ["ظاهرة", "ظواهر", "كسوف", "خسوف", "اقتران", "احتجاب", "أطوار القمر", "الشفق", "eclipse", "conjunction", "occultation", "moon phases", "aurora"]
  }
];

function classifyTopic(message, knowledgeBase) {
  const normalized = normalizeArabic(message);
  if (!normalized) return null;

  const exactTopic = findTopicByMessage(message, knowledgeBase);
  if (exactTopic) return exactTopic.category;

  let best = null;
  let bestScore = 0;
  TOPIC_KEYWORDS.forEach((entry) => {
    entry.keywords.forEach((keyword) => {
      const term = normalizeArabic(keyword);
      if (!term) return;
      const score = term.includes(" ") ? term.length + 4 : term.length;
      if ((` ${normalized} `).includes(` ${term} `) && score > bestScore) {
        best = entry.category;
        bestScore = score;
      }
    });
  });

  return best;
}

function findTopicByMessage(message, knowledgeBase) {
  const normalized = normalizeArabic(message);
  if (!normalized || !knowledgeBase?.allTopics?.length) return null;

  let best = null;
  let bestScore = 0;
  knowledgeBase.allTopics.forEach((topic) => {
    const names = [topic.nameAr, topic.nameEn, ...(topic.aliases || [])].filter(Boolean);
    names.forEach((term) => {
      const normalizedTerm = normalizeArabic(term);
      if (!normalizedTerm) return;
      const exact = normalized === normalizedTerm;
      const contained = (` ${normalized} `).includes(` ${normalizedTerm} `);
      if (!exact && !contained) return;
      const score = normalizedTerm.length + (exact ? 100 : 0);
      if (score > bestScore) {
        best = topic;
        bestScore = score;
      }
    });
  });

  return best;
}

function isAstronomyRelated(message, knowledgeBase) {
  const normalized = normalizeArabic(message);
  if (!normalized) return false;

  if (findTopicByMessage(message, knowledgeBase)) return true;

  const relatedKeywords = TOPIC_KEYWORDS.flatMap((entry) => entry.keywords);
  return relatedKeywords.some((keyword) => {
    const term = normalizeArabic(keyword);
    return term && (` ${normalized} `).includes(` ${term} `);
  });
}

export { classifyTopic, isAstronomyRelated, findTopicByMessage };
