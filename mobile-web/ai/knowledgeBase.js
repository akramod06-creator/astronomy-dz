import { normalizeArabic } from "./utils.js";
import { STATIC_KNOWLEDGE } from "./staticKnowledge.js";
import { DEEP_KNOWLEDGE } from "./deepAstronomy.js";

let loadedKnowledge = null;

async function loadKnowledgeBase() {
  if (loadedKnowledge) return loadedKnowledge;

  const topicsByCategory = {};
  const allTopics = [];

  const mergedKnowledge = { ...STATIC_KNOWLEDGE };
  for (const [category, data] of Object.entries(DEEP_KNOWLEDGE)) {
    const existing = mergedKnowledge[category] || [];
    const byId = new Map(existing.map((topic) => [topic.id, topic]));
    data.forEach((topic) => {
      byId.set(topic.id, { ...(byId.get(topic.id) || {}), ...topic });
    });
    mergedKnowledge[category] = [...byId.values()];
  }

  for (const [category, data] of Object.entries(mergedKnowledge)) {
    const entries = data.map((topic) => ({
      ...topic,
      category,
      aliases: topic.aliases || [],
      canonicalName: normalizeArabic(topic.nameAr || topic.nameEn || "")
    }));
    topicsByCategory[category] = entries;
    allTopics.push(...entries);
  }

  loadedKnowledge = {
    topicsByCategory,
    allTopics,
    getTopicById(id) {
      return allTopics.find((topic) => topic.id === id) || null;
    },
    findTopicByAlias(term) {
      const normalized = normalizeArabic(term);
      return allTopics.find((topic) => {
        const names = [topic.nameAr, topic.nameEn, ...topic.aliases];
        return names.some((name) => normalizeArabic(name) === normalized);
      }) || null;
    }
  };

  return loadedKnowledge;
}

export { loadKnowledgeBase };
