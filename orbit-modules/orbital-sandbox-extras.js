/**
 * Orbital & Surface Sandbox Extras:
 * 1) Optical Telescope Lens (1x..90x FOV + Crosshair)
 * 2) Historic Spacecraft Probes (JWST @ L2, Parker Solar Probe, Voyager 1)
 * 3) Free-Flight Gravity Slingshot / Kinetic Impact Probe Launcher
 * 4) Speed-of-Light Radio Ping Visualizer (Earth <-> World)
 * 5) Dynamic Habitable Zone Ring (Luminosity-driven Goldilocks Band)
 * 6) Modular Solar Outpost Builder (Habitat + Sun-Tracking Arrays)
 *
 * Pure factory pattern (receives THREE, zero bare top-level imports for universal Node/Browser testability).
 */

export const HISTORIC_PROBES = Object.freeze({
  jwst: {
    id: "jwst",
    nameAr: "تلسكوب جيمس ويب (JWST)",
    stationAr: "نقطة لاغرانج L2 (1.5 مليون كم خلف الأرض)",
    lightDelaySec: 5.0,
    summaryAr: "مرصد الأشعة تحت الحمراء ذو المرآة الذهبية السداسية والدرع الحراري الخماسي الطبقات.",
    provenance: "measured"
  },
  parker: {
    id: "parker",
    nameAr: "مسبار باركر الشمسي (Parker)",
    stationAr: "الإكليل الشمسي الداخلي (أقرب مركبة للشمس)",
    lightDelaySec: 475,
    summaryAr: "يسبر حرارة الإكليل الشمسي بسرعة قياسية تتجاوز 190 كم/ث محمياً بدرع كربوني.",
    provenance: "measured"
  },
  voyager1: {
    id: "voyager1",
    nameAr: "مسبار فوياجر 1 (Voyager 1)",
    stationAr: "الوسط البينجمي (~166 AU عن الشمس)",
    lightDelaySec: 82800,
    summaryAr: "أبعد جسم من صنع الإنسان؛ التقط صورة «النقطة الزرقاء الباهتة» الشهيرة للأرض.",
    provenance: "measured"
  }
});

export function computeSolarOutpostPowerW({
  solarFluxWm2 = 1361,
  atmosphereAtmoTransmission = 1.0,
  panelAreaM2 = 18,
  efficiency = 0.26,
  cosIncidence = 0.85
} = {}) {
  const flux = Math.max(0, Number(solarFluxWm2) || 0);
  const trans = Math.max(0.02, Math.min(1, Number(atmosphereAtmoTransmission) || 1));
  const cos = Math.max(0, Math.min(1, Number(cosIncidence) || 0));
  return flux * trans * panelAreaM2 * efficiency * cos;
}

export function computeLightPingDelaySeconds({
  distanceKm = 0,
  interstellarLy = 0
} = {}) {
  if (interstellarLy > 0) {
    // Round-trip seconds in years * 31,557,600
    return interstellarLy * 2 * 31557600;
  }
  const cKmS = 299792.458;
  return Math.max(0.01, (Math.max(0, distanceKm) * 2) / cKmS);
}

export function evaluateHabitableZoneAu(luminositySolar = 1.0) {
  const L = Math.max(0.25, Number(luminositySolar) || 1.0);
  const scale = Math.sqrt(L);
  const innerAu = 0.95 * scale;
  const outerAu = 1.67 * scale;
  const assess = (aAu) => {
    if (aAu < innerAu) return "حار جداً (تأثير دفيئة جامح)";
    if (aAu > outerAu) return "بارد جداً (تجمّد سطحي دائم)";
    return "داخل النطاق الصالح للسكن (ماء سائل محتمل)";
  };
  return {
    luminosity: L,
    innerAu,
    outerAu,
    earthStatus: assess(1.0),
    marsStatus: assess(1.524)
  };
}

export function createOrbitalSandboxExtras(THREE, scene, root, { AU = 22 } = {}) {
  const TELESCOPE_ZOOMS = [1, 12, 36, 90];
  let telescopeIdx = 0;

  // 1. Dynamic Habitable Zone Ring (attached to root ecliptic centered on Sun at 0,0,0)
  const hzGroup = new THREE.Group();
  hzGroup.visible = false;
  const hzGeo = new THREE.RingGeometry(0.95 * AU, 1.67 * AU, 72);
  hzGeo.rotateX(-Math.PI * 0.5);
  const hzMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const hzMesh = new THREE.Mesh(hzGeo, hzMat);
  const hzEdgeInner = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 0.95 * AU, 0.04, Math.sin(a) * 0.95 * AU);
      })
    ),
    new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.55 })
  );
  const hzEdgeOuter = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 1.67 * AU, 0.04, Math.sin(a) * 1.67 * AU);
      })
    ),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  hzGroup.add(hzMesh, hzEdgeInner, hzEdgeOuter);
  root.add(hzGroup);
  let solarLuminosity = 1.0;

  // 2. 3 Lightweight Historic Deep-Space Probes (attached to root)
  const probeMeshes = new Map();
  const buildJwstMesh = () => {
    const g = new THREE.Group();
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.72, 0.06, 4),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
    );
    shield.scale.set(1.25, 1, 0.65);
    const mirror = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.05, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.14, emissive: 0x422006, emissiveIntensity: 0.35 })
    );
    mirror.rotation.x = Math.PI * 0.5;
    mirror.position.set(0, 0.24, 0.08);
    g.add(shield, mirror);
    return g;
  };
  const buildParkerMesh = () => {
    const g = new THREE.Group();
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.48, 0.08, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.7 })
    );
    shield.rotation.x = Math.PI * 0.5;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.45, 8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x7c2d12, emissiveIntensity: 0.55, metalness: 0.65, roughness: 0.3 })
    );
    body.rotation.x = Math.PI * 0.5;
    body.position.z = -0.25;
    g.add(shield, body);
    return g;
  };
  const buildVoyagerMesh = () => {
    const g = new THREE.Group();
    const dish = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.16, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.4, side: THREE.DoubleSide })
    );
    dish.rotation.x = Math.PI * 0.5;
    const bus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.3 })
    );
    bus.rotation.x = Math.PI * 0.5;
    bus.position.z = -0.14;
    const boom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1.35, 6),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 })
    );
    boom.position.set(0.55, 0.35, -0.1);
    boom.rotation.z = -0.9;
    g.add(dish, bus, boom);
    return g;
  };

  const jwstGroup = buildJwstMesh();
  const parkerGroup = buildParkerMesh();
  const voyagerGroup = buildVoyagerMesh();
  voyagerGroup.position.set(-22 * AU, 14.5, 42 * AU);
  root.add(jwstGroup, parkerGroup, voyagerGroup);
  probeMeshes.set("jwst", jwstGroup);
  probeMeshes.set("parker", parkerGroup);
  probeMeshes.set("voyager1", voyagerGroup);

  // 3. Free Gravity Slingshot / Kinetic Probe
  const MAX_TRAIL = 96;
  const trailPositions = new Float32Array(MAX_TRAIL * 3);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
  const trailLine = new THREE.Line(
    trailGeo,
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  trailLine.frustumCulled = false;
  const freeProbeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const impactRing = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 0.85, 24),
    new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  const freeProbeGroup = new THREE.Group();
  freeProbeGroup.visible = false;
  freeProbeGroup.add(freeProbeMesh, trailLine, impactRing);
  scene.add(freeProbeGroup);

  const probeSim = {
    active: false,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    initialSpeedKmS: 0,
    peakSpeedKmS: 0,
    trailCount: 0,
    trailTimer: 0,
    impactTimer: 0,
    statusText: ""
  };

  // 4. Speed-of-Light Radio Ping Visualizer
  const pingPositions = new Float32Array(6);
  const pingGeo = new THREE.BufferGeometry();
  pingGeo.setAttribute("position", new THREE.BufferAttribute(pingPositions, 3));
  const pingLine = new THREE.Line(
    pingGeo,
    new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.72 })
  );
  pingLine.frustumCulled = false;
  const pingPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  const pingGroup = new THREE.Group();
  pingGroup.visible = false;
  pingGroup.add(pingLine, pingPulse);
  scene.add(pingGroup);

  const pingState = {
    active: false,
    from: new THREE.Vector3(),
    to: new THREE.Vector3(),
    progress: 0,
    duration: 2.2,
    delaySec: 0,
    targetName: "الأرض",
    statusText: ""
  };

  // 5. Modular Solar Outpost (Dome + Tracking Solar Wings) on Surface
  const outpostGroup = new THREE.Group();
  outpostGroup.visible = false;
  const habDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.25 })
  );
  const habBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.85, 0.24, 14),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.5 })
  );
  habBase.position.y = 0.1;
  habDome.position.y = 0.18;

  const solarWingPivot = new THREE.Group();
  solarWingPivot.position.set(1.25, 0.52, 0);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
  );
  mast.position.set(1.25, 0.26, 0);
  const wingGeo = new THREE.BoxGeometry(1.15, 0.04, 0.55);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x0f172a,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.18
  });
  const wingL = new THREE.Mesh(wingGeo, wingMat);
  wingL.position.set(-0.68, 0, 0);
  const wingR = new THREE.Mesh(wingGeo, wingMat);
  wingR.position.set(0.68, 0, 0);
  solarWingPivot.add(wingL, wingR);
  outpostGroup.add(habBase, habDome, mast, solarWingPivot);
  scene.add(outpostGroup);

  const outpostState = {
    anchored: false,
    anchorDir: new THREE.Vector3(0, 1, 0),
    anchorRadius: 1,
    lastWatts: 0
  };

  const yAxis = new THREE.Vector3(0, 1, 0);
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const qAlign = new THREE.Quaternion();

  const cycleTelescopeZoom = () => {
    telescopeIdx = (telescopeIdx + 1) % TELESCOPE_ZOOMS.length;
    return TELESCOPE_ZOOMS[telescopeIdx];
  };

  const getTelescopeZoom = () => TELESCOPE_ZOOMS[telescopeIdx];
  const resetTelescopeZoom = () => {
    telescopeIdx = 0;
  };

  const setHabitableZoneVisible = (visible, lum = solarLuminosity) => {
    hzGroup.visible = !!visible;
    solarLuminosity = Math.max(0.25, Number(lum) || 1.0);
    const scale = Math.sqrt(solarLuminosity);
    hzGroup.scale.set(scale, 1, scale);
    return evaluateHabitableZoneAu(solarLuminosity);
  };

  const updateHistoricProbes = (simDays = 0, sunPos, earthPos) => {
    if (earthPos && sunPos) {
      const antiSun = tmpA.copy(earthPos).sub(sunPos);
      if (antiSun.lengthSq() > 0.001) antiSun.normalize();
      else antiSun.set(1, 0, 0);
      jwstGroup.position.copy(earthPos).addScaledVector(antiSun, 3.6);
      jwstGroup.lookAt(sunPos);
    }
    if (sunPos) {
      const pAng = simDays * 0.072;
      const pDist = AU * (0.34 + 0.14 * Math.cos(pAng));
      parkerGroup.position.set(
        sunPos.x + Math.cos(pAng) * pDist,
        sunPos.y + Math.sin(pAng * 1.2) * 1.4,
        sunPos.z + Math.sin(pAng) * pDist
      );
      parkerGroup.lookAt(sunPos);
    }
    if (sunPos) {
      voyagerGroup.lookAt(sunPos);
    }
  };

  const getProbeWorldPos = (probeId, out = new THREE.Vector3()) => {
    const m = probeMeshes.get(probeId);
    if (!m) return null;
    return m.getWorldPosition(out);
  };

  const launchSlingshotProbe = (startWorldPos, forwardDir, baseSpeedUnitsPerSec = 14) => {
    probeSim.active = true;
    probeSim.pos.copy(startWorldPos).addScaledVector(forwardDir, 2.2);
    probeSim.vel.copy(forwardDir).normalize().multiplyScalar(baseSpeedUnitsPerSec);
    // Approximate orbital km/s readout proportional to scene velocity
    probeSim.initialSpeedKmS = baseSpeedUnitsPerSec * 2.15;
    probeSim.peakSpeedKmS = probeSim.initialSpeedKmS;
    probeSim.trailCount = 0;
    probeSim.trailTimer = 0;
    probeSim.impactTimer = 0;
    impactRing.material.opacity = 0;
    freeProbeMesh.visible = true;
    freeProbeGroup.visible = true;
    for (let i = 0; i < MAX_TRAIL; i += 1) {
      trailPositions[i * 3] = probeSim.pos.x;
      trailPositions[i * 3 + 1] = probeSim.pos.y;
      trailPositions[i * 3 + 2] = probeSim.pos.z;
    }
    trailGeo.attributes.position.needsUpdate = true;
    trailGeo.setDrawRange(0, 1);
    probeSim.statusText = `☄️ مسبار حر منطلق (${probeSim.initialSpeedKmS.toFixed(1)} كم/ث) — اقترب من المشتري للمقلاع!`;
    return probeSim.statusText;
  };

  const updateSlingshotProbe = (dt, gravityWells = []) => {
    if (!probeSim.active) return null;
    if (probeSim.impactTimer > 0) {
      probeSim.impactTimer = Math.max(0, probeSim.impactTimer - dt);
      const t = 1 - probeSim.impactTimer / 1.4;
      impactRing.scale.setScalar(1 + t * 4.5);
      impactRing.material.opacity = Math.max(0, 0.85 * (1 - t));
      if (probeSim.impactTimer <= 0) {
        freeProbeGroup.visible = false;
        probeSim.active = false;
      }
      return probeSim.statusText;
    }

    const subDt = Math.min(0.03, dt);
    tmpB.set(0, 0, 0);
    for (let i = 0; i < gravityWells.length; i += 1) {
      const w = gravityWells[i];
      tmpA.copy(w.pos).sub(probeSim.pos);
      const dist = tmpA.length();
      if (dist <= (w.radius || 1) * 1.02) {
        probeSim.impactTimer = 1.4;
        freeProbeMesh.visible = false;
        impactRing.position.copy(probeSim.pos);
        impactRing.lookAt(w.pos);
        probeSim.statusText = `💥 تصادم مع ${w.nameAr || w.id} بسرعة ${probeSim.peakSpeedKmS.toFixed(1)} كم/ث!`;
        return probeSim.statusText;
      }
      const mu = w.mu || 180;
      const accelMag = mu / Math.max(dist * dist, (w.radius || 1) * (w.radius || 1) * 2.2);
      tmpB.addScaledVector(tmpA.divideScalar(dist), Math.min(accelMag, 85));
    }

    probeSim.vel.addScaledVector(tmpB, subDt);
    probeSim.pos.addScaledVector(probeSim.vel, subDt);
    freeProbeMesh.position.copy(probeSim.pos);

    const curKmS = probeSim.vel.length() * 2.15;
    if (curKmS > probeSim.peakSpeedKmS) probeSim.peakSpeedKmS = curKmS;
    const deltaV = curKmS - probeSim.initialSpeedKmS;
    probeSim.statusText = deltaV >= 2.5
      ? `🚀 مقلاع جاذبية! السرعة ${curKmS.toFixed(1)} كم/ث (+${deltaV.toFixed(1)})`
      : `☄️ المسبار الحر: ${curKmS.toFixed(1)} كم/ث`;

    probeSim.trailTimer += subDt;
    if (probeSim.trailTimer >= 0.045) {
      probeSim.trailTimer = 0;
      if (probeSim.trailCount < MAX_TRAIL) {
        const ix = probeSim.trailCount * 3;
        trailPositions[ix] = probeSim.pos.x;
        trailPositions[ix + 1] = probeSim.pos.y;
        trailPositions[ix + 2] = probeSim.pos.z;
        probeSim.trailCount += 1;
      } else {
        for (let k = 0; k < (MAX_TRAIL - 1) * 3; k += 1) {
          trailPositions[k] = trailPositions[k + 3];
        }
        const ix = (MAX_TRAIL - 1) * 3;
        trailPositions[ix] = probeSim.pos.x;
        trailPositions[ix + 1] = probeSim.pos.y;
        trailPositions[ix + 2] = probeSim.pos.z;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.setDrawRange(0, probeSim.trailCount);
    }
    return probeSim.statusText;
  };

  const triggerLightPing = ({ fromWorld, toWorld, distanceKm = 225e6, interstellarLy = 0, targetName = "الأرض" }) => {
    if (!fromWorld || !toWorld) return null;
    pingState.active = true;
    pingState.from.copy(fromWorld);
    pingState.to.copy(toWorld);
    pingState.progress = 0;
    pingState.duration = 2.4;
    pingState.delaySec = computeLightPingDelaySeconds({ distanceKm, interstellarLy });
    pingState.targetName = targetName;
    pingGroup.visible = true;
    pingPositions[0] = fromWorld.x;
    pingPositions[1] = fromWorld.y;
    pingPositions[2] = fromWorld.z;
    pingPositions[3] = toWorld.x;
    pingPositions[4] = toWorld.y;
    pingPositions[5] = toWorld.z;
    pingGeo.attributes.position.needsUpdate = true;

    const dSec = pingState.delaySec;
    const delayLabel = dSec >= 86400 * 365
      ? `${(dSec / (86400 * 365.25)).toFixed(2)} سنة ذهابًا وإيابًا`
      : dSec >= 3600
        ? `${(dSec / 3600).toFixed(2)} ساعة ذهابًا وإيابًا`
        : dSec >= 60
          ? `${(dSec / 60).toFixed(1)} دقيقة ذهابًا وإيابًا`
          : `${dSec.toFixed(1)} ثانية ذهابًا وإيابًا`;
    pingState.statusText = `📡 إشارة ضوئية نحو ${targetName} — التأخير الحقيقي (c): ${delayLabel}`;
    return pingState.statusText;
  };

  const updateLightPing = (dt) => {
    if (!pingState.active) return;
    pingState.progress += dt / pingState.duration;
    if (pingState.progress >= 1.25) {
      pingState.active = false;
      pingGroup.visible = false;
      return;
    }
    const p = Math.min(1, pingState.progress);
    pingPulse.position.lerpVectors(pingState.from, pingState.to, p);
  };

  const deploySolarOutpost = ({ planetCenter, radialDir, surfaceRadius, sunDir = null, solarFluxWm2 = 1361, atmoTrans = 1 }) => {
    if (!planetCenter || !radialDir) return null;
    outpostState.anchored = true;
    outpostState.anchorDir.copy(radialDir).normalize();
    outpostState.anchorRadius = surfaceRadius;
    outpostGroup.visible = true;
    const watts = computeSolarOutpostPowerW({
      solarFluxWm2,
      atmosphereAtmoTransmission: atmoTrans,
      cosIncidence: sunDir ? Math.max(0.08, Math.abs(outpostState.anchorDir.dot(sunDir))) : 0.72
    });
    outpostState.lastWatts = watts;
    updateSolarOutpost({ planetCenter, unitScale: Math.max(0.002, surfaceRadius * 0.0042), sunDir, solarFluxWm2, atmoTrans });
    return watts;
  };

  const updateSolarOutpost = ({ planetCenter, unitScale = 0.005, sunDir = null, solarFluxWm2 = 1361, atmoTrans = 1 }) => {
    if (!outpostState.anchored || !planetCenter) {
      outpostGroup.visible = false;
      return 0;
    }
    outpostGroup.visible = true;
    outpostGroup.position.copy(planetCenter).addScaledVector(outpostState.anchorDir, outpostState.anchorRadius);
    qAlign.setFromUnitVectors(yAxis, outpostState.anchorDir);
    outpostGroup.quaternion.copy(qAlign);
    outpostGroup.scale.setScalar(Math.max(0.001, unitScale));
    if (sunDir && sunDir.lengthSq() > 0.0001) {
      const localSun = tmpA.copy(sunDir).applyQuaternion(qAlign.clone().invert()).normalize();
      const tilt = Math.atan2(localSun.z, Math.max(0.15, localSun.y));
      solarWingPivot.rotation.x = Math.max(-1.1, Math.min(1.1, tilt));
      outpostState.lastWatts = computeSolarOutpostPowerW({
        solarFluxWm2,
        atmosphereAtmoTransmission: atmoTrans,
        cosIncidence: Math.max(0.05, outpostState.anchorDir.dot(sunDir) * 0.6 + 0.4)
      });
    }
    return outpostState.lastWatts;
  };

  const rotateOutpostAnchor = (dq) => {
    if (outpostState.anchored && dq) outpostState.anchorDir.applyQuaternion(dq).normalize();
  };

  const clearSolarOutpost = () => {
    outpostState.anchored = false;
    outpostGroup.visible = false;
  };

  return {
    cycleTelescopeZoom,
    getTelescopeZoom,
    resetTelescopeZoom,
    setHabitableZoneVisible,
    updateHistoricProbes,
    getProbeWorldPos,
    launchSlingshotProbe,
    updateSlingshotProbe,
    triggerLightPing,
    updateLightPing,
    deploySolarOutpost,
    updateSolarOutpost,
    rotateOutpostAnchor,
    clearSolarOutpost,
    isSlingshotActive: () => probeSim.active,
    getPingStatus: () => pingState.statusText,
    getProbeStatus: () => probeSim.statusText,
    getOutpostWatts: () => outpostState.lastWatts
  };
}
