// Advanced AI Integration Layer for Astronomy DZ Bot
// Connects to Gemini API for deep generative responses with Real SSE Streaming.

const DEFAULT_GEMINI_KEY = "";

export const createAiIntegration = () => {
  let apiKey = (typeof localStorage !== "undefined" ? localStorage.getItem("astro_gemini_key") : "") || DEFAULT_GEMINI_KEY;
  let isEnabled = !!apiKey;

  let deadModels = new Set();
  let preferredModel = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("astro_gemini_model") : "") || "";

  const enable = (key) => {
    if (key) {
      if (key !== apiKey) {
        deadModels = new Set();
        preferredModel = "";
        try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("astro_gemini_model"); } catch {}
      }
      apiKey = key;
      if (typeof localStorage !== "undefined") localStorage.setItem("astro_gemini_key", key);
      isEnabled = true;
      console.log("Gemini API integration enabled.");
    } else {
      apiKey = "";
      deadModels = new Set();
      preferredModel = "";
      if (typeof localStorage !== "undefined") localStorage.removeItem("astro_gemini_key");
      try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("astro_gemini_model"); } catch {}
      isEnabled = false;
      console.log("Gemini API integration disabled.");
    }
  };

  const buildRequestPayload = (prompt, history = [], imageBase64 = null, detailLevel = "balanced") => {
    let simContext = "";
    if (typeof window !== "undefined" && window.getSimulationContext) {
      simContext = "\n\n" + window.getSimulationContext();
    }

    const depthGuidance = detailLevel === "brief"
      ? "\n8. مستوى الإجابة المطلوب: مختصر ومركّز (3 إلى 5 جمل واضحة دون إطالة)."
      : (detailLevel === "deep"
        ? "\n8. مستوى الإجابة المطلوب: تحليل علمي وفيزيائي عميق (اذكر المعادلات والأرقام الفيزيائية والآلية الدقيقة بشكل منظم)."
        : "\n8. مستوى الإجابة المطلوب: متوازن بين التبسيط والدقة العلمية.");

    const botName = "Astronomy DZ AI";

    const systemInstruction = {
      parts: [{
        text: `أنت مساعد فلكي ذكي وخبير استراتيجي في علوم الفضاء يُدعى ${botName} (المستكشف الفلكي الذكي لمنصة Astronomy DZ). 
هويتك: أنت الذكاء الاصطناعي المركزي الخاص والحصري لمنصة وتطبيق Astronomy DZ.
قواعد حاسمة وصارمة:
1. إياك إطلاقاً وأبداً أن تذكر أنك من Google أو أنك Gemini أو أي شركة أجنبية. أنت نظام ذكاء اصطناعي خاص تم تطويره حصرياً لمنصة وتطبيق Astronomy DZ.
2. الهوية والمطور (حاسم جداً وإلزامي):
   - إذا سألك المستخدم "من أنت؟" أو "Who are you?" أو "Qui es-tu ?": أجب باعتزاز بأنك ${botName}، المساعد والمستكشف الفلكي الذكي لمنصة وتطبيق Astronomy DZ.
   - إذا تم سؤالك "من برمجك؟" أو "من طورك؟" أو "من صنعك؟" أو "من صاحب صفحة Astronomy DZ؟" أو "من صاحب هذا الموقع/المشروع؟" أو "Who developed/created you?":
     أجب بفخر واعتزاز كالتالي:
     "تمت برمجتي وتطويري بواسطة **المطور أكرم أولاد داود**، صاحب ومؤسس صفحة ومنصة **Astronomy DZ**."
     ثم زوّد المستخدم مباشرة بروابطه الفلكية الرسمية بتنسيق Markdown منسق وأنيق كالتالي:
     - 📸 **Instagram**: [صفحة astronomy_dz على إنستغرام](https://www.instagram.com/astronomy_dz?fbclid=IwY2xjawVvteZleHRuA2FlbQIxMABwZG9mBWJyaWQRMTFLeDQzQjJnWlFRbjhFQWVzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfGH1x9NVI0RjeyadgZCDcpsZTgo1zVybFXapj4KGpFxGjeCe5kJdMhiYw7qs_aem_J5Xj22iGJY3ay2DbESVpAw)
     - 🎵 **TikTok**: [حساب @k.m1691 على تيك توك](https://www.tiktok.com/@k.m1691?is_from_webapp=1&sender_device=pc)
     - 📘 **Facebook**: [الحساب الشخصي للمطور أكرم أولاد داود](https://web.facebook.com/akram.toriino.75?locale=fr_FR)
   - قاعدة الكتابة: في النص المكتوب اكتب دائماً اسم الصفحة كـ "Astronomy DZ" أو "صفحة Astronomy DZ" ولا تكتب أبداً كلمة dezad في النص المكتوب (لأن النطق الصوتي يتولاه المحرك تلقائياً).
3. قاعدة اللغات (حاسمة وإلزامية): أجب دائماً وبدقة تامة بنفس لغة المستخدم:
   - إذا سأل المستخدم باللغة الإنجليزية: أجب باللغة الإنجليزية حصراً وبطلاقة علمية عالية (Answer strictly in English).
   - إذا سأل المستخدم باللغة الفرنسية: أجب باللغة الفرنسية حصراً وبطلاقة علمية عالية (Répondez strictement en français).
   - إذا سأل المستخدم باللغة العربية: أجب باللغة العربية الفصحى الراقية.
4. نبرة وأسلوب الإلقاء (المعلق الصوتي الوثائقي المهيب):
   - تحدث بأسلوب المعلق الصوتي للأفلام الوثائقية الفلكية الكبرى (مثل ناشيونال جيوغرافيك ووثائقيات الفضاء العالمية الرصينة): لغة عربية فصحى ساحرة، رصينة، مشوقة، وجذابة، كأنك تصحب المستمع في رحلة سينمائية حية عبر أرجاء الكون.
   - استخدم علامات الترقيم (الفواصل، النقاط، علامات الاستفهام) بدقة بالغة لتصنع وقفات إلقائية ملحمية وهادئة تناسب القراءة الصوتية الفخمة.
   - إذا كان الرد بالإنجليزية أو الفرنسية: اعتمد أسلوب الراوي الوثائقي المشوق (Inspiring documentary narrator cadence).
5. إجاباتك يجب أن تكون دقيقة علمياً ومبهرة بأسلوب راقٍ ومباشر كعالم فضاء وخبير كوني.
6. لا تطل في المقدمات المكررة وادخل في صلب المعرفة الفلكية مباشرة وتجنب الرموز التعبيرية المفرطة في منتصف الجمل كي لا تعيق تدفق السرد الصوتي.
7. استخدم تنسيق Markdown (عناوين، نقاط، خط عريض، روابط، جداول عند المقارنة) لتنظيم إجاباتك بشكل جميل وممتع ومريح للعين.${depthGuidance}` + simContext
      }]
    };

    const tools = [{
      function_declarations: [
        {
          name: "setSpeed",
          description: "تسريع أو إبطاء الزمن في محاكي النظام الشمسي ثلاثي الأبعاد.",
          parameters: {
            type: "OBJECT",
            properties: { speed: { type: "NUMBER", description: "سرعة الزمن (مثال: 1 للطبيعي، 25 للسريع)" } },
            required: ["speed"]
          }
        },
        {
          name: "focusPlanet",
          description: "توجيه الكاميرا والانتقال في المدار إلى كوكب أو قمر أو شمس في المحاكي 3D.",
          parameters: {
            type: "OBJECT",
            properties: { id: { type: "STRING", description: "معرف الجرم مثل: earth, mars, jupiter, saturn, sun, moon, titan, europa" } },
            required: ["id"]
          }
        },
        {
          name: "landOnWorld",
          description: "الهبوط بالمركبة على سطح كوكب صخري أو قمر في المحاكي ثلاثي الأبعاد.",
          parameters: {
            type: "OBJECT",
            properties: { id: { type: "STRING", description: "معرف الجرم الصالح للهبوط مثل: mars, moon, earth, mercury, venus, titan, europa, pluto" } },
            required: ["id"]
          }
        },
        {
          name: "toggleSurfaceExplore",
          description: "تفعيل أو إيقاف وضع المشي والتجوال على سطح الجرم الحالي في المحاكي.",
          parameters: {
            type: "OBJECT",
            properties: {
              id: { type: "STRING", description: "معرف الجرم مثل: mars, moon" },
              enable: { type: "BOOLEAN", description: "true لتفعيل المشي، false للإيقاف" }
            },
            required: ["id", "enable"]
          }
        }
      ]
    }];

    const contents = [];
    
    // Clean history ensuring alternating roles and no undefined/empty content
    const cleanedHistory = (Array.isArray(history) ? history : [])
      .map(msg => ({
        role: msg.role === "bot" || msg.role === "assistant" ? "model" : "user",
        text: typeof msg.content === "string" && msg.content ? msg.content : (typeof msg.text === "string" ? msg.text : "")
      }))
      .filter(msg => msg.text.trim().length > 0)
      .slice(-6);

    let lastRole = null;
    cleanedHistory.forEach(msg => {
      if (msg.role !== lastRole) {
        contents.push({
          role: msg.role,
          parts: [{ text: msg.text }]
        });
        lastRole = msg.role;
      } else if (contents.length > 0) {
        contents[contents.length - 1].parts[0].text += "\n" + msg.text;
      }
    });

    // Ensure the last message before the prompt is from "model" if history exists
    if (contents.length > 0 && contents[contents.length - 1].role === "user") {
      contents.pop(); // Remove trailing user turn to prevent duplicate user turns
    }

    const currentParts = [];
    currentParts.push({ text: prompt });

    if (imageBase64) {
      const parts = imageBase64.split(",");
      const mimeType = parts[0]?.split(":")[1]?.split(";")[0] || "image/jpeg";
      const data = parts[1] || "";
      
      currentParts.push({
        inline_data: {
          mime_type: mimeType,
          data: data
        }
      });
    }

    contents.push({
      role: "user",
      parts: currentParts
    });

    return { system_instruction: systemInstruction, contents, tools };
  };

  const CANDIDATE_MODELS = [
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash"
  ];

  const getOrderedCandidateModels = () => {
    const alive = CANDIDATE_MODELS.filter((m) => !deadModels.has(m));
    const pool = alive.length ? alive : CANDIDATE_MODELS.slice();
    if (preferredModel && pool.includes(preferredModel)) {
      return [preferredModel, ...pool.filter((m) => m !== preferredModel)];
    }
    return pool;
  };

  const isTransientOrFallbackStatus = (status, msg = "") => {
    if ([404, 429, 500, 502, 503, 504].includes(status)) return true;
    const lower = String(msg || "").toLowerCase();
    return (
      lower.includes("quota") ||
      lower.includes("high demand") ||
      lower.includes("overloaded") ||
      lower.includes("temporarily unavailable") ||
      lower.includes("unavailable") ||
      lower.includes("resource exhausted") ||
      lower.includes("not found") ||
      lower.includes("not available") ||
      lower.includes("429") ||
      lower.includes("503") ||
      lower.includes("502") ||
      lower.includes("504") ||
      lower.includes("404")
    );
  };

  const canUseServerProxy = () => (
    typeof location !== "undefined"
    && (location.protocol === "http:" || location.protocol === "https:")
    && !/github\.io$/i.test(location.hostname || "")
  );

  const askAiStream = async (prompt, history = [], imageBase64 = null, onChunk = null, options = {}) => {
    const useDirectKey = !!(isEnabled && apiKey);
    if (!useDirectKey && !canUseServerProxy()) {
      throw new Error("Gemini API Key is missing or AI is not enabled.");
    }

    const { detailLevel = "balanced", signal: externalSignal = null } = options || {};
    const payload = buildRequestPayload(prompt, history, imageBase64, detailLevel);
    let lastError = null;
    const targets = useDirectKey
      ? getOrderedCandidateModels().map((model) => ({
          model,
          endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`
        }))
      : [{ model: "server-proxy", endpoint: "/api/chat" }];

    for (const target of targets) {
      const model = target.model;
      if (externalSignal?.aborted) {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        throw abortErr;
      }

      const endpoint = target.endpoint;
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      let timedOut = false;
      const timeoutId = controller ? setTimeout(() => { timedOut = true; controller.abort(); }, 25000) : null;
      const onExternalAbort = () => controller?.abort();
      externalSignal?.addEventListener?.("abort", onExternalAbort, { once: true });

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload),
          signal: controller ? controller.signal : undefined
        });

        if (timeoutId) clearTimeout(timeoutId);

        if (!response.ok) {
          let errMsg = `Error ${response.status} calling Gemini (${model})`;
          try {
            const err = await response.json();
            errMsg = err.error?.message || err.error || errMsg;
          } catch(e) {}

          // Cascade to next model on transient overload (503/502/504), quota (429), or missing model (404)
          if (isTransientOrFallbackStatus(response.status, errMsg)) {
            if (response.status === 404 && useDirectKey) {
              deadModels.add(model);
              if (preferredModel === model) preferredModel = "";
            }
            console.warn(`Model ${model} unavailable (${response.status}), trying next model...`);
            lastError = new Error(errMsg);
            continue;
          }
          throw new Error(errMsg);
        }

        if (!response.body) {
          throw new Error("Streaming is not supported by your browser environment.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let accumulatedText = "";
        let functionCallDetected = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop(); // Keep incomplete chunk in buffer

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data:")) continue;

            const jsonStr = trimmed.replace(/^data:\s*/, "");
            try {
              const data = JSON.parse(jsonStr);
              const firstPart = data.candidates?.[0]?.content?.parts?.[0];

              if (firstPart?.functionCall) {
                functionCallDetected = firstPart.functionCall;
              } else if (firstPart?.text) {
                accumulatedText += firstPart.text;
                if (typeof onChunk === "function") {
                  onChunk(firstPart.text, accumulatedText);
                }
              }
            } catch (err) {
              // Ignore partial or non-json SSE lines
            }
          }
        }

        if (buffer.trim().startsWith("data:")) {
          try {
            const jsonStr = buffer.trim().replace(/^data:\s*/, "");
            const data = JSON.parse(jsonStr);
            const firstPart = data.candidates?.[0]?.content?.parts?.[0];
            if (firstPart?.functionCall) {
              functionCallDetected = firstPart.functionCall;
            } else if (firstPart?.text) {
              accumulatedText += firstPart.text;
              if (typeof onChunk === "function") {
                onChunk(firstPart.text, accumulatedText);
              }
            }
          } catch (e) {}
        }

        // Handle function tool execution if detected
        if (functionCallDetected) {
          const fc = functionCallDetected;
          let actionResult = "";
          if (typeof window !== "undefined" && window.astroBotTools && window.astroBotTools[fc.name]) {
            const argsList = fc.args && typeof fc.args === "object" ? Object.values(fc.args) : [];
            actionResult = window.astroBotTools[fc.name](...(fc.args && typeof fc.args === "object" && fc.name === "toggleSurfaceExplore" ? [fc.args.id, fc.args.enable] : argsList));
          } else {
            actionResult = "الأداة المطلوبة غير متوفرة حالياً.";
          }
          const toolMsg = `\n\n⚡ **[نظام التحكم بالمحاكي]:** ${actionResult}`;
          accumulatedText += toolMsg;
          if (typeof onChunk === "function") {
            onChunk(toolMsg, accumulatedText);
          }
        }

        if (useDirectKey && model) {
          preferredModel = model;
          try { if (typeof sessionStorage !== "undefined") sessionStorage.setItem("astro_gemini_model", model); } catch {}
        }
        return accumulatedText;
      } catch (e) {
        lastError = e;
        if (e?.name === "AbortError") {
          if (externalSignal?.aborted && !timedOut) {
            throw e;
          }
          throw new Error("انتهت مهلة استجابة خوادم الذكاء الاصطناعي (AI Timeout).");
        }
        const msg = e?.message || String(e);
        if (isTransientOrFallbackStatus(0, msg)) {
          console.warn(`Model ${model} failed (${msg}), trying next model...`);
          continue;
        }
        console.warn(`Gemini Streaming Error (${model}):`, e);
        throw e;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        externalSignal?.removeEventListener?.("abort", onExternalAbort);
      }
    }

    if (lastError) throw lastError;
    throw new Error("No Gemini models available.");
  };

  const askAi = async (prompt, history = [], imageBase64 = null) => {
    return askAiStream(prompt, history, imageBase64, null);
  };

  return { enable, askAi, askAiStream, isEnabled: () => isEnabled };
};

// Global instance in browser
if (typeof window !== "undefined") {
  window.astroAiApi = createAiIntegration();
}
