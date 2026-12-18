/**
 * Interactive Guided Missions Engine & Branded Photo Mode Capture (Pillar 5)
 *
 * Pure JS/Canvas module (zero Three.js bare imports).
 */

export const EXPLORATION_MISSIONS = Object.freeze([
  {
    id: "mars_geologist",
    titleAr: "جيولوجي المريخ",
    descAr: "اهبط على المريخ، تجوّل أو قُد العربة، وافحص صخرة رسوبية بالليزر.",
    icon: "🔬",
    check: (p) => p.landedWorlds.includes("mars") && p.scannedWorlds.includes("mars") && p.evaOrRoverUsed
  },
  {
    id: "moon_earthrise",
    titleAr: "شروق الأرض من القمر",
    descAr: "اهبط على القمر وارصد الأرض بحجمها الزاوي الكامل (~1.9°).",
    icon: "🌓",
    check: (p) => p.landedWorlds.includes("moon") && p.skyWatchedWorlds.includes("moon")
  },
  {
    id: "jupiter_plunger",
    titleAr: "غوّاص العاصفة العظمى",
    descAr: "غُص في الغلاف الجوي للمشتري حتى طبقة البرق أو عمق السحق (>8 بار).",
    icon: "⛈️",
    check: (p) => p.maxJupiterBar >= 8.0
  },
  {
    id: "titan_rover",
    titleAr: "ملاح بحيرات تيتان",
    descAr: "اهبط على تيتان وقُد عربة الاستكشاف 6×6 فوق الكثبان الهيدروكربونية.",
    icon: "🚙",
    check: (p) => p.roverWorlds.includes("titan")
  },
  {
    id: "interstellar_pioneer",
    titleAr: "رائد ما بعد الشمس",
    descAr: "فعّل طية الفضاء واستكشف بروكسيما أو ترابيست-1 أو الثقب الأسود.",
    icon: "🕳️",
    check: (p) => p.visitedInterstellar.length >= 1
  }
]);

const STORAGE_KEY = "astronomydz_missions_v1";

export function createMissionTracker({ storage = null } = {}) {
  const defaultState = {
    landedWorlds: [],
    scannedWorlds: [],
    skyWatchedWorlds: [],
    roverWorlds: [],
    flagsPlantedWorlds: [],
    visitedInterstellar: [],
    evaOrRoverUsed: false,
    maxJupiterBar: 0,
    completedIds: []
  };

  let state = { ...defaultState };
  if (storage?.getItem) {
    try {
      const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        state = {
          ...defaultState,
          ...parsed,
          landedWorlds: Array.isArray(parsed.landedWorlds) ? parsed.landedWorlds : [],
          scannedWorlds: Array.isArray(parsed.scannedWorlds) ? parsed.scannedWorlds : [],
          skyWatchedWorlds: Array.isArray(parsed.skyWatchedWorlds) ? parsed.skyWatchedWorlds : [],
          roverWorlds: Array.isArray(parsed.roverWorlds) ? parsed.roverWorlds : [],
          flagsPlantedWorlds: Array.isArray(parsed.flagsPlantedWorlds) ? parsed.flagsPlantedWorlds : [],
          visitedInterstellar: Array.isArray(parsed.visitedInterstellar) ? parsed.visitedInterstellar : [],
          completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : []
        };
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  const persist = () => {
    if (!storage?.setItem) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  };

  const evaluateUnlocks = () => {
    const newlyCompleted = [];
    for (const m of EXPLORATION_MISSIONS) {
      if (!state.completedIds.includes(m.id) && m.check(state)) {
        state.completedIds.push(m.id);
        newlyCompleted.push(m);
      }
    }
    if (newlyCompleted.length) persist();
    return newlyCompleted;
  };

  const pushUnique = (arr, val) => {
    if (!val || arr.includes(val)) return false;
    arr.push(val);
    return true;
  };

  const recordLanding = (worldId) => {
    if (!pushUnique(state.landedWorlds, worldId)) return evaluateUnlocks();
    persist();
    return evaluateUnlocks();
  };

  const recordGeologyScan = (worldId) => {
    pushUnique(state.scannedWorlds, worldId);
    persist();
    return evaluateUnlocks();
  };

  const recordEvaOrRover = (worldId, isRover = false) => {
    state.evaOrRoverUsed = true;
    if (isRover) pushUnique(state.roverWorlds, worldId);
    persist();
    return evaluateUnlocks();
  };

  const recordSkyLook = (worldId) => {
    if (!pushUnique(state.skyWatchedWorlds, worldId)) return evaluateUnlocks();
    persist();
    return evaluateUnlocks();
  };

  const recordGasDivePressure = (worldId, pressureBar = 0) => {
    if (worldId === "jupiter" && pressureBar > state.maxJupiterBar) {
      state.maxJupiterBar = pressureBar;
      persist();
      return evaluateUnlocks();
    }
    return [];
  };

  const recordInterstellarVisit = (sectorId) => {
    if (!sectorId || sectorId === "solar_system") return [];
    pushUnique(state.visitedInterstellar, sectorId);
    persist();
    return evaluateUnlocks();
  };

  const recordFlagPlant = (worldId) => {
    if (!worldId) return evaluateUnlocks();
    pushUnique(state.flagsPlantedWorlds, worldId);
    persist();
    return evaluateUnlocks();
  };

  const getSummary = () => ({
    total: EXPLORATION_MISSIONS.length,
    completedCount: state.completedIds.length,
    completedIds: [...state.completedIds],
    missions: EXPLORATION_MISSIONS.map((m) => ({
      ...m,
      done: state.completedIds.includes(m.id)
    }))
  });

  const renderHtml = () => {
    const sum = getSummary();
    const nextMission = sum.missions.find((m) => !m.done);
    return (
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">` +
      `<strong>🏆 سجل المهام الفلكية</strong>` +
      `<span style="color:#fde047;">${sum.completedCount} / ${sum.total}</span></div>` +
      sum.missions.map((m) => (
        `<div style="font-size:11px;line-height:1.45;opacity:${m.done ? 1 : 0.72};color:${m.done ? "#6ee7b7" : "#cbd5e1"};">` +
        `${m.done ? "✅" : m.icon} <strong>${m.titleAr}</strong>` +
        (!m.done && nextMission?.id === m.id ? `<div style="font-size:10.5px;color:#93c5fd;margin-inline-start:16px;">${m.descAr}</div>` : "") +
        `</div>`
      )).join("")
    );
  };

  return {
    recordLanding,
    recordGeologyScan,
    recordEvaOrRover,
    recordSkyLook,
    recordGasDivePressure,
    recordInterstellarVisit,
    recordFlagPlant,
    getSummary,
    renderHtml
  };
}

/**
 * Composites live WebGL canvas + sky overlay + circular Astronomy DZ mission crest watermark
 * into a downloadable crisp PNG data URL.
 */
export function composeAstronomyDzPhotoDataUrl({
  webglCanvas,
  overlayCanvas = null,
  badgeImg = null,
  caption = "Astronomy DZ — Solar System Explorer",
  subCaption = "",
  telemetryTag = ""
} = {}) {
  if (!webglCanvas || typeof document === "undefined") return null;
  const w = webglCanvas.width || 1280;
  const h = webglCanvas.height || 720;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(webglCanvas, 0, 0, w, h);
  if (overlayCanvas && overlayCanvas.width > 0 && overlayCanvas.height > 0) {
    ctx.drawImage(overlayCanvas, 0, 0, w, h);
  }

  // Bottom dark cinematic gradient footer with circular Astronomy DZ crest
  const barH = Math.max(66, Math.round(h * 0.11));
  const grad = ctx.createLinearGradient(0, h - barH, 0, h);
  grad.addColorStop(0, "rgba(2, 6, 15, 0)");
  grad.addColorStop(0.4, "rgba(2, 6, 15, 0.72)");
  grad.addColorStop(1, "rgba(2, 6, 15, 0.92)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, h - barH, w, barH);

  const crestSize = Math.max(42, Math.round(barH * 0.72));
  const cx = w - crestSize * 0.85 - 16;
  const cy = h - barH * 0.5 + 4;
  if (badgeImg && (badgeImg.complete || badgeImg.naturalWidth)) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, crestSize * 0.5, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(badgeImg, cx - crestSize * 0.5, cy - crestSize * 0.5, crestSize, crestSize);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, crestSize * 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  ctx.textAlign = "right";
  ctx.fillStyle = "#fde68a";
  ctx.font = `700 ${Math.max(15, Math.round(h * 0.024))}px "Cairo","Segoe UI",sans-serif`;
  ctx.fillText(caption, cx - crestSize * 0.75, cy - 4);
  if (subCaption) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `500 ${Math.max(12, Math.round(h * 0.017))}px "Cairo","Segoe UI",sans-serif`;
    ctx.fillText(subCaption, cx - crestSize * 0.75, cy + Math.max(16, Math.round(h * 0.022)));
  }

  if (telemetryTag) {
    const padX = 14;
    const tagFontSize = Math.max(12, Math.round(h * 0.017));
    ctx.font = `700 ${tagFontSize}px "Cairo","Segoe UI",sans-serif`;
    const tagW = Math.min(w * 0.56, ctx.measureText(telemetryTag).width + padX * 2);
    ctx.fillStyle = "rgba(3, 10, 26, 0.78)";
    ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
    ctx.lineWidth = 1.4;
    ctx.fillRect(16, 16, tagW, tagFontSize + 14);
    ctx.strokeRect(16, 16, tagW, tagFontSize + 14);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(telemetryTag, 16 + padX, 16 + tagFontSize + 3);
  }

  return out.toDataURL("image/png");
}
