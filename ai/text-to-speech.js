// High-Performance Multi-Language Text to Speech Engine for Astronomy DZ Bot
// Authentic Male Documentary Voiceover (صوت معلق وثائقي فلكي طبيعي ورصين بنبرة هادئة وحيوية)
// Features: Real Male Neural Voice (Hamed/Christopher/Henri), Instant gapless pre-buffering,
// Spoken astronomy normalization, live subtitle sync, and strict male-only voice selection.

(() => {
  const synth = window.speechSynthesis;
  const VOICE_PREF_KEY = "astro_tts_enabled_v1";
  let voiceEnabled = localStorage.getItem(VOICE_PREF_KEY) !== "false";
  let availableVoices = [];
  let speechRun = 0;
  let activeAudio = null;
  let sharedAudio = null;
  let audioElUnlocked = false;
  let unlockPending = false;
  let activeUtterances = [];
  let keepAliveTimer = null;
  let speechWatchdogTimer = null;
  let audioStallTimer = null;
  let speechUnlocked = false;

  const SILENT_WAV_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

  const getSharedAudio = () => {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = "auto";
    }
    return sharedAudio;
  };

  const isMobileBrowser = () => {
    try {
      return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
    } catch {
      return false;
    }
  };

  const isPrivateOrLocalHost = () => {
    try {
      const { protocol, hostname } = window.location;
      if (protocol === "file:") return false;
      if (!hostname || hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
        return true;
      }
      if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(hostname)) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const PUBLIC_NEURAL_TTS_BASE = "https://astronomy-dz.vercel.app"; // Vercel Edge Neural TTS endpoint (/api/tts)
  const TTS_ENDPOINT_KEY = "astro_tts_endpoint";

  const normalizeTtsBase = (raw) => {
    const val = String(raw || "").trim().replace(/\/+$/, "").replace(/\/api\/tts$/i, "");
    return /^https?:\/\/[^/\s]+/i.test(val) ? val : "";
  };

  const resolveExternalTtsBase = () => {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const qp = params.get("tts_api");
      if (qp !== null) {
        const cleanQp = normalizeTtsBase(qp);
        if (cleanQp) {
          localStorage.setItem(TTS_ENDPOINT_KEY, cleanQp);
          return cleanQp;
        }
        if (qp === "") localStorage.removeItem(TTS_ENDPOINT_KEY);
      }
    } catch {}
    try {
      const stored = normalizeTtsBase(localStorage.getItem(TTS_ENDPOINT_KEY));
      if (stored) return stored;
    } catch {}
    return normalizeTtsBase(window.ASTRO_PUBLIC_TTS_BASE || PUBLIC_NEURAL_TTS_BASE);
  };

  let ttsBackendUnavailable = !(isPrivateOrLocalHost() || Boolean(resolveExternalTtsBase()));
  const hasNeuralTtsBackend = () => !ttsBackendUnavailable && (isPrivateOrLocalHost() || Boolean(resolveExternalTtsBase()));

  window.astroSetTtsEndpoint = (url) => {
    const clean = normalizeTtsBase(url);
    try {
      if (clean) localStorage.setItem(TTS_ENDPOINT_KEY, clean);
      else localStorage.removeItem(TTS_ENDPOINT_KEY);
    } catch {}
    ttsBackendUnavailable = !(isPrivateOrLocalHost() || Boolean(clean));
    return clean;
  };

  const ttsBtn = document.getElementById("ttsBtn");

  const updateButton = () => {
    if (!ttsBtn) return;
    ttsBtn.textContent = voiceEnabled ? "🔊" : "🔇";
    ttsBtn.setAttribute("aria-pressed", String(voiceEnabled));
    ttsBtn.title = voiceEnabled ? "إيقاف قراءة الإجابات صوتيًا" : "تشغيل قراءة الإجابات صوتيًا";
  };

  const resetAllSpeakButtons = () => {
    document.querySelectorAll(".msg-action-btn.active-speaking").forEach((btn) => {
      btn.classList.remove("active-speaking");
      const isAr = document.documentElement.lang !== "en";
      btn.innerHTML = `🔊 <span>${isAr ? "استماع" : "Listen"}</span>`;
    });
  };

  const stopAllSpeech = () => {
    speechRun += 1;
    let canceledSynth = false;
    if (synth) {
      try {
        if (synth.speaking || synth.pending) {
          synth.cancel();
          canceledSynth = true;
        }
      } catch (e) {}
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.onplaying = null;
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (e) {}
      activeAudio = null;
    }
    if (audioStallTimer) {
      clearTimeout(audioStallTimer);
      audioStallTimer = null;
    }
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
    if (speechWatchdogTimer) {
      clearTimeout(speechWatchdogTimer);
      speechWatchdogTimer = null;
    }
    activeUtterances = [];
    window.astroIsSpeaking = false;
    resetAllSpeakButtons();
    return canceledSynth;
  };

  if (ttsBtn) {
    ttsBtn.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;
      localStorage.setItem(VOICE_PREF_KEY, String(voiceEnabled));
      if (!voiceEnabled) {
        stopAllSpeech();
      }
      updateButton();
    });
  }
  updateButton();

  const loadVoices = () => {
    if (synth) {
      try {
        availableVoices = synth.getVoices() || [];
      } catch (e) {
        availableVoices = [];
      }
    }
  };

  if (synth) {
    synth.addEventListener?.("voiceschanged", loadVoices);
    loadVoices();
  }

  // Detect whether text is primarily Arabic, French, or English
  const detectLanguage = (text) => {
    if (!text) return "ar";
    const arabicMatches = (text.match(/[\u0600-\u06ff]/gu) || []).length;
    const frenchMatches = (text.match(/[éèêëàâôûùçîïœæÉÈÊËÀÂÔÛÙÇÎÏ]/gu) || []).length * 2 + 
      (text.match(/\b(le|la|les|un|une|des|du|de|d'|l'|est|sont|et|en|que|qui|dans|pour|avec|sur|ce|cette|ces|nous|vous|ils|elles|étoile|planète|soleil|lune|espace|univers|galaxie|trou|noir|merci|bonjour|pourquoi|comment)\b/gi) || []).length;
    const englishMatches = (text.match(/\b(the|is|are|was|were|and|in|on|at|to|for|with|of|that|this|these|those|planet|star|sun|moon|space|universe|galaxy|black|hole|orbit|gravity|solar|system|hello|thanks|why|how|what)\b/gi) || []).length;

    if (arabicMatches > 0 && arabicMatches >= frenchMatches && arabicMatches >= englishMatches) {
      return "ar";
    }
    if (arabicMatches > 2) {
      return "ar";
    }
    if (frenchMatches > englishMatches) {
      return "fr";
    }
    if (englishMatches > frenchMatches) {
      return "en";
    }
    return /[\u0600-\u06ff]/u.test(text) ? "ar" : (/[a-zA-Z]/.test(text) ? "en" : "ar");
  };

  const isFemaleVoice = (v) => {
    const text = ((v.name || "") + " " + (v.voiceURI || "")).toLowerCase();
    return /female|woman|laila|salma|hoda|fatima|zariyah|zeina|mariam|amina|sarah|denise|julie|brigitte|hortense|celine|jenny|aria|zira|sonia|eva|susan|hazel|samantha|victoria|kendra/i.test(text);
  };

  const isMaleVoice = (v) => {
    const text = ((v.name || "") + " " + (v.voiceURI || "")).toLowerCase();
    return /male|man|hamed|shakir|tarik|naayf|maged|bilal|omar|ali|henri|paul|claude|maurice|jerome|thomas|nicolas|guy|christopher|david|mark|george|brian|ryan|richard|alex|fred|ismael|hamdan/i.test(text);
  };

  // Find strictly MALE voice per language first; gracefully fall back to deeper matching-lang voice only if none exist
  const getBestVoice = (lang) => {
    loadVoices();
    if (!availableVoices || availableVoices.length === 0) return null;

    const prefix = lang === "fr" ? "fr" : (lang === "en" ? "en" : "ar");
    const langVoices = availableVoices.filter((v) => {
      const l = (v.lang || "").toLowerCase().replace(/_/g, "-");
      return l.startsWith(prefix) || l.includes(`-${prefix}`);
    });
    if (!langVoices.length) return null;

    const mobile = isMobileBrowser();
    const localPool = mobile ? langVoices.filter((v) => v.localService) : [];
    const pool = localPool.length ? localPool : langVoices;

    const naturalMale = pool.find((v) => {
      const n = (v.name || "").toLowerCase();
      return (n.includes("natural") || n.includes("online") || n.includes("christopher") || n.includes("guy")) && isMaleVoice(v) && !isFemaleVoice(v);
    });
    if (naturalMale) return naturalMale;

    const male = pool.find((v) => isMaleVoice(v) && !isFemaleVoice(v));
    if (male) return male;

    const neutral = pool.find((v) => !isFemaleVoice(v));
    return neutral || pool[0] || null;
  };

  // Detect true Neural/Online male voices built into browsers like Microsoft Edge (e.g. Hamed Online Natural)
  const getNaturalMaleNeuralVoice = (lang) => {
    loadVoices();
    if (!availableVoices || availableVoices.length === 0) return null;
    const prefix = lang === "fr" ? "fr" : (lang === "en" ? "en" : "ar");
    const langVoices = availableVoices.filter((v) => {
      const l = (v.lang || "").toLowerCase().replace(/_/g, "-");
      return l.startsWith(prefix) || l.includes(`-${prefix}`);
    });
    return langVoices.find((v) => {
      const text = ((v.name || "") + " " + (v.voiceURI || "")).toLowerCase();
      return /(natural|online|neural|hamed|henri|christopher|guy|shakir|ismael)/i.test(text) && isMaleVoice(v) && !isFemaleVoice(v);
    }) || null;
  };

  // Splits complete text into natural, digestible narrative sentences
  const splitForSpeech = (text) => {
    if (!text) return [];
    const rawSentences = text.match(/[^.!?؟。؛;\n\r]+[.!?؟。؛;\n\r]*/gu) || [text];

    return rawSentences.flatMap((sentence) => {
      const trimmed = sentence.trim();
      if (!trimmed) return [];
      if (trimmed.length <= 160) return [trimmed];

      // Break long sentences on natural breath pauses (commas, colons)
      const commaParts = trimmed.split(/([،,:]+)/u);
      const subChunks = [];
      let current = "";

      for (const part of commaParts) {
        if (!part) continue;
        if ((current + part).length > 160) {
          if (current.trim()) subChunks.push(current.trim());
          current = part;
        } else {
          current += part;
        }
      }
      if (current.trim()) subChunks.push(current.trim());

      return subChunks.flatMap((chunk) => {
        if (chunk.length <= 160) return [chunk];
        const words = chunk.split(/\s+/u);
        const wordChunks = [];
        let curr = "";
        words.forEach((w) => {
          if (curr && `${curr} ${w}`.length > 160) {
            wordChunks.push(curr.trim());
            curr = w;
          } else {
            curr = curr ? `${curr} ${w}` : w;
          }
        });
        if (curr.trim()) wordChunks.push(curr.trim());
        return wordChunks;
      });
    });
  };

  // Clean and transform text to sound like a smooth documentary narration
  const normalizeForDocumentary = (text, lang) => {
    let clean = text
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, "")
      .replace(/[*_~`#|>•✧—–]/g, " ")
      .replace(/\[\s*\]/g, "");

    if (lang === "ar") {
      clean = clean
        .replace(/أكرم\s*أولاد\s*داو+د/giu, "أَكْرَمْ أَوْلَادْ دَاوُود")
        .replace(/أولاد\s*داو+د/giu, "أَوْلَادْ دَاوُود")
        .replace(/astronomy[\s_-]*dz[\s_-]*ai/gi, "آسْتَرُونُومِي دِيزَاد إيه آي")
        .replace(/astronomy[\s_-]*dz/gi, "آسْتَرُونُومِي دِيزَاد")
        .replace(/\bDZ\b/gi, "دِيزَاد")
        .replace(/\bNASA\b/g, "وكالة ناسا")
        .replace(/\bJWST\b/g, "تلسكوب جيمس ويب")
        .replace(/\bISS\b/g, "محطة الفضاء الدولية")
        .replace(/(\d+)\s*(?:كم\/ث|km\/s)\b/gi, "$1 كيلومتر في الثانية")
        .replace(/(\d+)\s*(?:كم|km)\b/gi, "$1 كيلومتر")
        .replace(/(\d+)\s*(?:AU|وحدة فلكية)\b/gi, "$1 وحدة فلكية")
        .replace(/(\d+)\s*(?:ly|سنة ضوئية)\b/gi, "$1 سنة ضوئية")
        .replace(/(?:^|\n)\s*1[\.\)]\s*/g, " أولاً، ")
        .replace(/(?:^|\n)\s*2[\.\)]\s*/g, " ثانياً، ")
        .replace(/(?:^|\n)\s*3[\.\)]\s*/g, " ثالثاً، ")
        .replace(/(?:^|\n)\s*4[\.\)]\s*/g, " رابعاً، ")
        .replace(/(?:^|\n)\s*5[\.\)]\s*/g, " خامساً، ")
        .replace(/(?:^|\n)\s*[-*•]\s*/g, "، ");
    } else if (lang === "en") {
      clean = clean
        .replace(/أكرم\s*أولاد\s*داو+د/giu, "Akram Ouled Daoud")
        .replace(/astronomy[\s_-]*dz[\s_-]*ai/gi, "Astronomy Dezad AI")
        .replace(/astronomy[\s_-]*dz/gi, "Astronomy Dezad")
        .replace(/\bDZ\b/gi, "Dezad")
        .replace(/(?:^|\n)\s*1[\.\)]\s*/g, " First, ")
        .replace(/(?:^|\n)\s*2[\.\)]\s*/g, " Second, ")
        .replace(/(?:^|\n)\s*3[\.\)]\s*/g, " Third, ");
    } else if (lang === "fr") {
      clean = clean
        .replace(/أكرم\s*أولاد\s*داو+د/giu, "Akram Ouled Daoud")
        .replace(/astronomy[\s_-]*dz[\s_-]*ai/gi, "Astronomy Dezad IA")
        .replace(/astronomy[\s_-]*dz/gi, "Astronomy Dezad")
        .replace(/\bDZ\b/gi, "Dezad")
        .replace(/(?:^|\n)\s*1[\.\)]\s*/g, " Premièrement, ")
        .replace(/(?:^|\n)\s*2[\.\)]\s*/g, " Deuxièmement, ")
        .replace(/(?:^|\n)\s*3[\.\)]\s*/g, " Troisièmement, ");
    }

    return clean.replace(/\s+/g, " ").trim();
  };

  const buildPublicTtsUrl = (text, lang) => {
    const tl = lang === "fr" ? "fr" : (lang === "en" ? "en" : "ar");
    const safeText = String(text || "").trim().slice(0, 180);
    return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${encodeURIComponent(safeText)}`;
  };

  const isPublicTtsUrl = (url = "") => String(url).includes("translate.google.com/translate_tts");

  const buildAudioUrlForBase = (text, lang, baseUrl = "") => {
    const tl = lang === "fr" ? "fr" : (lang === "en" ? "en" : "ar");
    const customMul = Number(window.ADZSettings?.load?.()?.narratorRate || 1);
    const basePct = tl === "ar" ? 5 : 2;
    const totalPct = Math.max(-25, Math.min(35, Math.round((customMul - 1) * 100) + basePct));
    const rate = `${totalPct >= 0 ? "+" : ""}${totalPct}%`;
    const pitch = "+0Hz";
    const qs = `tl=${tl}&rate=${encodeURIComponent(rate)}&pitch=${encodeURIComponent(pitch)}&q=${encodeURIComponent(text)}`;
    if (baseUrl) return `${baseUrl}/api/tts?${qs}`;
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return `/api/tts?${qs}`;
    }
    return `http://127.0.0.1:5500/api/tts?${qs}`;
  };

  const buildAudioUrl = (text, lang) => {
    if (ttsBackendUnavailable) {
      return buildPublicTtsUrl(text, lang);
    }
    const externalBase = resolveExternalTtsBase();
    if (externalBase && !isPrivateOrLocalHost()) {
      return buildAudioUrlForBase(text, lang, externalBase);
    }
    return buildAudioUrlForBase(text, lang);
  };

  // High-performance streaming audio player using a single unlocked Audio element for mobile
  const playChunksWithAudio = (chunks, lang, run, onComplete) => {
    let index = 0;
    const preloadedUrls = new Map();

    const preloadChunk = (i) => {
      if (i >= chunks.length || preloadedUrls.has(i)) return;
      try {
        const url = buildAudioUrl(chunks[i], lang);
        const pre = new Audio();
        pre.preload = "auto";
        pre.src = url;
        preloadedUrls.set(i, url);
      } catch (e) {}
    };

    const playNext = () => {
      if (audioStallTimer) {
        clearTimeout(audioStallTimer);
        audioStallTimer = null;
      }
      if (run !== speechRun || !voiceEnabled || index >= chunks.length) {
        stopAllSpeech();
        if (onComplete) onComplete();
        return;
      }

      const currIndex = index;
      const currentChunkText = chunks[currIndex];
      index++;

      preloadChunk(index);
      preloadChunk(index + 1);

      if (window.astroVoiceConversationEngine?.onSpeakingChunk) {
        window.astroVoiceConversationEngine.onSpeakingChunk(currentChunkText);
      }

      const primaryUrl = preloadedUrls.get(currIndex) || buildAudioUrl(currentChunkText, lang);
      preloadedUrls.delete(currIndex);

      const startAudioPlayback = (urlToPlay, allowPublicRetry = true) => {
        if (run !== speechRun || !voiceEnabled) return;
        const audio = getSharedAudio();
        activeAudio = audio;

        let settled = false;
        const clearAudioHandlers = () => {
          audio.onended = null;
          audio.onerror = null;
          audio.onplaying = null;
          if (audioStallTimer) {
            clearTimeout(audioStallTimer);
            audioStallTimer = null;
          }
        };

        const fallbackToSynthOrSkip = () => {
          if (synth) {
            speakWithSynthesis(chunks.slice(currIndex), lang, run, onComplete, isMobileBrowser() ? 80 : 0);
          } else if (run === speechRun) {
            playNext();
          }
        };

        audio.onplaying = () => {
          audioElUnlocked = true;
          if (audioStallTimer) clearTimeout(audioStallTimer);
          audioStallTimer = setTimeout(() => {
            if (run === speechRun && !settled) {
              settled = true;
              clearAudioHandlers();
              playNext();
            }
          }, 26000);
        };

        audio.onended = () => {
          if (settled) return;
          settled = true;
          clearAudioHandlers();
          if (run === speechRun) playNext();
        };

        audio.onerror = () => {
          if (settled) return;
          settled = true;
          clearAudioHandlers();
          if (run !== speechRun) return;

          if (!isPublicTtsUrl(urlToPlay)) {
            if (urlToPlay.includes(":5500/") && isPrivateOrLocalHost()) {
              startAudioPlayback(urlToPlay.replace(":5500/", ":8000/"), true);
              return;
            }
            const externalBase = resolveExternalTtsBase();
            if (externalBase && !urlToPlay.startsWith(externalBase)) {
              startAudioPlayback(buildAudioUrlForBase(currentChunkText, lang, externalBase), true);
              return;
            }
            ttsBackendUnavailable = true;
            if (allowPublicRetry) {
              startAudioPlayback(buildPublicTtsUrl(currentChunkText, lang), false);
              return;
            }
          }
          fallbackToSynthOrSkip();
        };

        audioStallTimer = setTimeout(() => {
          if (run === speechRun && !settled) {
            settled = true;
            clearAudioHandlers();
            fallbackToSynthOrSkip();
          }
        }, 9000);

        audio.src = urlToPlay;
        const promise = audio.play();
        if (promise !== undefined) {
          promise.catch((err) => {
            if (settled) return;
            if (run !== speechRun) {
              settled = true;
              clearAudioHandlers();
              return;
            }
            if (err?.name === "AbortError") {
              setTimeout(() => {
                if (settled || run !== speechRun || !voiceEnabled) return;
                const retry = audio.play();
                if (retry && typeof retry.catch === "function") {
                  retry.catch((err2) => {
                    if (settled || run !== speechRun) return;
                    settled = true;
                    clearAudioHandlers();
                    console.warn("Audio play prevented or interrupted:", err2);
                    fallbackToSynthOrSkip();
                  });
                }
              }, 60);
              return;
            }
            settled = true;
            clearAudioHandlers();
            console.warn("Audio play prevented or interrupted:", err);
            fallbackToSynthOrSkip();
          });
        }
      };

      startAudioPlayback(primaryUrl, !isPublicTtsUrl(primaryUrl));
    };

    window.astroIsSpeaking = true;
    preloadChunk(0);
    preloadChunk(1);
    playNext();
  };

  // SpeechSynthesis Utterance Player with Mobile-Safe Audio Handoff & Watchdog
  const speakWithSynthesis = (chunks, lang, run, onComplete, delayMs = 0) => {
    if (!synth) {
      stopAllSpeech();
      if (onComplete) onComplete();
      return;
    }

    let index = 0;
    const preferredVoice = getBestVoice(lang);
    const fallbackLangs = lang === "fr"
      ? ["fr-FR", "fr"]
      : (lang === "en" ? ["en-US", "en"] : ["ar-SA", "ar-EG", "ar"]);
    const mobile = isMobileBrowser();
    let anyChunkStarted = false;
    let lastErrorReason = "";

    if (keepAliveTimer) clearInterval(keepAliveTimer);
    if (!mobile) {
      keepAliveTimer = setInterval(() => {
        if (run !== speechRun || !synth.speaking) {
          clearInterval(keepAliveTimer);
          keepAliveTimer = null;
          return;
        }
        try {
          synth.pause();
          synth.resume();
        } catch (e) {}
      }, 10000);
    }

    const speakAttempt = (currentChunkText, useVoiceObj, langAttemptIdx) => {
      if (speechWatchdogTimer) {
        clearTimeout(speechWatchdogTimer);
        speechWatchdogTimer = null;
      }
      if (run !== speechRun || !voiceEnabled) {
        stopAllSpeech();
        if (onComplete) onComplete();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(currentChunkText);
      activeUtterances.push(utterance);

      if (useVoiceObj && preferredVoice) {
        utterance.voice = preferredVoice;
        utterance.lang = preferredVoice.lang || fallbackLangs[0];
      } else {
        utterance.lang = fallbackLangs[Math.min(langAttemptIdx, fallbackLangs.length - 1)] || "ar-SA";
      }

      utterance.rate = 1.0;
      utterance.pitch = mobile ? 1.0 : ((useVoiceObj && preferredVoice && isMaleVoice(preferredVoice)) ? 0.95 : 0.88);

      let settled = false;
      let chunkStarted = false;

      const finishChunk = () => {
        if (settled) return;
        settled = true;
        if (speechWatchdogTimer) {
          clearTimeout(speechWatchdogTimer);
          speechWatchdogTimer = null;
        }
        if (run === speechRun) speakNext();
      };

      utterance.onstart = () => {
        chunkStarted = true;
        anyChunkStarted = true;
        if (speechWatchdogTimer) {
          clearTimeout(speechWatchdogTimer);
          const readWatchMs = Math.max(6000, Math.min(26000, currentChunkText.length * 140 + 3000));
          speechWatchdogTimer = setTimeout(() => {
            if (run === speechRun && !settled) finishChunk();
          }, readWatchMs);
        }
      };

      utterance.onend = finishChunk;

      utterance.onerror = (err) => {
        lastErrorReason = err?.error || "synthesis-error";
        console.warn("Speech synthesis error:", lastErrorReason, "voice:", Boolean(useVoiceObj));
        if (settled || run !== speechRun) return;

        // If custom voice failed, retry once with default system voice
        if (useVoiceObj && preferredVoice) {
          settled = true;
          speakAttempt(currentChunkText, false, 0);
          return;
        }
        // Try next locale tag before giving up on chunk
        if (langAttemptIdx + 1 < fallbackLangs.length && (lastErrorReason === "language-unavailable" || lastErrorReason === "voice-unavailable")) {
          settled = true;
          speakAttempt(currentChunkText, false, langAttemptIdx + 1);
          return;
        }
        finishChunk();
      };

      // Quick stall detector on first chunk if Android TTS never even starts speaking
      const initialWaitMs = !anyChunkStarted ? 3800 : Math.max(5500, Math.min(22000, currentChunkText.length * 145 + 2500));
      speechWatchdogTimer = setTimeout(() => {
        if (run !== speechRun || settled) return;
        if (!chunkStarted && !synth.speaking && !synth.pending) {
          if (useVoiceObj && preferredVoice) {
            settled = true;
            speakAttempt(currentChunkText, false, 0);
            return;
          }
          if (!anyChunkStarted) {
            lastErrorReason = lastErrorReason || "mobile-tts-silent";
            stopAllSpeech();
            window.astroVoiceConversationEngine?.onTtsSilentFallback?.(lastErrorReason);
            if (onComplete) onComplete();
            return;
          }
        }
        finishChunk();
      }, initialWaitMs);

      try {
        if (synth.paused) synth.resume();
        synth.speak(utterance);
      } catch (e) {
        console.warn("Speech synthesis speak exception:", e);
        lastErrorReason = e?.message || "speak-exception";
        finishChunk();
      }
    };

    const speakNext = () => {
      if (speechWatchdogTimer) {
        clearTimeout(speechWatchdogTimer);
        speechWatchdogTimer = null;
      }
      if (run !== speechRun || !voiceEnabled || index >= chunks.length) {
        const hadAudio = anyChunkStarted;
        stopAllSpeech();
        if (!hadAudio && lastErrorReason) {
          window.astroVoiceConversationEngine?.onTtsSilentFallback?.(lastErrorReason);
        }
        if (onComplete) onComplete();
        return;
      }

      const currentChunkText = chunks[index];
      index++;

      if (window.astroVoiceConversationEngine?.onSpeakingChunk) {
        window.astroVoiceConversationEngine.onSpeakingChunk(currentChunkText);
      }

      speakAttempt(currentChunkText, Boolean(preferredVoice), 0);
    };

    window.astroIsSpeaking = true;
    if (delayMs > 0) {
      setTimeout(() => {
        if (run === speechRun && voiceEnabled) speakNext();
      }, delayMs);
    } else {
      speakNext();
    }
  };

  // Unlock HTMLAudioElement + SpeechSynthesis safely inside a mobile tap/click handler
  window.astroUnlockSpeech = (forceEnable = false) => {
    if (forceEnable && !voiceEnabled) {
      voiceEnabled = true;
      localStorage.setItem(VOICE_PREF_KEY, "true");
      updateButton();
    }
    if (!audioElUnlocked && !unlockPending && !window.astroIsSpeaking) {
      try {
        unlockPending = true;
        const audio = getSharedAudio();
        audio.src = SILENT_WAV_URI;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            unlockPending = false;
            audioElUnlocked = true;
            if (!window.astroIsSpeaking && audio.src === SILENT_WAV_URI) {
              try { audio.pause(); } catch {}
            }
          }).catch(() => {
            unlockPending = false;
          });
        } else {
          unlockPending = false;
          audioElUnlocked = true;
        }
      } catch (e) {
        unlockPending = false;
      }
    }
    if (!synth) return audioElUnlocked;
    loadVoices();
    try {
      if (synth.paused) synth.resume();
      const ua = navigator.userAgent || "";
      if (/iPhone|iPad|iPod/i.test(ua) && !speechUnlocked) {
        const primer = new SpeechSynthesisUtterance("");
        primer.volume = 0;
        primer.rate = 1;
        synth.speak(primer);
      }
      speechUnlocked = true;
    } catch (e) {}
    return true;
  };

  // Expose global function to speak full content
  window.astroSpeak = (content, onComplete = null) => {
    if (!voiceEnabled || !content) {
      if (onComplete) onComplete();
      return;
    }

    let speechRoot;
    if (typeof content === "string") {
      const template = document.createElement("template");
      template.innerHTML = content;
      speechRoot = template.content;
    } else if (content.cloneNode) {
      speechRoot = content.cloneNode(true);
    } else {
      if (onComplete) onComplete();
      return;
    }

    // Strip ONLY non-spoken UI elements
    speechRoot.querySelectorAll?.(
      ".assistant-card-header, .assistant-card-icon, .assistant-card-type, .assistant-card-suggestions, " +
      ".assistant-card-sources, .assistant-card-citations, .sources, .source-list, .citations, .references, " +
      ".citation, .source-link, .msg-actions, .action-buttons, [data-source], [data-speech-ignore], " +
      "button, script, style, sup, svg"
    ).forEach(el => el.remove());

    stopAllSpeech();

    const rawText = (speechRoot.textContent || speechRoot.innerText || "").trim();
    if (!rawText) {
      if (onComplete) onComplete();
      return;
    }

    const detectedLang = detectLanguage(rawText);
    const cleanText = normalizeForDocumentary(rawText, detectedLang);

    if (!cleanText) {
      if (onComplete) onComplete();
      return;
    }

    const chunks = splitForSpeech(cleanText);
    const run = ++speechRun;

    if (chunks.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    // 1. If local/Vercel/Render neural /api/tts backend is active -> play Edge HamedNeural MP3
    // 2. Else if browser natively provides a Neural Male voice (e.g. Microsoft Edge Hamed Online Natural) -> use it
    // 3. Else use public MP3 fallback (translate_tts) with SpeechSynthesis offline fallback
    if (!hasNeuralTtsBackend() && synth && getNaturalMaleNeuralVoice(detectedLang)) {
      speakWithSynthesis(chunks, detectedLang, run, onComplete, isMobileBrowser() ? 60 : 0);
      return;
    }

    playChunksWithAudio(chunks, detectedLang, run, onComplete);
  };

  // Incremental Live-Stream Speech Queue for instant low-latency Voice Mode
  let streamQueue = null;

  window.astroSpeakQueueStart = (preferredLang = "ar") => {
    stopAllSpeech();
    if (!voiceEnabled) return;
    const run = ++speechRun;
    streamQueue = {
      run,
      lang: preferredLang,
      chunks: [],
      preloaded: new Map(),
      playing: false,
      ended: false,
      onComplete: null
    };
    window.astroIsSpeaking = true;
  };

  const pumpStreamQueue = () => {
    const q = streamQueue;
    if (!q || q.run !== speechRun || !voiceEnabled) return;
    if (q.playing) return;

    if (q.chunks.length === 0) {
      if (q.ended) {
        const done = q.onComplete;
        streamQueue = null;
        stopAllSpeech();
        if (typeof done === "function") done();
      }
      return;
    }

    q.playing = true;
    const nextItem = q.chunks.shift();
    const detectedLang = detectLanguage(nextItem) || q.lang;
    const normalized = normalizeForDocumentary(nextItem, detectedLang);
    if (!normalized) {
      q.playing = false;
      pumpStreamQueue();
      return;
    }

    if (window.astroVoiceConversationEngine?.onSpeakingChunk) {
      window.astroVoiceConversationEngine.onSpeakingChunk(normalized);
    }

    if (!hasNeuralTtsBackend() && synth && getNaturalMaleNeuralVoice(detectedLang)) {
      speakWithSynthesis([normalized], detectedLang, q.run, () => {
        if (!streamQueue || q.run !== speechRun) return;
        q.playing = false;
        pumpStreamQueue();
      });
      return;
    }

    const startStreamPlayback = (urlToPlay, allowPublicRetry = true) => {
      if (!streamQueue || q.run !== speechRun) return;
      const audio = getSharedAudio();
      activeAudio = audio;

      let settled = false;
      const clearHandlers = () => {
        audio.onended = null;
        audio.onerror = null;
        audio.onplaying = null;
        if (audioStallTimer) {
          clearTimeout(audioStallTimer);
          audioStallTimer = null;
        }
      };

      const advance = () => {
        if (!streamQueue || q.run !== speechRun) return;
        q.playing = false;
        pumpStreamQueue();
      };

      const fallbackToSynth = () => {
        if (!streamQueue || q.run !== speechRun) return;
        if (synth) {
          speakWithSynthesis([normalized], detectedLang, q.run, advance);
        } else {
          advance();
        }
      };

      audio.onplaying = () => {
        audioElUnlocked = true;
        if (audioStallTimer) clearTimeout(audioStallTimer);
        audioStallTimer = setTimeout(() => {
          if (streamQueue && q.run === speechRun && !settled) {
            settled = true;
            clearHandlers();
            advance();
          }
        }, 26000);
      };

      audio.onended = () => {
        if (settled) return;
        settled = true;
        clearHandlers();
        advance();
      };

      audio.onerror = () => {
        if (settled) return;
        settled = true;
        clearHandlers();
        if (!streamQueue || q.run !== speechRun) return;
        if (!isPublicTtsUrl(urlToPlay)) {
          const externalBase = resolveExternalTtsBase();
          if (externalBase && !urlToPlay.startsWith(externalBase)) {
            startStreamPlayback(buildAudioUrlForBase(normalized, detectedLang, externalBase), true);
            return;
          }
          ttsBackendUnavailable = true;
          if (allowPublicRetry) {
            startStreamPlayback(buildPublicTtsUrl(normalized, detectedLang), false);
            return;
          }
        }
        fallbackToSynth();
      };

      audioStallTimer = setTimeout(() => {
        if (streamQueue && q.run === speechRun && !settled) {
          settled = true;
          clearHandlers();
          fallbackToSynth();
        }
      }, 9000);

      audio.src = urlToPlay;
      const p = audio.play();
      if (p !== undefined) {
        p.catch((err) => {
          if (settled) return;
          if (!streamQueue || q.run !== speechRun) {
            settled = true;
            clearHandlers();
            return;
          }
          if (err?.name === "AbortError") {
            setTimeout(() => {
              if (settled || !streamQueue || q.run !== speechRun) return;
              const retry = audio.play();
              if (retry && typeof retry.catch === "function") {
                retry.catch(() => {
                  if (settled || !streamQueue || q.run !== speechRun) return;
                  settled = true;
                  clearHandlers();
                  fallbackToSynth();
                });
              }
            }, 60);
            return;
          }
          settled = true;
          clearHandlers();
          fallbackToSynth();
        });
      }
    };

    const nextUrl = q.preloaded.get(nextItem) || buildAudioUrl(normalized, detectedLang);
    q.preloaded.delete(nextItem);

    // Preload next queued sentence into browser cache
    if (q.chunks.length > 0 && !q.preloaded.has(q.chunks[0])) {
      try {
        const peekNorm = normalizeForDocumentary(q.chunks[0], detectedLang);
        if (peekNorm) {
          const preUrl = buildAudioUrl(peekNorm, detectedLang);
          const pre = new Audio(preUrl);
          pre.preload = "auto";
          q.preloaded.set(q.chunks[0], preUrl);
        }
      } catch {}
    }

    startStreamPlayback(nextUrl, !isPublicTtsUrl(nextUrl));
  };

  window.astroSpeakQueuePush = (sentenceText) => {
    if (!streamQueue || !voiceEnabled || !sentenceText) return;
    const subChunks = splitForSpeech(sentenceText);
    if (!subChunks.length) return;
    subChunks.forEach((c) => {
      if (c.trim()) streamQueue.chunks.push(c.trim());
    });
    pumpStreamQueue();
  };

  window.astroSpeakQueueFinish = (onComplete = null) => {
    if (!streamQueue) {
      if (typeof onComplete === "function") onComplete();
      return;
    }
    streamQueue.ended = true;
    streamQueue.onComplete = onComplete;
    pumpStreamQueue();
  };

  window.astroStopSpeaking = () => {
    streamQueue = null;
    stopAllSpeech();
  };
})();
