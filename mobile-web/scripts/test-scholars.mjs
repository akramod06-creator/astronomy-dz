import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("scholars.html", "utf8");
const js = fs.readFileSync("scholars.js", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");
const prepMobile = fs.readFileSync("scripts/prepare-mobile.cjs", "utf8");

assert.ok(swJs.includes("./scholars.js"), "sw.js precaches scholars.js");
assert.ok(prepMobile.includes("\"scholars.js\""), "prepare-mobile.cjs bundles scholars.js");

const ids = [...js.matchAll(/\$\(["']([^"']+)["']\)/g)].map((m) => m[1]);
assert.ok(ids.length >= 30, `Expected 30+ DOM hooks in scholars.js, got ${ids.length}`);
for (const id of ids) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in scholars.html`);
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
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    scale: () => {},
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
    const ev = { target: extra.target || this, clientX: extra.clientX || 0, clientY: extra.clientY || 0, ...extra };
    (this.listeners[type] || []).forEach((fn) => fn(ev));
  }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = [...nodes]; }
  getContext() { return makeCtx(); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 440, height: 220 }; }
}

const byId = new Map();
for (const id of ids) {
  const el = new MockEl(id, id.toLowerCase().includes("canvas") ? "canvas" : "div");
  if (id === "astroLat") el.value = "36.7";
  if (id === "astroHour") el.value = "315";
  if (id === "biruniHeight") el.value = "652";
  if (id === "biruniDip") el.value = "0.95";
  if (id === "tusiSpeed") el.value = "1.0";
  if (id === "battaniYears") el.value = "500";
  byId.set(id, el);
}

// Wire quest banner children & depth buttons
function makeBanner(id) {
  const b = byId.get(id);
  const titleEl = new MockEl(`${id}_t`);
  const descEl = new MockEl(`${id}_d`);
  const hintEl = new MockEl(`${id}_h`);
  hintEl.hidden = true;
  b.querySelector = (sel) => {
    if (sel === ".quest-title") return titleEl;
    if (sel === ".quest-desc") return descEl;
    if (sel === ".quest-hint") return hintEl;
    return null;
  };
  return { titleEl, descEl, hintEl };
}
makeBanner("astroQuestBanner");
makeBanner("biruniQuestBanner");
makeBanner("tusiQuestBanner");
makeBanner("sufiQuestBanner");

const depthSimple = new MockEl("dSimple", "button");
depthSimple.dataset.depth = "simple";
const depthDeep = new MockEl("dDeep", "button");
depthDeep.dataset.depth = "deep";
byId.get("scholarsDepthSwitch").querySelectorAll = () => [depthSimple, depthDeep];

const storage = new Map();
const winObj = {
  addEventListener: () => {}
};

const ctxObj = {
  console,
  Math,
  Date,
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
    querySelectorAll: () => []
  }
};
ctxObj.globalThis = ctxObj;

vm.runInNewContext(js, ctxObj, { filename: "scholars.js" });

const api = winObj.__SCHOLARS_LAB__;
assert.ok(api, "window.__SCHOLARS_LAB__ exposed");

// 1. Complete Astrolabe Quest (Toledo 39.8°, Vega, hour=180°)
byId.get("astroCitySelect").value = "toledo";
byId.get("astroCitySelect").dispatch("change");
byId.get("astroHour").value = "180";
byId.get("astroHour").dispatch("input");
assert.ok(api.getState().done.includes("case_astrolabe"), "Astrolabe quest completes at Toledo transit");

// 2. Verify Al-Biruni measurement sensitivity + completion
const badBiruni = api.computeBiruniMeasurement(652, 1.5);
assert.ok(badBiruni.rCalc < 4000, "Wrong angle produces inaccurate Earth radius (not hardcoded 6371!)");
byId.get("biruniAutoSnapBtn").dispatch("click");
const goodState = api.getState();
assert.ok(goodState.done.includes("case_biruni"), "Al-Biruni quest solves when calibrated to true tangent horizon");

// 3. Complete Tusi-Couple Quest (Trail active + Compare Equant active)
byId.get("tusiCompareBtn").dispatch("click");
assert.ok(api.getState().done.includes("case_tusi"), "Tusi quest solves when comparing against Ptolemy equant");

// 4. Complete Al-Sufi M31 Quest
const picked = api.inspectSufiAt(0.28, 0.34);
assert.equal(picked?.id, "m31", "Clicking M31 coords finds Andromeda");
assert.ok(api.getState().done.includes("case_sufi"), "Al-Sufi quest solves on finding M31");

// 5. Verify What-If sandboxes, Battani calendar precision, XP/Rank 100%, and procedural quiz
byId.get("zarqaliWhatIfBtn").dispatch("click");
assert.ok(!byId.get("zarqaliWhatIfBox").hidden && byId.get("zarqaliWhatIfBox").textContent.includes("بغداد"));
byId.get("biruniWhatIfBtn").dispatch("click");
assert.ok(!byId.get("biruniWhatIfBox").hidden && byId.get("biruniWhatIfBox").textContent.includes("البحر"));
assert.ok(byId.get("battaniOut").textContent.includes("500 سنة"), "Battani drift readout updates");

assert.equal(api.getState().xp, 100, "All 4 scholars quests yield 100 XP");
byId.get("quizGenBtn").dispatch("click");
assert.ok(byId.get("quizQuestion").textContent.length > 10, "Procedural quiz generator produces a question");

console.log("SCHOLARS_LAB_TESTS_OK", {
  domHooksVerified: ids.length,
  xpBadge: byId.get("scholarsXpBadge").textContent,
  rankBadge: byId.get("scholarsRankBadge").textContent,
  missionsSummary: byId.get("missionsSummary").textContent
});
