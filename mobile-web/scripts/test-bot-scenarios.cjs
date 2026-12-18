#!/usr/bin/env node
/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const root = path.resolve(__dirname, "..");
const botPath = path.join(root, "bot.js");
const mobileBotPath = path.join(root, "mobile-web", "bot.js");
const botSource = fs.readFileSync(botPath, "utf8");
const mobileBotSource = fs.readFileSync(mobileBotPath, "utf8");

const failures = [];
async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    failures.push(`${name} -> ${err.message}`);
    console.error(`FAIL: ${name}`);
  }
}

function blockBetween(text, startMarker, endMarker) {
  const start = text.indexOf(startMarker);
  if (start < 0) return "";
  const end = text.indexOf(endMarker, start);
  if (end < 0) return text.slice(start);
  return text.slice(start, end);
}

test("bot.js and mobile-web/bot.js stay synchronized", () => {
  assert.strictEqual(botSource, mobileBotSource);
});

test("knowledge base includes broader astronomy topics", () => {
  const knowledgeSource = fs.readFileSync(path.join(root, "ai", "staticKnowledge.js"), "utf8");
  assert.match(knowledgeSource, /comets:/);
  assert.match(knowledgeSource, /asteroids:/);
  assert.match(knowledgeSource, /nebulae:/);
});

test("topic cards include interactive follow-up suggestions", async () => {
  const responseBuilder = await import(pathToFileURL(path.join(root, "ai", "responseBuilder.js")).href);
  const topic = {
    id: "mars",
    nameAr: "المريخ",
    nameEn: "Mars",
    category: "planet",
    type: "كوكب صخري",
    description: "كوكب صخري مميز",
    facts: ["يضم أكبر بركان"],
    suggestions: ["هل يمكن للإنسان أن يعيش على المريخ؟"],
    sources: ["NASA"]
  };
  const html = responseBuilder.buildTopicCard(topic, { id: "explanation" }, "ar");
  assert.match(html, /data-prompt=/);
  assert.match(html, /أسئلة مقترحة/);
});

test("AI timeout guard exists in queryHybridAi", () => {
  assert.match(botSource, /const AI_TIMEOUT_MS = \d+;/);
  assert.match(botSource, /const controller = new AbortController\(\);/);
  assert.match(botSource, /setTimeout\(\(\) => controller\.abort\(\), AI_TIMEOUT_MS\)/);
  assert.match(botSource, /if \(err\?\.name === "AbortError"\) throw new Error\("AI_TIMEOUT"\);/);
});

test("greeting detection uses strict matching", () => {
  assert.match(
    botSource,
    /if \(hasStrict\(question, \["السلام", "مرحبا", "اهلا", "hi", "hello", "hey"\]\)\) return tt\(\)\.greeting;/
  );
});

test("weak local answer detection checks rendered text", () => {
  assert.match(botSource, /const localPlain = htmlToSpeechText\(localResult\);/);
  assert.match(
    botSource,
    /const localLooksWeak = \[tt\(\)\.partial, tt\(\)\.direct, tt\(\)\.unclear\]\.some\(\(msg\) => localPlain\.includes\(msg\)\);/
  );
});

test("localStorage access is guarded", () => {
  assert.match(botSource, /function safeStorageGet\(key\)/);
  assert.match(botSource, /function safeStorageSet\(key, value\)/);
  assert.match(botSource, /function safeStorageRemove\(key\)/);
  assert.match(botSource, /safeStorageSet\(keyChat\(\), JSON\.stringify/);
  assert.match(botSource, /const raw = safeStorageGet\(keyNews\(\)\);/);
});

test("orbit command matcher avoids unsafe generic tokens", () => {
  const orbitBlock = blockBetween(
    botSource,
    "function detectOrbitCommand(question) {",
    "function orbitCommandResponse(cmd) {"
  );
  assert.ok(orbitBlock.includes("hasStrict"), "detectOrbitCommand should rely on hasStrict");
  assert.ok(!orbitBlock.includes('"حر"'), 'free-camera trigger must not include standalone "حر"');
  assert.ok(!orbitBlock.includes('"explore"'), 'go trigger must not include generic "explore"');
  assert.ok(!orbitBlock.includes('"target"'), 'go trigger must not include generic "target"');
});

// Behavioral simulation of critical intent logic.
const norm = (s) => (s || "")
  .toLowerCase()
  .replace(/[أإآ]/g, "ا")
  .replace(/ى/g, "ي")
  .replace(/[^\p{L}\p{N}\s]/gu, " ")
  .replace(/\s+/g, " ")
  .trim();

const hasStrict = (q, arr) => {
  const source = norm(q);
  if (!source) return false;
  const sourceTokens = source.split(" ").filter(Boolean);
  const padded = ` ${source} `;
  return arr.some((w) => {
    const term = norm(w);
    if (!term) return false;
    if (term.includes(" ")) return padded.includes(` ${term} `);
    return sourceTokens.includes(term);
  });
};

const ALIASES = [
  ["sun", ["الشمس", "sun", "sol"]],
  ["earth", ["الأرض", "ارض", "earth"]],
  ["mars", ["المريخ", "mars"]],
  ["moon", ["القمر", "moon"]]
];

function detectObjects(question) {
  const q = norm(question);
  return ALIASES
    .filter(([, words]) => words.some((w) => q.includes(norm(w))))
    .map(([k]) => k);
}

function detectOrbitCommandSim(question) {
  const q = norm(question);
  const target = detectObjects(question)[0] || "";
  const hasGo = hasStrict(q, ["اذهب", "اذهب الى", "روح", "انتقل", "go to", "goto", "focus", "focus on"]);
  const hasFollow = hasStrict(q, ["تتبع", "تابع", "follow", "track"]);
  const hasLand = hasStrict(q, ["اهبط", "هبوط", "land", "land on"]);
  const hasFree = hasStrict(q, ["كاميرا حرة", "free camera", "freecam"]);
  if (hasFree) return { action: "free", targetId: "" };
  if (hasLand) return target ? { action: "land", targetId: target } : { action: "land", targetId: "" };
  if (hasFollow) return target ? { action: "follow", targetId: target } : { action: "follow", targetId: "" };
  if (hasGo) return target ? { action: "focus", targetId: target } : { action: "focus", targetId: "" };
  return null;
}

test("strict greeting: no false hit from 'this year'", () => {
  assert.strictEqual(hasStrict("this year", ["hi", "hello"]), false);
  assert.strictEqual(hasStrict("hello there", ["hi", "hello"]), true);
});

test("orbit intent: avoid false free-camera on Arabic temperature question", () => {
  const cmd = detectOrbitCommandSim("ما درجة حرارة المريخ اليوم؟");
  assert.strictEqual(cmd, null);
});

test("orbit intent: detect explicit commands in Arabic and English", () => {
  const ar = detectOrbitCommandSim("اذهب الى المريخ");
  const en = detectOrbitCommandSim("go to mars");
  assert.deepStrictEqual(ar, { action: "focus", targetId: "mars" });
  assert.deepStrictEqual(en, { action: "focus", targetId: "mars" });
});

test("contextMemory resolves implicit pronoun follow-up questions", async () => {
  const contextMem = await import(pathToFileURL(path.join(root, "ai", "contextMemory.js")).href);
  const ref = contextMem.resolveContextualReference("كم قمراً يدور حوله؟", "mars");
  assert.strictEqual(ref.useCurrentTopic, true);
  assert.strictEqual(ref.hint.pronoun, true);

  const refTemp = contextMem.resolveContextualReference("ما هي درجة حرارته؟", "jupiter");
  assert.strictEqual(refTemp.useCurrentTopic, true);
});

test("entityExtraction uses word boundary matching", async () => {
  const entityExt = await import(pathToFileURL(path.join(root, "ai", "entityExtraction.js")).href);
  const kbModule = await import(pathToFileURL(path.join(root, "ai", "knowledgeBase.js")).href);
  const kb = await kbModule.loadKnowledgeBase();

  const matched = entityExt.extractEntities("أخبرني عن كوكب المريخ وقمره فوبوس", kb);
  const ids = matched.map((m) => m.id);
  assert.ok(ids.includes("mars"));
});

if (failures.length) {
  console.error("\nBot scenario tests failed:");
  failures.forEach((f, i) => console.error(`${i + 1}. ${f}`));
  process.exit(1);
}

console.log("\nAll bot scenario tests passed.");
