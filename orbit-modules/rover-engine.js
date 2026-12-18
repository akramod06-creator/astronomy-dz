/**
 * 6x6 Planetary Exploration Rover, Surface Track/Footprint Pool & Vehicle Physics (Pillar 2)
 *
 * Pure factory pattern (receives THREE, zero bare top-level imports).
 */

export function computeRoverSlopeAngles({
  hFront = 0,
  hBack = 0,
  hLeft = 0,
  hRight = 0,
  wheelBase = 0.01,
  trackWidth = 0.008
} = {}) {
  const safeBase = Math.max(1e-5, wheelBase);
  const safeTrack = Math.max(1e-5, trackWidth);
  const rawPitch = Math.atan2(hFront - hBack, safeBase);
  const rawRoll = Math.atan2(hLeft - hRight, safeTrack);
  return {
    pitchRad: Math.max(-0.42, Math.min(0.42, Number.isFinite(rawPitch) ? rawPitch : 0)),
    rollRad: Math.max(-0.42, Math.min(0.42, Number.isFinite(rawRoll) ? rawRoll : 0))
  };
}

export function computeRoverDynamicsStep({
  currentSpeed = 0,
  steerAngle = 0,
  throttleInput = 0,
  steerInput = 0,
  boost = false,
  gravityMs2 = 3.71,
  mediumDragMul = 1.0,
  dt = 0.016
} = {}) {
  const safeG = Math.max(0.02, gravityMs2);
  const traction = Math.min(1.35, Math.max(0.32, Math.sqrt(safeG / 3.71)));
  const maxFwd = (boost ? 2.45 : 1.45) * mediumDragMul;
  const maxRev = -0.65 * mediumDragMul;

  const accel = 2.6 * traction * mediumDragMul;
  let nextSpeed = currentSpeed;
  if (Math.abs(throttleInput) > 0.01) {
    nextSpeed += throttleInput * accel * dt;
  } else {
    // Natural rolling resistance & braking decay
    nextSpeed *= Math.exp(-3.2 * dt);
    if (Math.abs(nextSpeed) < 0.004) nextSpeed = 0;
  }
  nextSpeed = Math.max(maxRev, Math.min(maxFwd, nextSpeed));

  const targetSteer = steerInput * 0.42;
  const nextSteer = steerAngle + (targetSteer - steerAngle) * Math.min(1, dt * 10);

  return {
    speed: nextSpeed,
    steerAngle: nextSteer,
    traction
  };
}

export function createSurfaceTracksController(THREE, scene, { maxMarks = 64 } = {}) {
  const geo = new THREE.PlaneGeometry(0.18, 0.30);
  geo.rotateX(-Math.PI * 0.5);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x0b0f17,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3
  });
  const mesh = new THREE.InstancedMesh(geo, mat, maxMarks);
  mesh.frustumCulled = false;
  mesh.visible = false;

  const dummy = new THREE.Object3D();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const qAlign = new THREE.Quaternion();
  const qYaw = new THREE.Quaternion();
  const zeroScale = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < maxMarks; i += 1) mesh.setMatrixAt(i, zeroScale);
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);

  let cursor = 0;
  let stampedCount = 0;
  const lastStampPos = new THREE.Vector3(99999, 99999, 99999);
  const tmpM = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();

  const stampTrack = ({ position, normal, forward, width = 1, length = 1, strideSep = 0.01 }) => {
    if (!position || !normal || !forward) return;
    if (lastStampPos.distanceTo(position) < strideSep) return;
    lastStampPos.copy(position);

    mesh.visible = true;
    const up = normal.clone().normalize();
    const fwd = forward.clone().normalize();
    const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, up, fwd);
    qYaw.setFromRotationMatrix(basis);

    dummy.position.copy(position).addScaledVector(up, Math.max(0.0002, strideSep * 0.04));
    dummy.quaternion.copy(qYaw);
    dummy.scale.set(width, 1, length);
    dummy.updateMatrix();
    mesh.setMatrixAt(cursor, dummy.matrix);
    mesh.instanceMatrix.needsUpdate = true;
    cursor = (cursor + 1) % maxMarks;
    if (stampedCount < maxMarks) stampedCount += 1;
  };

  const shiftOrigin = (shiftVec) => {
    if (!shiftVec || stampedCount === 0) return;
    lastStampPos.sub(shiftVec);
    for (let i = 0; i < stampedCount; i += 1) {
      mesh.getMatrixAt(i, tmpM);
      tmpM.decompose(tmpPos, tmpQuat, tmpScale);
      tmpPos.sub(shiftVec);
      tmpM.compose(tmpPos, tmpQuat, tmpScale);
      mesh.setMatrixAt(i, tmpM);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  const rotateAround = (center, dq) => {
    if (!center || !dq || stampedCount === 0) return;
    lastStampPos.sub(center).applyQuaternion(dq).add(center);
    for (let i = 0; i < stampedCount; i += 1) {
      mesh.getMatrixAt(i, tmpM);
      tmpM.decompose(tmpPos, tmpQuat, tmpScale);
      tmpPos.sub(center).applyQuaternion(dq).add(center);
      tmpQuat.premultiply(dq);
      tmpM.compose(tmpPos, tmpQuat, tmpScale);
      mesh.setMatrixAt(i, tmpM);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  const clear = () => {
    mesh.visible = false;
    stampedCount = 0;
    lastStampPos.set(99999, 99999, 99999);
    for (let i = 0; i < maxMarks; i += 1) mesh.setMatrixAt(i, zeroScale);
    mesh.instanceMatrix.needsUpdate = true;
  };

  return { mesh, stampTrack, shiftOrigin, rotateAround, clear };
}

export function createRoverController(THREE, scene, { badgeTexture = null } = {}) {
  const root = new THREE.Group();
  root.visible = false;

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xeff4fa, roughness: 0.36, metalness: 0.28 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42, metalness: 0.22 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.85, metalness: 0.15 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.82 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.12, metalness: 0.90, emissive: 0x1a0c00 });
  const headlampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const emblemMat = new THREE.MeshStandardMaterial({
    map: badgeTexture || null,
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0.15,
    side: THREE.DoubleSide
  });

  // 6x6 Pressurized Explorer Rover (wheels bottom at y = 0, centered around x/z = 0, forward +Z)
  const chassis = new THREE.Group();
  root.add(chassis);

  // Suspension bed
  const deck = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.35, 8, 16), frameMat);
  deck.rotation.x = Math.PI * 0.5;
  deck.scale.set(1.18, 1.0, 0.38);
  deck.position.set(0, 0.46, 0);
  deck.castShadow = true;
  chassis.add(deck);

  // Pressurized white crew cabin
  const cabin = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.72, 10, 18), bodyMat);
  cabin.rotation.x = Math.PI * 0.5;
  cabin.scale.set(1.08, 1.0, 0.96);
  cabin.position.set(0, 0.86, 0.28);
  cabin.castShadow = true;
  chassis.add(cabin);

  // Wrap-around cockpit windshield
  const windshield = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 16, 12, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.48),
    visorMat
  );
  windshield.rotation.y = Math.PI * 0.5;
  windshield.position.set(0, 0.90, 0.64);
  chassis.add(windshield);

  // Orange roll-bar roof rack + rear RTG/Solar radiator wing
  const roofRack = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 8, 22), trimMat);
  roofRack.rotation.x = Math.PI * 0.5;
  roofRack.scale.set(1.0, 1.3, 1.0);
  roofRack.position.set(0, 1.24, 0.18);
  chassis.add(roofRack);

  const rearPowerPack = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.52, 8, 14), trimMat);
  rearPowerPack.rotation.z = Math.PI * 0.5;
  rearPowerPack.scale.set(0.68, 1.0, 0.85);
  rearPowerPack.position.set(0, 0.78, -0.58);
  rearPowerPack.castShadow = true;
  chassis.add(rearPowerPack);

  // Side Astronomy DZ Emblem Plaques
  [-1, 1].forEach((side) => {
    const doorCrest = new THREE.Mesh(new THREE.CircleGeometry(0.20, 24), emblemMat);
    doorCrest.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    doorCrest.position.set(side * 0.505, 0.86, 0.24);
    chassis.add(doorCrest);
  });
  const rearCrest = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), emblemMat);
  rearCrest.rotation.y = Math.PI;
  rearCrest.position.set(0, 0.82, -0.92);
  chassis.add(rearCrest);

  // Camera Mast & Dual LED Headlamps
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.54, 8), frameMat);
  mast.position.set(0.28, 1.38, 0.54);
  const camHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.14, 6, 10), bodyMat);
  camHead.rotation.z = Math.PI * 0.5;
  camHead.position.set(0.28, 1.66, 0.56);
  chassis.add(mast, camHead);

  [-0.28, 0.28].forEach((hx) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), headlampMat);
    lamp.position.set(hx, 0.62, 0.96);
    chassis.add(lamp);
  });

  // Real twin LED forward SpotLight & rear tire dust burst particles
  const roverLightTarget = new THREE.Object3D();
  roverLightTarget.position.set(0, 0.2, 6.5);
  chassis.add(roverLightTarget);
  const roverHeadlight = new THREE.SpotLight(0xfff4e0, 0, 1.8, Math.PI / 3.8, 0.58, 1.1);
  roverHeadlight.position.set(0, 0.72, 0.98);
  roverHeadlight.target = roverLightTarget;
  chassis.add(roverHeadlight);

  const dustCount = 24;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) dustPhase[i] = i / dustCount;
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xd6a67e,
    size: 0.01,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.visible = false;
  chassis.add(dustPoints);

  // 6 Rocker-Bogie Wheels
  const wheelSteerPivots = [];
  const wheelRollMeshes = [];
  const zOffsets = [0.76, 0.0, -0.76];
  zOffsets.forEach((wz, axleIdx) => {
    [-1, 1].forEach((side) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(side * 0.64, 0.28, wz);

      const rollGroup = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 18), tireMat);
      tire.rotation.z = Math.PI * 0.5;
      tire.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.215, 12), rimMat);
      hub.rotation.z = Math.PI * 0.5;
      rollGroup.add(tire, hub);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.26, 6), frameMat);
      arm.rotation.z = Math.PI * 0.5;
      arm.position.x = -side * 0.12;
      steerPivot.add(rollGroup, arm);
      chassis.add(steerPivot);

      wheelSteerPivots.push({ pivot: steerPivot, axleIdx });
      wheelRollMeshes.push(rollGroup);
    });
  });

  scene.add(root);

  const yAxis = new THREE.Vector3(0, 1, 0);
  const qBasis = new THREE.Quaternion();
  let wheelSpinRad = 0;
  let pitchSmooth = 0;
  let rollSmooth = 0;
  let dustClock = 0;

  const setBadgeTexture = (tex) => {
    if (!tex) return;
    emblemMat.map = tex;
    emblemMat.needsUpdate = true;
  };

  const update = ({
    visible = false,
    planetCenter,
    radialUp,
    forwardFlat,
    groundRadius = 1,
    unitScale = 0.01,
    speed = 0,
    steerAngle = 0,
    pitchRad = 0,
    rollRad = 0,
    headlightOn = false,
    dustColorHex = 0xd6a67e,
    dt = 0.016
  }) => {
    root.visible = !!visible;
    if (!visible || !planetCenter || !radialUp || !forwardFlat) {
      roverHeadlight.intensity = 0;
      dustPoints.visible = false;
      return;
    }

    const pos = planetCenter.clone().addScaledVector(radialUp, groundRadius);
    root.position.copy(pos);

    const fwd = forwardFlat.clone().normalize();
    const right = new THREE.Vector3().crossVectors(radialUp, fwd).normalize();
    const m = new THREE.Matrix4().makeBasis(right, radialUp, fwd);
    qBasis.setFromRotationMatrix(m);
    root.quaternion.copy(qBasis);
    const s = Math.max(0.0008, unitScale);
    root.scale.setScalar(s);

    // Smooth slope pitch & roll suspension tilt
    const blend = Math.min(1, dt * 8.5);
    pitchSmooth += (pitchRad - pitchSmooth) * blend;
    rollSmooth += (rollRad - rollSmooth) * blend;
    chassis.rotation.x = -pitchSmooth;
    chassis.rotation.z = rollSmooth;

    // Headlight illumination scaled to planet scene units
    roverHeadlight.distance = Math.max(0.25, s * 22);
    roverHeadlight.intensity = headlightOn ? 2.4 : 0;

    // Rear tire dust wake when driving fast
    const absSpd = Math.abs(speed);
    if (absSpd > 0.14) {
      dustClock += dt;
      dustPoints.visible = true;
      dustMat.color.setHex(dustColorHex);
      dustMat.size = Math.max(0.003, s * 0.18);
      dustMat.opacity = Math.min(0.48, absSpd * 0.28);
      const kickSign = speed >= 0 ? -1 : 1;
      for (let i = 0; i < dustCount; i += 1) {
        dustPhase[i] = (dustPhase[i] + dt * (1.2 + absSpd * 1.6)) % 1.0;
        const p = dustPhase[i];
        const side = i % 2 === 0 ? -0.64 : 0.64;
        const ix = i * 3;
        dustPos[ix] = side + Math.sin(i * 2.1 + dustClock * 8) * 0.14 * p;
        dustPos[ix + 1] = 0.08 + Math.sin(p * Math.PI) * (0.28 + absSpd * 0.18);
        dustPos[ix + 2] = kickSign * (0.78 + p * 1.15);
      }
      dustGeo.attributes.position.needsUpdate = true;
    } else {
      dustPoints.visible = false;
    }

    wheelSpinRad += speed * dt * 6.5;
    wheelRollMeshes.forEach((wm) => {
      wm.rotation.x = wheelSpinRad;
    });
    wheelSteerPivots.forEach(({ pivot, axleIdx }) => {
      if (axleIdx === 0) pivot.rotation.y = -steerAngle;
      else if (axleIdx === 2) pivot.rotation.y = steerAngle * 0.7; // counter-steer rear axle like Mars rovers
    });
  };

  return { root, setBadgeTexture, update };
}
