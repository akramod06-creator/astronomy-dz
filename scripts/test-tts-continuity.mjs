import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Test real continuity & zero-repetition of ai/text-to-speech.js under both Audio and SpeechSynthesis paths
function runTtsScenario({ useNeuralVoice = false, triggerAudioFailAfterStart = false, disableExternalTts = false } = {}) {
  const spokenTexts = [];
  const audioPlayedUrls = [];
  let audioPlayCount = 0;

  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = "ar-SA";
      this.rate = 1;
      this.pitch = 1;
      this.voice = null;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  class FakeAudio {
    constructor() {
      this._src = "";
      this.preload = "auto";
      this.currentTime = 0;
      this.onended = null;
      this.onerror = null;
      this.onplaying = null;
    }
    set src(v) { this._src = v; }
    get src() { return this._src; }
    removeAttribute(name) { if (name === "src") this._src = ""; }
    pause() {}
    play() {
      if (this._src.startsWith("data:audio/wav")) return Promise.resolve();
      audioPlayCount += 1;
      const url = this._src;
      audioPlayedUrls.push(url);
      setTimeout(() => {
        this.onplaying?.();
        setTimeout(() => {
          if (triggerAudioFailAfterStart && audioPlayCount === 1) {
            this.onerror?.();
          } else {
            this.onended?.();
          }
        }, 5);
      }, 5);
      return Promise.resolve();
    }
  }

  const voices = useNeuralVoice
    ? [{ name: "Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)", lang: "ar-SA", voiceURI: "HamedOnline", localService: false }]
    : [{ name: "Arabic System Voice", lang: "ar-SA", voiceURI: "ArabicSys", localService: true }];

  const synthMock = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => voices,
    addEventListener: () => {},
    resume: () => {},
    cancel: () => { synthMock.speaking = false; },
    speak: (utt) => {
      spokenTexts.push(utt.text);
      synthMock.speaking = true;
      setTimeout(() => {
        utt.onstart?.();
        setTimeout(() => {
          synthMock.speaking = false;
          utt.onend?.();
        }, 5);
      }, 5);
    }
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URLSearchParams,
    document: {
      documentElement: { lang: "ar" },
      getElementById: () => null,
      querySelectorAll: () => [],
      createElement: () => ({
        _html: "",
        set innerHTML(val) {
          this._html = String(val || "");
          this.content.textContent = this._html
            .replace(/<div[^>]*data-speech-ignore="true"[^>]*>[\s\S]*?<\/div>/gi, " ")
            .replace(/<div[^>]*class="assistant-card-fallback-badge"[^>]*>[\s\S]*?<\/div>/gi, " ")
            .replace(/<div[^>]*class="assistant-card-header"[^>]*>[\s\S]*?<\/div>/gi, " ")
            .replace(/<div[^>]*class="assistant-card-sources"[^>]*>[\s\S]*?<\/div>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        },
        get innerHTML() { return this._html; },
        content: {
          textContent: "",
          querySelectorAll: () => []
        }
      })
    },
    navigator: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    location: { protocol: "https:", hostname: "akramod06-creator.github.io", search: "" },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    ASTRO_PUBLIC_TTS_BASE: disableExternalTts ? "" : undefined,
    Audio: FakeAudio,
    SpeechSynthesisUtterance: FakeUtterance,
    ADZSettings: { load: () => ({ narratorRate: 1.0 }) },
    window: null
  };
  sandbox.window = sandbox;
  sandbox.window.speechSynthesis = synthMock;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.location = sandbox.location;

  const code = fs.readFileSync("ai/text-to-speech.js", "utf8");
  vm.runInNewContext(code, sandbox);

  return { sandbox, spokenTexts, audioPlayedUrls };
}

// Scenario 1: Stream queue with Neural voice MUST read ALL 3 lines sequentially and call onComplete once
{
  const { sandbox, spokenTexts } = runTtsScenario({ useNeuralVoice: true, disableExternalTts: true });
  let completed = 0;
  await new Promise((resolve) => {
    sandbox.window.astroSpeakQueueStart("ar");
    sandbox.window.astroSpeakQueuePush("كوكب المريخ هو الكوكب الرابع في المجموعة الشمسية.");
    sandbox.window.astroSpeakQueuePush("يتميز بلونه الأحمر بسبب أكسيد الحديد على سطحه.");
    sandbox.window.astroSpeakQueuePush("يضم أكبر بركان في النظام الشمسي وهو أوليمبوس مونس.");
    sandbox.window.astroSpeakQueueFinish(() => {
      completed += 1;
      resolve();
    });
  });
  assert.equal(completed, 1, "onComplete must fire once at end of all chunks");
  assert.equal(spokenTexts.length, 3, `Expected all 3 chunks spoken, got ${spokenTexts.length}: ${JSON.stringify(spokenTexts)}`);
  assert.equal(new Set(spokenTexts).size, 3, "No chunk should be repeated");
}

// Scenario 2: Audio chunk errors AFTER audible start MUST advance to remaining chunks, NOT repeat chunk 1
{
  const { sandbox, audioPlayedUrls, spokenTexts } = runTtsScenario({ useNeuralVoice: false, triggerAudioFailAfterStart: true });
  let completed = 0;
  await new Promise((resolve) => {
    sandbox.window.astroSpeakQueueStart("ar");
    sandbox.window.astroSpeakQueuePush("الجملة الأولى عن القمر.");
    sandbox.window.astroSpeakQueuePush("الجملة الثانية عن زحل.");
    sandbox.window.astroSpeakQueueFinish(() => {
      completed += 1;
      resolve();
    });
  });
  assert.equal(completed, 1);
  assert.equal(audioPlayedUrls.length, 2, "Both sentences must be attempted via audio");
  assert.equal(spokenTexts.length, 0, "Should NOT repeat chunk 1 in SpeechSynthesis after chunk 1 already started playing!");
}

// Scenario 3: Full astroSpeak(html) reads ALL 4 paragraphs/lines sequentially via Audio without dropping lines or repeating
{
  const { sandbox, audioPlayedUrls } = runTtsScenario({ useNeuralVoice: false });
  const html = `
    <div class="assistant-card-header">Astronomy DZ AI</div>
    <p>الشمس هي النجم المركزي في مجموعتنا الشمسية. وتبلغ حرارتها السطحية نحو خمسة آلاف وخمسمئة درجة مئوية.</p>
    <p>يتكون لبها من الهيدروجين والهيليوم حيث يحدث الاندماج النووي. ويمد هذا التفاعل كوكب الأرض بالضوء والحرارة.</p>
    <div class="assistant-card-sources">NASA</div>
  `;
  let completed = 0;
  await new Promise((resolve) => {
    sandbox.window.astroSpeak(html, () => {
      completed += 1;
      resolve();
    });
  });
  assert.equal(completed, 1, "astroSpeak must complete all chunks");
  assert.equal(audioPlayedUrls.length, 4, `Expected 4 audio chunks played, got ${audioPlayedUrls.length}`);
  assert.equal(new Set(audioPlayedUrls).size, 4, "No audio chunk URL should be repeated");
  const joined = audioPlayedUrls.map((u) => decodeURIComponent(u)).join(" ");
  assert(!joined.includes("NASA"), "Ignored sources section must not be spoken");
}

// Scenario 4: Interrupting active SpeechSynthesis with new astroSpeak cleanly reads all chunks of new answer
{
  const { sandbox, spokenTexts } = runTtsScenario({ useNeuralVoice: true, disableExternalTts: true });
  sandbox.window.astroSpeak("<p>جملة قديمة ستتوقف فوراً.</p>");
  await new Promise((resolve) => {
    sandbox.window.astroSpeak(
      "<p>الأولى عن المشتري. الثانية عن أقمار غاليليو. الثالثة عن البقعة الحمراء العظيمة.</p>",
      () => resolve()
    );
  });
  assert.equal(spokenTexts.length, 4, `Expected 1 interrupted start + 3 new chunks, got ${JSON.stringify(spokenTexts)}`);
  assert(spokenTexts.slice(1).every((t, i, arr) => arr.indexOf(t) === i), "New answer chunks must not repeat");
}

// Scenario 5: Gemini 503/404 cascade starts with gemini-flash-lite-latest & caches working model
{
  const { createAiIntegration } = await import("../ai/ai-integration.js");
  const calledModels = [];
  const origFetch = globalThis.fetch;
  const origLocalStorage = globalThis.localStorage;
  const origSessionStorage = globalThis.sessionStorage;
  const sStore = new Map();
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  globalThis.sessionStorage = {
    getItem: (k) => sStore.get(k) || null,
    setItem: (k, v) => sStore.set(k, String(v)),
    removeItem: (k) => sStore.delete(k)
  };
  globalThis.fetch = async (url) => {
    const match = String(url).match(/models\/([^:]+):/);
    const model = match ? match[1] : "unknown";
    calledModels.push(model);
    if (calledModels.length === 1) {
      return {
        ok: false,
        status: 503,
        json: async () => ({ error: { message: "This model is currently experiencing high demand." } })
      };
    }
    const sse = 'data: {"candidates":[{"content":{"parts":[{"text":"المريخ كوكب صخري أحمر."}]}}]}\n\n';
    const encoded = new TextEncoder().encode(sse);
    return {
      ok: true,
      status: 200,
      body: {
        getReader() {
          let sent = false;
          return {
            async read() {
              if (sent) return { done: true, value: undefined };
              sent = true;
              return { done: false, value: encoded };
            }
          };
        }
      }
    };
  };
  try {
    const ai = createAiIntegration();
    ai.enable("test-key-123");
    const streamed = await ai.askAiStream("حدثني عن المريخ");
    assert.equal(calledModels[0], "gemini-flash-lite-latest", "First candidate must be gemini-flash-lite-latest");
    assert.equal(calledModels.length, 2, `Expected cascade from 503 model to 2nd model, got ${JSON.stringify(calledModels)}`);
    assert.equal(streamed, "المريخ كوكب صخري أحمر.");

    // Second turn must jump straight to the cached working model with zero extra failed calls
    const countBeforeSecond = calledModels.length;
    const secondReply = await ai.askAiStream("وماذا عن فوبوس؟");
    assert.equal(secondReply, "المريخ كوكب صخري أحمر.");
    assert.equal(calledModels.length - countBeforeSecond, 1, "Second turn should hit working model in 1 request");
    assert.equal(calledModels[calledModels.length - 1], "gemini-flash-latest");
  } finally {
    globalThis.fetch = origFetch;
    globalThis.localStorage = origLocalStorage;
    globalThis.sessionStorage = origSessionStorage;
  }
}

console.log("TTS_CONTINUITY_TESTS_OK: verified multi-chunk astroSpeak, stream queue, and Gemini 503 cascade.");
