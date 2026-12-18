import { normalizeArabic } from "./utils.js";

function extractEntities(message, knowledgeBase) {
  const normalized = normalizeArabic(message);
  if (!normalized || !knowledgeBase?.allTopics) return [];

  const padded = ` ${normalized} `;
  return knowledgeBase.allTopics
    .filter((topic) => {
      const names = [topic.nameAr, topic.nameEn, ...(topic.aliases || [])].filter(Boolean);
      return names.some((name) => {
        const normalizedName = normalizeArabic(name);
        if (!normalizedName) return false;
        if (normalized === normalizedName) return true;
        if (padded.includes(` ${normalizedName} `)) return true;
        if (normalizedName.includes(" ") && padded.includes(normalizedName)) return true;
        return false;
      });
    })
    .map((topic) => ({
      id: topic.id,
      category: topic.category,
      nameAr: topic.nameAr,
      nameEn: topic.nameEn
    }));
}

function inferQuestionFocus(message) {
  const normalized = normalizeArabic(message);
  return {
    wantsMoons: /قمر|أقمار/.test(normalized),
    wantsDistance: /بعد|مسافة|كم يبعد|كم تبعد/.test(normalized),
    wantsMass: /كتلة|ما مقدار|mass/.test(normalized),
    wantsDiameter: /قطر|القطر|diameter/.test(normalized),
    wantsTemperature: /حرارة|درجة الحرارة|temperature/.test(normalized),
    wantsAge: /عمر|كم عمر/.test(normalized),
    wantsFormation: /كيف.*(يتكون|تتشكل|ينشأ)|ما سبب/.test(normalized),
    wantsComparison: /قارن|مقارنة|بين/.test(normalized)
  };
}

export { extractEntities, inferQuestionFocus };
