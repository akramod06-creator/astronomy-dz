/**
 * Orbital Trajectory & Maneuver Computer (Mode A)
 *
 * Computes 3D conic trajectory points (elliptical, suborbital, hyperbolic)
 * from two-body position r (km) and velocity v (km/s), renders a lightweight
 * predictive orbital path around the active SOI primary, and estimates Delta-V
 * requirements for circularization, escape, and Hohmann transfers.
 */

const DEFAULT_MAX_POINTS = 96;
const lerpNum = (a, b, t) => a + (b - a) * t;

/**
 * Generates 3D predicted trajectory points (in km relative to SOI primary center).
 */
export function computeTrajectoryArcPoints({
  rVecKm,
  vVecKmS,
  muKm3s2,
  bodyRadiusKm,
  numSteps = DEFAULT_MAX_POINTS
}) {
  const rx = rVecKm?.x || 0;
  const ry = rVecKm?.y || 0;
  const rz = rVecKm?.z || 0;
  const vx = vVecKmS?.x || 0;
  const vy = vVecKmS?.y || 0;
  const vz = vVecKmS?.z || 0;

  const r = Math.hypot(rx, ry, rz);
  const v = Math.hypot(vx, vy, vz);
  if (r <= 1e-6 || v < 1e-4 || muKm3s2 <= 0) {
    return { valid: false, regime: "STATIC", pointsKm: [] };
  }

  // Specific angular momentum h = r x v
  let hx = ry * vz - rz * vy;
  let hy = rz * vx - rx * vz;
  let hz = rx * vy - ry * vx;
  const h = Math.hypot(hx, hy, hz);
  if (h <= 1e-6) {
    // Purely radial fall/climb -> linear radial segment
    return {
      valid: true,
      regime: "RADIAL",
      pointsKm: [
        { x: rx, y: ry, z: rz },
        { x: (rx / r) * bodyRadiusKm, y: (ry / r) * bodyRadiusKm, z: (rz / r) * bodyRadiusKm }
      ]
    };
  }
  hx /= h; hy /= h; hz /= h; // normalized hHat

  const rDotV = rx * vx + ry * vy + rz * vz;
  const v2 = v * v;
  const c1 = v2 - muKm3s2 / r;
  const ex = (c1 * rx - rDotV * vx) / muKm3s2;
  const ey = (c1 * ry - rDotV * vy) / muKm3s2;
  const ez = (c1 * rz - rDotV * vz) / muKm3s2;
  const e = Math.hypot(ex, ey, ez);

  // Perifocal frame unit vectors pHat (toward periapsis) and qHat (= hHat x pHat)
  let px, py, pz;
  if (e > 1e-5) {
    px = ex / e;
    py = ey / e;
    pz = ez / e;
  } else {
    px = rx / r;
    py = ry / r;
    pz = rz / r;
  }
  const qx = hy * pz - hz * py;
  const qy = hz * px - hx * pz;
  const qz = hx * py - hy * px;

  const p = (h * h) / muKm3s2;
  const currentNu = Math.atan2(
    (rx * qx + ry * qy + rz * qz),
    (rx * px + ry * py + rz * pz)
  );

  const pointsKm = [];
  const maxEscapeRadius = Math.max(bodyRadiusKm * 24, r * 3.5);

  if (e < 0.995) {
    const periRadius = p / (1 + e);
    const regime = periRadius < bodyRadiusKm ? "SUBORBITAL" : "BOUND_ORBIT";
    for (let i = 0; i < numSteps; i += 1) {
      const nu = currentNu + (i / (numSteps - 1)) * Math.PI * 2;
      const denom = Math.max(0.001, 1 + e * Math.cos(nu));
      const rad = p / denom;
      if (regime === "SUBORBITAL" && i > 1 && rad < bodyRadiusKm) {
        const clamped = bodyRadiusKm;
        const cNu = Math.cos(nu);
        const sNu = Math.sin(nu);
        pointsKm.push({
          x: clamped * (cNu * px + sNu * qx),
          y: clamped * (cNu * py + sNu * qy),
          z: clamped * (cNu * pz + sNu * qz)
        });
        break;
      }
      const cNu = Math.cos(nu);
      const sNu = Math.sin(nu);
      pointsKm.push({
        x: rad * (cNu * px + sNu * qx),
        y: rad * (cNu * py + sNu * qy),
        z: rad * (cNu * pz + sNu * qz)
      });
    }
    return { valid: true, regime, eccentricity: e, pointsKm };
  }

  // Hyperbolic / parabolic forward arc starting at current true anomaly
  const maxAsym = Math.acos(Math.max(-0.98, Math.min(0.98, -1 / Math.max(1.005, e)))) * 0.88;
  const steps = Math.max(24, Math.floor(numSteps * 0.65));
  for (let i = 0; i < steps; i += 1) {
    const nu = lerpNum(currentNu, maxAsym, i / (steps - 1));
    const denom = 1 + e * Math.cos(nu);
    if (denom <= 0.08) break;
    const rad = Math.min(maxEscapeRadius, p / denom);
    const cNu = Math.cos(nu);
    const sNu = Math.sin(nu);
    pointsKm.push({
      x: rad * (cNu * px + sNu * qx),
      y: rad * (cNu * py + sNu * qy),
      z: rad * (cNu * pz + sNu * qz)
    });
    if (rad >= maxEscapeRadius) break;
  }
  return { valid: true, regime: "HYPERBOLIC", eccentricity: e, pointsKm };
}

/**
 * Computes real Delta-V estimates for circularization, escape, and Hohmann transfer.
 */
export function computeOrbitalManeuvers({
  rKm,
  speedKmS,
  circularVelKmS,
  escapeVelKmS,
  muKm3s2,
  targetTransferRadiusKm = null
}) {
  if (!Number.isFinite(rKm) || rKm <= 0 || !Number.isFinite(circularVelKmS)) {
    return { circularizeDeltaVKmS: 0, escapeDeltaVKmS: 0, hohmannDeltaVKmS: 0 };
  }
  const circularizeDeltaVKmS = Math.abs(circularVelKmS - (speedKmS || 0));
  const escapeDeltaVKmS = Math.max(0, (escapeVelKmS || 0) - (speedKmS || 0));

  let hohmannDeltaVKmS = 0;
  if (Number.isFinite(targetTransferRadiusKm) && targetTransferRadiusKm > 0 && muKm3s2 > 0) {
    const r1 = rKm;
    const r2 = targetTransferRadiusKm;
    if (Math.abs(r2 - r1) > 1) {
      const aTrans = 0.5 * (r1 + r2);
      const v1 = Math.sqrt(muKm3s2 / r1);
      const v2 = Math.sqrt(muKm3s2 / r2);
      const vt1 = Math.sqrt(muKm3s2 * (2 / r1 - 1 / aTrans));
      const vt2 = Math.sqrt(muKm3s2 * (2 / r2 - 1 / aTrans));
      hohmannDeltaVKmS = Math.abs(vt1 - v1) + Math.abs(v2 - vt2);
    }
  }

  return {
    circularizeDeltaVKmS,
    escapeDeltaVKmS,
    hohmannDeltaVKmS
  };
}

/**
 * Pre-allocated Three.js trajectory arc renderer (zero per-frame allocations).
 */
export function createOrbitalTrajectoryVisualizer(THREE, scene, maxPoints = DEFAULT_MAX_POINTS) {
  const positions = new Float32Array(maxPoints * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setDrawRange(0, 0);

  const material = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });

  const line = new THREE.Line(geometry, material);
  line.visible = false;
  line.frustumCulled = false;
  scene.add(line);

  const update = ({
    visible = false,
    primaryPos,
    primarySceneRadius,
    primaryRadiusKm,
    rVecKm,
    vVecKmS,
    muKm3s2
  }) => {
    if (!visible || !primaryPos || !primarySceneRadius || !primaryRadiusKm || !rVecKm || !vVecKmS || !muKm3s2) {
      line.visible = false;
      return null;
    }
    const arc = computeTrajectoryArcPoints({
      rVecKm,
      vVecKmS,
      muKm3s2,
      bodyRadiusKm: primaryRadiusKm,
      numSteps: maxPoints
    });
    if (!arc.valid || arc.pointsKm.length < 2) {
      line.visible = false;
      return arc;
    }

    const scenePerKm = primarySceneRadius / Math.max(0.001, primaryRadiusKm);
    const count = Math.min(maxPoints, arc.pointsKm.length);
    for (let i = 0; i < count; i += 1) {
      const pt = arc.pointsKm[i];
      positions[i * 3] = primaryPos.x + pt.x * scenePerKm;
      positions[i * 3 + 1] = primaryPos.y + pt.y * scenePerKm;
      positions[i * 3 + 2] = primaryPos.z + pt.z * scenePerKm;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.setDrawRange(0, count);

    if (arc.regime === "SUBORBITAL") material.color.setHex(0xf97316);
    else if (arc.regime === "HYPERBOLIC") material.color.setHex(0xc084fc);
    else material.color.setHex(0x38bdf8);

    line.visible = true;
    return arc;
  };

  const dispose = () => {
    scene.remove(line);
    geometry.dispose();
    material.dispose();
  };

  return { line, update, dispose };
}
