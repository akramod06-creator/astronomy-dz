// Analytical Perturbed Ephemeris Engine (VSOP87-inspired secular & mutual terms)
// Synchronous/non-blocking initialization with clear analytical perturbation modeling.

export const createJplEphemerisEngine = (config = {}) => {
  const { AU = 22, DEG = Math.PI / 180 } = config;

  let loaded = true;
  const TWO_PI = Math.PI * 2;

  const loadKernels = async () => {
    loaded = true;
    return true;
  };

  const isLoaded = () => loaded;

  const normalizeAngle = (angle) => ((angle % TWO_PI) + TWO_PI) % TWO_PI;

  const solveKepler = (meanAnomaly, eccentricity, iterations = 20) => {
    let E = meanAnomaly;
    for (let i = 0; i < iterations; i += 1) {
      const denom = Math.max(0.05, 1 - eccentricity * Math.cos(E));
      E -= (E - eccentricity * Math.sin(E) - meanAnomaly) / denom;
    }
    return E;
  };

  // Analytical solar-system position with secular rates & mutual resonance terms
  const getBodyPosition = (def, jd) => {
    if (!loaded || !def || !Number.isFinite(def.a) || !Number.isFinite(def.period)) return null;

    const T = jd / 36525.0; // Julian centuries from J2000 (simDays is relative to J2000)

    const dE = Math.min(0.99, Math.max(0, (def.e || 0) + (def.e_dot || 0) * T));
    const dI = ((def.i || 0) + (def.i_dot || 0) * T) * DEG;
    const dO = ((def.O || 0) + (def.O_dot || 0) * T) * DEG;
    const dW = ((def.w || 0) + (def.w_dot || 0) * T) * DEG;
    const dA = def.a + (def.a_dot || 0) * T;

    const n = TWO_PI / def.period;
    const meanAnomaly0 = def.M0 ?? normalizeAngle((def.L0 || 0) * DEG - dW - dO);

    // Great Inequality & resonant longitude corrections (analytical approximations)
    let M = normalizeAngle(meanAnomaly0 + n * jd);
    if (def.id === "jupiter") {
      // ~883-year Great Inequality with Saturn + 2:5 near-resonance term
      M = normalizeAngle(M + (0.33 * Math.sin(0.00711 * (jd / 365.25) + 0.65)) * DEG);
    } else if (def.id === "saturn") {
      M = normalizeAngle(M - (0.81 * Math.sin(0.00711 * (jd / 365.25) + 0.65)) * DEG);
    } else if (def.id === "pluto") {
      // 2:3 libration resonance with Neptune (~19,900 yr period long-term envelope)
      M = normalizeAngle(M + (0.42 * Math.sin(0.000315 * (jd / 365.25))) * DEG);
    }

    const E = solveKepler(M, dE, 20);

    const nu = 2 * Math.atan2(
      Math.sqrt(1 + dE) * Math.sin(E / 2),
      Math.sqrt(1 - dE) * Math.cos(E / 2)
    );
    const r = dA * (1 - dE * Math.cos(E)) * AU;

    const u = nu + dW;
    const cosu = Math.cos(u);
    const sinu = Math.sin(u);
    const cosO = Math.cos(dO);
    const sinO = Math.sin(dO);
    const cosi = Math.cos(dI);
    const sini = Math.sin(dI);

    // Matches orbit-modules/ephemeris-engine.js & THREE scene axes (X, Y=out-of-ecliptic, Z)
    let px = r * (cosO * cosu - sinO * sinu * cosi);
    let py = r * (sinu * sini);
    let pz = r * (sinO * cosu + cosO * sinu * cosi);

    // Minor solar barycentric + Jovian perturbation nudge
    if (def.id === "mars") {
      const marsJupPhase = jd * (TWO_PI / 4332.6 - TWO_PI / 687.0);
      px += Math.cos(marsJupPhase) * 0.0028 * AU;
      pz += Math.sin(marsJupPhase) * 0.0028 * AU;
    }

    return { x: px, y: py, z: pz };
  };

  // Handles planetary moons (orbitR/period/tilt/phase) without NaN fallback
  const getMoonPosition = (def, jd, hostPos) => {
    if (!loaded || !def || !hostPos) return null;
    if (Number.isFinite(def.a) && Number.isFinite(def.L0)) {
      const pos = getBodyPosition(def, jd);
      if (pos) {
        return { x: hostPos.x + pos.x, y: hostPos.y + pos.y, z: hostPos.z + pos.z };
      }
    }
    const n = TWO_PI / (def.period || 1);
    const phase = def.phase || 0;
    // Slight nodal precession in research tier
    const nodePrec = jd * 0.00018;
    const angle = jd * n + phase;
    const r = def.orbitR || 1;
    const tilt = (def.tilt || 0.2) * 0.26;
    return {
      x: hostPos.x + Math.cos(angle + nodePrec * 0.15) * r,
      y: hostPos.y + Math.sin(angle * (def.tilt || 0.2) + nodePrec) * (r * Math.min(0.32, tilt + 0.12)),
      z: hostPos.z + Math.sin(angle + nodePrec * 0.15) * r
    };
  };

  const getStatus = () => ({
    loaded,
    precision: "Analytical Perturbed Keplerian (Simulated)",
    provenance: "simulated"
  });

  return {
    loadKernels,
    isLoaded,
    getBodyPosition,
    getMoonPosition,
    getStatus
  };
};
