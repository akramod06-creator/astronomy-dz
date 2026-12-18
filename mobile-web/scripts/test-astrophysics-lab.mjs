import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// 1. Ensure sky-atlas is cleanly removed and all navigation/cache references point to astrophysics-lab
assert.ok(!fs.existsSync("sky-atlas.html"), "sky-atlas.html should be removed");
assert.ok(!fs.existsSync("sky-atlas.js"), "sky-atlas.js should be removed");

const indexHtml = fs.readFileSync("index.html", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");
const prepMobile = fs.readFileSync("scripts/prepare-mobile.cjs", "utf8");
assert.ok(!indexHtml.includes("sky-atlas"), "index.html contains no leftover sky-atlas link");
assert.ok(indexHtml.includes("astrophysics-lab.html"), "index.html links to astrophysics-lab.html");
assert.ok(!swJs.includes("sky-atlas") && swJs.includes("astrophysics-lab.html"), "sw.js precaches astrophysics-lab");
assert.ok(!prepMobile.includes("sky-atlas") && prepMobile.includes("astrophysics-lab.js"), "prepare-mobile.cjs includes astrophysics-lab");

// 2. Verify every DOM element ID in astrophysics-lab.js exists in astrophysics-lab.html
const html = fs.readFileSync("astrophysics-lab.html", "utf8");
const js = fs.readFileSync("astrophysics-lab.js", "utf8");
const ids = [...js.matchAll(/\$\(["']([^"']+)["']\)/g)].map((m) => m[1]);
assert.ok(ids.length >= 38, `Expected 38+ DOM hooks, got ${ids.length}`);
for (const id of ids) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in astrophysics-lab.html`);
}

// 3. Execute astrophysics-lab.js in mock DOM & exercise interactive Investigation Cases, What-Ifs & Procedural Challenges
function makeCtx() {
  const grad = { addColorStop: () => {} };
  return {
    clearRect: () => {},
    fillRect: () => {},
    strokeRect: () => {},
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
    setTransform: () => {},
    setLineDash: () => {},
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
    font: "",
    shadowColor: "",
    shadowBlur: 0
  };
}

class MockEl {
  constructor(tag = "div", id = "") {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.value = "0";
    this.textContent = "";
    this.innerHTML = "";
    this.hidden = false;
    this.disabled = false;
    this.width = 620;
    this.height = 340;
    this.dataset = {};
    this.children = [];
    this.listeners = new Map();
    this.classList = {
      classes: new Set(),
      add: (...c) => c.forEach((x) => this.classList.classes.add(x)),
      toggle: (c, f) => (f === undefined ? (this.classList.classes.has(c) ? this.classList.classes.delete(c) : this.classList.classes.add(c)) : (f ? this.classList.classes.add(c) : this.classList.classes.delete(c))),
      contains: (c) => this.classList.classes.has(c)
    };
  }
  getContext() { return makeCtx(); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 620, height: 340 }; }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatch(type, extra = {}) {
    const fns = this.listeners.get(type) || [];
    for (const fn of fns) fn({ target: this, clientX: 0, clientY: 0, buttons: 0, pointerType: "mouse", ...extra });
  }
  querySelectorAll() { return this.children; }
  replaceChildren(...nodes) { this.children = nodes; }
  closest() { return null; }
}

const byId = new Map();
for (const id of ids) {
  byId.set(id, new MockEl(id.includes("Canvas") ? "canvas" : "div", id));
}
byId.get("scaleSlider").value = "7.1";
byId.get("specSlider").value = "0";
byId.get("starMassSlider").value = "1.0";
byId.get("starStageSlider").value = "18";
byId.get("bhPresetSlider").value = "1";
byId.get("bhAlignSlider").value = "8";
byId.get("bhDistSlider").value = "3.0";
byId.get("bhAimSlider").value = "2.80";

const hintBtns = ["scale", "spectrum", "stellar", "blackhole"].map((k) => {
  const b = new MockEl("button");
  b.dataset.hint = k;
  return b;
});

const storage = new Map();
const sandbox = {
  console,
  Math,
  Number,
  String,
  Boolean,
  Array,
  Object,
  Map,
  Set,
  JSON,
  setTimeout,
  window: { devicePixelRatio: 1 },
  localStorage: {
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, String(v))
  },
  document: {
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => new MockEl(tag),
    querySelectorAll: (sel) => (sel === "button[data-hint]" ? hintBtns : [])
  }
};

vm.runInNewContext(js, sandbox, { filename: "astrophysics-lab.js" });

// Case 1: Cosmic Scale Investigation (100 - 5,000 ly light travel -> e.g. Orion Nebula 10^19.3m ≈ 2,110 ly)
byId.get("scaleSlider").value = "19.3";
byId.get("scaleSlider").dispatch("input");
assert.ok(byId.get("scaleBadge").textContent.includes("الجبار"), `Expected Orion Nebula milestone at 10^19.3, got ${byId.get("scaleBadge").textContent}`);
assert.ok(byId.get("scaleQuestBanner").classList.contains("solved"), "Case 1 solved accurately");

// What-If 1: 100 years at light speed
byId.get("scaleWhatIfBtn").hidden = false;
byId.get("scaleWhatIfBox").hidden = true;
byId.get("scaleWhatIfBtn").dispatch("click");
assert.equal(byId.get("scaleWhatIfBox").hidden, false);
assert.ok(byId.get("scaleWhatIfBox").innerHTML.includes("1%"));

// Case 2: Infrared Lens Sweep + Direct Click on Hidden Protostar in Orion (nx=0.57, ny=0.44 -> clientX=353, clientY=150)
const specTab = new MockEl("button"); specTab.dataset.module = "spectrum";
byId.get("levelBar").dispatch("click", { target: specTab });
byId.get("specCanvas").dispatch("click", { clientX: 620 * 0.57, clientY: 340 * 0.44 });
assert.ok(byId.get("specQuestBanner").classList.contains("solved"), "Case 2 solved by clicking hidden protostar under IR lens");
assert.ok(byId.get("specScanNote").textContent.includes("HOPS 383"), "Protostar lock-on confirmed");

// Case 3: White Dwarf stellar end-state (<8 M_sun at stage >= 86%) + What-If 20 M_sun
const starTab = new MockEl("button"); starTab.dataset.module = "stellar";
byId.get("levelBar").dispatch("click", { target: starTab });
byId.get("starMassSlider").value = "1.0";
byId.get("starMassSlider").dispatch("input");
byId.get("starStageSlider").value = "90";
byId.get("starStageSlider").dispatch("input");
assert.ok(byId.get("starQuestBanner").classList.contains("solved"), "Case 3 solved when 1 M_sun star reaches White Dwarf stage");
byId.get("starWhatIfBox").hidden = true;
byId.get("starWhatIfBtn").dispatch("click");
assert.equal(byId.get("starWhatIfBox").hidden, false);

// Case 4: Critical Photon Slingshot (2.60 <= b <= 2.95) + Solar Black Hole What-If (2.95 km) + Deep Toggle
const bhTab = new MockEl("button"); bhTab.dataset.module = "blackhole";
byId.get("levelBar").dispatch("click", { target: bhTab });
byId.get("bhAimSlider").value = "2.75";
byId.get("bhAimSlider").dispatch("input");
byId.get("bhPulseBtn").dispatch("click");
assert.ok(byId.get("bhQuestBanner").classList.contains("solved"), "Case 4 solved by critical Photon Sphere slingshot");
assert.ok(byId.get("bhPhotonResult").textContent.includes("نجاح"));

byId.get("bhWhatIfBox").hidden = true;
byId.get("bhWhatIfBtn").dispatch("click");
assert.ok(byId.get("bhMetrics").innerHTML.includes("2.95 كم"), "1 M_sun Solar Black Hole has Rs ≈ 2.95 km");

const deepBtn = new MockEl("button"); deepBtn.dataset.depth = "deep";
byId.get("depthSwitch").dispatch("click", { target: deepBtn });
assert.ok(byId.get("bhExplain").innerHTML.includes("2.598 Rₛ"), "Deep mode cites b_crit ≈ 2.598 Rs");

// Check all 4 Investigation Cases & XP / Rank upgrade + Procedural Challenge + Hint
assert.ok(byId.get("missionSummary").textContent.includes("4/4"), `Expected 4/4 cases solved, got ${byId.get("missionSummary").textContent}`);
assert.ok(byId.get("xpBadge").textContent.includes("100 XP"), `Expected 100 XP after 4 cases, got ${byId.get("xpBadge").textContent}`);

hintBtns[3].dispatch("click");
assert.ok(byId.get("astroQuizFlash").textContent.includes("2.598"), "Hint button supplies physics hint");

byId.get("astroQuizStart").dispatch("click");
assert.equal(byId.get("astroQuizOpts").children.length, 3, "Procedural astrophysics challenge generates 3 options");

console.log("ASTROPHYSICS_LAB_TESTS_OK", {
  domHooksVerified: ids.length,
  xpBadge: byId.get("xpBadge").textContent,
  rankBadge: byId.get("rankBadge").textContent,
  missionsSummary: byId.get("missionSummary").textContent
});
