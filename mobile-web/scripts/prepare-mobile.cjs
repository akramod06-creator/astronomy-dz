const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "mobile-web");

const MOBILE_ENTRIES = [
  "404.html",
  "ai",
  "app-settings.js",
  "assets",
  "astro-bot-bg.jpg",
  "astronomyData.js",
  "bot.html",
  "bot.js",
  "chatbot.js",
  "favicon.ico",
  "identity-theme.css",
  "index.html",
  "manifest.webmanifest",
  "mission-studio.html",
  "mission-studio.js",
  "arab-navigation.html",
  "arab-navigation.js",
  "offline.html",
  "orbit.html",
  "orbit.js",
  "orbit-modules",
  "planets.html",
  "planets.js",
  "pwa-register.js",
  "quran.html",
  "quran.js",
  "scholars.html",
  "scholars.js",
  "scripts",
  "settings.html",
  "shared",
  "astrophysics-lab.html",
  "astrophysics-lab.js",
  "space-events-engine.js",
  "space-explorer.html",
  "space-explorer.js",
  "style.css",
  "sw.js",
  "uiEffects.js"
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanOutDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
}

function copyEntry(relativePath) {
  const src = path.join(ROOT, relativePath);
  if (!fs.existsSync(src)) {
    console.warn(`[mobile:prepare] skipped missing: ${relativePath}`);
    return;
  }
  const dest = path.join(OUT_DIR, relativePath);
  ensureDir(path.dirname(dest));
  fs.cpSync(src, dest, { recursive: true, force: true });
}

cleanOutDir(OUT_DIR);
MOBILE_ENTRIES.forEach(copyEntry);

fs.writeFileSync(path.join(OUT_DIR, ".generated-by-mobile-prepare"), "ok\n", "utf8");
console.log(`[mobile:prepare] done -> ${path.relative(ROOT, OUT_DIR)}`);
