// Interactive Two-Way Voice Conversation Engine (Live Voice Chat)
// Astronomy DZ AI - Hands-free conversational voice experience

(() => {
  let isVoiceMode = false;
  let isMuted = false;
  let currentLang = localStorage.getItem("astro_voice_lang") || "ar-DZ";
  let currentState = "idle"; // 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused'
  let recognition = null;
  let chimeAudioCtx = null;
  let loopTimeout = null;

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

  const initRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      playSpacePing(480, 840, 0.18);
      setState("listening");
    };

    rec.onresult = (event) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const text = final || interim;
      const ui = getUI();
      if (text && ui.transcriptBox) {
        ui.transcriptBox.textContent = `🗣️ "${text}"`;
        ui.transcriptBox.classList.add("has-text");
      }
    };

    rec.onerror = (event) => {
      console.warn("Voice chat recognition error:", event.error);
      if (event.error === "not-allowed") {
        alert("⚠️ يرجى السماح للمتصفح بصلاحية الميكروفون لإجراء المحادثة الصوتية.");
        stopVoiceMode();
        return;
      }
      if (isVoiceMode && currentState === "listening") {
        // If silence or no speech, prompt gently after short interval
        if (loopTimeout) clearTimeout(loopTimeout);
        loopTimeout = setTimeout(() => {
          if (isVoiceMode && currentState !== "speaking" && currentState !== "thinking") {
            startListening();
          }
        }, 800);
      }
    };

    rec.onend = () => {
      const ui = getUI();
      const rawText = ui.transcriptBox ? ui.transcriptBox.textContent.replace(/^🗣️\s*["“']?|["”']?\s*$/g, "").trim() : "";
      
      // If we captured a valid question, send it!
      if (rawText && rawText !== getPrompts(currentLang).placeholder && rawText.length > 1) {
        setState("thinking");
        playSpacePing(740, 520, 0.16);

        // Populate input and trigger send
        if (ui.userInput) ui.userInput.value = rawText;
        if (ui.sendBtn) {
          setTimeout(() => {
            ui.sendBtn.click();
          }, 200);
        }
      } else if (isVoiceMode && currentState === "listening") {
        // Restart listening if no speech was detected yet
        if (loopTimeout) clearTimeout(loopTimeout);
        loopTimeout = setTimeout(() => {
          if (isVoiceMode && currentState === "listening") {
            startListening();
          }
        }, 500);
      }
    };

    return rec;
  };

  const startListening = () => {
    if (!isVoiceMode || isMuted) return;
    if (window.astroIsSpeaking) {
      if (window.astroStopSpeaking) window.astroStopSpeaking();
    }

    if (!recognition) {
      recognition = initRecognition();
    }
    if (!recognition) {
      alert("متصفحك لا يدعم التعرف على الصوت. يرجى استخدام Google Chrome أو Microsoft Edge.");
      stopVoiceMode();
      return;
    }

    try {
      recognition.lang = currentLang;
      recognition.start();
    } catch (e) {
      // If already started, ignore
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
    window.astroVoiceMode = true;
    updateMuteBtnUi();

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

    // Direct listen without any intro delay or unwanted audio greeting
    startListening();
  };

  const stopVoiceMode = () => {
    isVoiceMode = false;
    isMuted = false;
    window.astroVoiceMode = false;
    updateMuteBtnUi();
    if (loopTimeout) clearTimeout(loopTimeout);

    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {}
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

    playSpacePing(540, 920, 0.2);
    const ui = getUI();
    const prompts = getPrompts(currentLang);
    if (ui.transcriptBox) {
      ui.transcriptBox.textContent = prompts.listening;
      ui.transcriptBox.classList.remove("has-text");
    }

    // Give a 500ms pause for natural conversational pacing, then open mic
    if (loopTimeout) clearTimeout(loopTimeout);
    loopTimeout = setTimeout(() => {
      if (isVoiceMode) {
        startListening();
      }
    }, 550);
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
          if (loopTimeout) clearTimeout(loopTimeout);
          if (recognition) {
            try { recognition.stop(); } catch (e) {}
          }
          setState("paused");
        } else {
          startListening();
        }
      });
    }

    // Clicking the visualizer orb also triggers interrupt or listening
    if (ui.orb) {
      ui.orb.addEventListener("click", () => {
        if (currentState === "speaking") {
          if (window.astroStopSpeaking) window.astroStopSpeaking();
          startListening();
        } else if (currentState === "paused" || currentState === "idle") {
          startListening();
        }
      });
    }

    // Language switcher buttons inside the HUD
    ui.langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-lang");
        if (!selected) return;
        currentLang = selected;
        localStorage.setItem("astro_voice_lang", selected);

        ui.langBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        if (isVoiceMode) {
          if (recognition) {
            try { recognition.stop(); } catch (e) {}
          }
          if (window.astroStopSpeaking) window.astroStopSpeaking();
          setTimeout(() => {
            if (isVoiceMode) startListening();
          }, 300);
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
    setThinkingState: () => setState("thinking"),
    setSpeakingState: (previewText = "") => {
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
    onBotSpeechFinished: onBotSpeechFinished
  };
})();
