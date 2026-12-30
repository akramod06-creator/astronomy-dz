/**
 * Vercel Serverless Live Space Telemetry Endpoint (/api/space-live)
 * Aggregates authentic public feeds (with timeout & graceful degradation):
 * - ISS current position & velocity (wheretheiss.at)
 * - NOAA SWPC Planetary Kp Index (services.swpc.noaa.gov)
 * - JPL CNEOS Near-Earth Object close approaches (ssd-api.jpl.nasa.gov)
 */
async function fetchJsonWithTimeout(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "public, s-maxage=180, stale-while-revalidate=600");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const nowIso = new Date().toISOString();
  const [issRes, kpRes, neoRes] = await Promise.allSettled([
    fetchJsonWithTimeout("https://api.wheretheiss.at/v1/satellites/25544"),
    fetchJsonWithTimeout("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"),
    fetchJsonWithTimeout("https://ssd-api.jpl.nasa.gov/cad.api?dist-max=0.05&date-min=now&date-max=%2B14&sort=dist&limit=4")
  ]);

  let iss = null;
  if (issRes.status === "fulfilled" && issRes.value && Number.isFinite(Number(issRes.value.latitude))) {
    iss = {
      lat: Number(issRes.value.latitude),
      lon: Number(issRes.value.longitude),
      altitudeKm: Math.round(Number(issRes.value.altitude) || 420),
      velocityKmh: Math.round(Number(issRes.value.velocity) || 27600),
      visibility: String(issRes.value.visibility || "unknown"),
      timestamp: Number(issRes.value.timestamp) || Math.floor(Date.now() / 1000),
      provenance: "MEASURED"
    };
  }

  let spaceWeather = null;
  if (kpRes.status === "fulfilled" && Array.isArray(kpRes.value) && kpRes.value.length > 1) {
    const latest = kpRes.value[kpRes.value.length - 1];
    const kpVal = Number(latest?.[1]);
    if (Number.isFinite(kpVal)) {
      const gScale = kpVal >= 9 ? "G5" : (kpVal >= 8 ? "G4" : (kpVal >= 7 ? "G3" : (kpVal >= 6 ? "G2" : (kpVal >= 5 ? "G1" : "G0"))));
      spaceWeather = {
        kp: Number(kpVal.toFixed(2)),
        gScale,
        auroraLevel: Math.min(1, Math.max(0.1, kpVal / 9)),
        observedAt: String(latest?.[0] || nowIso),
        provenance: "MEASURED"
      };
    }
  }

  let neoCloseApproaches = [];
  if (neoRes.status === "fulfilled" && Array.isArray(neoRes.value?.data) && Array.isArray(neoRes.value?.fields)) {
    const fields = neoRes.value.fields;
    const idxDes = fields.indexOf("des");
    const idxCd = fields.indexOf("cd");
    const idxDist = fields.indexOf("dist");
    const idxVrel = fields.indexOf("v_rel");
    neoCloseApproaches = neoRes.value.data.slice(0, 4).map((row) => {
      const distAu = Number(row[idxDist]);
      return {
        name: String(row[idxDes] || "NEO"),
        approachTime: String(row[idxCd] || ""),
        distAu: Number.isFinite(distAu) ? Number(distAu.toFixed(5)) : null,
        distLunar: Number.isFinite(distAu) ? Number((distAu * 389.17).toFixed(1)) : null,
        velKmS: Number.isFinite(Number(row[idxVrel])) ? Number(Number(row[idxVrel]).toFixed(1)) : null,
        provenance: "MEASURED"
      };
    });
  }

  return res.status(200).json({
    ok: !!(iss || spaceWeather || neoCloseApproaches.length),
    fetchedAt: nowIso,
    iss,
    spaceWeather,
    neoCloseApproaches
  });
}
