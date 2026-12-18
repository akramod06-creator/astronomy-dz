/**
 * Spacecraft Telemetry & Orbital Physics Engine
 *
 * Computes real two-body osculating orbital mechanics around the active SOI body,
 * barometric atmospheric density, dynamic pressure q = 0.5 * rho * v^2,
 * local inverse-square gravity g(r), and context-adaptive flight modes.
 */

import {
  PHYSICAL_DATA_BY_ID,
  UNIVERSAL_GAS_CONSTANT,
  computeCircularVelocityKmS,
  computeEscapeVelocityKmS,
  computeGravityMs2,
  computeScaleHeightKm,
  computeSolarIrradianceWm2
} from "./scientific-data.js";
import { computeOrbitalManeuvers } from "./orbital-trajectory.js";

export const EXPLORATION_MODES = Object.freeze({
  ORBITAL: {
    key: "ORBITAL",
    labelAr: "الملاحة المدارية",
    labelEn: "ORBITAL",
    accent: "#38bdf8"
  },
  ATMOSPHERIC_DESCENT: {
    key: "ATMOSPHERIC_DESCENT",
    labelAr: "غوص / هبوط جوي",
    labelEn: "ATMOSPHERIC DESCENT",
    accent: "#f59e0b"
  },
  SURFACE_EVA: {
    key: "SURFACE_EVA",
    labelAr: "استكشاف السطح EVA",
    labelEn: "SURFACE EVA",
    accent: "#34d399"
  }
});

/**
 * Resolves high-level exploration mode strictly from active physical environment & controller state.
 */
export function resolveExplorationContext(state = {}) {
  if (state.evaActive) return EXPLORATION_MODES.SURFACE_EVA;
  if (state.surfaceActive) {
    if (state.isGasPlunge) return EXPLORATION_MODES.ATMOSPHERIC_DESCENT;
    if (state.hasAtmosphere && Number(state.altitudeR) > 0.008) {
      return EXPLORATION_MODES.ATMOSPHERIC_DESCENT;
    }
    return EXPLORATION_MODES.SURFACE_EVA;
  }
  return EXPLORATION_MODES.ORBITAL;
}

/**
 * Ideal gas law + hydrostatic barometric attenuation over physical altitude.
 */
export function computeAtmosphericStateAtAltitude({
  altitudeKm = 0,
  basePressureBar = 0,
  tempC = -100,
  windKmh = 0,
  scaleHeightKm = 0,
  molarMassGmol = 28.97
}) {
  if (!Number.isFinite(basePressureBar) || basePressureBar <= 1e-10) {
    return { pressureBar: 0, densityKgM3: 0, windKmh: 0 };
  }
  const tempK = Math.max(25, Number(tempC) + 273.15);
  const molKg = Math.max(0.001, Number(molarMassGmol || 28.97) * 0.001);
  const H = Math.max(2.0, Number(scaleHeightKm) || 12.0);
  // Allow positive altitude fade-out AND gas-giant sub-1bar depth compression capped safely
  const exponent = Math.max(-24, Math.min(4.2, -altitudeKm / H));
  const atten = Math.exp(exponent);
  const pressureBar = basePressureBar * atten;
  const pressurePa = pressureBar * 100000;
  const densityKgM3 = (pressurePa * molKg) / (UNIVERSAL_GAS_CONSTANT * tempK);
  const localWindKmh = Math.max(0, Number(windKmh || 0) * Math.min(1.6, Math.exp(Math.max(-12, Math.min(0.47, -altitudeKm / (H * 3.0))))));

  return {
    pressureBar,
    densityKgM3,
    windKmh: localWindKmh
  };
}

/**
 * Computes two-body osculating orbital elements from relative r (km) and v (km/s).
 */
export function computeOsculatingElements(rVecKm, vVecKmS, muKm3s2, bodyRadiusKm) {
  const rx = rVecKm.x || 0;
  const ry = rVecKm.y || 0;
  const rz = rVecKm.z || 0;
  const vx = vVecKmS.x || 0;
  const vy = vVecKmS.y || 0;
  const vz = vVecKmS.z || 0;

  const r = Math.hypot(rx, ry, rz);
  const v = Math.hypot(vx, vy, vz);
  if (r <= 1e-6 || muKm3s2 <= 0) {
    return { valid: false, regime: "STATIC" };
  }

  const vCirc = computeCircularVelocityKmS(muKm3s2, r);
  const vEsc = computeEscapeVelocityKmS(muKm3s2, r);
  if (v < 1e-4) {
    return {
      valid: false,
      regime: "STATIONARY",
      circularVelKmS: vCirc,
      escapeVelKmS: vEsc
    };
  }

  // Specific angular momentum h = r x v
  const hx = ry * vz - rz * vy;
  const hy = rz * vx - rx * vz;
  const hz = rx * vy - ry * vx;
  const h = Math.hypot(hx, hy, hz);

  const rDotV = rx * vx + ry * vy + rz * vz;
  const v2 = v * v;
  const specificEnergy = v2 * 0.5 - muKm3s2 / r;

  // Eccentricity vector e = ((v^2 - mu/r)*r - (r.v)*v) / mu
  const c1 = v2 - muKm3s2 / r;
  const ex = (c1 * rx - rDotV * vx) / muKm3s2;
  const ey = (c1 * ry - rDotV * vy) / muKm3s2;
  const ez = (c1 * rz - rDotV * vz) / muKm3s2;
  const eccentricity = Math.hypot(ex, ey, ez);

  const semiLatus = (h * h) / muKm3s2;
  const periapsisRadiusKm = eccentricity < 1e6 ? semiLatus / (1 + eccentricity) : 0;
  const periapsisAltKm = periapsisRadiusKm - bodyRadiusKm;

  if (specificEnergy < 0 && eccentricity < 1.0) {
    const semiMajorKm = -muKm3s2 / (2 * specificEnergy);
    const apoapsisRadiusKm = semiLatus / Math.max(1e-5, 1 - eccentricity);
    const apoapsisAltKm = apoapsisRadiusKm - bodyRadiusKm;
    const periodSec = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorKm, 3) / muKm3s2);
    return {
      valid: true,
      regime: periapsisAltKm < 0 ? "SUBORBITAL" : "BOUND_ORBIT",
      eccentricity,
      semiMajorKm,
      periapsisAltKm,
      apoapsisAltKm,
      periodMinutes: periodSec / 60,
      circularVelKmS: vCirc,
      escapeVelKmS: vEsc
    };
  }

  return {
    valid: true,
    regime: "HYPERBOLIC",
    eccentricity,
    semiMajorKm: Infinity,
    periapsisAltKm,
    apoapsisAltKm: Infinity,
    periodMinutes: Infinity,
    circularVelKmS: vCirc,
    escapeVelKmS: vEsc
  };
}

/**
 * Master per-frame spacecraft telemetry & physical feedback calculator.
 */
export function computeSpacecraftTelemetry({
  primaryId = "sun",
  primarySceneRadius = 1,
  primaryPos = { x: 0, y: 0, z: 0 },
  cameraPos = { x: 0, y: 0, z: 0 },
  cameraVelScene = { x: 0, y: 0, z: 0 },
  sunPos = { x: 0, y: 0, z: 0 },
  sceneAu = 22,
  climate = { tempC: 0, pressureBar: 0, windKmh: 0 },
  explorationState = {},
  dt = 0.016
}) {
  const phys = PHYSICAL_DATA_BY_ID[primaryId] || PHYSICAL_DATA_BY_ID.sun;
  const safeSceneR = Math.max(0.0001, Number(primarySceneRadius) || 1);
  const kmPerSceneUnit = phys.radiusKm / safeSceneR;

  const dx = (cameraPos.x || 0) - (primaryPos.x || 0);
  const dy = (cameraPos.y || 0) - (primaryPos.y || 0);
  const dz = (cameraPos.z || 0) - (primaryPos.z || 0);
  const distScene = Math.hypot(dx, dy, dz);
  const radialKm = Math.max(phys.radiusKm * 0.85, distScene * kmPerSceneUnit);
  const altitudeKm = distScene * kmPerSceneUnit - phys.radiusKm;
  const altitudeR = Math.max(0, distScene / safeSceneR - 1);

  const vScaleKmS = kmPerSceneUnit;
  const vxKmS = (cameraVelScene.x || 0) * vScaleKmS;
  const vyKmS = (cameraVelScene.y || 0) * vScaleKmS;
  const vzKmS = (cameraVelScene.z || 0) * vScaleKmS;
  const speedKmS = Math.hypot(vxKmS, vyKmS, vzKmS);

  // Solar distance in AU & local solar irradiance
  const sx = (cameraPos.x || 0) - (sunPos.x || 0);
  const sy = (cameraPos.y || 0) - (sunPos.y || 0);
  const sz = (cameraPos.z || 0) - (sunPos.z || 0);
  const camToSunAu = Math.max(0.01, Math.hypot(sx, sy, sz) / Math.max(1, sceneAu));
  const solarFluxWm2 = computeSolarIrradianceWm2(camToSunAu);

  // Local solar elevation angle relative to primary-to-camera zenith
  let sunElevationDeg = 0;
  if (distScene > 1e-6) {
    const ux = dx / distScene;
    const uy = dy / distScene;
    const uz = dz / distScene;
    const tx = (sunPos.x || 0) - (primaryPos.x || 0);
    const ty = (sunPos.y || 0) - (primaryPos.y || 0);
    const tz = (sunPos.z || 0) - (primaryPos.z || 0);
    const tLen = Math.hypot(tx, ty, tz);
    if (tLen > 1e-6) {
      const dot = Math.max(-1, Math.min(1, (ux * tx + uy * ty + uz * tz) / tLen));
      sunElevationDeg = (Math.asin(dot) * 180) / Math.PI;
    }
  }

  const localGravityMs2 = computeGravityMs2(phys.muKm3s2, radialKm);
  const gravityG = localGravityMs2 / 9.81;
  const scaleHeightKm = computeScaleHeightKm(
    (climate.tempC ?? (phys.meanTempK - 273.15)) + 273.15,
    phys.molarMassGmol,
    Math.max(0.0001, computeGravityMs2(phys.muKm3s2, phys.radiusKm))
  );

  const atmo = computeAtmosphericStateAtAltitude({
    altitudeKm: Math.max(-350, altitudeKm),
    basePressureBar: climate.pressureBar ?? phys.refPressureBar,
    tempC: climate.tempC ?? (phys.meanTempK - 273.15),
    windKmh: climate.windKmh ?? 0,
    scaleHeightKm,
    molarMassGmol: phys.molarMassGmol
  });

  // Dynamic pressure q = 0.5 * rho * v^2 and Sutton-Graves convective heating proxy
  const vMS = speedKmS * 1000;
  const dynamicPressurePa = 0.5 * atmo.densityKgM3 * vMS * vMS;
  const dynamicPressureKpa = dynamicPressurePa * 0.001;
  // Sutton-Graves heating constant for CO2/H2/N2 average nose radius 1m: ~1.8e-4 * sqrt(rho) * v^3 (W/m^2 -> kW/m^2)
  const convectiveHeatKwM2 = atmo.densityKgM3 > 0
    ? (1.8e-4 * Math.sqrt(atmo.densityKgM3) * Math.pow(vMS, 3)) * 0.001
    : 0;

  const rVecKm = { x: dx * kmPerSceneUnit, y: dy * kmPerSceneUnit, z: dz * kmPerSceneUnit };
  const vVecKmS = { x: vxKmS, y: vyKmS, z: vzKmS };
  const orbit = computeOsculatingElements(rVecKm, vVecKmS, phys.muKm3s2, phys.radiusKm);
  const maneuvers = computeOrbitalManeuvers({
    rKm: radialKm,
    speedKmS,
    circularVelKmS: orbit.circularVelKmS ?? computeCircularVelocityKmS(phys.muKm3s2, radialKm),
    escapeVelKmS: orbit.escapeVelKmS ?? computeEscapeVelocityKmS(phys.muKm3s2, radialKm),
    muKm3s2: phys.muKm3s2,
    targetTransferRadiusKm: Math.max(phys.radiusKm * 1.5, radialKm * 1.5)
  });

  const context = resolveExplorationContext({
    ...explorationState,
    altitudeR,
    hasAtmosphere: (climate.pressureBar ?? phys.refPressureBar) > 0.0005
  });

  // Physical flight feedback: real atmospheric drag coefficient & thermal stress factor
  const safeDt = Math.max(0.001, Math.min(0.1, dt));
  const dragDecelRatio = atmo.densityKgM3 > 0
    ? Math.min(0.45, (dynamicPressureKpa * 0.0018 + atmo.densityKgM3 * 0.04) * safeDt * 10)
    : 0;
  const thermalStress = Math.min(1, Math.max(dynamicPressureKpa / 120, convectiveHeatKwM2 / 1500));

  return {
    primaryId,
    context,
    altitudeKm,
    altitudeR,
    radialKm,
    speedKmS,
    localGravityMs2,
    gravityG,
    circularVelKmS: orbit.circularVelKmS ?? computeCircularVelocityKmS(phys.muKm3s2, radialKm),
    escapeVelKmS: orbit.escapeVelKmS ?? computeEscapeVelocityKmS(phys.muKm3s2, radialKm),
    orbit,
    maneuvers,
    vectors: {
      rVecKm,
      vVecKmS,
      muKm3s2: phys.muKm3s2,
      primaryRadiusKm: phys.radiusKm
    },
    solarFluxWm2,
    sunElevationDeg,
    atmosphere: {
      scaleHeightKm,
      pressureBar: atmo.pressureBar,
      densityKgM3: atmo.densityKgM3,
      windKmh: atmo.windKmh,
      dynamicPressureKpa,
      convectiveHeatKwM2
    },
    physicsEffect: {
      dragDamping: dragDecelRatio,
      thermalStress,
      gravityScale: gravityG
    }
  };
}
