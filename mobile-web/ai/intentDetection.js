import { normalizeArabic } from "./utils.js";

const INTENT_SCHEMA = [
  { id: "comparison", label: "comparison", patterns: ["قارن", "المقارنة", "compare", "versus", "بين", "مقارنة"] },
  { id: "numeric_fact", label: "numeric_fact", patterns: ["كم عدد", "كم يبعد", "كم تبلغ", "ما مقدار", "الكتلة", "القطر", "المسافة", "بعد", "مسافة", "كم", "كم عمر"] },
  { id: "explanation", label: "explanation", patterns: ["كيف", "لماذا", "كيف يتكون", "كيف تتكون", "كيف تعمل", "كيف ينشأ", "كيف تتشكل", "ما سبب", "why", "how"] },
  { id: "timeline", label: "timeline", patterns: ["متى", "منذ متى", "العمر", "عمر", "when", "age"] },
  { id: "definition", label: "definition", patterns: ["ما هو", "ما هي", "من هو", "من هي", "ما معنى", "تعريف", "what is", "tell me about"] }
];

function detectIntent(message) {
  const normalized = normalizeArabic(message);
  if (!normalized) return { id: "unknown", label: "unknown", complexity: "basic", confidence: 0 };

  let bestIntent = { id: "unknown", label: "unknown", complexity: "basic", confidence: 0 };

  for (const intent of INTENT_SCHEMA) {
    const confidence = intent.patterns.reduce((max, pattern) => {
      const normalizedPattern = normalizeArabic(pattern);
      if (!normalizedPattern) return max;
      if (normalized.includes(normalizedPattern)) {
        return Math.max(max, 0.85);
      }
      if (normalizedPattern.split(" ").every((token) => normalized.includes(token))) {
        return Math.max(max, 0.72);
      }
      return max;
    }, 0);

    if (confidence > bestIntent.confidence) {
      bestIntent = {
        id: intent.id,
        label: intent.label,
        complexity: estimateComplexity(intent.id, normalized),
        confidence
      };
    }
  }

  if (bestIntent.id === "unknown" || bestIntent.confidence < 0.42) {
    return { id: "unknown", label: "unknown", complexity: "basic", confidence: 0 };
  }

  return bestIntent;
}

function estimateComplexity(intentId, text) {
  if (intentId === "explanation" || /كيف|لماذا|how|why/.test(text)) {
    return "intermediate";
  }
  if (intentId === "comparison") {
    return "advanced";
  }
  if (intentId === "numeric_fact" || intentId === "timeline") {
    return "basic";
  }
  return "basic";
}

export { detectIntent, estimateComplexity };
