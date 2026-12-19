// Interactive Two-Way Voice Conversation Engine (Live Voice Chat)
// Astronomy DZ AI - Hands-free conversational voice experience

(() => {
  let isVoiceMode = false;
  let isMuted = false;
  let currentLang = localStorage.getItem("astro_voice_lang") || "ar-DZ";
  let currentState = "idle"; // 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused'
  let recognition = null;
  let recognitionSessionId = 0;
  let capturedTranscript = "";
  let localeFallbackIndex = 0;
  let consecutiveNoSpeechErrors = 0;
  let chimeAudioCtx = null;
  let loopTimeout = null;
  let startDelayTimeout = null;
  let thinkingWatchdog = null;
  let holdNoticeUntil = 0;

  const getLocaleChain = (lang) => {
    if (lang.startsWith("fr")) return [lang, "fr-FR", "fr"];
    if (lang.startsWith("en")) return [lang, "en-US", "en-GB", "en"];
    return [lang, "ar-SA", "ar-EG", "ar"];
  };

  const unlockAudioContext = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!chimeAudioCtx) chimeAudioCtx = new AudioContextClass();
      if (chimeAudioCtx.state === "suspended") chimeAudioCtx.resume();
    } catch (e) {}
  };

  const playSpacePing = (freq1 = 520, freq2 = 880, duration = 0.22) => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!chimeAudioCtx) chimeAudioCtx = new AudioContextClass();
      if (chimeAudioCtx.state === "suspended") chimeAudioCtx.resume();

      const now = chimeAudioCtx.currentTime;
      const osc = chimeAudioCtx.createOscillator();
      const gain = chimeAudioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq1, now);
      osc.frequency.exponentialRampToValueAtTime(freq2, now + duration * 0.7);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(chimeAudioCtx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  };

  const getUI = () => ({
    modal: document.getElementById("voiceConversationModal"),
    orb: document.getElementById("voiceVisualizerOrb"),
    statusTitle: document.getElementById("voiceStatusTitle"),
    transcriptBox: document.getElementById("voiceTranscriptBox"),
    toggleBtn: document.getElementById("voiceChatToggleBtn"),
    closeBtn: document.getElementById("closeVoiceModalBtn"),
    interruptBtn: document.getElementById("voiceInterruptBtn"),
    muteBtn: document.getElementById("voiceMuteToggleBtn"),
    langBtns: document.querySelectorAll(".voice-lang-btn"),
    userInput: document.getElementById("userInput"),
    sendBtn: document.getElementById("sendBtn")
  });

  const getPrompts = (lang) => {
    if (lang.startsWith("fr")) {
      return {
        listening: "Je vous écoute... Parlez maintenant 🎙️",
        thinking: "Astronomy DZ AI réfléchit... ✨",
        speaking: "Astronomy DZ AI vous répond... 🔊",
        paused: "Micro en pause ⏸️",
        placeholder: "Posez votre question (ex: 'Parle-moi de Mars et des trous noirs')",
        error: "Je n'ai pas bien entendu, pouvez-vous répéter ?"
      };
    }
    if (lang.startsWith("en")) {
      return {
        listening: "Listening to you... Speak now 🎙️",
        thinking: "Astronomy DZ AI is thinking... ✨",
        speaking: "Astronomy DZ AI is speaking... 🔊",
        paused: "Microphone paused ⏸️",
        placeholder: "Ask anything (e.g. 'Tell me about black holes and Mars')",
        error: "I didn't catch that, could you please repeat?"
      };
    }
    return {
      listening: "أنا أستمع إليك... تحدث الآن 🎙️",
      thinking: "Astronomy DZ AI يفكر في الإجابة... ✨",
      speaking: "Astronomy DZ AI يجيبك الآن... 🔊",
      paused: "الميكروفون متوقف مؤقتاً ⏸️",
      placeholder: "اطرح سؤالك (مثال: 'حدثني عن الثقوب السوداء وكوكب المريخ')",
      error: "لم أسمعك بوضوح، هل يمكنك إعادة السؤال؟"
    };
  };

  const getErrorMessages = (lang) => {
    if (lang.startsWith("fr")) {
      return {
        unsupportedTitle: "Reconnaissance vocale non prise en charge ⚠️",
        unsupportedBody: "Ouvrez ce lien dans Google Chrome (Android) ou Safari (iPhone/iPad) pour utiliser la conversation vocale en direct.",
        deniedTitle: "Accès au microphone bloqué 🎙️",
        deniedBody: "Autorisez le microphone dans les paramètres du navigateur puis appuyez sur l'orbe pour réessayer.",
        micBusyTitle: "Microphone indisponible ⚠️",
        micBusyBody: "Vérifiez qu'aucune autre application n'utilise le micro puis appuyez sur l'orbe pour réessayer."
      };
    }
    if (lang.startsWith("en")) {
      return {
        unsupportedTitle: "Voice recognition unavailable here ⚠️",
        unsupportedBody: "Please open this link in Google Chrome (Android) or Safari (iOS) to use Live Voice Conversation.",
        deniedTitle: "Microphone permission blocked 🎙️",
        deniedBody: "Allow microphone access in your browser site settings, then tap the orb to retry.",
        micBusyTitle: "Microphone unavailable ⚠️",
        micBusyBody: "Make sure no other app is using the microphone, then tap the orb to retry."
      };
    }
    return {
      unsupportedTitle: "المحادثة الصوتية غير مدعومة في هذا المتصفح ⚠️",
      unsupportedBody: "افتح الرابط في متصفح Google Chrome على أندرويد أو Safari على آيفون (وليس متصفح التطبيقات الداخلي) لتعمل المحادثة الحية.",
      deniedTitle: "إذن الميكروفون محظور 🎙️",
      deniedBody: "اسمح للموقع باستخدام الميكروفون من إعدادات المتصفح ثم اضغط على الدائرة المضيئة لإعادة المحاولة.",
      micBusyTitle: "تعذّر الوصول إلى الميكروفون ⚠️",
      micBusyBody: "تأكد من عدم استخدام الميكروفون في تطبيق آخر ثم اضغط على الدائرة لإعادة المحاولة."
    };
  };

  const showInlineVoiceNotice = (title, body) => {
    setState("paused", title);
    const ui = getUI();
    if (ui.transcriptBox) {
      ui.transcriptBox.textContent = body;
      ui.transcriptBox.classList.add("has-text");
    }
  };

  const clearTimers = () => {
    if (loopTimeout) { clearTimeout(loopTimeout); loopTimeout = null; }
    if (startDelayTimeout) { clearTimeout(startDelayTimeout); startDelayTimeout = null; }
    if (thinkingWatchdog) { clearTimeout(thinkingWatchdog); thinkingWatchdog = null; }
  };

  const setState = (state, customText = "") => {
    currentState = state;
    const ui = getUI();
    if (!ui.modal || !ui.orb) return;

    ui.orb.classList.remove("state-listening", "state-thinking", "state-speaking", "state-paused");
    ui.orb.classList.add(`state-${state}`);

    const prompts = getPrompts(currentLang);

    if (state === "listening") {
      ui.statusTitle.textContent = customText || prompts.listening;
      ui.statusTitle.style.color = "#38bdf8";
      if (ui.interruptBtn) ui.interruptBtn.style.display = "none";
    } else if (state === "thinking") {
      ui.statusTitle.textContent = customText || prompts.thinking;
      ui.statusTitle.style.color = "#fbbf24";
      if (ui.interruptBtn) ui.interruptBtn.style.display = "none";
    } else if (state === "speaking") {
      ui.statusTitle.textContent = customText || prompts.speaking;
      ui.statusTitle.style.color = "#c084fc";
      if (ui.interruptBtn) ui.interruptBtn.style.display = "inline-flex";
    } else if (state === "paused") {
      ui.statusTitle.textContent = customText || prompts.paused;
      ui.statusTitle.style.color = "#94a3b8";
      if (ui.interruptBtn) ui.interruptBtn.style.display = "none";
    }
  };

  const initRecognition = (sessionId, recognitionLocale) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.lang = recognitionLocale;

    rec.onstart = () => {
      if (sessionId !== recognitionSessionId || !isVoiceMode || isMuted) return;
      setState("listening");
    };

    rec.onresult = (event) => {
      if (sessionId !== recognitionSessionId || !isVoiceMode) return;
      // SpeechRecognition.resultIndex points to the first changed result, not
      // the start of the utterance. Read the complete result list so earlier
      // finalized words are not discarded when the browser emits later chunks.
      const text = Array.from(event.results || [])
        .map((result) => result?.[0]?.transcript || "")
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) {
        consecutiveNoSpeechErrors = 0;
        capturedTranscript = text;
        const ui = getUI();
        if (ui.transcriptBox) {
          ui.transcriptBox.textContent = `🗣️ "${text}"`;
          ui.transcriptBox.classList.add("has-text");
        }
      }
    };

    rec.onerror = (event) => {
      if (sessionId !== recognitionSessionId || !isVoiceMode) return;
      console.warn("Voice chat recognition error:", event.error, "locale:", recognitionLocale);
      const msgs = getErrorMessages(currentLang);

      // Some speech services report unsupported dialects as repeated
      // `no-speech` instead of `language-not-supported`. After two silent
      // attempts, move to the next locale so the conversation can recover.
      if (event.error === "no-speech") {
        consecutiveNoSpeechErrors += 1;
        const chain = getLocaleChain(currentLang);
        if (consecutiveNoSpeechErrors >= 2 && localeFallbackIndex + 1 < chain.length) {
          localeFallbackIndex += 1;
          consecutiveNoSpeechErrors = 0;
          console.info("Voice chat trying fallback locale:", chain[localeFallbackIndex]);
        }
      }

      if (event.error === "not-allowed") {
        isMuted = true;
        updateMuteBtnUi();
        showInlineVoiceNotice(msgs.deniedTitle, msgs.deniedBody);
        return;
      }

      if (event.error === "service-not-allowed") {
        isMuted = true;
        updateMuteBtnUi();
        showInlineVoiceNotice(msgs.unsupportedTitle, msgs.unsupportedBody);
        return;
      }

      if (event.error === "audio-capture") {
        isMuted = true;
        updateMuteBtnUi();
        showInlineVoiceNotice(msgs.micBusyTitle, msgs.micBusyBody);
        return;
      }

      if (event.error === "language-not-supported") {
        const chain = getLocaleChain(currentLang);
        consecutiveNoSpeechErrors = 0;
        if (localeFallbackIndex + 1 < chain.length) {
          localeFallbackIndex += 1;
          if (loopTimeout) clearTimeout(loopTimeout);
          loopTimeout = setTimeout(() => {
            if (isVoiceMode && !isMuted && currentState === "listening") {
              startListening(true);
            }
          }, 250);
          return;
        }
        isMuted = true;
        updateMuteBtnUi();
        showInlineVoiceNotice(msgs.unsupportedTitle, msgs.unsupportedBody);
        return;
      }

      // Transient errors like 'no-speech', 'aborted', 'network': let onend or backoff retry cleanly
      if (isVoiceMode && !isMuted && currentState === "listening") {
        if (loopTimeout) clearTimeout(loopTimeout);
        loopTimeout = setTimeout(() => {
          if (isVoiceMode && !isMuted && currentState === "listening") {
            startListening(true);
          }
        }, 850);
      }
    };

    rec.onend = () => {
      if (sessionId !== recognitionSessionId) return;
      const ui = getUI();
      const finalSpeech = capturedTranscript.trim();
      capturedTranscript = "";

      if (!isVoiceMode) return;

      // Submit only genuinely captured user speech (never placeholder/listening status text)
      if (finalSpeech.length > 1) {
        setState("thinking");
        playSpacePing(740, 520, 0.14);

        if (ui.userInput) ui.userInput.value = finalSpeech;
        if (thinkingWatchdog) clearTimeout(thinkingWatchdog);
        thinkingWatchdog = setTimeout(() => {
          if (isVoiceMode && currentState === "thinking" && !isMuted) {
            startListening(true);
          }
        }, 35000);

        if (ui.sendBtn) {
          setTimeout(() => {
            if (isVoiceMode) ui.sendBtn.click();
          }, 300);
        }
      } else if (isVoiceMode && !isMuted && currentState === "listening") {
        if (loopTimeout) clearTimeout(loopTimeout);
        loopTimeout = setTimeout(() => {
          if (isVoiceMode && !isMuted && currentState === "listening") {
            startListening(true);
          }
        }, 650);
      }
    };

    return rec;
  };

  const startListening = (skipDelay = false) => {
    if (!isVoiceMode || isMuted) return;
    if (loopTimeout) { clearTimeout(loopTimeout); loopTimeout = null; }
    if (startDelayTimeout) { clearTimeout(startDelayTimeout); startDelayTimeout = null; }

    const wasSpeaking = Boolean(window.astroIsSpeaking);
    if (wasSpeaking && window.astroStopSpeaking) {
      window.astroStopSpeaking();
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      isMuted = true;
      updateMuteBtnUi();
      const msgs = getErrorMessages(currentLang);
      showInlineVoiceNotice(msgs.unsupportedTitle, msgs.unsupportedBody);
      return;
    }

    const launch = () => {
      if (!isVoiceMode || isMuted) return;
      if (recognition) {
        try { recognition.abort(); } catch (e) {}
        recognition = null;
      }

      recognitionSessionId += 1;
      const mySession = recognitionSessionId;
      capturedTranscript = "";

      const chain = getLocaleChain(currentLang);
      const chosenLocale = chain[Math.min(localeFallbackIndex, chain.length - 1)] || "ar-SA";

      const rec = initRecognition(mySession, chosenLocale);
      if (!rec) return;
      recognition = rec;

      try {
        setState("listening");
        rec.start();
      } catch (e) {
        console.warn("SpeechRecognition start retry:", e);
        loopTimeout = setTimeout(() => {
          if (isVoiceMode && !isMuted && mySession === recognitionSessionId) {
            startListening(true);
          }
        }, 450);
      }
    };

    // Wait briefly after stopping TTS so mobile audio focus switches cleanly to mic
    if (wasSpeaking && !skipDelay) {
      startDelayTimeout = setTimeout(launch, 240);
    } else {
      launch();
    }
  };

  const updateMuteBtnUi = () => {
    const ui = getUI();
    if (!ui.muteBtn) return;
    ui.muteBtn.classList.toggle("muted", isMuted);
    if (currentLang.startsWith("fr")) {
      ui.muteBtn.textContent = isMuted ? "▶️ Reprendre le micro" : "⏸️ Mettre le micro en pause";
    } else if (currentLang.startsWith("en")) {
      ui.muteBtn.textContent = isMuted ? "▶️ Resume Mic" : "⏸️ Pause Mic";
    } else {
      ui.muteBtn.textContent = isMuted ? "▶️ استئناف الميكروفون" : "⏸️ إيقاف الميكروفون مؤقتاً";
    }
  };

  const startVoiceMode = () => {
    isVoiceMode = true;
    isMuted = false;
    localeFallbackIndex = 0;
    consecutiveNoSpeechErrors = 0;
    capturedTranscript = "";
    window.astroVoiceMode = true;
    updateMuteBtnUi();

    // Unlock audio + mobile SpeechSynthesis synchronously within user tap
    unlockAudioContext();
    if (window.astroUnlockSpeech) {
      window.astroUnlockSpeech(true);
    }

    const ui = getUI();
    if (ui.modal) {
      ui.modal.style.display = "flex";
      requestAnimationFrame(() => {
        ui.modal.classList.add("active");
      });
    }
    if (ui.toggleBtn) {
      ui.toggleBtn.classList.add("active");
    }

    // Set active language button
    ui.langBtns.forEach((btn) => {
      if (btn.getAttribute("data-lang") === currentLang) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    const prompts = getPrompts(currentLang);
    if (ui.transcriptBox) {
      ui.transcriptBox.textContent = prompts.placeholder;
      ui.transcriptBox.classList.remove("has-text");
    }

    startListening(true);
  };

  const stopVoiceMode = () => {
    isVoiceMode = false;
    isMuted = false;
    capturedTranscript = "";
    recognitionSessionId += 1;
    window.astroVoiceMode = false;
    updateMuteBtnUi();
    clearTimers();

    if (recognition) {
      try {
        recognition.abort();
      } catch (e) {}
      recognition = null;
    }
    if (window.astroStopSpeaking) {
      window.astroStopSpeaking();
    }

    const ui = getUI();
    if (ui.modal) {
      ui.modal.classList.remove("active");
      setTimeout(() => {
        if (!isVoiceMode) ui.modal.style.display = "none";
      }, 300);
    }
    if (ui.toggleBtn) {
      ui.toggleBtn.classList.remove("active");
    }
    setState("idle");
  };

  // Called automatically when bot speech ends
  const onBotSpeechFinished = () => {
    if (!isVoiceMode) return;
    if (thinkingWatchdog) { clearTimeout(thinkingWatchdog); thinkingWatchdog = null; }

    const ui = getUI();
    const prompts = getPrompts(currentLang);
    const keepNotice = Date.now() < holdNoticeUntil;
    if (ui.transcriptBox && !keepNotice) {
      ui.transcriptBox.textContent = isMuted ? prompts.paused : prompts.listening;
      ui.transcriptBox.classList.remove("has-text");
    }

    if (isMuted) {
      setState("paused");
      return;
    }

    // Give mobile audio hardware ~450ms to release speaker focus before opening mic
    const listenDelay = keepNotice ? 2600 : 450;
    if (loopTimeout) clearTimeout(loopTimeout);
    loopTimeout = setTimeout(() => {
      if (isVoiceMode && !isMuted) {
        startListening(true);
      }
    }, listenDelay);
  };

  // Setup DOM event listeners
  const setupEvents = () => {
    const ui = getUI();

    if (ui.toggleBtn) {
      ui.toggleBtn.addEventListener("click", () => {
        if (isVoiceMode) {
          stopVoiceMode();
        } else {
          startVoiceMode();
        }
      });
    }

    if (ui.closeBtn) {
      ui.closeBtn.addEventListener("click", stopVoiceMode);
    }

    // Interrupt button (Barge-in)
    if (ui.interruptBtn) {
      ui.interruptBtn.addEventListener("click", () => {
        if (window.astroStopSpeaking) window.astroStopSpeaking();
        startListening();
      });
    }

    // Mute / Pause mic toggle button
    if (ui.muteBtn) {
      ui.muteBtn.addEventListener("click", () => {
        if (!isVoiceMode) return;
        isMuted = !isMuted;
        updateMuteBtnUi();
        if (isMuted) {
          clearTimers();
          recognitionSessionId += 1;
          if (recognition) {
            try { recognition.abort(); } catch (e) {}
            recognition = null;
          }
          setState("paused");
        } else {
          startListening();
        }
      });
    }

    // Clicking the visualizer orb also triggers interrupt or listening / retry
    if (ui.orb) {
      ui.orb.addEventListener("click", () => {
        if (!isVoiceMode) return;
        unlockAudioContext();
        if (window.astroUnlockSpeech) window.astroUnlockSpeech(true);
        if (currentState === "speaking") {
          if (window.astroStopSpeaking) window.astroStopSpeaking();
          isMuted = false;
          updateMuteBtnUi();
          startListening();
        } else if (currentState === "paused" || currentState === "idle") {
          isMuted = false;
          updateMuteBtnUi();
          localeFallbackIndex = 0;
          startListening(true);
        }
      });
    }

    // Language switcher buttons inside the HUD
    ui.langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-lang");
        if (!selected) return;
        currentLang = selected;
        localeFallbackIndex = 0;
        consecutiveNoSpeechErrors = 0;
        localStorage.setItem("astro_voice_lang", selected);

        ui.langBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        if (isVoiceMode) {
          recognitionSessionId += 1;
          if (recognition) {
            try { recognition.abort(); } catch (e) {}
            recognition = null;
          }
          if (window.astroStopSpeaking) window.astroStopSpeaking();
          isMuted = false;
          updateMuteBtnUi();
          setTimeout(() => {
            if (isVoiceMode && !isMuted) startListening(true);
          }, 250);
        }
      });
    });

    // Close on Escape key
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isVoiceMode) {
        stopVoiceMode();
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupEvents);
  } else {
    setupEvents();
  }

  // Global Engine Interface
  window.astroVoiceConversationEngine = {
    start: startVoiceMode,
    stop: stopVoiceMode,
    isActive: () => isVoiceMode,
    setThinkingState: () => {
      if (thinkingWatchdog) clearTimeout(thinkingWatchdog);
      setState("thinking");
    },
    setSpeakingState: (previewText = "") => {
      if (thinkingWatchdog) { clearTimeout(thinkingWatchdog); thinkingWatchdog = null; }
      setState("speaking");
      const ui = getUI();
      if (previewText && ui.transcriptBox) {
        ui.transcriptBox.textContent = `🎙️ "${previewText}"`;
        ui.transcriptBox.classList.add("has-text");
      }
    },
    onSpeakingChunk: (chunkText) => {
      if (!isVoiceMode) return;
      const ui = getUI();
      if (ui.transcriptBox && chunkText) {
        ui.transcriptBox.textContent = `🎙️ "${chunkText}"`;
        ui.transcriptBox.classList.add("has-text");
      }
    },
    setListeningState: () => setState("listening"),
    onTtsSilentFallback: (reason = "") => {
      if (!isVoiceMode) return;
      holdNoticeUntil = Date.now() + 4000;
      const ui = getUI();
      const notice = currentLang.startsWith("fr")
        ? "🔇 Le moteur vocal de cet appareil n'a pas émis de son. Vérifiez le volume multimédia ou les voix TTS du téléphone."
        : (currentLang.startsWith("en")
          ? "🔇 Your device speech engine produced no sound. Check media volume or Android/iOS TTS language voices."
          : "🔇 تعذّر إخراج الصوت من محرك النطق في الهاتف — ارفع صوت الوسائط أو تأكد من تفعيل صوت اللغة العربية في إعدادات النص إلى كلام (TTS) بالهاتف.");
      if (ui.transcriptBox) {
        ui.transcriptBox.textContent = notice;
        ui.transcriptBox.classList.add("has-text");
      }
      console.warn("Voice mode TTS silent fallback:", reason);
    },
    onBotSpeechFinished: onBotSpeechFinished
  };
})();
