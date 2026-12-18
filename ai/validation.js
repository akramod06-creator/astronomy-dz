import { normalizeArabic } from "./utils.js";

function validateAnswer(answer, topic) {
  if (!topic || !answer) return false;
  const normalizedAnswer = normalizeArabic(answer);
  const normalizedNames = [topic.nameAr, topic.nameEn, ...(topic.aliases || [])].map(normalizeArabic);
  return normalizedNames.some((term) => term && normalizedAnswer.includes(term));
}

function validateTopicMatch(topic, detectedCategory) {
  if (!topic) return false;
  if (!detectedCategory) return true;
  return topic.category === detectedCategory;
}

export { validateAnswer, validateTopicMatch };
