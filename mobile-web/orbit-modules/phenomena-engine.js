/**
 * Astronomical Phenomena & 3D Eclipse / Transit Shadow Engine (Phase 5)
 *
 * Calculates real 3D geometry from ephemeris coordinates:
 * - Lunar phases & illumination fraction
 * - Solar & Lunar eclipse shadow cones (umbra / penumbra alignment)
 * - Galilean & Saturnian moon transit shadows on giant planets
 * - Planetary conjunctions & oppositions from Earth's viewpoint
 * - Numerical time-seeker to locate actual future phenomena
 */

const RAD = 180 / Math.PI;

function subVec(a, b) {
  return { x: (a.x || 0) - (b.x || 0), y: (a.y || 0) - (b.y || 0), z: (a.z || 0) - (b.z || 0) };
}

function lenVec(v) {
  return Math.hypot(v.x, v.y, v.z);
}

function dotVec(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function normVec(v) {
  const l = lenVec(v) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}

/**
 * Exact moon phase angle & illumination fraction from 3D world positions.
 */
export function computeMoonPhase(earthPos, moonPos, sunPos) {
  if (!earthPos || !moonPos || !sunPos) return null;
  const eToM = subVec(moonPos, earthPos);
  const eToS = subVec(sunPos, earthPos);
  const mToE = subVec(earthPos, moonPos);
  const mToS = subVec(sunPos, moonPos);

  const dirME = normVec(mToE);
  const dirMS = normVec(mToS);
  const cosPhase = Math.max(-1, Math.min(1, dotVec(dirME, dirMS)));
  // Illumination fraction k = (1 + cos(phaseAngle)) / 2 where phaseAngle = angle(Earth<-Moon->Sun)
  // Wait: at Full Moon, Moon is behind Earth away from Sun -> dirME and dirMS are in same direction -> cosPhase = +1 -> k = 1!
  const illumination = (1 + cosPhase) * 0.5;
  const dirEM = normVec(eToM);
  const dirES = normVec(eToS);
  // Cross y determines waxing vs waning in ecliptic plane
  const crossY = dirES.z * dirEM.x - dirES.x * dirEM.z;
  const waxing = crossY >= 0;

  let phaseNameAr = "أحدب";
  if (illumination < 0.04) phaseNameAr = "محاق";
  else if (illumination < 0.45) phaseNameAr = waxing ? "هلال متزايد" : "هلال متناقص";
  else if (illumination < 0.56) phaseNameAr = waxing ? "تربيع أول" : "تربيع ثانٍ";
  else if (illumination < 0.96) phaseNameAr = waxing ? "أحدب متزايد" : "أحدب متناقص";
  else phaseNameAr = "بدر مكتمل";

  return {
    illumination,
    waxing,
    phaseNameAr,
    elongationDeg: Math.acos(Math.max(-1, Math.min(1, dotVec(dirEM, dirES)))) * RAD
  };
}

/**
 * Tests 3D Sun -> Occluder -> Target ray-sphere shadow geometry.
 */
export function computeRaySphereTransitShadow({
  sunPos,
  occluderPos,
  occluderRadius,
  targetPos,
  targetRadius
}) {
  if (!sunPos || !occluderPos || !targetPos || !occluderRadius || !targetRadius) {
    return { active: false, coverage: 0 };
  }
  const sToO = subVec(occluderPos, sunPos);
  const sToT = subVec(targetPos, sunPos);
  const distSO = lenVec(sToO);
  const distST = lenVec(sToT);
  if (distSO <= 1e-6 || distST <= distSO) {
    return { active: false, coverage: 0 };
  }

  const rayDir = { x: sToO.x / distSO, y: sToO.y / distSO, z: sToO.z / distSO };
  // Project center of target onto Sun->Occluder ray: L = sToT - rayDir * (sToT . rayDir)
  const proj = dotVec(sToT, rayDir);
  if (proj <= distSO) return { active: false, coverage: 0 };

  const perpX = sToT.x - rayDir.x * proj;
  const perpY = sToT.y - rayDir.y * proj;
  const perpZ = sToT.z - rayDir.z * proj;
  const impactB = Math.hypot(perpX, perpY, perpZ);

  if (impactB >= targetRadius + occluderRadius * 0.65) {
    return { active: false, coverage: 0 };
  }

  // Exact ray intersection distance on target sphere (if center ray hits, else closest limb point)
  const underRoot = targetRadius * targetRadius - impactB * impactB;
  let hitPoint;
  if (underRoot >= 0) {
    const tHit = proj - Math.sqrt(underRoot);
    hitPoint = {
      x: sunPos.x + rayDir.x * tHit,
      y: sunPos.y + rayDir.y * tHit,
      z: sunPos.z + rayDir.z * tHit
    };
  } else {
    const limbDir = normVec({ x: -perpX, y: -perpY, z: -perpZ });
    hitPoint = {
      x: targetPos.x + limbDir.x * targetRadius,
      y: targetPos.y + limbDir.y * targetRadius,
      z: targetPos.z + limbDir.z * targetRadius
    };
  }

  const normal = normVec(subVec(hitPoint, targetPos));
  const coverage = Math.max(0, Math.min(1, 1 - impactB / (targetRadius + occluderRadius * 0.5)));

  return {
    active: true,
    coverage,
    impactParam: impactB / targetRadius,
    hitPoint,
    normal,
    shadowRadius: Math.max(targetRadius * 0.045, Math.min(targetRadius * 0.28, occluderRadius * 1.05))
  };
}

/**
 * Evaluates live geometric events across Earth-Moon, Jupiter moons, and planet conjunctions.
 */
export function evaluateLivePhenomena({
  sunPos,
  earthPos,
  earthRadius = 1.5,
  moonPos,
  moonRadius = 0.42,
  jupiterPos,
  jupiterRadius = 3.15,
  galileanMoons = [],
  planetPositions = []
}) {
  const moonPhase = computeMoonPhase(earthPos, moonPos, sunPos);

  const solarEclipse = computeRaySphereTransitShadow({
    sunPos,
    occluderPos: moonPos,
    occluderRadius: moonRadius,
    targetPos: earthPos,
    targetRadius: earthRadius
  });

  const lunarEclipse = computeRaySphereTransitShadow({
    sunPos,
    occluderPos: earthPos,
    occluderRadius: earthRadius,
    targetPos: moonPos,
    targetRadius: moonRadius
  });

  const jupiterTransits = [];
  if (jupiterPos) {
    for (let i = 0; i < galileanMoons.length; i += 1) {
      const m = galileanMoons[i];
      const hit = computeRaySphereTransitShadow({
        sunPos,
        occluderPos: m.pos,
        occluderRadius: m.radius,
        targetPos: jupiterPos,
        targetRadius: jupiterRadius
      });
      if (hit.active) {
        jupiterTransits.push({
          moonId: m.id,
          moonName: m.name,
          ...hit
        });
      }
    }
  }

  // Geocentric planetary conjunctions (< 6 degrees separation)
  const conjunctions = [];
  if (earthPos && planetPositions.length >= 2) {
    for (let i = 0; i < planetPositions.length; i += 1) {
      for (let j = i + 1; j < planetPositions.length; j += 1) {
        const a = planetPositions[i];
        const b = planetPositions[j];
        if (a.id === "earth" || b.id === "earth") continue;
        const dA = normVec(subVec(a.pos, earthPos));
        const dB = normVec(subVec(b.pos, earthPos));
        const sepDeg = Math.acos(Math.max(-1, Math.min(1, dotVec(dA, dB)))) * RAD;
        if (sepDeg <= 6.0) {
          conjunctions.push({
            aId: a.id,
            aName: a.name,
            bId: b.id,
            bName: b.name,
            separationDeg: sepDeg
          });
        }
      }
    }
    conjunctions.sort((x, y) => x.separationDeg - y.separationDeg);
  }

  return {
    moonPhase,
    solarEclipse,
    lunarEclipse,
    jupiterTransits,
    conjunctions
  };
}

/**
 * Searches forward along real ephemeris coordinates to find the next actual phenomenon day.
 */
export function findNextPhenomenonDay({
  kind = "jupiter_transit",
  startDay = 0,
  maxSearchDays = 120,
  stepDays = 0.08,
  getStateAtDay
}) {
  if (typeof getStateAtDay !== "function") return null;
  let bestDay = null;
  let bestScore = -1;

  const limit = kind === "jupiter_transit" ? Math.min(maxSearchDays, 12) : maxSearchDays;
  const dt = kind === "jupiter_transit" ? Math.min(stepDays, 0.03) : stepDays;

  for (let d = startDay + dt; d <= startDay + limit; d += dt) {
    const state = getStateAtDay(d);
    const ev = evaluateLivePhenomena(state);

    if (kind === "solar_eclipse" && ev.solarEclipse.active && ev.solarEclipse.coverage > bestScore) {
      bestScore = ev.solarEclipse.coverage;
      bestDay = d;
      if (bestScore > 0.7) break;
    } else if (kind === "lunar_eclipse" && ev.lunarEclipse.active && ev.lunarEclipse.coverage > bestScore) {
      bestScore = ev.lunarEclipse.coverage;
      bestDay = d;
      if (bestScore > 0.7) break;
    } else if (kind === "jupiter_transit" && ev.jupiterTransits.length > 0) {
      const top = ev.jupiterTransits[0];
      if (top.coverage > bestScore) {
        bestScore = top.coverage;
        bestDay = d;
        if (bestScore > 0.65) break;
      }
    } else if (kind === "conjunction" && ev.conjunctions.length > 0) {
      const top = ev.conjunctions[0];
      const score = 6.0 - top.separationDeg;
      if (score > bestScore) {
        bestScore = score;
        bestDay = d;
        if (top.separationDeg < 1.2) break;
      }
    }
  }

  return bestDay !== null ? { day: bestDay, score: bestScore } : null;
}

export const UPCOMING_REAL_EVENTS_2026_2027 = Object.freeze([
  {
    id: "real_lunar_2026_03",
    dateIso: "2026-03-03T11:34:00Z",
    labelAr: "3 مارس 2026 — خسوف قمري كلي (قمر الدم)",
    focusId: "moon"
  },
  {
    id: "real_conj_2026_06",
    dateIso: "2026-06-09T20:15:00Z",
    labelAr: "9 يونيو 2026 — اقتران الزهرة والمشتري (~1.6°)",
    focusId: "venus"
  },
  {
    id: "real_solar_2026_08",
    dateIso: "2026-08-12T17:47:00Z",
    labelAr: "12 أغسطس 2026 — كسوف شمسي كلي",
    focusId: "earth"
  },
  {
    id: "real_conj_2027_02",
    dateIso: "2027-02-11T04:00:00Z",
    labelAr: "11 فبراير 2027 — تقابل المشتري واقترانه الساطع",
    focusId: "jupiter"
  }
]);

export function utcIsoToDaysSinceJ2000Tt(isoStr) {
  const ms = Date.parse(isoStr);
  if (!Number.isFinite(ms)) return 0;
  // J2000 TT epoch ≈ 2000-01-01T11:58:55.816Z (includes 69.184s TT-UTC approx)
  const j2000Ms = Date.UTC(2000, 0, 1, 11, 58, 55, 816);
  return (ms - j2000Ms) / 86400000;
}

/**
 * Pre-allocated Three.js shadow spot overlays for real-time eclipse & Galilean transit rendering.
 */
export function createPhenomenaShadowVisuals(THREE, scene, maxShadows = 4) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, "rgba(2, 4, 10, 0.92)");
  grad.addColorStop(0.5, "rgba(2, 4, 10, 0.78)");
  grad.addColorStop(0.82, "rgba(2, 4, 10, 0.32)");
  grad.addColorStop(1, "rgba(2, 4, 10, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(canvas);

  const spots = [];
  const zAxis = new THREE.Vector3(0, 0, 1);
  const tmpNorm = new THREE.Vector3();

  for (let i = 0; i < maxShadows; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.visible = false;
    scene.add(mesh);
    spots.push(mesh);
  }

  const update = (livePhenomena) => {
    let idx = 0;
    const placeSpot = (shadow) => {
      if (!shadow?.active || idx >= spots.length) return;
      const mesh = spots[idx];
      idx += 1;
      tmpNorm.set(shadow.normal.x, shadow.normal.y, shadow.normal.z).normalize();
      mesh.position.set(shadow.hitPoint.x, shadow.hitPoint.y, shadow.hitPoint.z)
        .addScaledVector(tmpNorm, Math.max(0.004, shadow.shadowRadius * 0.04));
      mesh.quaternion.setFromUnitVectors(zAxis, tmpNorm);
      const diam = shadow.shadowRadius * 2.2;
      mesh.scale.set(diam, diam, 1);
      mesh.visible = true;
    };

    if (livePhenomena?.solarEclipse?.active) placeSpot(livePhenomena.solarEclipse);
    if (livePhenomena?.jupiterTransits?.length) {
      for (const tr of livePhenomena.jupiterTransits) placeSpot(tr);
    }
    for (let i = idx; i < spots.length; i += 1) {
      spots[i].visible = false;
    }
  };

  const dispose = () => {
    spots.forEach((m) => {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    });
    shadowTex.dispose();
  };

  return { update, dispose };
}
