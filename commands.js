import { UI_TEXTS, DAILY_FACTS, SPACE_QUOTES, ASTRONOMY_MODULES, getRandom, findTopic, getModuleById } from "./astronomyData.js";

function normalizeCommand(text) {
  return (text || "").trim().toLowerCase();
}

function matchCommand(text) {
  const normalized = normalizeCommand(text);
  if (normalized.startsWith("/")) {
    const [command, ...rest] = normalized.split(" ");
    return { command, args: rest.join(" ").trim() };
  }
  return null;
}

function formatTopicSummary(module, lang) {
  const title = lang === "ar" ? module.arTitle : module.enTitle;
  const summary = lang === "ar" ? module.summaryAr : module.summaryEn;
  const facts = lang === "ar" ? module.factsAr : module.factsEn;
  const suggestions = lang === "ar" ? module.suggestionsAr : module.suggestionsEn;
  const icon = module.icon || "🌠";
  return `<strong>${icon} ${title}</strong><br>${summary}<br><div style="margin-top:12px;padding:12px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);"><strong>${lang === "ar" ? "حقيقة إضافية:" : "Related fact:"}</strong><br>${getRandom(facts)}</div><div style="margin-top:12px;color:#aedcff;font-size:13px;"><strong>${lang === "ar" ? "أسئلة مقترحة:" : "Suggested questions:"}</strong><br>${suggestions.map((item) => `• ${item}`).join("<br>")}</div>`;
}

function buildHelp(lang) {
  const text = UI_TEXTS[lang];
  const commandsList = [
    "/help",
    "/planets",
    "/moon",
    "/mars",
    "/today",
    "/fact"
  ];
  return `<strong>${lang === "ar" ? "قائمة الأوامر" : "Command list"}</strong><br>${commandsList.join(" | ")}<br><div style=\"margin-top:10px;color:#b3e8ff;\">${text.help}</div>`;
}

function buildPlanets(lang) {
  const text = UI_TEXTS[lang];
  const planets = ASTRONOMY_MODULES.filter((item) => item.id === "planets" || item.keywords.some((kw) => ["mars","earth","jupiter","saturn"].includes(kw)));
  if (!planets.length) return text.error;
  return planets.map((planet) => formatTopicSummary(planet, lang)).join("<br><br>");
}

function buildMoon(lang) {
  const module = getModuleById("moon_phases");
  return module ? formatTopicSummary(module, lang) : UI_TEXTS[lang].error;
}

function buildMars(lang) {
  const module = getModuleById("mars");
  return module ? formatTopicSummary(module, lang) : UI_TEXTS[lang].error;
}

function buildToday(lang) {
  const fact = getRandom(DAILY_FACTS[lang]);
  const quote = getRandom(SPACE_QUOTES[lang]);
  return `<strong>${lang === "ar" ? "معلومة اليوم" : "Today's Space Fact"}</strong><br>${fact}<br><div style=\"margin-top:10px;color:#d0efff;\"><em>${quote}</em></div>`;
}

function buildFact(lang) {
  return buildToday(lang);
}

function handleCommand(command, lang) {
  switch (command) {
    case "/help":
      return buildHelp(lang);
    case "/planets":
      return buildPlanets(lang);
    case "/moon":
      return buildMoon(lang);
    case "/mars":
      return buildMars(lang);
    case "/today":
      return buildToday(lang);
    case "/fact":
      return buildFact(lang);
    default:
      return UI_TEXTS[lang].direct;
  }
}

export { matchCommand, handleCommand };
