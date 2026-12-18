const memoryState = {
  history: [],
  lastTopicId: null,
  lastIntent: null,
  previousAnswers: [],
  calculations: [],
  favorites: [],
  notes: {}
};

function rememberTurn({ question, answer, topicId, intent }) {
  memoryState.history.push({
    question,
    answer,
    topicId,
    intent,
    timestamp: Date.now()
  });
  if (memoryState.history.length > 30) {
    memoryState.history.shift();
  }
  if (topicId) memoryState.lastTopicId = topicId;
  if (intent) memoryState.lastIntent = intent;
  if (answer) memoryState.previousAnswers.push(answer);
  if (memoryState.previousAnswers.length > 10) memoryState.previousAnswers.shift();
}

function rememberCalculation(calculation) {
  memoryState.calculations.push({ ...calculation, timestamp: Date.now() });
  if (memoryState.calculations.length > 10) memoryState.calculations.shift();
}

function getConversationMemory() {
  return memoryState;
}

function buildContextSummary() {
  const recent = memoryState.history.slice(0, 5);
  const recentTopics = recent.map((entry) => entry.topicId).filter(Boolean);
  return {
    lastTopicId: memoryState.lastTopicId,
    lastIntent: memoryState.lastIntent,
    recentTopics,
    recentQuestions: recent.map((entry) => entry.question),
    previousAnswers: memoryState.previousAnswers.slice(-3)
  };
}

function addFavorite(topicId, topicName, lang = "ar") {
  if (!memoryState.favorites.find((f) => f.id === topicId)) {
    memoryState.favorites.push({ id: topicId, name: topicName, lang, timestamp: Date.now() });
    if (memoryState.favorites.length > 20) memoryState.favorites.shift();
  }
}

function removeFavorite(topicId) {
  memoryState.favorites = memoryState.favorites.filter((f) => f.id !== topicId);
}

function getFavorites() {
  return memoryState.favorites;
}

function isFavorite(topicId) {
  return memoryState.favorites.some((f) => f.id === topicId);
}

function addNote(topicId, note) {
  if (!memoryState.notes[topicId]) memoryState.notes[topicId] = [];
  memoryState.notes[topicId].push({ text: note, timestamp: Date.now() });
  if (memoryState.notes[topicId].length > 5) memoryState.notes[topicId].shift();
}

function getNotes(topicId) {
  return memoryState.notes[topicId] || [];
}

export { rememberTurn, rememberCalculation, getConversationMemory, buildContextSummary, addFavorite, removeFavorite, getFavorites, isFavorite, addNote, getNotes };

