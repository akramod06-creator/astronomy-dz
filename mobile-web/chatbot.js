// ============================================================================
// ASTRONOMY DZ BOT - SIMPLE & WORKING VERSION
// ============================================================================

// Import dependencies
// Import dependencies
import { renderMessage, streamBotMessage, formatMarkdown, attachMessageActions, showTyping, removeTyping, updateTexts } from "./uiEffects.js";
import { UI_TEXTS } from "./astronomyData.js";
import { createAiIntegration } from "./ai/ai-integration.js";

// Lazy import pipeline to avoid circular dependencies
let createAssistantResponse = null;
async function getCreateAssistantResponse() {
  if (!createAssistantResponse) {
    const pipeline = await import("./ai/pipeline.js");
    createAssistantResponse = pipeline.createAssistantResponse;
  }
  return createAssistantResponse;
}

// ============================================================================
// GLOBAL STATE
// ============================================================================
const STORAGE_KEYS = {
  history: "astro_chat_history_v2",
  favorites: "astro_favorites_v1",
  notes: "astro_user_notes_v1",
  detail: "astro_bot_detail_v1",
  engineMode: "astro_bot_engine_mode_v1",
  geminiKey: "astro_gemini_key",
  orbitCtx: "adz_orbit_context_v1",
  orbitCmd: "adz_orbit_command_v1"
};

function safeStorageGet(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeStorageRemove(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

const _initLang = window.ADZSettings?.load?.()?.lang;
let lang = (_initLang === "en" || _initLang === "fr") ? _initLang : "ar";
let ui = null;
let detailLevel = safeStorageGet(STORAGE_KEYS.detail, "balanced");
let engineMode = safeStorageGet(STORAGE_KEYS.engineMode, "auto");
let isGenerating = false;
let activeAbortController = null;
let editingUserBubble = null;

const sessionContext = {
  history: [],
  topicId: null,
  currentTopicId: null,
  previousIntent: null,
  recentQuestions: [],
  interests: new Set(),
  lastFallbackIndex: -1,
  lastResponse: ""
};

window.__ASTRO_CHAT_HISTORY = [];

// ============================================================================
// DOM HELPERS
// ============================================================================
const $ = (id) => document.getElementById(id);

function getUiElements() {
  return {
    botTitle: $("botTitle"),
    botSubtitle: $("botSubtitle"),
    messages: $("messages"),
    userInput: $("userInput"),
    sendBtn: $("sendBtn"),
    stopBtn: $("stopBtn"),
    clearBtn: $("clearBtn"),
    topClearBtn: $("topClearBtn"),
    langBtn: $("langBtn"),
    topLangBtn: $("topLangBtn"),
    editLastBtn: $("editLastBtn"),
    quickActions: $("quickActions"),
    dailyFact: $("dailyFact"),
    sideDetailLevel: $("sideDetailLevel"),
    sideEngineMode: $("sideEngineMode"),
    modalDetailLevel: $("modalDetailLevel"),
    modalEngineMode: $("modalEngineMode"),
    favoritesDrawerBtn: $("favoritesDrawerBtn"),
    sideFavoritesBtn: $("sideFavoritesBtn"),
    favoritesModal: $("favoritesModal"),
    closeFavoritesModalBtn: $("closeFavoritesModalBtn"),
    favoritesListContainer: $("favoritesListContainer"),
    notesListContainer: $("notesListContainer"),
    settingsModalBtn: $("settingsModalBtn"),
    settingsModal: $("settingsModal"),
    closeSettingsModalBtn: $("closeSettingsModalBtn"),
    exportChatBtn: $("exportChatBtn"),
    modalExportChatBtn: $("modalExportChatBtn"),
    modalClearChatBtn: $("modalClearChatBtn")
  };
}

function saveHistory() {
  try {
    const trimmed = sessionContext.history
      .slice(-40)
      .map((item) => ({
        role: item.role,
        text: (item.text || "").slice(0, 12000),
        html: item.html && item.html.length < 18000 ? item.html : "",
        lang: item.lang || lang,
        timestamp: item.timestamp
      }));
    safeStorageSet(STORAGE_KEYS.history, JSON.stringify(trimmed));
  } catch {}
}

function appendToHistory(role, text, html = "", msgLang = lang) {
  const clean = typeof text === "string" ? text : "";
  const entry = { role, text: clean, content: clean, html: typeof html === "string" ? html : "", lang: msgLang, timestamp: new Date().toISOString() };
  sessionContext.history.push(entry);
  window.__ASTRO_CHAT_HISTORY.push(entry);
  saveHistory();
}

function setGeneratingState(active) {
  isGenerating = Boolean(active);
  if (ui?.sendBtn) {
    ui.sendBtn.disabled = isGenerating;
    ui.sendBtn.style.display = isGenerating ? "none" : "inline-flex";
  }
  if (ui?.stopBtn) {
    ui.stopBtn.style.display = isGenerating ? "inline-flex" : "none";
  }
}

const INLINE_WORLD_WIDGETS = [
  { id: "mars", g: 3.71, lightMin: 12.6, ar: "المريخ", en: "Mars", keys: ["المريخ", "mars"] },
  { id: "jupiter", g: 24.79, lightMin: 43.3, ar: "المشتري", en: "Jupiter", keys: ["المشتري", "jupiter"] },
  { id: "saturn", g: 10.44, lightMin: 79.3, ar: "زحل", en: "Saturn", keys: ["زحل", "saturn"] },
  { id: "moon", g: 1.62, lightMin: 0.021, ar: "القمر", en: "Moon", keys: ["القمر", "moon"] },
  { id: "venus", g: 8.87, lightMin: 6.0, ar: "الزهرة", en: "Venus", keys: ["الزهرة", "venus"] },
  { id: "mercury", g: 3.70, lightMin: 3.2, ar: "عطارد", en: "Mercury", keys: ["عطارد", "mercury"] },
  { id: "neptune", g: 11.15, lightMin: 249.6, ar: "نبتون", en: "Neptune", keys: ["نبتون", "neptune"] },
  { id: "uranus", g: 8.69, lightMin: 159.6, ar: "أورانوس", en: "Uranus", keys: ["أورانوس", "ورانوس", "uranus"] }
];

function injectInteractiveChatWidgets(messageElement) {
  if (!messageElement || messageElement.querySelector(".adz-inline-widget")) return;
  if (!messageElement.classList.contains("bot")) return;
  const plain = (messageElement.textContent || "").toLowerCase();
  if (plain.length < 24) return;
  const matched = INLINE_WORLD_WIDGETS.find((w) => w.keys.some((k) => plain.includes(k.toLowerCase())));
  if (!matched) return;

  const widget = document.createElement("div");
  widget.className = "adz-inline-widget";
  widget.setAttribute("data-speech-ignore", "true");
  widget.style.cssText = "margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(212,175,55,0.34);background:rgba(8,18,38,0.82);display:grid;gap:8px;font-size:12.5px;";
  const title = lang === "ar" ? `⚗️ مختبر سريع: جاذبية ${matched.ar}` : `⚗️ Mini-Lab: ${matched.en} Gravity`;
  const initWeight = (70 * matched.g / 9.81).toFixed(1);
  widget.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
      <strong style="color:#f3c669;">${title}</strong>
      <span style="color:#9ad0ff;">g = ${matched.g} m/s² • الضوء ~${matched.lightMin} دقيقة</span>
    </div>
    <label style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <span>${lang === "ar" ? "وزنك على الأرض:" : "Earth mass:"} <b class="adz-mass-val">70</b> كغ</span>
      <input class="adz-mass-slider" type="range" min="30" max="140" value="70" style="flex:1;min-width:120px;">
      <span>${lang === "ar" ? `على ${matched.ar}:` : `On ${matched.en}:`} <b class="adz-planet-wt" style="color:#7ff0c4;">${initWeight}</b> كغ</span>
    </label>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button type="button" data-orbit-action="focus" data-target="${matched.id}" style="padding:5px 10px;border-radius:8px;border:1px solid rgba(110,185,255,0.4);background:rgba(20,56,105,0.65);color:#eaf4ff;cursor:pointer;">🪐 استكشف في المدار 3D</button>
      <a href="./space-explorer.html?target=${matched.id === "moon" ? "moon:moon" : `planet:${matched.id}`}" style="padding:5px 10px;border-radius:8px;border:1px solid rgba(212,175,55,0.35);background:rgba(18,32,62,0.75);color:#ffe4a8;text-decoration:none;">🔭 ارصد في القبة</a>
    </div>
  `;
  const slider = widget.querySelector(".adz-mass-slider");
  const massVal = widget.querySelector(".adz-mass-val");
  const wtVal = widget.querySelector(".adz-planet-wt");
  slider?.addEventListener("input", () => {
    const kg = Number(slider.value) || 70;
    if (massVal) massVal.textContent = String(kg);
    if (wtVal) wtVal.textContent = (kg * matched.g / 9.81).toFixed(1);
  });
  messageElement.appendChild(widget);
}

function bindPromptButtons(messageElement) {
  if (!messageElement) return;
  injectInteractiveChatWidgets(messageElement);
  messageElement.querySelectorAll("button[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.prompt;
      if (prompt) handleSend(prompt);
    });
  });

  messageElement.querySelectorAll("button[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      const topicId = button.dataset.topicId;
      handleActionButton(action, topicId, button);
    });
  });

  messageElement.querySelectorAll("button[data-orbit-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.orbitAction || "focus";
      const targetId = button.dataset.target || "mars";
      triggerOrbitNavigation(action, targetId);
    });
  });

  messageElement.querySelectorAll("button[data-quiz-option]").forEach((button) => {
    button.addEventListener("click", () => {
      const grid = button.closest(".quiz-options-grid");
      const feedback = button.closest(".assistant-card-body")?.querySelector(".quiz-feedback");
      if (!grid || grid.dataset.answered === "1") return;
      grid.dataset.answered = "1";

      const chosen = button.dataset.quizOption || "";
      const answer = button.dataset.quizAnswer || "";
      const explain = button.dataset.quizExplain || "";
      const isCorrect = chosen === answer;

      grid.querySelectorAll("button[data-quiz-option]").forEach((optBtn) => {
        optBtn.disabled = true;
        if (optBtn.dataset.quizOption === answer) {
          optBtn.classList.add("correct");
        } else if (optBtn === button && !isCorrect) {
          optBtn.classList.add("wrong");
        }
      });

      if (feedback) {
        const prefix = isCorrect
          ? (lang === "ar" ? "✅ أحسنت! إجابة صحيحة (+10 XP)." : (lang === "fr" ? "✅ Bonne réponse ! (+10 XP)" : "✅ Correct! (+10 XP)"))
          : (lang === "ar" ? `❌ الإجابة الصحيحة هي: ${answer}` : (lang === "fr" ? `❌ Réponse correcte : ${answer}` : `❌ Correct answer: ${answer}`));
        feedback.innerHTML = `<strong>${prefix}</strong>${explain ? `<br>${explain}` : ""}`;
      }
      if (isCorrect) {
        try {
          window.ADZPassport?.recordMission?.(`bot_quiz_${Date.now()}`, 10);
        } catch { /* ignore */ }
      }
    });
  });
}

function triggerOrbitNavigation(action, targetId) {
  const cmdAction = action === "land" ? "land" : "focus";
  safeStorageSet(STORAGE_KEYS.orbitCmd, JSON.stringify({
    action: cmdAction,
    targetId,
    issuedAt: Date.now()
  }));
  window.location.href = `./orbit.html?focus=${encodeURIComponent(targetId)}&mode=${encodeURIComponent(cmdAction)}`;
}

function handleActionButton(action, topicId, buttonElement) {
  const tid = topicId || "astronomy";
  if (action === "toggle-favorite") {
    try {
      const raw = localStorage.getItem("astro_favorites_v1");
      let favs = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(favs)) favs = [];
      const isFav = favs.includes(tid);
      if (isFav) {
        favs = favs.filter(id => id !== tid);
        buttonElement.classList.remove("active");
        buttonElement.textContent = lang === "ar" ? "☆ أضفه للمفضلة" : "☆ Add to favorites";
      } else {
        favs.push(tid);
        buttonElement.classList.add("active");
        buttonElement.textContent = lang === "ar" ? "⭐ مفضل" : "⭐ Favorited";
      }
      localStorage.setItem("astro_favorites_v1", JSON.stringify(favs));
    } catch(e) {
      console.warn("Failed to toggle favorite:", e);
    }
  } else if (action === "add-note") {
    try {
      const rawNotes = localStorage.getItem("astro_user_notes_v1");
      const notes = rawNotes ? JSON.parse(rawNotes) : {};
      const currentNote = notes[tid] || "";
      const noteText = prompt(lang === "ar" ? `أضف ملاحظتك حول (${tid}):` : `Add note for (${tid}):`, currentNote);
      if (noteText !== null) {
        const trimmed = noteText.trim();
        if (trimmed) {
          notes[tid] = trimmed;
          renderMessage(ui.messages, "bot", lang === "ar" ? `✓ تم حفظ ملاحظتك: "${trimmed}"` : `✓ Note saved: "${trimmed}"`, lang);
        } else {
          delete notes[tid];
          renderMessage(ui.messages, "bot", lang === "ar" ? "✓ تم حذف الملاحظة." : "✓ Note deleted.", lang);
        }
        localStorage.setItem("astro_user_notes_v1", JSON.stringify(notes));
      }
    } catch(e) {
      console.warn("Failed to save note:", e);
    }
  } else if (action === "share") {
    const shareUrl = window.location.href;
    const shareText = lang === "ar" ? `اكتشف المزيد عن (${tid}) عبر المستكشف الفلكي الذكي Astronomy DZ:` : `Explore (${tid}) with Astronomy DZ Astro Bot:`;
    if (navigator.share) {
      navigator.share({
        title: lang === "ar" ? "معلومة فلكية" : "Space Info",
        text: `${shareText}\n${shareUrl}`,
        url: shareUrl
      }).catch(() => {
        copyShareLink(shareText, shareUrl, buttonElement);
      });
    } else {
      copyShareLink(shareText, shareUrl, buttonElement);
    }
  }
}

function copyShareLink(shareText, shareUrl, buttonElement) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).then(() => {
      const prev = buttonElement.textContent;
      buttonElement.textContent = lang === "ar" ? "✓ تم النسخ" : "✓ Copied";
      setTimeout(() => { buttonElement.textContent = prev; }, 2000);
    }).catch(() => {
      renderMessage(ui.messages, "bot", `${shareText}\n${shareUrl}`, lang);
    });
  } else {
    renderMessage(ui.messages, "bot", `${shareText}\n${shareUrl}`, lang);
  }
}

// ============================================================================
// DYNAMIC CONTEXTUAL SUGGESTIONS
// ============================================================================
const CONTEXT_TOPIC_MAP = [
  {
    keywords: ["مريخ", "mars"],
    suggestions: [
      { ar: "هل توجد مياه سائلة على المريخ؟", en: "Is there liquid water on Mars?" },
      { ar: "ما هو بركان أوليمبوس مونس العملاق؟", en: "What is Olympus Mons?" },
      { ar: "كيف تبدو السماء والغروب الأزرق على المريخ؟", en: "What does sunset look like on Mars?" }
    ]
  },
  {
    keywords: ["مشتري", "jupiter"],
    suggestions: [
      { ar: "ما سر البقعة الحمراء العظيمة؟", en: "What causes the Great Red Spot?" },
      { ar: "كم قمراً يدور حول كوكب المشتري؟", en: "How many moons orbit Jupiter?" },
      { ar: "هل يمكن الهبوط على سطح المشتري الغازي؟", en: "Can a spacecraft land on Jupiter?" }
    ]
  },
  {
    keywords: ["زحل", "saturn"],
    suggestions: [
      { ar: "مما تتكون حلقات زحل المهيبة؟", en: "What are Saturn's rings made of?" },
      { ar: "هل يمتلك قمر تيتان بحيرات هيدروكربونية؟", en: "Does Titan have hydrocarbon lakes?" },
      { ar: "لماذا تختفي حلقات زحل كل 15 عاماً؟", en: "Why do Saturn rings disappear?" }
    ]
  },
  {
    keywords: ["ثقب", "اسود", "أسود", "black hole"],
    suggestions: [
      { ar: "ما هو أفق الحدث للثقب الأسود؟", en: "What is the Event Horizon?" },
      { ar: "ماذا يحدث للزمن عند الاقتراب من الثقب؟", en: "How does time slow down near a black hole?" },
      { ar: "ما هو إشعاع هوكينغ وهل تتبخر الثقوب؟", en: "What is Hawking radiation?" }
    ]
  },
  {
    keywords: ["شمس", "نجم", "sun", "star"],
    suggestions: [
      { ar: "كيف يحدث الاندماج النووي داخل الشمس؟", en: "How does solar nuclear fusion work?" },
      { ar: "ما هو مصير الشمس بعد مليارات السنين؟", en: "What is the Sun's eventual fate?" },
      { ar: "ما هي العواصف الشمسية وتأثيرها على الأرض؟", en: "What are solar storms and flares?" }
    ]
  },
  {
    keywords: ["قمر", "moon"],
    suggestions: [
      { ar: "كيف تشكل القمر وما هي نظرية الاصطدام؟", en: "How did the Moon form (Giant Impact)?" },
      { ar: "لماذا نرى دائماً وجهاً واحداً للقمر؟", en: "Why does the Moon show only one face?" },
      { ar: "كيف يولد القمر ظاهرتي المد والجزر؟", en: "How does the Moon drive ocean tides?" }
    ]
  },
  {
    keywords: ["تلسكوب", "رصد", "جزائر", "telescope", "algeria"],
    suggestions: [
      { ar: "أفضل أماكن السماء المظلمة للرصد في الجزائر", en: "Best dark sky sites in Algeria" },
      { ar: "كيف أختار أول تلسكوب فلكي للمبتدئين؟", en: "How to choose a beginner telescope?" },
      { ar: "كيف أحدد موقع درب التبانة بالعين المجردة؟", en: "How to spot the Milky Way with naked eye?" }
    ]
  }
];

function updateContextualSuggestions(userQuery, botReply) {
  if (!ui.quickActions) return;
  const combined = ((userQuery || "") + " " + (botReply || "")).toLowerCase();
  
  let matchedGroup = CONTEXT_TOPIC_MAP.find(group => 
    group.keywords.some(k => combined.includes(k.toLowerCase()))
  );

  if (!matchedGroup) {
    // Check simulation context
    try {
      const rawSim = localStorage.getItem("adz_orbit_context_v1");
      if (rawSim) {
        const sim = JSON.parse(rawSim);
        if (sim.target) {
          matchedGroup = CONTEXT_TOPIC_MAP.find(group =>
            group.keywords.some(k => sim.target.toLowerCase().includes(k.toLowerCase()))
          );
        }
      }
    } catch(e) {}
  }

  if (matchedGroup) {
    ui.quickActions.style.opacity = "0";
    ui.quickActions.style.transform = "translateY(4px)";
    ui.quickActions.style.transition = "opacity 0.25s ease, transform 0.25s ease";

    setTimeout(() => {
      ui.quickActions.innerHTML = "";
      matchedGroup.suggestions.forEach(sug => {
        const text = lang === "ar" ? sug.ar : sug.en;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("data-prompt", text);
        btn.textContent = text;
        btn.addEventListener("click", () => handleSend(text));
        ui.quickActions.appendChild(btn);
      });
      ui.quickActions.style.opacity = "1";
      ui.quickActions.style.transform = "translateY(0)";
    }, 200);
  }
}

// ============================================================================
// MESSAGE HANDLING
// ============================================================================
let currentImageBase64 = null;

async function handleSend(inputText = "") {
  if (isGenerating) return;

  let streamBubble = null;
  let streamBodyEl = null;
  let typing = null;
  let voiceStreamStarted = false;
  let voiceSpokenOffset = 0;
  let latestStreamedRaw = "";
  let promptLang = lang;
  let userTextForHistory = "";

  try {
    const text = typeof inputText === "string" ? inputText.trim() : "";
    const content = text || (ui.userInput ? ui.userInput.value.trim() : "");

    if (!content && !currentImageBase64) return;
    userTextForHistory = content;

    if (window.astroUnlockSpeech) {
      window.astroUnlockSpeech(false);
    }

    if (window.astroStopSpeaking) {
      window.astroStopSpeaking();
    }

    if (ui.userInput && !inputText) {
      ui.userInput.value = "";
    }

    // Handle edit-last-question flow by trimming trailing bubbles and history cleanly
    if (editingUserBubble && editingUserBubble.parentElement === ui.messages) {
      const idx = Number(editingUserBubble.dataset.historyIndex);
      let cursorNode = editingUserBubble;
      while (cursorNode) {
        const next = cursorNode.nextElementSibling;
        cursorNode.remove();
        cursorNode = next;
      }
      if (Number.isFinite(idx) && idx >= 0) {
        sessionContext.history = sessionContext.history.slice(0, idx);
        window.__ASTRO_CHAT_HISTORY = window.__ASTRO_CHAT_HISTORY.slice(0, idx);
      }
      editingUserBubble = null;
      if (ui.editLastBtn) ui.editLastBtn.classList.remove("active");
    }

    let displayContent = content;
    if (currentImageBase64) {
      displayContent = `<img src="${currentImageBase64}" style="max-width: 200px; border-radius: 8px; margin-bottom: 5px; display: block;"><br>${content}`;
    }

    // Auto-detect question language
    const arabicChars = (content.match(/[\u0600-\u06ff]/gu) || []).length;
    const frenchMatches = (content.match(/\b(le|la|les|un|une|des|du|de|d'|l'|est|sont|et|en|que|qui|dans|pour|avec|sur|ce|cette|ces|nous|vous|ils|elles|bonjour|pourquoi|comment|qu'est|trou|noir|lune|etoile|planete|soleil)\b/gi) || []).length * 2 +
      (content.match(/[éèêëàâôûùçîïœæ]/gi) || []).length * 2;
    const englishMatches = (content.match(/\b(the|is|are|was|were|and|in|on|at|to|for|with|of|that|this|these|those|hello|why|how|what|black|hole|star|planet|sun|moon|space|galaxy)\b/gi) || []).length;

    if (arabicChars === 0) {
      if (frenchMatches > englishMatches && frenchMatches > 0) {
        promptLang = "fr";
      } else if (englishMatches > 0 || /[a-zA-Z]/.test(content)) {
        promptLang = "en";
      }
    }

    const userHistoryIdx = sessionContext.history.length;
    const userBubble = renderMessage(ui.messages, "user", displayContent, promptLang);
    if (userBubble) userBubble.dataset.historyIndex = String(userHistoryIdx);
    appendToHistory("user", content, displayContent, promptLang);

    setGeneratingState(true);
    activeAbortController = typeof AbortController !== "undefined" ? new AbortController() : null;
    typing = showTyping(ui.messages, promptLang);

    const pushVoiceSentences = (fullTextSoFar, flushAll = false) => {
      if (!window.astroVoiceMode || !window.astroSpeakQueuePush) return;
      if (!voiceStreamStarted && window.astroSpeakQueueStart) {
        voiceStreamStarted = true;
        window.astroSpeakQueueStart(promptLang);
        window.astroVoiceConversationEngine?.setSpeakingState?.(fullTextSoFar.slice(0, 120));
      }
      const unqueued = fullTextSoFar.slice(voiceSpokenOffset);
      if (flushAll) {
        if (unqueued.trim()) {
          window.astroSpeakQueuePush(unqueued.trim());
          voiceSpokenOffset = fullTextSoFar.length;
        }
        return;
      }
      const match = unqueued.match(/^([\s\S]*[.!?؟؛\n])(?=\s|$)/);
      if (match && match[1].trim().length >= 16) {
        window.astroSpeakQueuePush(match[1].trim());
        voiceSpokenOffset += match[1].length;
      }
    };

    const onStreamChunk = (_delta, fullTextSoFar) => {
      latestStreamedRaw = fullTextSoFar;
      if (!streamBubble) {
        removeTyping(typing);
        typing = null;
        streamBubble = document.createElement("div");
        streamBubble.className = "message bot streaming live-astro-stream";
        streamBubble.dataset.historyIndex = String(sessionContext.history.length);
        streamBubble.innerHTML = `
          <div class="assistant-card-card" style="border: 1px solid #ffcc83;">
            <div class="assistant-card-header">
              <span class="assistant-card-icon">✨</span>
              <div>
                <strong id="aiBubbleBrandTitle">Astronomy DZ AI</strong>
                <div class="assistant-card-type">بث حي فوري • Real-time Stream</div>
              </div>
            </div>
            <div class="assistant-card-body">
              <div class="astro-stream-text"></div><span class="typing-cursor"></span>
            </div>
          </div>
        `;
        ui.messages.appendChild(streamBubble);
        streamBodyEl = streamBubble.querySelector(".astro-stream-text");
      }

      if (streamBodyEl) {
        streamBodyEl.innerHTML = formatMarkdown(fullTextSoFar);
      }
      ui.messages.scrollTop = ui.messages.scrollHeight;
      pushVoiceSentences(fullTextSoFar, false);
    };

    const createResponse = await getCreateAssistantResponse();
    const result = await createResponse(
      content,
      promptLang,
      getChatHistory(),
      currentImageBase64,
      onStreamChunk,
      {
        engineMode,
        detailLevel,
        abortSignal: activeAbortController ? activeAbortController.signal : null
      }
    );

    currentImageBase64 = null;
    const previewContainer = document.getElementById("imagePreviewContainer");
    if (previewContainer) previewContainer.style.display = "none";
    const imageUploadInput = document.getElementById("imageUpload");
    if (imageUploadInput) imageUploadInput.value = "";
    if (ui.userInput) {
      ui.userInput.placeholder = promptLang === "ar"
        ? "اكتب سؤالك الفلكي أو /help"
        : (promptLang === "fr" ? "Posez votre question astronomique ou /help" : "Ask an astronomy question or /help");
    }

    if (streamBubble) {
      streamBubble.classList.remove("streaming");
      const cursor = streamBubble.querySelector(".typing-cursor");
      if (cursor) cursor.remove();

      const onSpeechDone = () => {
        if (window.astroVoiceMode && window.astroVoiceConversationEngine) {
          window.astroVoiceConversationEngine.onBotSpeechFinished();
        }
      };

      const finalRaw = typeof result === "object" ? result.text : result;
      if (streamBodyEl) {
        streamBodyEl.innerHTML = formatMarkdown(finalRaw);
      }
      attachMessageActions(streamBubble, finalRaw, promptLang);
      bindPromptButtons(streamBubble);
      appendToHistory("assistant", finalRaw, streamBubble.innerHTML, promptLang);
      updateContextualSuggestions(content, finalRaw);

      if (window.astroVoiceMode) {
        if (voiceStreamStarted && window.astroSpeakQueueFinish) {
          pushVoiceSentences(finalRaw, true);
          window.astroSpeakQueueFinish(onSpeechDone);
        } else {
          window.astroVoiceConversationEngine?.setSpeakingState?.(finalRaw.slice(0, 120));
          if (window.astroSpeak) window.astroSpeak(streamBubble, onSpeechDone);
        }
      } else if (window.astroSpeak) {
        window.astroSpeak(streamBubble, onSpeechDone);
      }
    } else {
      if (typing) removeTyping(typing);
      typing = null;
      const onSpeechDone = () => {
        if (window.astroVoiceMode && window.astroVoiceConversationEngine) {
          window.astroVoiceConversationEngine.onBotSpeechFinished();
        }
      };

      const finalContent = typeof result === "object" ? (result.html || result.text) : result;
      const voiceModeActive = Boolean(window.astroVoiceMode && window.astroVoiceConversationEngine);
      if (voiceModeActive) {
        const previewSource = typeof result === "object" ? (result.text || finalContent) : finalContent;
        const cleanPreview = String(previewSource || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
        window.astroVoiceConversationEngine.setSpeakingState(cleanPreview);
        if (window.astroSpeak) {
          const speechHtml = (typeof result === "object" && result.html) ? result.html : formatMarkdown(finalContent);
          window.astroSpeak(speechHtml, onSpeechDone);
        } else {
          onSpeechDone();
        }
      }

      const botBubble = streamBotMessage(ui.messages, finalContent, {
        speed: 12,
        lang: promptLang,
        onComplete: (bubble) => {
          bubble.dataset.historyIndex = String(sessionContext.history.length);
          bindPromptButtons(bubble);
          appendToHistory("assistant", finalContent, bubble.innerHTML, promptLang);
          if (!voiceModeActive && window.astroSpeak) {
            window.astroSpeak(bubble, onSpeechDone);
          }
        }
      });
      if (botBubble && !botBubble.dataset.historyIndex) {
        botBubble.dataset.historyIndex = String(sessionContext.history.length);
      }
      updateContextualSuggestions(content, finalContent);
    }
  } catch (error) {
    if (typing) removeTyping(typing);
    if (error?.name === "AbortError") {
      if (streamBubble) {
        streamBubble.classList.remove("streaming");
        streamBubble.querySelector(".typing-cursor")?.remove();
        if (latestStreamedRaw.trim()) {
          attachMessageActions(streamBubble, latestStreamedRaw, promptLang);
          bindPromptButtons(streamBubble);
          appendToHistory("assistant", latestStreamedRaw, streamBubble.innerHTML, promptLang);
        }
      } else {
        const stopMsg = promptLang === "ar" ? "⏹️ تم إيقاف توليد الإجابة." : (promptLang === "fr" ? "⏹️ Génération arrêtée." : "⏹️ Generation stopped.");
        renderMessage(ui.messages, "bot", stopMsg, promptLang, { skipActions: true });
      }
      if (window.astroVoiceMode && window.astroVoiceConversationEngine) {
        window.astroVoiceConversationEngine.setListeningState();
      }
      return;
    }

    console.error("❌ Error in handleSend:", error);
    const errorMsg = lang === "ar"
      ? "عذراً، حدث خطأ مؤقت في معالجة سؤالك. يرجى المحاولة مرة أخرى."
      : (lang === "fr" ? "Désolé, une erreur temporaire s'est produite." : "Sorry, a temporary error occurred processing your question. Please try again.");
    const errBubble = renderMessage(ui.messages, "bot", errorMsg, lang);
    if (window.astroVoiceMode && window.astroVoiceConversationEngine) {
      if (window.astroSpeak) {
        window.astroSpeak(errBubble, () => window.astroVoiceConversationEngine.onBotSpeechFinished());
      } else {
        window.astroVoiceConversationEngine.setListeningState();
      }
    }
  } finally {
    activeAbortController = null;
    setGeneratingState(false);
  }
}

// Helper to pass simple history structure to Gemini
function getChatHistory() {
  return sessionContext.history.map(item => ({
    role: item.role,
    content: (item.content || item.text || "").trim()
  })).filter(item => item.content.length > 0);
}

// ============================================================================
// UI SETUP & MODAL DRAWERS
// ============================================================================
function syncLangBadges() {
  const nextLabel = lang === "ar" ? "English" : (lang === "en" ? "Français" : "العربية");
  const shortTag = lang === "ar" ? "🌐 EN" : (lang === "en" ? "🌐 FR" : "🌐 AR");
  if (ui.langBtn) ui.langBtn.textContent = nextLabel;
  if (ui.topLangBtn) ui.topLangBtn.textContent = shortTag;
}

function toggleLanguageCycle() {
  if (lang === "ar") lang = "en";
  else if (lang === "en") lang = "fr";
  else lang = "ar";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  updateTexts(ui, UI_TEXTS, lang);
  syncLangBadges();
  displayDailyFact();
  clearChat(true);
}

function setupQuickActions() {
  if (!ui.quickActions) return;
  ui.quickActions.querySelectorAll("button[data-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.dataset.prompt;
      if (prompt) handleSend(prompt);
    });
  });
}

function setupLanguageToggle() {
  ui.langBtn?.addEventListener("click", toggleLanguageCycle);
  ui.topLangBtn?.addEventListener("click", toggleLanguageCycle);
}

function setupClearButton() {
  ui.clearBtn?.addEventListener("click", () => clearChat());
  ui.topClearBtn?.addEventListener("click", () => clearChat());
  ui.modalClearChatBtn?.addEventListener("click", () => {
    clearChat();
    closeDrawerModal(ui.settingsModal);
  });
}

function setupStopButton() {
  ui.stopBtn?.addEventListener("click", () => {
    if (activeAbortController) {
      activeAbortController.abort();
    }
    if (window.astroUnlockSpeech) {
      window.astroUnlockSpeech(false);
    }

    if (window.astroStopSpeaking) {
      window.astroStopSpeaking();
    }
  });
}

function setupEditAndRegenerate() {
  ui.editLastBtn?.addEventListener("click", () => {
    if (isGenerating || !ui.messages) return;
    const userBubbles = ui.messages.querySelectorAll(".message.user");
    const lastUser = userBubbles[userBubbles.length - 1];
    if (!lastUser) return;
    const text = (lastUser.textContent || "").trim();
    if (!text) return;
    editingUserBubble = lastUser;
    ui.editLastBtn.classList.add("active");
    if (ui.userInput) {
      ui.userInput.value = text;
      ui.userInput.focus();
      ui.userInput.select();
    }
  });

  window.__astroRegenerateMessage = (botBubble) => {
    if (isGenerating || !botBubble || !ui.messages) return;
    let prev = botBubble.previousElementSibling;
    while (prev && !prev.classList.contains("user")) {
      prev = prev.previousElementSibling;
    }
    if (!prev) return;
    const questionText = (prev.textContent || "").trim();
    if (!questionText) return;
    const idx = Number(prev.dataset.historyIndex);
    let cursorNode = prev;
    while (cursorNode) {
      const next = cursorNode.nextElementSibling;
      cursorNode.remove();
      cursorNode = next;
    }
    if (Number.isFinite(idx) && idx >= 0) {
      sessionContext.history = sessionContext.history.slice(0, idx);
      window.__ASTRO_CHAT_HISTORY = window.__ASTRO_CHAT_HISTORY.slice(0, idx);
      saveHistory();
    }
    handleSend(questionText);
  };
}

function exportChatTranscript() {
  if (!sessionContext.history.length) return;
  const lines = sessionContext.history.map((m) => {
    const who = m.role === "user" ? "👤 المستخدم" : "🔭 Astronomy DZ AI";
    const plain = (m.text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return `### ${who}\n${plain}\n`;
  });
  const blob = new Blob([`# Astronomy DZ Chat Transcript\n\n${lines.join("\n---\n\n")}`], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `astronomy-dz-chat-${Date.now()}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openDrawerModal(modal) {
  if (!modal) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeDrawerModal(modal) {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

const escapeHtml = (str) => String(str || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

function renderFavoritesAndNotesDrawer() {
  if (ui.favoritesListContainer) {
    let favs = [];
    try { favs = JSON.parse(safeStorageGet(STORAGE_KEYS.favorites, "[]")) || []; } catch {}
    if (!Array.isArray(favs) || !favs.length) {
      ui.favoritesListContainer.innerHTML = `<div class="sub">${lang === "ar" ? "لا توجد عناصر مفضلة بعد. اضغط ⭐ على أي بطاقة موضوع لحفظها." : "No favorites saved yet."}</div>`;
    } else {
      ui.favoritesListContainer.innerHTML = favs.map((id) => `
        <div class="bot-drawer-item">
          <strong>⭐ ${escapeHtml(id)}</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" data-fav-ask="${escapeHtml(id)}">اسأل عنه</button>
            <button type="button" data-fav-del="${escapeHtml(id)}">حذف</button>
          </div>
        </div>
      `).join("");
      ui.favoritesListContainer.querySelectorAll("button[data-fav-ask]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeDrawerModal(ui.favoritesModal);
          handleSend(btn.dataset.favAsk);
        });
      });
      ui.favoritesListContainer.querySelectorAll("button[data-fav-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.favDel;
          const next = favs.filter((f) => f !== target);
          safeStorageSet(STORAGE_KEYS.favorites, JSON.stringify(next));
          renderFavoritesAndNotesDrawer();
        });
      });
    }
  }

  if (ui.notesListContainer) {
    let notes = {};
    try { notes = JSON.parse(safeStorageGet(STORAGE_KEYS.notes, "{}")) || {}; } catch {}
    const entries = Object.entries(notes);
    if (!entries.length) {
      ui.notesListContainer.innerHTML = `<div class="sub">${lang === "ar" ? "لا توجد ملاحظات محفوظة بعد." : "No saved notes yet."}</div>`;
    } else {
      ui.notesListContainer.innerHTML = entries.map(([id, text]) => `
        <div class="bot-drawer-item">
          <div><strong>${escapeHtml(id)}</strong><div class="sub">${escapeHtml(text)}</div></div>
          <button type="button" data-note-del="${escapeHtml(id)}">حذف</button>
        </div>
      `).join("");
      ui.notesListContainer.querySelectorAll("button[data-note-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          delete notes[btn.dataset.noteDel];
          safeStorageSet(STORAGE_KEYS.notes, JSON.stringify(notes));
          renderFavoritesAndNotesDrawer();
        });
      });
    }
  }
}

function setupDrawersAndPreferences() {
  const syncSelectPair = (selA, selB, initialVal, onChange) => {
    if (selA) selA.value = initialVal;
    if (selB) selB.value = initialVal;
    const handle = (val) => {
      if (selA) selA.value = val;
      if (selB) selB.value = val;
      onChange(val);
    };
    selA?.addEventListener("change", (e) => handle(e.target.value));
    selB?.addEventListener("change", (e) => handle(e.target.value));
  };

  syncSelectPair(ui.sideDetailLevel, ui.modalDetailLevel, detailLevel, (val) => {
    detailLevel = val;
    safeStorageSet(STORAGE_KEYS.detail, val);
  });

  syncSelectPair(ui.sideEngineMode, ui.modalEngineMode, engineMode, (val) => {
    engineMode = val;
    safeStorageSet(STORAGE_KEYS.engineMode, val);
    const apiStatus = document.getElementById("apiStatus");
    if (apiStatus) {
      apiStatus.textContent = val === "local"
        ? "📘 الوضع المحلي فقط (بدون اتصال سحابي)"
        : "⚡ متصل ويعمل بكامل طاقته الذكية ✓";
      apiStatus.style.color = val === "local" ? "var(--accent)" : "#37d8a3";
    }
  });

  const openFavs = () => {
    renderFavoritesAndNotesDrawer();
    openDrawerModal(ui.favoritesModal);
  };
  ui.favoritesDrawerBtn?.addEventListener("click", openFavs);
  ui.sideFavoritesBtn?.addEventListener("click", openFavs);
  ui.closeFavoritesModalBtn?.addEventListener("click", () => closeDrawerModal(ui.favoritesModal));
  ui.favoritesModal?.addEventListener("click", (e) => { if (e.target === ui.favoritesModal) closeDrawerModal(ui.favoritesModal); });

  const openSettings = () => openDrawerModal(ui.settingsModal);
  ui.settingsModalBtn?.addEventListener("click", openSettings);
  ui.closeSettingsModalBtn?.addEventListener("click", () => closeDrawerModal(ui.settingsModal));
  ui.settingsModal?.addEventListener("click", (e) => { if (e.target === ui.settingsModal) closeDrawerModal(ui.settingsModal); });

  ui.exportChatBtn?.addEventListener("click", exportChatTranscript);
  ui.modalExportChatBtn?.addEventListener("click", exportChatTranscript);
}

function setupSendButton() {
  ui.sendBtn?.addEventListener("click", () => {
    window.astroUnlockSpeech?.(false);
    handleSend();
  });
}

function setupInputEnter() {
  ui.userInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      window.astroUnlockSpeech?.(false);
      handleSend();
    }
  });
}

function displayDailyFact() {
  if (!ui.dailyFact) return;
  const texts = UI_TEXTS[lang];
  if (texts && texts.welcome) {
    ui.dailyFact.innerHTML = `<strong>${texts.welcome}</strong>`;
  }
}

function clearChat(skipWelcome = false) {
  if (!ui.messages) return;
  ui.messages.innerHTML = "";
  sessionContext.history = [];
  window.__ASTRO_CHAT_HISTORY = [];
  sessionContext.topicId = null;
  sessionContext.currentTopicId = null;
  sessionContext.previousIntent = null;
  sessionContext.recentQuestions = [];
  sessionContext.interests.clear();
  editingUserBubble = null;
  ui.editLastBtn?.classList.remove("active");
  safeStorageRemove(STORAGE_KEYS.history);

  if (!skipWelcome) {
    const welcome = UI_TEXTS[lang]?.welcome || "أهلاً بك في المستكشف الفلكي الذكي";
    renderMessage(ui.messages, "bot", welcome, lang, { skipActions: true });
  }
}

function restoreChatHistory() {
  try {
    const raw = safeStorageGet(STORAGE_KEYS.history, "");
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved) || !saved.length) return false;

    ui.messages.innerHTML = "";
    sessionContext.history = [];
    window.__ASTRO_CHAT_HISTORY = [];

    saved.forEach((entry) => {
      if (!entry || (!entry.text && !entry.html)) return;
      const idx = sessionContext.history.length;
      const role = entry.role === "user" ? "user" : "bot";
      const contentToRender = role === "bot"
        ? (entry.html || formatMarkdown(entry.text))
        : (entry.html || entry.text);
      const msgLang = entry.lang || lang;
      const bubble = renderMessage(ui.messages, role, contentToRender, msgLang, { skipActions: true });
      if (bubble) {
        if (role === "bot") {
          bubble.querySelectorAll(".msg-actions").forEach((el) => el.remove());
          attachMessageActions(bubble, entry.text || contentToRender, msgLang);
        }
        bubble.dataset.historyIndex = String(idx);
        bindPromptButtons(bubble);
      }
      sessionContext.history.push({
        role: entry.role,
        text: entry.text || "",
        content: entry.text || "",
        html: entry.html || "",
        lang: entry.lang || lang,
        timestamp: entry.timestamp || new Date().toISOString()
      });
      window.__ASTRO_CHAT_HISTORY.push(sessionContext.history[idx]);
    });

    return sessionContext.history.length > 0;
  } catch {
    return false;
  }
}

// ============================================================================
// INITIALIZATION & SIMULATION TOOLS
// ============================================================================

window.getSimulationContext = () => {
  const parts = [];
  try {
    const rawContext = safeStorageGet(STORAGE_KEYS.orbitCtx, "");
    if (rawContext) {
      const ctx = JSON.parse(rawContext);
      parts.push(`- الجرم الحالي في المحاكي 3D: ${ctx.target || "غير محدد"} (${ctx.mode === "surface" ? "على السطح" : "في الفضاء"})`);
    }
  } catch { /* ignore */ }
  try {
    const pass = window.ADZPassport?.load?.();
    if (pass) {
      const rank = window.ADZPassport.getRank(pass.xp);
      parts.push(`- مستوى المستكشف: ${rank.current.title} (${pass.xp} XP)، العوالم المُزارة: ${pass.visitedWorlds.join(", ") || "لا يوجد"}`);
    }
  } catch { /* ignore */ }
  try {
    const city = window.ADZSettings?.getCityCoords?.();
    if (city) {
      parts.push(`- موقع الرصد المعتمد: ${city.ar || city.en} (${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°)`);
    }
  } catch { /* ignore */ }
  return parts.length ? `سياق الطالب الفلكي:\n${parts.join("\n")}` : "";
};

window.astroBotTools = {
  focusPlanet: (id) => {
    try {
      safeStorageSet(STORAGE_KEYS.orbitCmd, JSON.stringify({ action: "focus", targetId: id, issuedAt: Date.now() }));
      return `تم إرسال أمر توجيه الكاميرا إلى ${id} في المحاكي.`;
    } catch { return "فشل توجيه الكاميرا."; }
  },
  landOnWorld: (id) => {
    try {
      safeStorageSet(STORAGE_KEYS.orbitCmd, JSON.stringify({ action: "land", targetId: id, issuedAt: Date.now() }));
      return `تم تجهيز أمر الهبوط على سطح ${id} في المحاكي.`;
    } catch { return "فشل إرسال أمر الهبوط."; }
  },
  toggleSurfaceExplore: (id, enable = true) => {
    try {
      safeStorageSet(STORAGE_KEYS.orbitCmd, JSON.stringify({
        action: enable ? "traverse_on" : "traverse_off",
        targetId: id,
        issuedAt: Date.now()
      }));
      return enable ? `تم تفعيل وضع التجوال على سطح ${id}.` : `تم إيقاف وضع التجوال على السطح.`;
    } catch { return "فشل تبديل وضع التجوال."; }
  },
  setSpeed: (speed) => {
    try {
      safeStorageSet(STORAGE_KEYS.orbitCmd, JSON.stringify({ action: "time_speed", speed: Number(speed) || 1, issuedAt: Date.now() }));
      return `تم تعديل سرعة الزمن إلى ${speed}x.`;
    } catch { return "فشل تعديل السرعة."; }
  }
};

function init() {
  ui = getUiElements();
  if (!ui.messages || !ui.userInput || !ui.sendBtn) {
    console.error("❌ Missing required DOM elements");
    return;
  }

  updateTexts(ui, UI_TEXTS, lang);
  syncLangBadges();
  displayDailyFact();

  if (!restoreChatHistory()) {
    clearChat();
  }

  setupSendButton();
  setupStopButton();
  setupEditAndRegenerate();
  setupInputEnter();
  setupClearButton();
  setupLanguageToggle();
  setupQuickActions();
  setupAiSettings();
  setupDrawersAndPreferences();
  setupImageUpload();
}

function setupAiSettings() {
  const apiStatus = document.getElementById("apiStatus");
  if (!window.astroAiApi) {
    window.astroAiApi = createAiIntegration();
  }
  if (!apiStatus) return;

  if (engineMode === "local") {
    apiStatus.textContent = "📘 الوضع المحلي فقط (بدون اتصال سحابي)";
    apiStatus.style.color = "var(--accent)";
  } else if (window.astroAiApi?.isEnabled?.()) {
    apiStatus.textContent = "⚡ متصل ويعمل بكامل طاقته الذكية ✓";
    apiStatus.style.color = "#37d8a3";
  }
}

function compressImageDataUrl(dataUrl, maxDim = 1024, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h || (w <= maxDim && h <= maxDim && dataUrl.length < 450000)) {
          resolve(dataUrl);
          return;
        }
        const scale = Math.min(maxDim / w, maxDim / h, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function setupImageUpload() {
  const imageUpload = document.getElementById("imageUpload");
  const previewContainer = document.getElementById("imagePreviewContainer");
  const previewThumb = document.getElementById("imagePreviewThumb");
  const removeBtn = document.getElementById("imagePreviewRemoveBtn");
  if (!imageUpload) return;

  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      currentImageBase64 = null;
      imageUpload.value = "";
      if (previewContainer) previewContainer.style.display = "none";
      if (ui.userInput) {
        ui.userInput.placeholder = lang === "ar" ? "اكتب سؤالك الفلكي أو /help" : "Ask an astronomy question or /help";
      }
    });
  }

  imageUpload.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await compressImageDataUrl(e.target.result);
      currentImageBase64 = compressed;
      if (previewContainer && previewThumb) {
        previewThumb.src = currentImageBase64;
        previewContainer.style.display = "flex";
      }
      if (ui.userInput) {
        ui.userInput.placeholder = lang === "ar" ? "تم إرفاق صورة! اكتب سؤالك هنا..." : "Image attached! Type your question...";
        ui.userInput.focus();
      }
    };
    reader.readAsDataURL(file);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

window.AstroBotDebug = {
  sessionContext,
  handleSend,
  clearChat,
  setLang: (newLang) => { lang = newLang; }
};
