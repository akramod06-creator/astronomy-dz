/**
 * Astronomy DZ — Unified Astronomical Core & Scientific Formatting
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ADZAstroCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const J2000_JD = 2451545.0;
  const UNIX_EPOCH_JD = 2440587.5;
  const DAY_MS = 86400000;

  const PROVENANCE = Object.freeze({
    MEASURED: { key: "MEASURED", ar: "مقاس مرصدياً", color: "#4ade80" },
    DERIVED: { key: "DERIVED", ar: "مشتق رياضياً", color: "#60a5fa" },
    SIMULATED: { key: "SIMULATED", ar: "محاكاة فيزيائية", color: "#fbbf24" },
    APPROXIMATED: { key: "APPROXIMATED", ar: "تقدير علمي", color: "#f97316" }
  });

  function dateToJd(date = new Date()) {
    const ms = date instanceof Date ? date.getTime() : Number(date);
    return UNIX_EPOCH_JD + ms / DAY_MS;
  }

  function jdToDate(jd) {
    return new Date((jd - UNIX_EPOCH_JD) * DAY_MS);
  }

  function gmstDeg(jd) {
    const d = jd - J2000_JD;
    const t = d / 36525;
    let deg = 280.46061837 + 360.98564736629 * d + 0.000387933 * t * t - (t * t * t) / 38710000;
    deg = ((deg % 360) + 360) % 360;
    return deg;
  }

  function localSiderealDeg(jd, lonDeg) {
    return (((gmstDeg(jd) + Number(lonDeg || 0)) % 360) + 360) % 360;
  }

  function equatorialToHorizontal(raDeg, decDeg, latDeg, lonDeg, jd) {
    const lst = localSiderealDeg(jd, lonDeg);
    const ha = (lst - raDeg) * DEG;
    const dec = decDeg * DEG;
    const lat = latDeg * DEG;

    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

    const cosAlt = Math.max(1e-9, Math.cos(alt));
    let cosAz = (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (cosAlt * Math.cos(lat));
    cosAz = Math.max(-1, Math.min(1, cosAz));
    let az = Math.acos(cosAz);
    if (Math.sin(ha) > 0) az = 2 * Math.PI - az;

    return {
      altDeg: alt * RAD,
      azDeg: ((az * RAD) % 360 + 360) % 360,
      altRad: alt,
      azRad: az
    };
  }

  function compassDirAr(azDeg) {
    const dirs = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
    const idx = Math.round((((azDeg % 360) + 360) % 360) / 45) % 8;
    return dirs[idx];
  }

  function formatTemp(celsius, unit = "c") {
    if (!Number.isFinite(celsius)) return "—";
    if (unit === "k") return `${Math.round(celsius + 273.15)} K`;
    return `${celsius >= 0 ? "+" : ""}${Math.round(celsius)}°C`;
  }

  return {
    DEG,
    RAD,
    J2000_JD,
    PROVENANCE,
    dateToJd,
    jdToDate,
    gmstDeg,
    localSiderealDeg,
    equatorialToHorizontal,
    compassDirAr,
    formatTemp
  };
});
