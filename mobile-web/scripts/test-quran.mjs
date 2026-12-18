import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("quran.html", "utf8");
const js = fs.readFileSync("quran.js", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");
const prepMobile = fs.readFileSync("scripts/prepare-mobile.cjs", "utf8");

assert.ok(swJs.includes("./quran.js"), "sw.js precaches quran.js");
assert.ok(prepMobile.includes("\"quran.js\""), "prepare-mobile.cjs bundles quran.js");

const ids = [...js.matchAll(/\$\(["']([^"']+)["']\)/g)].map((m) => m[1]);
assert.ok(ids.length >= 36, `Expected 36+ DOM hooks in quran.js, got ${ids.length}`);
for (const id of ids) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in quran.html`);
}

function makeCtx() {
  const grad = { addColorStop: () => {} };
  return {
    clearRect: () => {},
    fillRect: () => {},
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    ellipse: () => {},
    clip: () => {},
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    setLineDash: () => {},
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: ""
  };
}

class MockEl {
  constructor(id = "", tag = "div") {
    this.id = id;
    this.tagName = tag.toUpperCase();
    this.value = "1";
    this.textContent = "";
    this.hidden = false;
    this.dataset = {};
    this.style = {};
    this.children = [];
    this.listeners = {};
    this._classes = new Set();
    const self = this;
    this.classList = {
      add: (...c) => c.forEach((x) => self._classes.add(x)),
      remove: (...c) => c.forEach((x) => self._classes.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (self._classes.has(c)) self._classes.delete(c);
          else self._classes.add(c);
        } else if (force) self._classes.add(c);
        else self._classes.delete(c);
      },
      contains: (c) => self._classes.has(c)
    };
  }
  addEventListener(type, fn) {
    (this.listeners[type] ||= []).push(fn);
  }
  dispatch(type, extra = {}) {
    const ev = { target: extra.target || this, ...extra };
    (this.listeners[type] || []).forEach((fn) => fn(ev));
  }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  insertAdjacentElement() {}
  appendChild(ch) { this.children.push(ch); return ch; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = [...nodes]; }
  getContext() { return makeCtx(); }
}

const byId = new Map();
for (const id of ids) {
  const el = new MockEl(id, id.toLowerCase().includes("canvas") ? "canvas" : "div");
  if (id === "vlabMoonSlider") el.value = "7";
  if (id === "vlabOrbitSlider") el.value = "1.00";
  if (id === "vlabDaySpeedSlider") el.value = "1.0";
  if (id === "vlabShieldSlider") el.value = "90";
  if (id === "vlabLightDistSlider") el.value = "25";
  if (id === "vlabExpandSlider") el.value = "1.60";
  if (id === "vlabCanvas") { el.width = 360; el.height = 205; }
  if (id === "ramadanMoonCanvas") { el.width = 44; el.height = 44; }
  byId.set(id, el);
}

// Quest banner mock children
const qb = byId.get("vlabQuestBanner");
const qbTitle = new MockEl("qbTitle");
const qbDesc = new MockEl("qbDesc");
const qbHint = new MockEl("qbHint");
qbHint.hidden = true;
const qbHintBtn = new MockEl("qbHintBtn", "button");
qb.querySelector = (sel) => {
  if (sel === ".quest-title") return qbTitle;
  if (sel === ".quest-desc") return qbDesc;
  if (sel === ".quest-hint") return qbHint;
  if (sel === "button[data-vlab-hint]") return qbHintBtn;
  return null;
};

// Mock 13 cards
const mockCards = Array.from({ length: 13 }, (_, idx) => {
  const c = new MockEl(`card_${idx}`, "article");
  const h2 = new MockEl(`h2_${idx}`, "h2");
  h2.textContent = `محور ${idx + 1}`;
  const src = new MockEl(`src_${idx}`, "div");
  c.querySelector = (sel) => {
    if (sel === "h2") return h2;
    if (sel === ".sources") return src;
    return null;
  };
  return c;
});

const depthBtns = ["simple", "deep"].map((d) => {
  const b = new MockEl(`d_${d}`, "button");
  b.dataset.depth = d;
  return b;
});
byId.get("quranDepthSwitch").querySelectorAll = () => depthBtns;

const storage = new Map();
const winObj = {};
const ctxObj = {
  console,
  Math,
  Date,
  Intl,
  Number,
  String,
  Boolean,
  Array,
  Object,
  JSON,
  Set,
  Map,
  window: winObj,
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v))
  },
  document: {
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => new MockEl("", tag),
    querySelectorAll: (sel) => {
      if (sel === ".cards .card") return mockCards;
      return [];
    }
  }
};
ctxObj.globalThis = ctxObj;

vm.runInNewContext(js, ctxObj, { filename: "quran.js" });

const api = winObj.__QURAN_LAB__;
assert.ok(api, "window.__QURAN_LAB__ exposed");

// 1. Ramadan 30-day advancement check
byId.get("ramadanDoneBtn").dispatch("click");
assert.ok(byId.get("ramadanPlanDay").textContent.includes("30"), "Ramadan plan advances and updates display");

// 2. Quest 1: Arjoon Moon Cradle (day 27.2)
api.setVLabMode("moon");
byId.get("vlabMoonSlider").value = "27.2";
byId.get("vlabMoonSlider").dispatch("input");
assert.ok(api.getState().done.includes("q_moon_cradle"), "Moon cradle quest completes at age 27.2d");

// 3. Quest 2: Orbital balance
api.setVLabMode("orbit");
byId.get("vlabOrbitSlider").value = "1.02";
byId.get("vlabOrbitSlider").dispatch("input");
assert.ok(api.getState().done.includes("q_orbit_balance"), "Orbit balance quest completes at 1.02x");

// 4. Quest 3: Atmospheric shield + meteor burst
api.setVLabMode("shield");
byId.get("vlabShieldSlider").value = "90";
byId.get("vlabMeteorBtn").dispatch("click");
assert.ok(api.getState().done.includes("q_atmos_shield"), "Atmospheric shield quest completes with meteor wave at >=80%");

// 5. Quest 4: Cosmic Expansion Redshift (>= 2.20x)
api.setVLabMode("expand");
byId.get("vlabExpandSlider").value = "2.50";
byId.get("vlabExpandSlider").dispatch("input");
assert.ok(api.getState().done.includes("q_cosmic_redshift"), "Cosmic redshift quest completes at >=2.20x");

// 6. Test remaining modes (daynight, lighttime) & deep switch & procedural quiz
api.setVLabMode("daynight");
api.setVLabMode("lighttime");
byId.get("quranDepthSwitch").dispatch("click", { target: { closest: () => depthBtns[1] } });
assert.equal(api.getState().depth, "deep", "Depth switch toggles to deep physics mode");

assert.equal(api.getState().xp, 100, "All 4 Quran lab quests yield 100 XP");
byId.get("qQuizGenBtn").dispatch("click");
assert.ok(byId.get("qQuizQuestion").textContent.length > 10, "Procedural contemplative challenge generates");

console.log("QURAN_LAB_TESTS_OK", {
  domHooksVerified: ids.length,
  cardsDecorated: mockCards.length,
  xpBadge: byId.get("quranXpBadge").textContent,
  rankBadge: byId.get("quranRankBadge").textContent,
  missionsSummary: byId.get("quranMissionsSummary").textContent
});
