/**
 * EVA 3D Branded Astronaut ("Astronomy DZ"), Mission Flag, Parked Lander,
 * Environmental Suit Physics & Geological Classifier
 *
 * Pure factory pattern (receives THREE instance, zero bare top-level imports).
 */

const WORLD_GEOLOGY_PROFILES = {
  mars: {
    regolith: "غبار هيماتيت وأكسيد الحديد (Fe2O3) فوق بازلت بركاني",
    rock: "بازلت أوليفيني وصخور بركانية فقيرة بالسيليكا",
    outcrop: "طبقات طينية رسوبية غنية بالكبريتات (دليل مياه قديمة)"
  },
  moon: {
    regolith: "ريغولث أنورثوزيتي مسحوق غني بالبلاجيوكلاز والكالسيوم",
    rock: "صخور بريشيا تصادمية وبازلت البحار القمرية الغني بالتيتانيوم",
    outcrop: "نتوء صخري بلوري من المرتفعات القمرية (Highlands)"
  },
  mercury: {
    regolith: "ريغولث غرافيتي داكن فقير بالحديد وغني بالكبريت والمغنيسيوم",
    rock: "بازلت سهول الحمم الملساء منخفض الألومنيوم",
    outcrop: "حافة تكتونية متصدعة (Lobate Scarp) عالية الصلابة"
  },
  venus: {
    regolith: "رماد بازلتي مؤكسد متفاعل مع الغلاف الحمضي الكثيف",
    rock: "تدفقات لافا بازلتية حديثة متصلبة تحت ضغط 92 بار",
    outcrop: "قشرة طيّات تيسيرا السيليكاتية شديدة الكثافة"
  },
  earth: {
    regolith: "تربة سيليكاتية غنية بالكوارتز والفلسبار وأكاسيد الحديد",
    rock: "صخور نارية جرانيتية وبازلتية متحولة",
    outcrop: "طبقات حجر رملي وجيري رسوبية"
  },
  europa: {
    regolith: "صقيع جليد مائي نقي ممزوج بأملاح كلوريد الصوديوم",
    rock: "كتل جليدية مكسورة متجمدة بصلابة تفوق الجرانيت في الحرارة القطبية",
    outcrop: "توءات تلال جليدية متقوسة من مناطق الفوضى القشرية"
  },
  enceladus: {
    regolith: "ثلوج جليدية حديثة ساقطة من نفاثات القطب الجنوبي",
    rock: "كتل جليد مائي متبلور نقي فائق الانعكاس",
    outcrop: "تصدعات تكتونية متوازية قرب خطوط النمر"
  },
  io: {
    regolith: "رواسب كبريت متكثفة (SO2) مائلة للصفرة والحمرة",
    rock: "صخور سيليكاتية مغنيسية ساخنة (أولترامفك)",
    outcrop: "تصلبات حمم بركانية غنية بالكبريت المنصهر سابقاً"
  },
  titan: {
    regolith: "حبيبات هيدروكربون عضوي متجمدة (كثبان التولين)",
    rock: "حصى جليد مائي صلب مصقول بتآكل الميثان السائل",
    outcrop: "جروف جليدية مغطاة بقشرة عضوية متماسكة"
  },
  pluto: {
    regolith: "جليد نيتروجين وميثان متسامٍ منخفض اللزوجة",
    rock: "كتل جليد مائي ضخمة تطفو كجبال صخرية فوق النيتروجين",
    outcrop: "جرف جليدي مائي صلب بدرجة حرارة -229°C"
  },
  ceres: {
    regolith: "طينيات مائية معتمة وكربونات صوديوم ساطعة",
    rock: "صخور كوندريت كربونية ممزوجة بأملاح متبخرة",
    outcrop: "قبة محلول ملحي متجمد من قشرة سيريس"
  },
  vesta: {
    regolith: "ريغولث يوكريت وهاورديت نيزكي فائقة الجفاف",
    rock: "بازلت قشري قديم مشابه لنيازك HED البركانية",
    outcrop: "كتلة صخرية عميقة مقذوفة من حوض رياسيلفيا"
  }
};

export function classifyGeologicalSample({
  worldId = "mars",
  objectKind = "regolith",
  elevationKm = 0,
  slopeDeg = 0
} = {}) {
  const dict = WORLD_GEOLOGY_PROFILES[worldId] || {
    regolith: "ريغولث جليدي-صخري مختلط متأثر بالإشعاع والنيازك الدقيقة",
    rock: "شظية صخرية/جليدية متبقية من تصادمات القشرة العليا",
    outcrop: "جرف صخري بارز مكشوف عبر التعرية الفضائية"
  };

  let mineralDescription = dict.regolith;
  let sampleLabel = "تربة / طبقة سطحية";
  if (objectKind === "boulder") {
    mineralDescription = dict.rock;
    sampleLabel = "صخرة منفردة";
  } else if (objectKind === "slab" || slopeDeg >= 24) {
    mineralDescription = dict.outcrop;
    sampleLabel = slopeDeg >= 24 ? "منحدر / جرف صخري" : "نتوء صخري طبقي";
  }

  const hazardNote = slopeDeg >= 30
    ? "انحدار حاد — خطر الانزلاق على الرائد/المركبة"
    : (slopeDeg >= 16 ? "انحدار متوسط — ثبات حذر" : "سطح منبسط صالح للسير والهبوط");

  return {
    sampleLabel,
    mineralDescription,
    elevationKm,
    slopeDeg,
    hazardNote,
    provenance: "simulated"
  };
}

/**
 * Pure environmental suit physics: converts local planet pressure, temperature, wind & gravity
 * into tactile mobility limits, wind push drift, thermal regulator load, and barometric stress.
 */
export function computeSuitEnvironmentalPhysics({
  pressureBar = 0,
  tempC = -63,
  windKmh = 0,
  gravityMs2 = 3.71,
  gustPhase = 0
} = {}) {
  const safeP = Math.max(0, Number(pressureBar) || 0);
  const safeT = Number.isFinite(tempC) ? tempC : -63;
  const safeWindMs = Math.max(0, Number(windKmh) || 0) / 3.6;
  const safeG = Math.max(0.002, Number(gravityMs2) || 9.81);

  // Relative atmospheric density proxy (1 bar ~ 1.225 kg/m3 normalized by temperature)
  const tempK = Math.max(35, safeT + 273.15);
  const rhoProxy = safeP > 0 ? Math.min(80, safeP * (288 / tempK) * 1.225) : 0;

  // Dynamic wind pressure q_wind = 0.5 * rho * v^2 (N/m^2)
  const windDynamicPa = 0.5 * rhoProxy * safeWindMs * safeWindMs;
  const gustFactor = 0.72 + 0.28 * Math.sin(gustPhase * 1.9) + 0.16 * Math.cos(gustPhase * 4.3);
  const windForceN = windDynamicPa * 0.78 * Math.max(0.25, gustFactor); // ~0.78 m^2 cross-section of astronaut suit

  // Heavy dense fluid slows walking speed (e.g. Venus 92 bar supercritical CO2 ~65 kg/m^3 -> viscous resistance!)
  const mediumDragMul = 1 / (1 + Math.pow(rhoProxy * 0.035, 0.82));
  const windDriftRatio = Math.min(0.65, (windForceN / 260) * Math.min(1.6, 9.81 / safeG));

  // Barometric hull compression strain & thermal regulator load (% of suit rated limit)
  const pressureStrainPct = Math.min(100, (safeP / 95) * 100);
  const thermalDelta = Math.abs(safeT - 21);
  const thermalLoadPct = Math.min(100, (thermalDelta / 420) * 100);
  const jumpHeightMeters = Math.min(45, (1.95 * (9.81 / safeG)) * (1 / (1 + rhoProxy * 0.015)));

  // Visor environmental intensity cues
  const heatShimmer = safeT > 90 ? Math.min(1, (safeT - 80) / 340) : 0;
  const frostCreep = safeT < -45 ? Math.min(1, Math.abs(safeT + 35) / 210) : 0;
  const dustStreak = (windDynamicPa > 1.2 && safeP < 12) ? Math.min(1, windDynamicPa / 140) : 0;
  const condensation = safeP >= 0.4 && safeT < 15 && safeT > -190 ? Math.min(0.75, 0.22 + rhoProxy * 0.12) : 0;

  return {
    rhoProxy,
    windDynamicPa,
    windForceN,
    mediumDragMul,
    windDriftRatio,
    pressureStrainPct,
    thermalLoadPct,
    jumpHeightMeters,
    heatShimmer,
    frostCreep,
    dustStreak,
    condensation
  };
}

function makeFallbackEmblemTexture(THREE) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, "#1c2b48");
  g.addColorStop(0.7, "#070b14");
  g.addColorStop(1, "#020409");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#fde68a";
  ctx.font = 'bold 26px "Cairo", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("ASTRONOMY", 128, 168);
  ctx.font = 'bold 24px "Cairo", sans-serif';
  ctx.fillText("DZ", 128, 200);

  const tex = new THREE.CanvasTexture(c);
  if ("SRGBColorSpace" in THREE) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSuitFabricNormalTex(THREE) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "rgb(128,128,255)";
  ctx.fillRect(0, 0, 128, 128);
  // Subtle quilted thermal suit seams & orthogonal Beta-cloth weave
  for (let y = 0; y < 128; y += 8) {
    ctx.fillStyle = y % 32 === 0 ? "rgba(105,128,245,0.45)" : "rgba(138,136,255,0.22)";
    ctx.fillRect(0, y, 128, 2);
  }
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = x % 32 === 0 ? "rgba(128,108,245,0.38)" : "rgba(128,136,255,0.18)";
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

export function createEvaCharacterController(THREE, scene, { badgeTexture = null } = {}) {
  const group = new THREE.Group();
  group.visible = false;

  const initialBadge = badgeTexture || makeFallbackEmblemTexture(THREE);
  const suitBump = makeSuitFabricNormalTex(THREE);

  // Materials: quilted Beta-cloth white, articulated charcoal joint bellows, NASA orange trim, gold LEVA visor
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fb,
    roughness: 0.50,
    metalness: 0.06,
    normalMap: suitBump,
    normalScale: new THREE.Vector2(0.35, 0.35)
  });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x2a3444, roughness: 0.68, metalness: 0.22 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.44, metalness: 0.16 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xf5b038,
    roughness: 0.08,
    metalness: 0.94,
    emissive: 0x1a0c00,
    emissiveIntensity: 0.38
  });
  const helmetShellMat = new THREE.MeshStandardMaterial({ color: 0xe8eef6, roughness: 0.22, metalness: 0.14 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.82 });
  const foilMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 });
  const emblemMat = new THREE.MeshStandardMaterial({
    map: initialBadge,
    color: 0xffffff,
    roughness: 0.30,
    metalness: 0.12,
    side: THREE.DoubleSide
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const lampLensMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

  // Anatomically Contoured "Astronomy DZ" EVA Explorer (feet flush at y = 0, total height ~1.0 unit)
  const astro = new THREE.Group();

  // Articulated Upper Body Pivot (tilts subtly with walking stride, idle breathing & wind lean)
  const upperBodyPivot = new THREE.Group();
  upperBodyPivot.position.set(0, 0.45, 0);
  astro.add(upperBodyPivot);

  // 1. Pelvis / Waist Seal Brief
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.11, 18), suitMat);
  pelvis.scale.set(1.22, 1.0, 0.88);
  pelvis.position.y = 0.04;
  pelvis.castShadow = true;
  upperBodyPivot.add(pelvis);

  const waistRing = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 10, 22), seamMat);
  waistRing.rotation.x = Math.PI * 0.5;
  waistRing.scale.set(1.22, 0.88, 1.0);
  waistRing.position.y = 0.095;
  upperBodyPivot.add(waistRing);

  // 2. Anatomically Contoured Hard Upper Torso (Lathe profile -> realistic ribcage & shoulders, NOT a cube!)
  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.115, 0.01),
    new THREE.Vector2(0.110, 0.07),
    new THREE.Vector2(0.126, 0.15),
    new THREE.Vector2(0.146, 0.25),
    new THREE.Vector2(0.152, 0.33),
    new THREE.Vector2(0.132, 0.37),
    new THREE.Vector2(0.088, 0.39),
    new THREE.Vector2(0.01, 0.395)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 24);
  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.scale.set(1.16, 1.0, 0.82);
  torso.position.y = 0.095;
  torso.castShadow = true;
  upperBodyPivot.add(torso);

  // Orange harness shoulder accents
  const harnessBelt = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.012, 8, 22), accentMat);
  harnessBelt.rotation.x = Math.PI * 0.5;
  harnessBelt.scale.set(1.16, 0.84, 1.0);
  harnessBelt.position.y = 0.24;
  upperBodyPivot.add(harnessBelt);

  // 3. Chest Display & Control Module (DCM) + Front Circular Astronomy DZ Emblem
  const dcmShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.08, 6, 12), seamMat);
  dcmShell.rotation.z = Math.PI * 0.5;
  dcmShell.scale.set(1.1, 1.0, 0.55);
  dcmShell.position.set(0, 0.29, 0.125);
  upperBodyPivot.add(dcmShell);

  const chestRim = new THREE.Mesh(new THREE.RingGeometry(0.050, 0.059, 24), goldTrimMat);
  chestRim.position.set(0, 0.29, 0.157);
  upperBodyPivot.add(chestRim);

  const chestPatch = new THREE.Mesh(new THREE.CircleGeometry(0.052, 24), emblemMat);
  chestPatch.position.set(0, 0.29, 0.158);
  upperBodyPivot.add(chestPatch);

  // 4. Sculpted Neck Ring + Pressure Helmet Dome + Gold Curved Visor + Top Headlamp Pod
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.020, 10, 24), metalMat);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.y = 0.485;
  upperBodyPivot.add(collar);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.585, 0.01);
  upperBodyPivot.add(headPivot);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.138, 22, 18), helmetShellMat);
  helmet.scale.set(0.96, 1.04, 1.05);
  helmet.castShadow = true;
  headPivot.add(helmet);

  // Gold LEVA solar visor wrapping cleanly around front face
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.129, 20, 16, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.52),
    visorMat
  );
  visor.rotation.y = Math.PI * 0.5;
  visor.scale.set(1.02, 1.02, 0.98);
  visor.position.set(0, 0.005, 0.022);
  headPivot.add(visor);

  const visorShieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.011, 8, 22), seamMat);
  visorShieldRim.position.set(0, 0.006, 0.036);
  headPivot.add(visorShieldRim);

  // Helmet top dual-LED headlamp bar
  const lampBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.09, 6, 10), seamMat);
  lampBar.rotation.z = Math.PI * 0.5;
  lampBar.position.set(0, 0.134, 0.045);
  headPivot.add(lampBar);
  const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), lampLensMat);
  lampL.position.set(-0.042, 0.134, 0.058);
  const lampR = lampL.clone();
  lampR.position.x = 0.042;
  headPivot.add(lampL, lampR);

  // 5. Contoured PLSS Life-Support Backpack + Oxygen Tanks + Air Hoses + Gold-Framed Astronomy DZ Crest
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 0.28, -0.145);
  upperBodyPivot.add(packGroup);

  const packBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.112, 0.14, 8, 16), suitMat);
  packBody.scale.set(1.22, 1.0, 0.68);
  packBody.castShadow = true;
  packGroup.add(packBody);

  // Dual lateral oxygen / coolant cylinders recessed cleanly on backpack sides
  [-0.105, 0.105].forEach((oxX) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.25, 12), metalMat);
    tank.position.set(oxX, -0.01, -0.02);
    tank.castShadow = true;
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), accentMat);
    capTop.position.set(oxX, 0.115, -0.02);
    packGroup.add(tank, capTop);
  });

  // Braided oxygen hoses arching organically over both shoulders
  if (typeof THREE.TubeGeometry === "function" && typeof THREE.CatmullRomCurve3 === "function") {
    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.075, 0.14, 0.02),
        new THREE.Vector3(side * 0.095, 0.21, 0.09),
        new THREE.Vector3(side * 0.08, 0.14, 0.19),
        new THREE.Vector3(side * 0.048, 0.04, 0.24)
      ]);
      const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.014, 8, false), seamMat);
      packGroup.add(hose);
    });
  }

  // Prominent circular Astronomy DZ patch framed in gold facing the 3rd-person camera
  const packRim = new THREE.Mesh(new THREE.RingGeometry(0.096, 0.112, 28), goldTrimMat);
  packRim.rotation.y = Math.PI;
  packRim.position.set(0, 0.01, -0.082);
  packGroup.add(packRim);

  const packPatch = new THREE.Mesh(new THREE.CircleGeometry(0.098, 28), emblemMat);
  packPatch.rotation.y = Math.PI;
  packPatch.position.set(0, 0.01, -0.083);
  packGroup.add(packPatch);

  // Comms antenna + telemetry beacon + dual Jetpack RCS thrusters
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.24, 6), metalMat);
  antenna.position.set(-0.095, 0.24, -0.03);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), beaconMat);
  antennaTip.position.set(-0.095, 0.365, -0.03);
  packGroup.add(antenna, antennaTip);

  const jetCount = 32;
  const jetPos = new Float32Array(jetCount * 3);
  const jetPhase = new Float32Array(jetCount);
  for (let i = 0; i < jetCount; i += 1) jetPhase[i] = Math.random();
  const jetGeo = new THREE.BufferGeometry();
  jetGeo.setAttribute("position", new THREE.BufferAttribute(jetPos, 3));
  const jetMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.055,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const jetPoints = new THREE.Points(jetGeo, jetMat);
  jetPoints.visible = false;
  jetPoints.frustumCulled = false;
  packGroup.add(jetPoints);

  // 6. Multi-Jointed Anatomical Arms (Shoulder Ball + Upper Arm + Elbow Pivot + Forearm + Glove)
  const buildArm = (side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.178, 0.415, 0);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), suitMat);
    shoulderBall.castShadow = true;
    armPivot.add(shoulderBall);

    const scyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 16), accentMat);
    scyeRing.rotation.y = Math.PI * 0.5;
    scyeRing.position.x = side * 0.012;
    armPivot.add(scyeRing);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.105, 6, 12), suitMat);
    upperArm.position.set(side * 0.018, -0.085, 0);
    upperArm.rotation.z = side * 0.08;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    // Shoulder Astronomy DZ emblem patch curved onto upper arm
    const shoulderPatch = new THREE.Mesh(new THREE.CircleGeometry(0.034, 18), emblemMat);
    shoulderPatch.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    shoulderPatch.position.set(side * 0.064, -0.055, 0);
    armPivot.add(shoulderPatch);

    // Articulated Elbow Pivot
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(side * 0.025, -0.17, 0);
    armPivot.add(elbowPivot);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.040, 10, 8), seamMat);
    elbowPivot.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.095, 6, 12), accentMat);
    forearm.position.y = -0.078;
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 14), metalMat);
    wristRing.rotation.x = Math.PI * 0.5;
    wristRing.position.y = -0.14;
    elbowPivot.add(wristRing);

    const glove = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.032, 6, 10), seamMat);
    glove.scale.set(0.92, 1.0, 1.25);
    glove.position.set(0, -0.175, 0.01);
    glove.castShadow = true;
    elbowPivot.add(glove);

    upperBodyPivot.add(armPivot);
    return { armPivot, elbowPivot };
  };

  const leftArmCtrl = buildArm(-1);
  const rightArmCtrl = buildArm(1);

  // 7. Multi-Jointed Anatomical Legs (Hip Ball + Thigh + Knee Pivot/Pad + Calf + Sculpted Lunar Boot)
  const buildLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.084, 0.45, 0);

    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), suitMat);
    hipBall.castShadow = true;
    legPivot.add(hipBall);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.115, 6, 14), suitMat);
    thigh.position.y = -0.105;
    thigh.castShadow = true;
    legPivot.add(thigh);

    // Knee Articulation Pivot
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.215, 0);
    legPivot.add(kneePivot);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), seamMat);
    kneePad.scale.set(0.95, 1.05, 1.12);
    kneePivot.add(kneePad);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.115, 6, 14), suitMat);
    calf.position.y = -0.10;
    calf.castShadow = true;
    kneePivot.add(calf);

    const ankleRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.010, 6, 16), seamMat);
    ankleRing.rotation.x = Math.PI * 0.5;
    ankleRing.position.y = -0.175;
    kneePivot.add(ankleRing);

    // Contoured Lunar Boot + Rubber Tread Sole sitting flush at local y = -0.235 (global y = 0)
    const bootUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.055, 6, 12), suitMat);
    bootUpper.rotation.x = Math.PI * 0.5;
    bootUpper.position.set(0, -0.20, 0.025);
    bootUpper.castShadow = true;
    kneePivot.add(bootUpper);

    const bootSole = new THREE.Mesh(new THREE.CapsuleGeometry(0.050, 0.068, 6, 12), seamMat);
    bootSole.rotation.x = Math.PI * 0.5;
    bootSole.scale.set(1.0, 1.0, 0.45);
    bootSole.position.set(0, -0.222, 0.026);
    bootSole.castShadow = true;
    kneePivot.add(bootSole);

    astro.add(legPivot);
    return { legPivot, kneePivot };
  };

  const leftLegCtrl = buildLeg(-1);
  const rightLegCtrl = buildLeg(1);

  group.add(astro);

  // Parked Lander Tripod near EVA origin with Astronomy DZ crest plaque
  const lander = new THREE.Group();
  const landerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.56, 8), foilMat);
  landerBody.position.y = 0.86;
  landerBody.castShadow = true;
  landerBody.receiveShadow = true;
  lander.add(landerBody);

  const landerCrestFront = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), emblemMat);
  landerCrestFront.position.set(0, 0.86, 0.64);
  lander.add(landerCrestFront);

  const landerCrestBack = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), emblemMat);
  landerCrestBack.rotation.y = Math.PI;
  landerCrestBack.position.set(0, 0.86, -0.64);
  lander.add(landerCrestBack);

  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.04, 0.14, 12), suitMat);
  dish.position.set(0.22, 1.32, 0.12);
  dish.rotation.x = 0.45;
  dish.castShadow = true;
  lander.add(dish);

  for (let l = 0; l < 4; l += 1) {
    const a = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 6), metalMat);
    leg.position.set(Math.cos(a) * 0.78, 0.42, Math.sin(a) * 0.78);
    leg.rotation.z = -Math.cos(a) * 0.42;
    leg.rotation.x = Math.sin(a) * 0.42;
    leg.castShadow = true;
    lander.add(leg);
  }
  const landerPlumeMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const landerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 16, 1, true), landerPlumeMat);
  landerPlume.position.y = 0.24;
  landerPlume.visible = false;
  lander.add(landerPlume);

  const landerDustMat = new THREE.MeshBasicMaterial({
    color: 0xd6b492,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const landerDustRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 1.45, 28), landerDustMat);
  landerDustRing.rotation.x = -Math.PI * 0.5;
  landerDustRing.position.y = 0.03;
  landerDustRing.visible = false;
  lander.add(landerDustRing);

  lander.visible = false;
  group.add(lander);

  // Planted "Astronomy DZ" Expedition Flag standing near Lander!
  const flag = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.55, 8), metalMat);
  pole.position.y = 0.77;
  pole.castShadow = true;
  flag.add(pole);

  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6), metalMat);
  crossBar.rotation.z = Math.PI * 0.5;
  crossBar.position.set(0.36, 1.50, 0);
  flag.add(crossBar);

  const flagPivot = new THREE.Group();
  flagPivot.position.set(0.02, 1.24, 0);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), seamMat);
  banner.material = new THREE.MeshStandardMaterial({
    color: 0x070d19,
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  banner.position.set(0.35, 0, 0);
  banner.castShadow = true;
  flagPivot.add(banner);

  const flagEmblemFront = new THREE.Mesh(new THREE.CircleGeometry(0.21, 28), emblemMat);
  flagEmblemFront.position.set(0.35, 0, 0.004);
  const flagEmblemBack = new THREE.Mesh(new THREE.CircleGeometry(0.21, 28), emblemMat);
  flagEmblemBack.rotation.y = Math.PI;
  flagEmblemBack.position.set(0.35, 0, -0.004);
  flagPivot.add(flagEmblemFront, flagEmblemBack);

  flag.add(flagPivot);
  flag.visible = false;
  group.add(flag);

  scene.add(group);

  const yAxis = new THREE.Vector3(0, 1, 0);
  const qAlign = new THREE.Quaternion();
  const qYaw = new THREE.Quaternion();
  let landerAnchored = false;
  let plantedFlagActive = false;
  let landerAnchorDir = new THREE.Vector3(0, 1, 0);
  let flagAnchorDir = new THREE.Vector3(0, 1, 0);
  let landerAnchorRadius = 1;
  let flagAnchorRadius = 1;
  let animClock = 0;
  let landerSettleTimer = 0;

  const setBadgeTexture = (tex) => {
    if (!tex) return;
    emblemMat.map = tex;
    emblemMat.needsUpdate = true;
  };

  const setLandingSiteAnchor = (planetCenter, radialDir, surfaceRadius) => {
    const up = radialDir.clone().normalize();
    const ref = Math.abs(up.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3().crossVectors(ref, up).normalize();
    const binormal = new THREE.Vector3().crossVectors(up, tangent).normalize();
    landerAnchorDir = up.clone().addScaledVector(tangent, -0.0075).addScaledVector(binormal, 0.003).normalize();
    flagAnchorDir = up.clone().addScaledVector(tangent, -0.0045).addScaledVector(binormal, -0.0022).normalize();
    landerAnchorRadius = surfaceRadius;
    flagAnchorRadius = surfaceRadius;
    landerAnchored = true;
    plantedFlagActive = false;
    landerSettleTimer = 2.6;
    updateLanderTransform(planetCenter, 0.01);
  };

  const plantFlag = (planetCenter, radialDir, surfaceRadius, forwardFlat = null) => {
    if (!planetCenter || !radialDir) return false;
    const up = radialDir.clone().normalize();
    if (forwardFlat && forwardFlat.lengthSq() > 0.0001) {
      flagAnchorDir = up.clone().addScaledVector(forwardFlat, 0.0028).normalize();
    } else {
      flagAnchorDir = up;
    }
    flagAnchorRadius = surfaceRadius;
    plantedFlagActive = true;
    group.visible = true;
    flag.visible = true;
    updateLanderTransform(planetCenter, 0.01);
    return true;
  };

  const updateLanderTransform = (planetCenter, unitScale) => {
    const lScale = Math.max(0.0008, unitScale);
    if (landerAnchored) {
      const lPos = planetCenter.clone().addScaledVector(landerAnchorDir, landerAnchorRadius);
      lander.position.copy(lPos);
      qAlign.setFromUnitVectors(yAxis, landerAnchorDir);
      lander.quaternion.copy(qAlign);
      lander.scale.setScalar(lScale);
    }
    if (landerAnchored || plantedFlagActive) {
      const fPos = planetCenter.clone().addScaledVector(flagAnchorDir, flagAnchorRadius);
      flag.position.copy(fPos);
      qAlign.setFromUnitVectors(yAxis, flagAnchorDir);
      flag.quaternion.copy(qAlign);
      flag.scale.setScalar(lScale);
    }
  };

  const rotateAnchor = (dq) => {
    if (!dq) return;
    if (landerAnchored) landerAnchorDir.applyQuaternion(dq).normalize();
    if (landerAnchored || plantedFlagActive) flagAnchorDir.applyQuaternion(dq).normalize();
  };

  const update = ({
    active = false,
    thirdPerson = false,
    planetCenter,
    radialUp,
    forwardFlat,
    groundRadius = 1,
    eyeHeight = 0.01,
    hover = 0,
    stridePhase = 0,
    windDynamicPa = 0,
    windLeanRad = 0,
    visorColorHex = 0xf59e0b,
    jetpackThrust = 0,
    dt = 0.016
  }) => {
    if (!active || !planetCenter || !radialUp || !forwardFlat) {
      group.visible = false;
      return;
    }
    animClock += dt;
    group.visible = true;
    lander.visible = landerAnchored;
    flag.visible = landerAnchored;
    astro.visible = !!thirdPerson;

    const unitScale = eyeHeight * 1.12;
    flag.visible = landerAnchored || plantedFlagActive;
    if (landerAnchored || plantedFlagActive) {
      updateLanderTransform(planetCenter, unitScale);
      // Flag flutter driven physically by atmospheric dynamic wind pressure (motionless in vacuum!)
      const flutterAmp = windDynamicPa > 0.35 ? Math.min(0.28, 0.04 + Math.sqrt(windDynamicPa) * 0.025) : 0;
      const flutterFreq = windDynamicPa > 0.35 ? Math.min(18, 4 + Math.sqrt(windDynamicPa) * 1.2) : 0;
      flagPivot.rotation.y = flutterAmp * Math.sin(animClock * flutterFreq);
    }
    if (landerAnchored) {

      // Post-touchdown engine cooldown flame & settling regolith dust ring
      if (landerSettleTimer > 0) {
        landerSettleTimer = Math.max(0, landerSettleTimer - dt);
        const sNorm = landerSettleTimer / 2.6;
        landerPlume.visible = sNorm > 0.25;
        landerPlumeMat.opacity = Math.min(0.78, sNorm * 0.85 * (0.82 + 0.18 * Math.sin(animClock * 40)));
        landerPlume.scale.set(0.75 + sNorm * 0.45, 0.5 + sNorm * 0.85, 0.75 + sNorm * 0.45);
        landerDustRing.visible = true;
        const dustGrow = 1.0 + (1.0 - sNorm) * 1.65;
        landerDustRing.scale.set(dustGrow, dustGrow, 1);
        landerDustMat.opacity = Math.sin(sNorm * Math.PI) * 0.36;
      } else {
        landerPlume.visible = false;
        landerDustRing.visible = false;
      }
    }

    // Subtle beacon blink on astronaut antenna & live Jetpack thruster plumes
    beaconMat.color.setHex((Math.sin(animClock * 4.5) > 0.25) ? 0x38bdf8 : 0x0f172a);
    visorMat.emissive.setHex(visorColorHex);
    visorMat.emissiveIntensity = 0.32;
    if (thirdPerson && jetpackThrust > 0.05) {
      jetPoints.visible = true;
      jetMat.size = Math.max(0.003, unitScale * 0.075);
      for (let i = 0; i < jetCount; i += 1) {
        jetPhase[i] = (jetPhase[i] + dt * 4.6) % 1.0;
        const p = jetPhase[i];
        const side = i % 2 === 0 ? -0.09 : 0.09;
        const ix = i * 3;
        jetPos[ix] = side + (Math.sin(i * 1.7 + animClock * 12) * 0.025 * p);
        jetPos[ix + 1] = -0.15 - p * (0.28 + jetpackThrust * 0.22);
        jetPos[ix + 2] = -0.04 - p * 0.05;
      }
      jetGeo.attributes.position.needsUpdate = true;
    } else {
      jetPoints.visible = false;
    }

    if (!thirdPerson) return;

    const astroPos = planetCenter.clone().addScaledVector(radialUp, groundRadius + hover);
    astro.position.copy(astroPos);

    const localForward = forwardFlat.clone().normalize();
    const basisRight = new THREE.Vector3().crossVectors(radialUp, localForward).normalize();
    const m = new THREE.Matrix4().makeBasis(basisRight, radialUp, localForward);
    qYaw.setFromRotationMatrix(m);
    astro.quaternion.copy(qYaw);
    astro.scale.setScalar(unitScale);

    // Organic human kinematics: chest tilt/breathing, knee bend, elbow counter-bend, airborne tuck
    const moving = Math.abs(stridePhase) > 0.001;
    const airborne = hover > eyeHeight * 0.12;
    const idleBreathe = Math.sin(animClock * 2.1) * 0.018;
    upperBodyPivot.rotation.x = Math.min(0.26, windLeanRad + (moving ? 0.09 : idleBreathe * 0.4));
    headPivot.rotation.x = Math.max(-0.18, -upperBodyPivot.rotation.x * 0.45);
    headPivot.rotation.y = moving ? Math.sin(stridePhase) * 0.04 : Math.sin(animClock * 0.85) * 0.08;

    if (airborne) {
      // Natural low-G astronaut floating posture with bent knees & poised arms
      leftLegCtrl.legPivot.rotation.x = -0.28;
      rightLegCtrl.legPivot.rotation.x = -0.16;
      leftLegCtrl.kneePivot.rotation.x = 0.56;
      rightLegCtrl.kneePivot.rotation.x = 0.38;
      leftArmCtrl.armPivot.rotation.x = -0.35;
      rightArmCtrl.armPivot.rotation.x = -0.25;
      leftArmCtrl.armPivot.rotation.z = -0.22;
      rightArmCtrl.armPivot.rotation.z = 0.22;
      leftArmCtrl.elbowPivot.rotation.x = -0.75;
      rightArmCtrl.elbowPivot.rotation.x = -0.68;
    } else {
      const s = Math.sin(stridePhase);
      const strideAmp = 0.54;
      const lSwing = s * strideAmp;
      const rSwing = -s * strideAmp;
      leftLegCtrl.legPivot.rotation.x = lSwing;
      rightLegCtrl.legPivot.rotation.x = rSwing;
      // Knees bend backward cleanly when leg trails or lifts through mid-stride
      leftLegCtrl.kneePivot.rotation.x = moving ? Math.max(0.06, -s * 0.52 + 0.22) : 0.06;
      rightLegCtrl.kneePivot.rotation.x = moving ? Math.max(0.06, s * 0.52 + 0.22) : 0.06;

      leftArmCtrl.armPivot.rotation.x = rSwing * 0.65;
      rightArmCtrl.armPivot.rotation.x = lSwing * 0.65;
      leftArmCtrl.armPivot.rotation.z = -0.08;
      rightArmCtrl.armPivot.rotation.z = 0.08;
      leftArmCtrl.elbowPivot.rotation.x = -0.42 - Math.max(0, -s * 0.38);
      rightArmCtrl.elbowPivot.rotation.x = -0.42 - Math.max(0, s * 0.38);
    }
  };

  const hide = () => {
    group.visible = false;
    landerAnchored = false;
    plantedFlagActive = false;
    lander.visible = false;
    flag.visible = false;
    astro.visible = false;
  };

  return {
    group,
    astro,
    lander,
    flag,
    setBadgeTexture,
    setLandingSiteAnchor,
    plantFlag,
    rotateAnchor,
    update,
    hide
  };
}
