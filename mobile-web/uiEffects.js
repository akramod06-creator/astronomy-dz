// Astronomy DZ - UI Effects & Typing Engine
// ChatGPT / Claude style typewriter streaming, markdown parsing, and micro-interactions

function sanitizeSafeHtml(raw) {
  const input = String(raw || "");
  if (!input) return "";
  if (typeof DOMParser !== "function") {
    return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  try {
    const doc = new DOMParser().parseFromString(input, "text/html");
    const root = doc.body;
    if (!root) return "";
    root.querySelectorAll("script, iframe, object, embed, svg, math, style, form, input, link, meta, base").forEach((el) => el.remove());
    root.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith("on") || name === "srcdoc") {
          el.removeAttribute(attr.name);
        } else if ((name === "href" || name === "src" || name === "action") && /^(javascript|vbscript|data\s*:\s*text\/html)/i.test(val)) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return root.innerHTML;
  } catch {
    return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
}

function renderMarkdownTables(rawHtml) {
  const lines = rawHtml.split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    const nextLine = i + 1 < lines.length ? lines[i + 1].trim() : "";
    const isTableStart = line.startsWith("|") && line.endsWith("|") && /^\|[\s:-]+\|/.test(nextLine);

    if (!isTableStart) {
      out.push(lines[i]);
      i++;
      continue;
    }

    const parseRow = (rowStr) => rowStr.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    const headers = parseRow(line);
    i += 2; // Skip header + separator

    const rows = [];
    while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
      rows.push(parseRow(lines[i].trim()));
      i++;
    }

    const headHtml = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`;
    const bodyHtml = rows.length
      ? `<tbody>${rows.map((r) => `<tr>${headers.map((_, colIdx) => `<td>${r[colIdx] ?? ""}</td>`).join("")}</tr>`).join("")}</tbody>`
      : "";
    out.push(`<div class="comparison-table-container"><table class="comparison-table">${headHtml}${bodyHtml}</table></div>`);
  }

  return out.join("\n");
}

function formatMarkdown(text) {
  if (!text) return "";
  let html = String(text);

  const isRawHtml = /<[a-z][\s\S]*>/i.test(html);
  if (isRawHtml) return sanitizeSafeHtml(html);

  const codeBlocks = [];
  const inlineCodes = [];

  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Stash fenced code blocks before inline formatting
  html = html.replace(/```([a-z0-9_-]*)\n?([\s\S]*?)```/gi, (_, _lang, code) => {
    const token = `@@CODEBLOCK_${codeBlocks.length}@@`;
    codeBlocks.push(`<pre class="astro-code-block"><code>${code.trim()}</code></pre>`);
    return token;
  });

  // Stash inline code before inline formatting
  html = html.replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `@@INLINECODE_${inlineCodes.length}@@`;
    inlineCodes.push(`<code class="astro-inline-code">${code}</code>`);
    return token;
  });

  // Markdown tables
  html = renderMarkdownTables(html);

  // Markdown links [label](https://...) -> sanitized external anchors
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi, (_, label, url) => {
    const safeUrl = url.replace(/"/g, "&quot;");
    return `<a class="astro-md-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  // Headers
  html = html.replace(/^#### (.*$)/gim, '<h4 class="astro-md-h4">$1</h4>');
  html = html.replace(/^### (.*$)/gim, '<h4 class="astro-md-h4">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="astro-md-h3">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 class="astro-md-h2">$1</h2>');

  // Bold + Italic
  html = html.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Quotes (note '&gt;' from HTML escaping)
  html = html.replace(/^&gt;\s?(.*$)/gim, '<blockquote class="astro-md-quote">$1</blockquote>');

  // Unordered lists
  html = html.replace(/(?:^|\n)[*-]\s+(.*)/g, '\n<li class="astro-md-li">$1</li>');
  html = html.replace(/(<li class="astro-md-li">[\s\S]*?<\/li>)/g, '<ul class="astro-md-ul">$1</ul>');
  html = html.replace(/<\/ul>\s*<ul class="astro-md-ul">/g, '');

  // Line breaks & paragraphs
  html = html.replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>');
  html = `<div class="astro-md-content"><p>${html}</p></div>`.replace(/<p><\/p>/g, '');

  // Restore inline code and code blocks
  html = html.replace(/@@INLINECODE_(\d+)@@/g, (_, idx) => inlineCodes[Number(idx)] || "");
  html = html.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] || "");

  return html;
}

function attachMessageActions(bubble, rawContent, lang = "ar") {
  if (!bubble || bubble.querySelector(".msg-actions")) return;

  const actions = document.createElement("div");
  actions.className = "msg-actions";

  const tempDoc = typeof DOMParser === "function" ? new DOMParser().parseFromString(rawContent || "", "text/html") : null;
  const tempDiv = tempDoc && tempDoc.body ? tempDoc.body : document.createElement("div");
  if (!tempDoc && rawContent) tempDiv.textContent = String(rawContent).replace(/<[^>]+>/g, " ");
  tempDiv.querySelectorAll(".assistant-card-suggestions, .action-buttons, button, script, style").forEach(el => el.remove());
  const cleanText = (tempDiv.textContent || tempDiv.innerText || "").replace(/\s+/g, " ").trim();

  // Copy Button
  const copyBtn = document.createElement("button");
  copyBtn.className = "msg-action-btn";
  copyBtn.type = "button";
  const copyLabel = lang === "ar" ? "نسخ" : (lang === "fr" ? "Copier" : "Copy");
  const copyDoneLabel = lang === "ar" ? "تم النسخ ✓" : (lang === "fr" ? "Copié ✓" : "Copied ✓");
  copyBtn.innerHTML = `📋 <span>${copyLabel}</span>`;
  copyBtn.title = lang === "ar" ? "نسخ الإجابة" : (lang === "fr" ? "Copier la réponse" : "Copy response");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cleanText);
      const span = copyBtn.querySelector("span");
      const prevText = span.textContent;
      span.textContent = copyDoneLabel;
      copyBtn.style.borderColor = "#37d8a3";
      copyBtn.style.color = "#37d8a3";
      setTimeout(() => {
        span.textContent = prevText;
        copyBtn.style.borderColor = "";
        copyBtn.style.color = "";
      }, 2000);
    } catch (e) {
      console.warn("Clipboard copy failed:", e);
    }
  });

  // Speak Button
  const speakBtn = document.createElement("button");
  speakBtn.className = "msg-action-btn msg-speak-btn";
  speakBtn.type = "button";
  const listenLabel = lang === "ar" ? "استماع" : (lang === "fr" ? "Écouter" : "Listen");
  const stopLabel = lang === "ar" ? "إيقاف" : (lang === "fr" ? "Arrêter" : "Stop");
  speakBtn.innerHTML = `🔊 <span>${listenLabel}</span>`;
  speakBtn.title = lang === "ar" ? "قراءة صوتية للإجابة" : (lang === "fr" ? "Lire à haute voix" : "Read aloud");
  speakBtn.addEventListener("click", () => {
    if (window.astroIsSpeaking) {
      if (window.astroStopSpeaking) window.astroStopSpeaking();
      speakBtn.innerHTML = `🔊 <span>${listenLabel}</span>`;
      speakBtn.classList.remove("active-speaking");
      return;
    }
    if (window.astroSpeak) {
      window.astroUnlockSpeech?.(false);
      document.querySelectorAll(".msg-action-btn.active-speaking").forEach(b => {
        b.classList.remove("active-speaking");
        b.innerHTML = `🔊 <span>${listenLabel}</span>`;
      });
      speakBtn.classList.add("active-speaking");
      speakBtn.innerHTML = `⏹️ <span>${stopLabel}</span>`;
      window.astroSpeak(bubble, () => {
        speakBtn.classList.remove("active-speaking");
        speakBtn.innerHTML = `🔊 <span>${listenLabel}</span>`;
      });
    }
  });

  // Thumbs up / Helpful
  const likeBtn = document.createElement("button");
  likeBtn.className = "msg-action-btn";
  likeBtn.type = "button";
  likeBtn.innerHTML = `✨ <span>${lang === "ar" ? "مفيد" : (lang === "fr" ? "Utile" : "Helpful")}</span>`;
  likeBtn.addEventListener("click", () => {
    likeBtn.classList.toggle("active");
    if (likeBtn.classList.contains("active")) {
      likeBtn.style.color = "#ffd166";
      likeBtn.style.borderColor = "#ffd166";
    } else {
      likeBtn.style.color = "";
      likeBtn.style.borderColor = "";
    }
  });

  // Regenerate button
  const regenBtn = document.createElement("button");
  regenBtn.className = "msg-action-btn msg-regen-btn";
  regenBtn.type = "button";
  regenBtn.innerHTML = `🔄 <span>${lang === "ar" ? "إعادة" : (lang === "fr" ? "Régénérer" : "Retry")}</span>`;
  regenBtn.title = lang === "ar" ? "إعادة توليد الإجابة" : (lang === "fr" ? "Régénérer la réponse" : "Regenerate answer");
  regenBtn.addEventListener("click", () => {
    if (typeof window.__astroRegenerateMessage === "function") {
      window.__astroRegenerateMessage(bubble);
    }
  });

  actions.appendChild(copyBtn);
  actions.appendChild(speakBtn);
  actions.appendChild(likeBtn);
  actions.appendChild(regenBtn);
  bubble.appendChild(actions);
}

function createMessageBubble(role, html) {
  const container = document.createElement("div");
  container.className = `message ${role}`;
  container.innerHTML = html;
  container.style.opacity = "0";
  container.style.transform = "translateY(12px)";
  requestAnimationFrame(() => {
    container.style.transition = "transform 220ms ease, opacity 220ms ease";
    container.style.opacity = "1";
    container.style.transform = "translateY(0)";
  });
  return container;
}

function renderMessage(container, role, html, lang = "ar", options = {}) {
  const isHtml = /<[a-z][\s\S]*>/i.test(html);
  const formattedHtml = role === "bot" && !isHtml ? formatMarkdown(html) : html;
  const bubble = createMessageBubble(role, formattedHtml);
  container.appendChild(bubble);
  if (role === "bot" && !options.skipActions) {
    attachMessageActions(bubble, html, lang);
  }
  container.scrollTop = container.scrollHeight;
  return bubble;
}

function streamBotMessage(container, fullHtmlOrText, options = {}) {
  const {
    speed = 12,
    lang = "ar",
    onComplete = null
  } = options;

  const bubble = document.createElement("div");
  bubble.className = "message bot streaming";
  bubble.style.opacity = "0";
  bubble.style.transform = "translateY(12px)";
  container.appendChild(bubble);

  requestAnimationFrame(() => {
    bubble.style.transition = "transform 220ms ease, opacity 220ms ease";
    bubble.style.opacity = "1";
    bubble.style.transform = "translateY(0)";
  });

  // Skip chip
  const skipBadge = document.createElement("button");
  skipBadge.type = "button";
  skipBadge.className = "typing-skip-badge";
  skipBadge.textContent = lang === "ar" ? "تخطي ⏩" : "Skip ⏩";
  skipBadge.title = lang === "ar" ? "انقر لعرض الإجابة كاملة فوراً" : "Click to view full answer";
  bubble.appendChild(skipBadge);

  let isFinished = false;
  let timer = null;

  const finishImmediately = () => {
    if (isFinished) return;
    isFinished = true;
    if (timer) clearTimeout(timer);
    bubble.classList.remove("streaming");
    skipBadge.remove();

    const isHtml = /<[a-z][\s\S]*>/i.test(fullHtmlOrText);
    if (isHtml) {
      bubble.innerHTML = fullHtmlOrText;
    } else {
      bubble.innerHTML = formatMarkdown(fullHtmlOrText);
    }

    attachMessageActions(bubble, fullHtmlOrText, lang);
    container.scrollTop = container.scrollHeight;
    if (typeof onComplete === "function") {
      onComplete(bubble);
    }
  };

  skipBadge.addEventListener("click", (e) => {
    e.stopPropagation();
    finishImmediately();
  });

  bubble.addEventListener("click", (e) => {
    if (!isFinished && !e.target.closest("button") && !e.target.closest("a")) {
      finishImmediately();
    }
  });

  const isHtml = /<[a-z][\s\S]*>/i.test(fullHtmlOrText);
  if (isHtml) {
    const temp = document.createElement("div");
    temp.innerHTML = fullHtmlOrText;
    const bodyEl = temp.querySelector(".assistant-card-body");

    if (bodyEl) {
      const hiddenSections = temp.querySelectorAll(".assistant-card-section, .assistant-card-suggestions, .action-buttons, .sources");
      hiddenSections.forEach(sec => {
        sec.style.opacity = "0";
        sec.style.transform = "translateY(8px)";
        sec.style.transition = "opacity 0.35s ease, transform 0.35s ease";
      });

      bubble.innerHTML = temp.innerHTML;
      bubble.appendChild(skipBadge);

      const activeBody = bubble.querySelector(".assistant-card-body");

      // Extract all text nodes within activeBody to reveal characters safely without breaking HTML tags
      const textNodes = [];
      const walker = document.createTreeWalker(activeBody, NodeFilter.SHOW_TEXT, null, false);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue) {
          textNodes.push({
            node,
            fullText: node.nodeValue
          });
          node.nodeValue = "";
        }
      }

      const cursor = document.createElement("span");
      cursor.className = "typing-cursor";
      activeBody.appendChild(cursor);

      let nodeIndex = 0;
      let charIndex = 0;
      const step = 4;

      const typeStep = () => {
        if (isFinished) return;

        if (nodeIndex >= textNodes.length) {
          isFinished = true;
          skipBadge.remove();
          cursor.remove();
          bubble.classList.remove("streaming");

          // Restore exact final text
          textNodes.forEach(item => { item.node.nodeValue = item.fullText; });

          const activeSections = bubble.querySelectorAll(".assistant-card-section, .assistant-card-suggestions, .action-buttons, .sources");
          activeSections.forEach((sec, idx) => {
            setTimeout(() => {
              sec.style.opacity = "1";
              sec.style.transform = "translateY(0)";
            }, idx * 70);
          });

          attachMessageActions(bubble, fullHtmlOrText, lang);
          container.scrollTop = container.scrollHeight;
          if (typeof onComplete === "function") onComplete(bubble);
        } else {
          const item = textNodes[nodeIndex];
          charIndex += step;
          if (charIndex >= item.fullText.length) {
            item.node.nodeValue = item.fullText;
            nodeIndex++;
            charIndex = 0;
          } else {
            item.node.nodeValue = item.fullText.slice(0, charIndex);
          }
          container.scrollTop = container.scrollHeight;
          timer = setTimeout(typeStep, speed);
        }
      };

      timer = setTimeout(typeStep, speed);
      return bubble;
    }
  }

  // Pure text / Markdown streaming
  const rawText = String(fullHtmlOrText);
  let charIndex = 0;
  const step = 3;

  const contentHolder = document.createElement("div");
  contentHolder.className = "streaming-content";
  bubble.appendChild(contentHolder);

  const typePlainText = () => {
    if (isFinished) return;
    charIndex += step;
    if (charIndex >= rawText.length) {
      isFinished = true;
      skipBadge.remove();
      bubble.classList.remove("streaming");
      contentHolder.innerHTML = formatMarkdown(rawText);
      attachMessageActions(bubble, rawText, lang);
      container.scrollTop = container.scrollHeight;
      if (typeof onComplete === "function") onComplete(bubble);
    } else {
      const slice = rawText.slice(0, charIndex);
      contentHolder.innerHTML = formatMarkdown(slice) + `<span class="typing-cursor"></span>`;
      container.scrollTop = container.scrollHeight;
      timer = setTimeout(typePlainText, speed);
    }
  };

  timer = setTimeout(typePlainText, speed);
  return bubble;
}

function createTypingIndicator(lang) {
  const typing = document.createElement("div");
  typing.className = "message bot typing";
  const text = document.createElement("div");
  text.className = "typing-text";
  text.textContent = lang === "ar" ? "يفكر المستكشف الفلكي..." : (lang === "fr" ? "L'assistant astronomique réfléchit..." : "The cosmic assistant is thinking...");
  const dots = document.createElement("div");
  dots.className = "typing-dots";
  dots.innerHTML = "<span></span><span></span><span></span>";
  typing.appendChild(text);
  typing.appendChild(dots);
  return typing;
}

function showTyping(container, lang) {
  const typing = createTypingIndicator(lang);
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;
  return typing;
}

function removeTyping(typingElement) {
  if (typingElement?.parentElement) {
    typingElement.parentElement.removeChild(typingElement);
  }
}

function updateTexts(ui, texts, lang) {
  if (!texts || !texts[lang]) return;
  if (ui.botTitle) ui.botTitle.textContent = texts[lang].title;
  if (ui.botSubtitle) ui.botSubtitle.textContent = texts[lang].subtitle;
  if (ui.userInput) ui.userInput.placeholder = texts[lang].inputPlaceholder;
  if (ui.sendBtn) ui.sendBtn.textContent = texts[lang].send;
  if (ui.clearBtn) ui.clearBtn.textContent = texts[lang].clear;
  if (ui.langBtn) {
    ui.langBtn.textContent = lang === "ar" ? "English" : (lang === "en" ? "Français" : "العربية");
  }
}

function createAssistantCard(html) {
  const card = document.createElement("div");
  card.className = "assistant-card";
  card.innerHTML = html;
  return card;
}

export { 
  renderMessage, 
  streamBotMessage, 
  formatMarkdown, 
  attachMessageActions, 
  showTyping, 
  removeTyping, 
  updateTexts, 
  createAssistantCard 
};

