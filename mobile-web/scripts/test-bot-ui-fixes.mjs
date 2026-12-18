#!/usr/bin/env node
import fs from "fs";
import path from "path";
import assert from "assert";
import { pathToFileURL } from "url";

const root = process.cwd();

// 1. Physics calculator radius/gravity + French fallback
const phys = await import(pathToFileURL(path.join(root, "ai/physicsCalculator.js")).href);
const earthCard = phys.buildPhysicsCard({ mass_kg: 5.972e24, diameter_km: 12742, distance_from_sun_km: 1.496e8 }, "ar");
const gMatch = earthCard.match(/([\d.]+)\s*م\/ث²/);
assert(gMatch, "Earth physics card must show gravity in m/s²");
const gVal = parseFloat(gMatch[1]);
assert(gVal > 9.5 && gVal < 10.1, `Expected Earth gravity ~9.81 m/s², got ${gVal}`);
const frCard = phys.buildPhysicsCard({ mass_kg: 5.972e24, diameter_km: 12742 }, "fr");
assert(frCard.includes("Gravité de surface"), "Physics card must support French labels");

// 2. ResponseBuilder French support + 3D Orbit CTAs + Thumbnails + Quiz/Events
const rb = await import(pathToFileURL(path.join(root, "ai/responseBuilder.js")).href);
const frHelp = rb.buildCommandCard("help", "fr");
assert(frHelp.includes("Commencer"), "buildCommandCard('help', 'fr') must work safely without throwing");
assert(rb.buildClarificationMessage("fr").includes("astronomie"), "French clarification message missing");
assert(rb.buildOutsideAstronomyMessage("fr").includes("astronomie"), "French outside-astronomy message missing");

const marsTopic = {
  id: "mars",
  nameAr: "المريخ",
  nameEn: "Mars",
  category: "planet",
  type: "كوكب صخري",
  description: "الكوكب الأحمر",
  diameter_km: 6779,
  mass_kg: 6.417e23,
  facts: ["يضم أوليمبوس مونس"],
  suggestions: ["هل توجد مياه على المريخ؟"],
  sources: ["NASA"]
};
const marsHtml = rb.buildTopicCard(marsTopic, { id: "explanation" }, "ar");
assert(marsHtml.includes("./assets/images/thumbs/mars.jpg"), "Mars card should include real planet thumbnail");
assert(marsHtml.includes('data-orbit-action="focus"') && marsHtml.includes('data-orbit-action="land"'), "Mars card should include 3D view & surface landing CTA buttons");

const quizHtml = rb.buildQuizCard({ question: "Q?", options: ["A", "B"], answer: "A", explain: "Exp" }, "ar");
assert(quizHtml.includes('data-quiz-option="A"') && quizHtml.includes('data-quiz-answer="A"'), "Quiz card must expose clickable options");

const eventsHtml = rb.buildEventsCard([{ titleAr: "اقتران القمر والمشتري", dateStr: "2026-12-20", tipAr: "رصد بعد الغروب" }], "ar");
assert(eventsHtml.includes("اقتران القمر والمشتري") && eventsHtml.includes("space-explorer.html"), "Events card must show event list and observatory link");

// 3. Markdown links, tables, and safe escaping in uiEffects.js
const uiEffectsMod = await import(pathToFileURL(path.join(root, "uiEffects.js")).href);
const mdSample = "تابع [صفحة Astronomy DZ](https://www.instagram.com/astronomy_dz) الآن\n\n| الكوكب | القطر |\n| --- | --- |\n| المريخ | 6779 كم |";
const formattedMd = uiEffectsMod.formatMarkdown(mdSample);
assert(formattedMd.includes('<a class="astro-md-link" href="https://www.instagram.com/astronomy_dz"'), "Markdown links must render as clickable anchors");
assert(formattedMd.includes('<table class="comparison-table">'), "Markdown tables must render as HTML tables");
const unsafeLinkMd = uiEffectsMod.formatMarkdown("[click](javascript:alert(1))");
assert(!unsafeLinkMd.includes("href=\"javascript:"), "Unsafe javascript: links must not become anchors");

// 4. Tool & DOM completeness checks
const aiSrc = fs.readFileSync(path.join(root, "ai/ai-integration.js"), "utf8");
assert(aiSrc.includes('"landOnWorld"') && aiSrc.includes('"toggleSurfaceExplore"'), "ai-integration must declare landOnWorld & toggleSurfaceExplore tools");
assert(!aiSrc.includes('"toggleNBody"') && !aiSrc.includes('"toggleWarpDrive"'), "ai-integration must not declare unsupported orbit.js tools");
assert(aiSrc.includes("externalSignal"), "ai-integration must support external AbortSignal for stop button");

const botHtml = fs.readFileSync(path.join(root, "bot.html"), "utf8");
for (const id of ["favoritesModal", "settingsModal", "stopBtn", "editLastBtn", "voiceMuteToggleBtn", "topLangBtn", "topClearBtn", "favoritesDrawerBtn", "settingsModalBtn", "sideDetailLevel", "sideEngineMode"]) {
  assert(botHtml.includes(`id="${id}"`), `bot.html missing element id="${id}"`);
}
assert(!botHtml.includes("modalGeminiKeyInput") && !botHtml.includes("geminiApiKey") && !botHtml.includes("sideSettingsBtn"), "bot.html must NOT expose API key UI to end users");
assert(botHtml.includes("space-events-engine.js"), "bot.html must load space-events-engine.js");

const aiIntegrationText = fs.readFileSync(path.join(root, "ai/ai-integration.js"), "utf8");
const pipelineText = fs.readFileSync(path.join(root, "ai/pipeline.js"), "utf8");
assert(aiIntegrationText.includes("أكرم أولاد داود") && !aiIntegrationText.includes("أولادداود"), "ai-integration.js must use properly spaced developer name");
assert(pipelineText.includes("أكرم أولاد داود") && !pipelineText.includes("أولادداود"), "pipeline.js must use properly spaced developer name");

const ttsCheck = fs.readFileSync(path.join(root, "ai/text-to-speech.js"), "utf8");
assert(ttsCheck.includes("آسْتَرُونُومِي دِيزَاد") && ttsCheck.includes("أَكْرَمْ أَوْلَادْ دَاوُود"), "text-to-speech.js must pronounce platform and developer name accurately");

const orbitSrc = fs.readFileSync(path.join(root, "orbit.js"), "utf8");
assert(orbitSrc.includes("hydrateSceneTexturesProgressive") && !orbitSrc.includes("for (const t of textureQueue) textures[t] = await loadTex(t)"), "orbit.js must stream textures progressively without blocking entry");

const settingsHtml = fs.readFileSync(path.join(root, "settings.html"), "utf8");
for (const hook of ["customCityWrap", "gpsDetectBtn", "benchFpsBtn", "exportBackupBtn", "importBackupBtn", "clearCacheBtn", "astronomy_dz", "@k.m1691", "akram.toriino.75", "أكرم أولاد داود"]) {
  assert(settingsHtml.includes(hook), `settings.html missing upgraded control/profile item: ${hook}`);
}

const chatbotSrc = fs.readFileSync(path.join(root, "chatbot.js"), "utf8");
assert(chatbotSrc.includes("astro_chat_history_v2"), "chatbot.js must persist chat history");
assert(chatbotSrc.includes("compressImageDataUrl"), "chatbot.js must compress uploaded images");
assert(chatbotSrc.includes("astroSpeakQueueStart") && chatbotSrc.includes("astroSpeakQueueFinish"), "chatbot.js must integrate streaming voice queue");

const ttsSrc = fs.readFileSync(path.join(root, "ai/text-to-speech.js"), "utf8");
assert(ttsSrc.includes("window.astroSpeakQueueStart") && ttsSrc.includes("window.astroSpeakQueuePush"), "text-to-speech.js must export incremental stream queue");

const vcSrc = fs.readFileSync(path.join(root, "ai/voice-conversation.js"), "utf8");
assert(vcSrc.includes("isMuted") && vcSrc.includes("updateMuteBtnUi"), "voice-conversation.js must wire mute toggle");

const sttSrc = fs.readFileSync(path.join(root, "ai/speech-to-text.js"), "utf8");
assert(sttSrc.includes("inputPrefix") && sttSrc.includes("micEditBtn"), "speech-to-text.js must preserve input prefix and provide edit option");

// 5. Astronomy DZ Identity Theme wiring & offline SW coverage across all primary pages
assert(fs.existsSync(path.join(root, "identity-theme.css")), "identity-theme.css must exist");
for (const htmlFile of ["index.html", "bot.html", "orbit.html", "planets.html", "space-explorer.html", "scholars.html", "quran.html", "astrophysics-lab.html", "settings.html", "offline.html"]) {
  const html = fs.readFileSync(path.join(root, htmlFile), "utf8");
  assert(html.includes("identity-theme.css"), `${htmlFile} must link identity-theme.css`);
  assert(html.includes("dz-identity-body"), `${htmlFile} body must carry dz-identity-body`);
}
const swSrc = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const requiredAsset of ["./chatbot.js", "./uiEffects.js", "./astronomyData.js", "./ai/pipeline.js", "./assets/images/astro-dz-identity.jpg", "./assets/images/astrophysics-lab-bg.jpg", "./assets/menu-icons/astrophysics-lab.png"]) {
  assert(swSrc.includes(`"${requiredAsset}"`), `sw.js ASSETS missing ${requiredAsset}`);
}
assert(fs.existsSync(path.join(root, "assets/images/astrophysics-lab-bg.jpg")), "astrophysics-lab-bg.jpg must exist");
assert(fs.existsSync(path.join(root, "assets/menu-icons/astrophysics-lab.png")), "astrophysics-lab.png must exist");
assert(fs.readFileSync(path.join(root, "index.html"), "utf8").includes("./assets/menu-icons/astrophysics-lab.png"), "index.html must use dedicated astrophysics-lab.png icon");
assert(fs.readFileSync(path.join(root, "astrophysics-lab.html"), "utf8").includes("astrophysics-lab-bg.jpg"), "astrophysics-lab.html must apply astrophysics-lab-bg.jpg");
const orbitHtmlSrc = fs.readFileSync(path.join(root, "orbit.html"), "utf8");
assert(orbitHtmlSrc.includes('"./orbit.js"') && !orbitHtmlSrc.includes('orbit.js?v=" + Date.now()'), "orbit.html must load ./orbit.js deterministically so offline PWA shortcuts match SW cache");
assert(swSrc.includes("ignoreSearch: true") && swSrc.includes('"./orbit.js"'), "sw.js must match cached assets cleanly with ignoreSearch: true");

console.log("BOT_UI_FIXES_TESTS_OK", { gravityMarsSampleEarth: gVal, themedPages: 10 });
