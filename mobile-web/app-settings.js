(() => {
  const STORAGE_KEY = "astronomydz_settings_v1";
  const CITY_COORDS = Object.freeze({
    algiers: { lat: 36.7538, lon: 3.0588, ar: "الجزائر", en: "Algiers" },
    oran: { lat: 35.6981, lon: -0.6348, ar: "وهران", en: "Oran" },
    constantine: { lat: 36.365, lon: 6.6147, ar: "قسنطينة", en: "Constantine" },
    tamanrasset: { lat: 22.785, lon: 5.5228, ar: "تمنراست", en: "Tamanrasset" },
    mecca: { lat: 21.4225, lon: 39.8262, ar: "مكة", en: "Mecca" },
    greenwich: { lat: 51.4769, lon: 0, ar: "غرينتش", en: "Greenwich" }
  });

  const DEFAULTS = Object.freeze({
    lang: "ar",
    quality: "auto",
    soundMode: "cinematic",
    soundVolume: 0.45,
    soundEnabled: true,
    motion: "full",
    city: "algiers",
    customCityName: "",
    customLat: 36.7538,
    customLon: 3.0588,
    tempUnit: "c",
    distUnit: "km",
    orbitInstantMode: true,
    narratorRate: 1.0
  });

  const QUALITY_SET = new Set(["auto", "ultra", "high", "balanced", "low"]);
  const SOUND_SET = new Set(["cinematic", "nasa", "deep", "orbital", "off"]);
  const MOTION_SET = new Set(["full", "reduced", "minimal"]);
  const LANG_SET = new Set(["ar", "en", "fr"]);

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function motionScale(motion) {
    if (motion === "reduced") return 0.6;
    if (motion === "minimal") return 0.25;
    return 1;
  }

  function normalize(input) {
    const raw = (input && typeof input === "object") ? input : {};
    const migratedSoundMode = typeof raw.soundMode === "string"
      ? raw.soundMode
      : (typeof raw.sound === "string" ? raw.sound : DEFAULTS.soundMode);

    const normalized = {
      lang: LANG_SET.has(raw.lang) ? raw.lang : DEFAULTS.lang,
      quality: QUALITY_SET.has(raw.quality) ? raw.quality : DEFAULTS.quality,
      soundMode: SOUND_SET.has(migratedSoundMode) ? migratedSoundMode : DEFAULTS.soundMode,
      soundVolume: clamp(Number(raw.soundVolume), 0, 1),
      soundEnabled: typeof raw.soundEnabled === "boolean" ? raw.soundEnabled : DEFAULTS.soundEnabled,
      motion: MOTION_SET.has(raw.motion) ? raw.motion : DEFAULTS.motion,
      city: (raw.city === "custom" || Object.prototype.hasOwnProperty.call(CITY_COORDS, raw.city)) ? raw.city : DEFAULTS.city,
      customCityName: typeof raw.customCityName === "string" ? raw.customCityName.slice(0, 48).trim() : "",
      customLat: Number.isFinite(Number(raw.customLat)) ? clamp(Number(raw.customLat), -90, 90) : DEFAULTS.customLat,
      customLon: Number.isFinite(Number(raw.customLon)) ? clamp(Number(raw.customLon), -180, 180) : DEFAULTS.customLon,
      tempUnit: raw.tempUnit === "k" ? "k" : "c",
      distUnit: raw.distUnit === "au" ? "au" : "km",
      orbitInstantMode: typeof raw.orbitInstantMode === "boolean" ? raw.orbitInstantMode : DEFAULTS.orbitInstantMode,
      narratorRate: clamp(Number(raw.narratorRate), 0.85, 1.25)
    };

    if (!Number.isFinite(normalized.narratorRate)) {
      normalized.narratorRate = DEFAULTS.narratorRate;
    }

    if (!Number.isFinite(normalized.soundVolume)) {
      normalized.soundVolume = DEFAULTS.soundVolume;
    }

    if (normalized.soundMode === "off") {
      normalized.soundEnabled = false;
    }

    return normalized;
  }

  function emit(settings) {
    window.dispatchEvent(new CustomEvent("adz:settings-changed", { detail: settings }));
  }

  function applyToDocument(settings) {
    const cfg = normalize(settings);
    const root = document.documentElement;
    if (!root) return cfg;

    root.lang = cfg.lang;
    root.dir = cfg.lang === "ar" ? "rtl" : "ltr";
    root.dataset.quality = cfg.quality;
    root.dataset.motion = cfg.motion;
    root.dataset.soundMode = cfg.soundMode;
    root.style.setProperty("--adz-motion-scale", String(motionScale(cfg.motion)));

    const applyBodyClasses = () => {
      if (!document.body) return;
      document.body.classList.toggle("dz-reduced-motion", cfg.motion === "reduced" || cfg.motion === "minimal");
      const cap = window.ADZCapability?.classifyDevice?.();
      if (cap) {
        document.body.classList.toggle("dz-mobile-perf", cap.tier === "mobile-low");
      }
    };
    if (document.body) applyBodyClasses();
    else if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", applyBodyClasses, { once: true });
    }
    return cfg;
  }

  function readRaw() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  }

  function load() {
    return normalize({ ...DEFAULTS, ...(readRaw() || {}) });
  }

  function save(nextSettings) {
    const finalSettings = normalize({ ...DEFAULTS, ...(nextSettings || {}) });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(finalSettings));
    applyToDocument(finalSettings);
    emit(finalSettings);
    return finalSettings;
  }

  function update(partialSettings) {
    const merged = { ...load(), ...(partialSettings || {}) };
    return save(merged);
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    const cfg = load();
    applyToDocument(cfg);
    emit(cfg);
  });

  const initial = load();
  applyToDocument(initial);

  function getCityCoords(cityId) {
    const cfg = load();
    const id = cityId || cfg.city;
    if (id === "custom") {
      const label = cfg.customCityName || `${cfg.customLat.toFixed(2)}°, ${cfg.customLon.toFixed(2)}°`;
      return { lat: cfg.customLat, lon: cfg.customLon, ar: label, en: label };
    }
    return CITY_COORDS[id] || CITY_COORDS.algiers;
  }

  window.ADZSettings = {
    STORAGE_KEY,
    DEFAULTS,
    CITY_COORDS,
    getCityCoords,
    normalize,
    load,
    save,
    update,
    applyToDocument,
    motionScale
  };
})();
