// Advanced Speech to Text Engine for Astronomy DZ Bot
// Uses Web Speech API (SpeechRecognition) + Web Audio chimes + dynamic language detection

(() => {
  const micBtn = document.getElementById("micBtn");
  const userInput = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");
  
  if (!micBtn || !userInput) return;

  // Web Audio synthesizer for futuristic feedback chimes
  let audioCtx = null;
  const playChime = (type = "start") => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (type === "start") {
        // Uplifting space chime
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.3);
      } else {
        // Soft closing chime
        osc.frequency.setValueAtTime(780, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch (e) {
      // Audio cue is optional, proceed silently
    }
  };

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    micBtn.title = "الإملاء الصوتي مدعوم في متصفحات Chrome و Edge و Safari";
    micBtn.addEventListener("click", () => {
      alert("ميزة التحدث الصوتي تتطلب متصفحاً يدعم تقنية Web Speech API (مثل Google Chrome أو Microsoft Edge أو Safari).");
    });
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.interimResults = true;
  recognition.continuous = false;

  let isListening = false;
  let originalPlaceholder = userInput.placeholder;
  let inputPrefix = "";
  let reviewSendTimer = null;
  let localeFallbackIndex = 0;

  const getLocaleChain = () => {
    const docLang = document.documentElement.lang || "ar";
    if (docLang.startsWith("en")) return ["en-US", "en-GB", "en"];
    if (docLang.startsWith("fr")) return ["fr-FR", "fr"];
    return ["ar-DZ", "ar-SA", "ar-EG", "ar"];
  };

  const cancelReviewSend = () => {
    if (reviewSendTimer) {
      clearTimeout(reviewSendTimer);
      reviewSendTimer = null;
    }
  };

  userInput.addEventListener("input", cancelReviewSend);

  const getActiveLang = () => {
    const docLang = document.documentElement.lang || "ar";
    if (docLang.startsWith("en")) return "en-US";
    if (docLang.startsWith("fr")) return "fr-FR";
    return "ar-DZ";
  };

  const getStatusBanner = () => {
    let banner = document.getElementById("micStatusBanner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "micStatusBanner";
      banner.className = "mic-status-banner";
      banner.innerHTML = `
        <div class="mic-wave-container">
          <span class="mic-wave-bar"></span>
          <span class="mic-wave-bar"></span>
          <span class="mic-wave-bar"></span>
          <span class="mic-wave-bar"></span>
        </div>
        <span id="micStatusText">جاري الاستماع... تحدث الآن</span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button type="button" id="micEditBtn" class="mic-cancel-btn" style="display:none;" title="تعديل النص قبل الإرسال">✏️ تعديل</button>
          <button type="button" id="micCancelBtn" class="mic-cancel-btn" title="إلغاء">✕</button>
        </div>
      `;
      // Insert right above the input container
      const inputWrap = micBtn.closest(".input");
      if (inputWrap && inputWrap.parentNode) {
        inputWrap.parentNode.insertBefore(banner, inputWrap);
      }
      const editBtn = banner.querySelector("#micEditBtn");
      if (editBtn) {
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          cancelReviewSend();
          hideBanner();
          userInput.focus();
        });
      }
      const cancelBtn = banner.querySelector("#micCancelBtn");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          cancelReviewSend();
          stopListening(false);
        });
      }
    }
    return banner;
  };

  const showBanner = (text) => {
    const banner = getStatusBanner();
    if (banner) {
      const statusText = banner.querySelector("#micStatusText");
      if (statusText) statusText.textContent = text;
      banner.style.display = "flex";
      banner.classList.add("visible");
    }
  };

  const hideBanner = () => {
    const banner = document.getElementById("micStatusBanner");
    if (banner) {
      banner.classList.remove("visible");
      banner.style.display = "none";
    }
  };

  recognition.onstart = () => {
    isListening = true;
    playChime("start");
    micBtn.classList.add("listening");
    micBtn.setAttribute("aria-pressed", "true");
    
    const activeLang = getActiveLang();
    const listenPrompt = activeLang.startsWith("ar") 
      ? "🎙️ جاري الاستماع الفلكي... تحدث الآن"
      : "🎙️ Listening... Speak your astronomy question now";

    userInput.placeholder = listenPrompt;
    showBanner(listenPrompt);
  };

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const transcriptPiece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcriptPiece;
      } else {
        interimTranscript += transcriptPiece;
      }
    }

    const currentText = (finalTranscript || interimTranscript).trim();
    if (currentText) {
      userInput.value = inputPrefix ? `${inputPrefix} ${currentText}` : currentText;
      const banner = document.getElementById("micStatusBanner");
      const statusText = banner?.querySelector("#micStatusText");
      if (statusText) statusText.textContent = `🗣️ "${currentText}"`;
    }
  };

  recognition.onerror = (event) => {
    console.warn("Speech recognition notice:", event.error);
    if (event.error === "language-not-supported") {
      const chain = getLocaleChain();
      if (localeFallbackIndex + 1 < chain.length) {
        localeFallbackIndex += 1;
        stopListening(true);
        setTimeout(() => {
          try {
            recognition.lang = chain[localeFallbackIndex];
            recognition.start();
          } catch (e) {}
        }, 200);
        return;
      }
    }
    if (event.error === "not-allowed") {
      alert("⚠️ تم حظر إذن الميكروفون. يرجى السماح للمتصفح باستخدام الميكروفون لإجراء الإملاء الصوتي.");
    } else if (event.error === "service-not-allowed") {
      alert("⚠️ التعرف الصوتي غير متاح في هذا المتصفح. افتح الرابط في Google Chrome على أندرويد أو Safari على آيفون.");
    }
    stopListening(false);
  };

  recognition.onend = () => {
    playChime("stop");
    const spokenText = userInput.value.trim();
    stopListening(true);

    // Give a brief 1.5s review window so user can click "تعديل" or type to edit before auto-sending
    if (spokenText.length > 1 && sendBtn) {
      const banner = getStatusBanner();
      const statusText = banner?.querySelector("#micStatusText");
      const editBtn = banner?.querySelector("#micEditBtn");
      const activeLang = getActiveLang();
      if (editBtn) editBtn.style.display = "inline-block";
      if (statusText) {
        statusText.textContent = activeLang.startsWith("ar")
          ? `✅ "${spokenText}" — سيتم الإرسال خلال لحظة...`
          : `✅ "${spokenText}" — Sending shortly...`;
      }
      showBanner(statusText?.textContent || spokenText);
      cancelReviewSend();
      reviewSendTimer = setTimeout(() => {
        reviewSendTimer = null;
        if (editBtn) editBtn.style.display = "none";
        hideBanner();
        if (userInput.value.trim().length > 1) sendBtn.click();
      }, 1500);
    }
  };

  const stopListening = (preserveInput = true) => {
    isListening = false;
    micBtn.classList.remove("listening");
    micBtn.setAttribute("aria-pressed", "false");
    userInput.placeholder = originalPlaceholder;
    if (!preserveInput) userInput.value = inputPrefix;
    hideBanner();
    try {
      recognition.stop();
    } catch (e) {}
  };

  micBtn.addEventListener("click", () => {
    if (isListening) {
      stopListening(true);
    } else {
      try {
        cancelReviewSend();
        inputPrefix = userInput.value.trim();
        const editBtn = document.getElementById("micEditBtn");
        if (editBtn) editBtn.style.display = "none";
        const chain = getLocaleChain();
        recognition.lang = chain[Math.min(localeFallbackIndex, chain.length - 1)] || getActiveLang();
        recognition.start();
      } catch (e) {
        console.error("Recognition start error:", e);
      }
    }
  });

  window.astroVoiceRecognizer = {
    start: () => { if (!isListening) micBtn.click(); },
    stop: () => { if (isListening) micBtn.click(); },
    isListening: () => isListening
  };
})();

