import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("planets.html", "utf8");
const js = fs.readFileSync("planets.js", "utf8");

// 1. Verify zero references to multi-megabyte raw png/8k jpg thumbnails in planets.js
assert.ok(!js.includes("assets/images/earth.png"), "Avoid 16.6MB earth.png download on planets page");
assert.ok(!js.includes("assets/textures/pluto.jpg"), "Avoid 14.7MB 8K pluto.jpg download on planets page");
assert.ok(!js.includes("assets/textures/moon.jpg"), "Avoid 14.7MB 8K moon.jpg download on planets page");

// 2. Verify every getElementById(...) in planets.js exists in planets.html
const idMatches = [...js.matchAll(/document\.getElementById\(["']([^"']+)["']\)/g)].map((m) => m[1]);
assert.ok(idMatches.length >= 30, `Expected 30+ DOM hooks, got ${idMatches.length}`);
for (const id of idMatches) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in planets.html`);
}

// 3. Execute planets.js inside a full mock DOM sandbox & exercise interactive controls
function makeCanvasCtx() {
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
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1
  };
}

class MockElement {
  constructor(tag = "div", id = "") {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.value = "";
    this.textContent = "";
    this._innerHTML = "";
    this.hidden = false;
    this.disabled = false;
    this.width = 260;
    this.height = 260;
    this.style = {};
    this.dataset = {};
    this.listeners = new Map();
    this.children = [];
    this.classList = {
      classes: new Set(),
      add: (...c) => c.forEach((x) => this.classList.classes.add(x)),
      remove: (...c) => c.forEach((x) => this.classList.classes.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (this.classList.classes.has(c)) this.classList.classes.delete(c);
          else this.classList.classes.add(c);
        } else if (force) this.classList.classes.add(c);
        else this.classList.classes.delete(c);
      },
      contains: (c) => this.classList.classes.has(c)
    };
  }
  set innerHTML(v) {
    this._innerHTML = String(v);
    // Parse planet image elements for querySelectorAll
    this._planetImgs = [...this._innerHTML.matchAll(/data-planet-img="([^"]+)"/g)].map((m) => {
      const im = new MockElement("img");
      im.dataset.planetImg = m[1];
      return im;
    });
  }
  get innerHTML() {
    return this._innerHTML;
  }
  getContext() {
    return makeCanvasCtx();
  }
  toDataURL() {
    return "data:image/png;base64,MOCK";
  }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatch(type, extra = {}) {
    const fns = this.listeners.get(type) || [];
    for (const fn of fns) fn({ target: this, preventDefault: () => {}, ...extra });
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  appendChild(node) {
    this.children.push(node);
    return node;
  }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
  querySelectorAll(sel) {
    if (sel === "img[data-planet-img]") return this._planetImgs || [];
    if (sel === "button") return this.children;
    return [];
  }
  closest() {
    return null;
  }
  setAttribute() {}
  removeAttribute() {}
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 260, height: 260 };
  }
  scrollIntoView() {}
}

const byId = new Map();
for (const id of idMatches) {
  const tag = id.toLowerCase().includes("canvas") ? "canvas"
    : (id.toLowerCase().includes("select") ? "select"
      : (id.toLowerCase().includes("input") ? "input" : "div"));
  byId.set(id, new MockElement(tag, id));
}
byId.set("anatomyLab", new MockElement("section", "anatomyLab"));
byId.get("calcWeightInput").value = "70";
byId.get("calcAgeInput").value = "20";

const storage = new Map();
const sandbox = {
  console,
  Math,
  Date,
  Number,
  String,
  Boolean,
  Array,
  Object,
  Map,
  Set,
  JSON,
  encodeURIComponent,
  setTimeout,
  clearTimeout,
  performance,
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  HTMLElement: MockElement,
  HTMLButtonElement: MockElement,
  localStorage: {
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k)
  },
  document: {
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => new MockElement(tag)
  }
};

vm.runInNewContext(js, sandbox, { filename: "planets.js" });

// Validate initial render outputs & verify all 13 real thumbnail files exist on disk
const renderedImgs = byId.get("objectCards").querySelectorAll("img[data-planet-img]");
assert.equal(renderedImgs.length, 13, "All 13 planetary cards render real thumbnail <img> tags");
let thumbsTotalBytes = 0;
for (const im of renderedImgs) {
  const thumbPath = `assets/images/thumbs/${im.dataset.planetImg}.jpg`;
  assert.ok(fs.existsSync(thumbPath), `Missing real thumbnail file: ${thumbPath}`);
  thumbsTotalBytes += fs.statSync(thumbPath).size;
}
assert.ok(thumbsTotalBytes < 350 * 1024, `All 13 thumbnails combined stay ultra-light (<350KB), got ${Math.round(thumbsTotalBytes/1024)}KB`);
assert.ok(byId.get("labLayerTabs").children.length === 4, "Earth default shows 4 interior layers");
assert.ok(byId.get("labLayerDetail").innerHTML.includes("مقاس"), "Earth layer carries measured provenance");
assert.ok(byId.get("calcWeightOut").textContent.includes("26.5"), `Mars 70kg weight = 26.5, got ${byId.get("calcWeightOut").textContent}`);

// Switch anatomy lab to all planets & dwarfs and ensure no crashes + proper provenance
for (const bodyId of ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "ceres", "eris", "haumea", "makemake"]) {
  byId.get("labBodySelect").value = bodyId;
  byId.get("labBodySelect").dispatch("change");
  assert.ok(byId.get("labLayerTabs").children.length >= 3, `${bodyId} renders >=3 interior layers`);
  assert.ok(byId.get("labMissions").innerHTML.includes("🛰️"), `${bodyId} shows missions strip`);
}

// Search & Sort check
byId.get("planetSearchInput").value = "المريخ";
byId.get("planetSearchInput").dispatch("input");
assert.equal(byId.get("objectCards").querySelectorAll("img[data-planet-img]").length, 1, "Search filters down to Mars");
byId.get("planetSearchInput").value = "";
byId.get("planetSearchInput").dispatch("input");
byId.get("planetSortSelect").value = "diameter";
byId.get("planetSortSelect").dispatch("change");
assert.equal(byId.get("objectCards").querySelectorAll("img[data-planet-img]")[0].dataset.planetImg, "jupiter", "Sort by diameter places Jupiter first");

// Quiz flow check
byId.get("startQuizBtn").dispatch("click");
assert.ok(byId.get("quizOptions").children.length === 3, "Quiz displays 3 options");

// Free fall check
byId.get("dropRunBtn").dispatch("click");

console.log("PLANETS_LAB_TESTS_OK", {
  cardsCount: 13,
  domHooksVerified: idMatches.length,
  marsWeight70kg: byId.get("calcWeightOut").textContent,
  jupiterTargetDropTime: byId.get("dropTargetStat").textContent
});
