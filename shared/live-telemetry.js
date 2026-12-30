/**
 * Astronomy DZ — Live Space Telemetry Client (ISS, NOAA Kp Space Weather & JPL NEO)
 * Uses /api/space-live when deployed, direct public CORS fallback on GitHub Pages, and local 3m cache.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ADZLiveTelemetry = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  const CACHE_KEY = "adz_live_telemetry_v1";
  const WEATHER_KEY = "adz_live_space_weather_v1";
  const CACHE_TTL_MS = 180000;

  function readCached(maxAgeMs = CACHE_TTL_MS) {
    try {
      if (typeof localStorage === "undefined") return null;
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.savedAt !== "number") return null;
      if (Date.now() - parsed.savedAt > maxAgeMs) return null;
      return parsed.payload;
    } catch {
      return null;
    }
  }

  function writeCache(payload) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), payload }));
      if (payload?.spaceWeather) {
        localStorage.setItem(WEATHER_KEY, JSON.stringify({
          kp: payload.spaceWeather.kp,
          auroraLevel: payload.spaceWeather.auroraLevel,
          savedAt: Date.now()
        }));
      }
    } catch { /* ignore */ }
  }

  async function fetchJsonQuick(url, timeoutMs = 3500) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, { signal: controller?.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchLive({ forceRefresh = false } = {}) {
    if (!forceRefresh) {
      const cached = readCached();
      if (cached) return cached;
    }

    const canUseProxy = (
      typeof location !== "undefined"
      && (location.protocol === "http:" || location.protocol === "https:")
      && !/github\.io$/i.test(location.hostname || "")
      && !/^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/i.test(location.hostname || "")
    );

    if (canUseProxy) {
      try {
        const data = await fetchJsonQuick("/api/space-live", 4500);
        if (data && (data.iss || data.spaceWeather || data.neoCloseApproaches?.length)) {
          writeCache(data);
          return data;
        }
      } catch { /* fallback to direct public CORS endpoints */ }
    }

    const [issRes, kpRes] = await Promise.allSettled([
      fetchJsonQuick("https://api.wheretheiss.at/v1/satellites/25544", 3500),
      fetchJsonQuick("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json", 3500)
    ]);

    const payload = {
      ok: false,
      fetchedAt: new Date().toISOString(),
      iss: null,
      spaceWeather: null,
      neoCloseApproaches: []
    };

    if (issRes.status === "fulfilled" && Number.isFinite(Number(issRes.value?.latitude))) {
      payload.iss = {
        lat: Number(issRes.value.latitude),
        lon: Number(issRes.value.longitude),
        altitudeKm: Math.round(Number(issRes.value.altitude) || 420),
        velocityKmh: Math.round(Number(issRes.value.velocity) || 27600),
        visibility: String(issRes.value.visibility || "unknown"),
        provenance: "MEASURED"
      };
      payload.ok = true;
    }

    if (kpRes.status === "fulfilled" && Array.isArray(kpRes.value) && kpRes.value.length > 1) {
      const latest = kpRes.value[kpRes.value.length - 1];
      const kp = Number(latest?.[1]);
      if (Number.isFinite(kp)) {
        payload.spaceWeather = {
          kp: Number(kp.toFixed(2)),
          gScale: kp >= 5 ? `G${Math.min(5, Math.floor(kp) - 4)}` : "G0",
          auroraLevel: Math.min(1, Math.max(0.1, kp / 9)),
          observedAt: String(latest?.[0] || payload.fetchedAt),
          provenance: "MEASURED"
        };
        payload.ok = true;
      }
    }

    if (payload.ok) {
      writeCache(payload);
      return payload;
    }

    const stale = readCached(7 * 86400000);
    if (stale) return { ...stale, stale: true };

    return {
      ok: false,
      offline: true,
      fetchedAt: new Date().toISOString(),
      iss: null,
      spaceWeather: null,
      neoCloseApproaches: []
    };
  }

  function computeIssDistanceFromObserverKm(iss, observerLatDeg, observerLonDeg) {
    if (!iss || !Number.isFinite(iss.lat) || !Number.isFinite(iss.lon)) return null;
    const R = 6371;
    const toRad = Math.PI / 180;
    const dLat = (iss.lat - observerLatDeg) * toRad;
    const dLon = (iss.lon - observerLonDeg) * toRad;
    const a = Math.sin(dLat / 2) ** 2
      + Math.cos(observerLatDeg * toRad) * Math.cos(iss.lat * toRad) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  return {
    fetchLive,
    computeIssDistanceFromObserverKm
  };
});
