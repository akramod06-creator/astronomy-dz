/**
 * Astronomy DZ — Unified Explorer Passport (XP, Tracks, Visits, Observations & Export)
 * Bridges progress across Planets, Astrophysics Lab, Scholars, Quran, Sky Explorer, Orbit, and Bot.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ADZPassport = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  const PASSPORT_KEY = "astronomydz_passport_v1";

  const RANKS = [
    { minXp: 0, title: "مبتدئ في الرصد", badge: "🔭" },
    { minXp: 60, title: "راصد السماء", badge: "🌙" },
    { minXp: 150, title: "مستكشف المجموعة الشمسية", badge: "🪐" },
    { minXp: 280, title: "باحث في الفيزياء الفلكية", badge: "⚛️" },
    { minXp: 450, title: "كبير الفلكيين — Astronomy DZ", badge: "👑" }
  ];

  function createEmptyState() {
    return {
      version: 1,
      xp: 0,
      visitedWorlds: [],
      completedMissions: [],
      observations: [],
      unlockedModules: [],
      updatedAt: Date.now()
    };
  }

  function safeReadStorage(key) {
    try {
      return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function safeWriteStorage(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, val);
    } catch {
      // Ignore storage quota / privacy blocks.
    }
  }

  function syncLegacyProgress(state) {
    let changed = false;
    const addMissions = (ids, xpEach = 20) => {
      if (!Array.isArray(ids)) return;
      ids.forEach((id) => {
        if (id && !state.completedMissions.includes(id)) {
          state.completedMissions.push(id);
          state.xp += xpEach;
          changed = true;
        }
      });
    };

    try {
      const labRaw = safeReadStorage("adz_astrophysics_lab_v2");
      if (labRaw) {
        const lab = JSON.parse(labRaw);
        const labIds = Array.isArray(lab.done)
          ? lab.done
          : (lab.missions && typeof lab.missions === "object" ? Object.keys(lab.missions).filter((k) => lab.missions[k]) : []);
        addMissions(labIds.map((id) => `lab:${id}`), 25);
      }
    } catch { /* ignore */ }

    try {
      const schRaw = safeReadStorage("adz_scholars_mastery_v2");
      if (schRaw) {
        const sch = JSON.parse(schRaw);
        addMissions((sch.done || []).map((id) => `scholar:${id}`), 25);
      }
    } catch { /* ignore */ }

    try {
      const quranRaw = safeReadStorage("adz_quran_contemplation_v2") || safeReadStorage("adz_quran_mastery_v2");
      if (quranRaw) {
        const q = JSON.parse(quranRaw);
        addMissions((q.done || []).map((id) => `quran:${id}`), 20);
      }
    } catch { /* ignore */ }

    try {
      const pRaw = safeReadStorage("adz_planets_progress_v2") || safeReadStorage("adz_planets_progress_v1");
      if (pRaw) {
        const p = JSON.parse(pRaw);
        if (Array.isArray(p.visited)) {
          p.visited.forEach((w) => {
            if (w && !state.visitedWorlds.includes(w)) {
              state.visitedWorlds.push(w);
              state.xp += 10;
              changed = true;
            }
          });
        }
      }
    } catch { /* ignore */ }

    return changed;
  }

  function load() {
    let state = createEmptyState();
    try {
      const raw = safeReadStorage(PASSPORT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state = { ...state, ...parsed };
        }
      }
    } catch { /* ignore */ }
    if (!Array.isArray(state.visitedWorlds)) state.visitedWorlds = [];
    if (!Array.isArray(state.completedMissions)) state.completedMissions = [];
    if (!Array.isArray(state.observations)) state.observations = [];
    if (!Array.isArray(state.unlockedModules)) state.unlockedModules = [];
    if (syncLegacyProgress(state)) save(state);
    return state;
  }

  function save(state) {
    state.updatedAt = Date.now();
    safeWriteStorage(PASSPORT_KEY, JSON.stringify(state));
    return state;
  }

  function getRank(xp) {
    let current = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i += 1) {
      if (xp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { current, next };
  }

  function recordModuleVisit(moduleId) {
    const state = load();
    if (moduleId && !state.unlockedModules.includes(moduleId)) {
      state.unlockedModules.push(moduleId);
      state.xp += 10;
      save(state);
    }
    return state;
  }

  function recordWorldVisit(worldId) {
    const state = load();
    if (worldId && !state.visitedWorlds.includes(worldId)) {
      state.visitedWorlds.push(worldId);
      state.xp += 15;
      save(state);
    }
    return state;
  }

  function recordMission(missionId, xp = 25) {
    const state = load();
    if (missionId && !state.completedMissions.includes(missionId)) {
      state.completedMissions.push(missionId);
      state.xp += Math.max(0, Number(xp) || 0);
      save(state);
    }
    return state;
  }

  function logObservation(entry) {
    if (!entry || !entry.target) return load();
    const state = load();
    state.observations.unshift({
      target: String(entry.target),
      note: String(entry.note || ""),
      lat: Number(entry.lat) || 0,
      lon: Number(entry.lon) || 0,
      at: new Date().toISOString()
    });
    state.observations = state.observations.slice(0, 60);
    state.xp += 10;
    save(state);
    return state;
  }

  function exportJson() {
    return JSON.stringify(load(), null, 2);
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || typeof parsed.xp !== "number") {
      throw new Error("ملف جواز المستكشف غير صالح");
    }
    const clean = {
      ...createEmptyState(),
      ...parsed,
      visitedWorlds: Array.isArray(parsed.visitedWorlds) ? parsed.visitedWorlds : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
      unlockedModules: Array.isArray(parsed.unlockedModules) ? parsed.unlockedModules : []
    };
    return save(clean);
  }

  return {
    RANKS,
    load,
    save,
    getRank,
    recordModuleVisit,
    recordWorldVisit,
    recordMission,
    logObservation,
    exportJson,
    importJson
  };
});
