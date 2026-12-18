import { normalizeArabic } from "./utils.js";

const sessionMemory = {
  currentTopicId: null,
  previousIntent: null,
  history: []
};

function updateContext({ topicId, intentId, question }) {
  if (topicId) {
    sessionMemory.currentTopicId = topicId;
  }
  if (intentId) {
    sessionMemory.previousIntent = intentId;
  }
  if (question) {
    sessionMemory.history.unshift({ question, topicId, intentId, timestamp: Date.now() });
    if (sessionMemory.history.length > 20) {
      sessionMemory.history.pop();
    }
  }
}

function getCurrentTopicId() {
  return sessionMemory.currentTopicId;
}

function resolveFollowUp(message) {
  const normalized = normalizeArabic(message);
  return /^(ما|ماذا|كيف|لماذا|هل|أين|اين|متى|كم|لم|أي|اي|أن|ان|حين|هذا|هذه|ذلك|تلك|هناك|اذن|إذن|what|how|why|when|where|is|can|does)/i.test(normalized);
}

function resolveContextualReference(message, currentTopicId) {
  const normalized = normalizeArabic(message);
  const contextHint = {
    this: /هذا|هذه|ذلك|تلك|هناك|ثم|هنا|هذان/.test(normalized),
    previous: /السابق|السابقة|الاول|الثاني|الاخير|الاخيرة/.test(normalized),
    pronoun: /(عنه|عنها|حوله|حولها|فيه|فيها|منه|منها|لديه|لديها|به|بها|له|لها|حرارته|حرارتها|قطره|قطرها|كتلته|كتلتها|أقماره|اقماره|أقمارها|اقمارها|سطحه|سطحها|غلافه|غلافها|مداره|مدارها|عمره|عمرها|بعده|بعدها)/.test(normalized),
    implicitQuestion: /^(كم|ما|ماذا|كيف|هل|اين|أين|متى|لماذا|ماهو|ماهي)/.test(normalized),
    englishPronoun: /\b(it|its|there|they|them|him|her)\b/i.test(message)
  };

  const useCurrentTopic = Boolean(
    currentTopicId && (
      contextHint.this ||
      contextHint.previous ||
      contextHint.pronoun ||
      contextHint.implicitQuestion ||
      contextHint.englishPronoun
    )
  );

  return {
    useCurrentTopic,
    hint: contextHint
  };
}

export { sessionMemory, updateContext, getCurrentTopicId, resolveFollowUp, resolveContextualReference };
