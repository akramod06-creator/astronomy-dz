// Planetary Storms Engine for Astronomy DZ
// Renders authentic 3D curved atmospheric storm systems:
// - Jupiter's Great Red Spot (البقعة الحمراء العظيمة): Photorealistic JunoCam high-res texture with feathered blend,
//   upper ammonia cirrus parallax veil, and atmospheric lightning flashes.
// - Neptune's Great Dark Spot (العاصفة المظلمة العظيمة): Deep cobalt vortex with high-speed methane cirrus.

import * as THREE from "three";

// Exact 3D unit vector for Jupiter's Great Red Spot on assets/textures/jupiter.jpg
// (Derived from texture GRS center at u=0.3699, v=0.3838 -> lat: -20.92°, lon: -47.02°)
export const JUPITER_GRS_DIR = new THREE.Vector3(0.6389, -0.3570, 0.6814).normalize();

// Neptune Great Dark Spot coordinates
export const NEPTUNE_GDS_DIR = new THREE.Vector3(
  Math.cos(-20 * Math.PI / 180) * Math.cos(0.8),
  Math.sin(-20 * Math.PI / 180),
  Math.cos(-20 * Math.PI / 180) * Math.sin(0.8)
).normalize();

/**
 * Creates a plane geometry curved to match the spherical surface of radius sphereRadius.
 */
function createCurvedStormGeometry(width, height, sphereRadius, segW = 24, segH = 24) {
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const distSq = x * x + y * y;
    // Parabolic spherical sag: z = -(x^2 + y^2)/(2R)
    const zSag = -distSq / (2 * sphereRadius);
    pos.setZ(i, zSag);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a soft radial flash texture for Jovian atmospheric sheet lightning.
 */
function createLightningFlashTexture(colorHex = "#fff2dd") {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  grad.addColorStop(0.35, "rgba(255, 235, 205, 0.65)");
  grad.addColorStop(0.7, "rgba(255, 215, 175, 0.25)");
  grad.addColorStop(1, "rgba(255, 200, 160, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates an upper ammonia ice cirrus veil with delicate semi-transparent filaments
 * providing stereoscopic depth and parallax over the Great Red Spot.
 */
function createAmmoniaCirrusTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  const cx = 256;
  const cy = 160;
  ctx.clearRect(0, 0, 512, 320);

  ctx.save();
  ctx.translate(cx, cy);
  // High-altitude ammonia streaks swirling counter-clockwise
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    const rx = 65 + Math.sin(k * 1.5) * 35;
    const ry = 40 + Math.cos(k * 2.1) * 20;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * rx * 1.4, Math.sin(a) * ry * 0.9, 24, 4.5, a + 0.38, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 245, 230, 0.20)";
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Draws an instant procedural Jovian anticyclone core while the high-res JunoCam texture loads.
 */
function drawProceduralJovianCore(ctx, cx, cy) {
  ctx.clearRect(0, 0, cx * 2, cy * 2);
  const coreGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, cx * 0.65);
  coreGrad.addColorStop(0, "rgba(215, 95, 45, 0.85)");
  coreGrad.addColorStop(0.45, "rgba(195, 75, 30, 0.70)");
  coreGrad.addColorStop(0.8, "rgba(165, 55, 20, 0.35)");
  coreGrad.addColorStop(1, "rgba(150, 45, 15, 0)");

  ctx.save();
  ctx.scale(1.5, 1.0);
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx / 1.5, cy, cx * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Spiral streamlines
  ctx.save();
  ctx.translate(cx, cy);
  const arms = 16;
  for (let j = 0; j < arms; j++) {
    const angleOffset = (j / arms) * Math.PI * 2;
    ctx.beginPath();
    for (let r = 24; r < cx * 0.65; r += 4) {
      const theta = angleOffset + (r / 30) * 1.6;
      const x = Math.cos(theta) * r * 1.5;
      const y = Math.sin(theta) * r * 0.95;
      if (r === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const alpha = 0.25 + (j % 4) * 0.05;
    ctx.strokeStyle = j % 2 === 0
      ? `rgba(235, 140, 75, ${alpha.toFixed(2)})`
      : `rgba(180, 65, 25, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function createPlanetaryStormEngine(scene) {
  const activeStorms = new Map();
  let lightningTimer = 0;

  /**
   * Generates the authentic JunoCam high-resolution Great Red Spot texture with feathered alpha mask.
   */
  function createJunoGreatRedSpotTexture(onLoadCallback) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    const cx = 512;
    const cy = 320;

    // 1. Initial procedural baseline so mesh renders immediately with zero pop-in
    drawProceduralJovianCore(ctx, cx, cy);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;

    // 2. Asynchronously load the authentic JunoCam photograph (assets/textures/jupiter_grs.jpg)
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.clearRect(0, 0, 1024, 640);

      // Draw the authentic high-resolution JunoCam photo
      ctx.drawImage(img, 0, 0, 1024, 640);

      // Apply smooth elliptical alpha feathering mask
      // Leaves the central eye & swirling vortex 100% crisp, while seamlessly feathering the outer perimeter
      ctx.globalCompositeOperation = "destination-in";
      const rad = ctx.createRadialGradient(cx, cy, 180, cx, cy, 480);
      rad.addColorStop(0, "rgba(0, 0, 0, 1)");
      rad.addColorStop(0.68, "rgba(0, 0, 0, 0.98)");
      rad.addColorStop(0.85, "rgba(0, 0, 0, 0.65)");
      rad.addColorStop(0.95, "rgba(0, 0, 0, 0.18)");
      rad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.save();
      ctx.scale(1.45, 1.0);
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(cx / 1.45, cy, 480, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      tex.needsUpdate = true;
      if (onLoadCallback) onLoadCallback(tex);
    };
    img.src = "assets/textures/jupiter_grs.jpg";

    return tex;
  }

  /**
   * Generates a feathered transparent texture for Neptune's Great Dark Spot.
   */
  function createGreatDarkSpotTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    const cx = 256;
    const cy = 160;

    ctx.clearRect(0, 0, 512, 320);

    // Deep cobalt cyclonic core haze (softly feathered at edges)
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 145);
    bgGrad.addColorStop(0, "rgba(12, 38, 95, 0.55)");
    bgGrad.addColorStop(0.5, "rgba(20, 65, 145, 0.38)");
    bgGrad.addColorStop(0.85, "rgba(35, 95, 185, 0.15)");
    bgGrad.addColorStop(1, "rgba(45, 110, 210, 0)");

    ctx.save();
    ctx.scale(1.45, 1.0);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx / 1.45, cy, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Methane cirrus companion streaks ("Scooter" cirrus on southern periphery)
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI + 0.2; // southern rim
      const r = 80 + Math.sin(i * 1.4) * 25;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85, 24, 4, a + 0.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(225, 248, 255, 0.35)";
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function createSaturnHexagonTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const cx = 128;
    const cy = 128;
    ctx.clearRect(0, 0, 256, 256);

    for (let ring = 0; ring < 3; ring += 1) {
      const radius = 92 - ring * 22;
      ctx.beginPath();
      for (let i = 0; i <= 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        const x = cx + Math.cos(ang) * radius;
        const y = cy + Math.sin(ang) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ring === 0 ? "rgba(182, 206, 218, 0.55)" : (ring === 1 ? "rgba(218, 198, 152, 0.45)" : "rgba(75, 118, 148, 0.65)");
      ctx.lineWidth = 10 - ring * 2;
      ctx.stroke();
    }
    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
    core.addColorStop(0, "rgba(26, 48, 72, 0.85)");
    core.addColorStop(1, "rgba(26, 48, 72, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  /**
   * Attaches realistic 3D storm systems to the planets.
   */
  function attachStormsToBodies(bodyMap) {
    // 1. Jupiter: The Great Red Spot with JunoCam photorealism & multi-layer volumetric depth
    const jupiterObj = bodyMap.get("jupiter");
    if (jupiterObj && jupiterObj.mesh) {
      const jMesh = jupiterObj.mesh;
      const r = jupiterObj.def.r; // ~3.15

      // Exact 3D position corresponding to GRS center on assets/textures/jupiter.jpg
      const pos = JUPITER_GRS_DIR.clone().multiplyScalar(r * 1.002);

      const spotGroup = new THREE.Group();
      spotGroup.position.copy(pos);
      // Orient tangent to Jupiter's sphere surface
      spotGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), JUPITER_GRS_DIR);

      // (A) High-Altitude Ammonia Cirrus Parallax Veil (Wispy high-altitude streamers)
      // Delicate semi-transparent filaments that slowly rotate, creating 3D stereoscopic depth and parallax
      const cirrusTex = createAmmoniaCirrusTexture();
      const cirrusGeo = createCurvedStormGeometry(r * 0.58, r * 0.36, r * 1.004, 20, 20);
      const cirrusMat = new THREE.MeshBasicMaterial({
        map: cirrusTex,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const cirrusMesh = new THREE.Mesh(cirrusGeo, cirrusMat);
      cirrusMesh.position.set(0, 0, 0.003);
      spotGroup.add(cirrusMesh);

      // (B) Soft diffuse Jovian sheet lightning overlay (zero PointLights)
      const flashTex = createLightningFlashTexture("#fff2dd");
      const flashGeo = createCurvedStormGeometry(r * 0.58, r * 0.36, r * 1.002, 12, 12);
      const flashMat = new THREE.MeshBasicMaterial({
        map: flashTex,
        color: 0xfff4e2,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.set(0, 0, 0.005);
      spotGroup.add(flashMesh);

      jMesh.add(spotGroup);
      activeStorms.set("jupiter", {
        group: spotGroup,
        mesh: null,
        cirrusMesh,
        flashMesh,
        spinSpeed: 0.04, // Majestic slow anticyclonic rotation
        cirrusSpinSpeed: 0.065,
        lightningRate: 0.45,
        direction: JUPITER_GRS_DIR.clone(),
        name: "البقعة الحمراء العظيمة (The Great Red Spot)"
      });
    }

    // 2. Neptune: The Great Dark Spot
    const neptuneObj = bodyMap.get("neptune");
    if (neptuneObj && neptuneObj.mesh) {
      const nMesh = neptuneObj.mesh;
      const r = neptuneObj.def.r; // ~2.0

      const pos = NEPTUNE_GDS_DIR.clone().multiplyScalar(r * 1.002);

      const spotGroup = new THREE.Group();
      spotGroup.position.copy(pos);
      spotGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), NEPTUNE_GDS_DIR);

      const spotTex = createGreatDarkSpotTexture();
      const spotGeo = createCurvedStormGeometry(r * 0.42, r * 0.26, r * 1.002);
      const spotMat = new THREE.MeshBasicMaterial({
        map: spotTex,
        transparent: true,
        opacity: 0.82,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const spotMesh = new THREE.Mesh(spotGeo, spotMat);
      spotGroup.add(spotMesh);

      const flashTex = createLightningFlashTexture("#99ddff");
      const flashGeo = createCurvedStormGeometry(r * 0.42, r * 0.26, r * 1.002, 12, 12);
      const flashMat = new THREE.MeshBasicMaterial({
        map: flashTex,
        color: 0x99ddff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.set(0, 0, 0.004);
      spotGroup.add(flashMesh);

      nMesh.add(spotGroup);
      activeStorms.set("neptune", {
        group: spotGroup,
        mesh: spotMesh,
        flashMesh,
        spinSpeed: 0.12,
        cirrusSpinSpeed: 0.18,
        lightningRate: 0.35,
        direction: NEPTUNE_GDS_DIR.clone(),
        name: "العاصفة المظلمة العظيمة (The Great Dark Spot)"
      });
    }

    // 3. Saturn: North Polar Hexagon Vortex
    const saturnObj = bodyMap.get("saturn");
    if (saturnObj && saturnObj.mesh) {
      const sMesh = saturnObj.mesh;
      const r = saturnObj.def.r;
      const hexGroup = new THREE.Group();
      hexGroup.position.set(0, r * 0.992, 0);
      hexGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0));
      const hexTex = createSaturnHexagonTexture();
      const hexGeo = createCurvedStormGeometry(r * 0.62, r * 0.62, r * 1.004, 16, 16);
      const hexMat = new THREE.MeshBasicMaterial({
        map: hexTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const hexMesh = new THREE.Mesh(hexGeo, hexMat);
      hexGroup.add(hexMesh);
      sMesh.add(hexGroup);
      activeStorms.set("saturn", {
        group: hexGroup,
        mesh: hexMesh,
        flashMesh: null,
        spinSpeed: 0.032,
        cirrusSpinSpeed: 0,
        lightningRate: 0,
        direction: new THREE.Vector3(0, 1, 0),
        name: "الدوامة السداسية القطبية الشمالية (Saturn North Polar Hexagon)"
      });
    }
  }

  /**
   * Adjusts the storm system dynamics based on the active atmospheric dive depth.
   */
  function setStormDiveLayer(planetId, layerIndex) {
    const storm = activeStorms.get(planetId);
    if (!storm) return;
    if (layerIndex === 0) {
      // Ammonia Cloud Tops: gentle spin, occasional lightning
      storm.spinSpeed = 0.03;
      storm.lightningRate = 0.2;
      if (storm.mesh) storm.mesh.material.opacity = 0.88;
      if (storm.cirrusMesh) storm.cirrusMesh.material.opacity = 0.55;
    } else if (layerIndex === 1) {
      // Great Red Spot Eye: fierce winds, high detail
      storm.spinSpeed = 0.055;
      storm.lightningRate = 0.5;
      if (storm.mesh) storm.mesh.material.opacity = 0.98;
      if (storm.cirrusMesh) storm.cirrusMesh.material.opacity = 0.42;
    } else if (layerIndex === 2) {
      // Water Clouds & Super Lightning: violent electric storms!
      storm.spinSpeed = 0.085;
      storm.lightningRate = 1.1; // Frequent intense lightning strikes
      if (storm.mesh) storm.mesh.material.opacity = 0.95;
      if (storm.cirrusMesh) storm.cirrusMesh.material.opacity = 0.25;
    } else if (layerIndex === 3) {
      // Supercritical Fluid: deep heavy turbulence
      storm.spinSpeed = 0.04;
      storm.lightningRate = 0.3;
      if (storm.mesh) storm.mesh.material.opacity = 1.0;
      if (storm.cirrusMesh) storm.cirrusMesh.material.opacity = 0.15;
    }
  }

  /**
   * Updates storm rotation and random atmospheric lightning flashes.
   */
  const tmpStormWorld = new THREE.Vector3();

  function update(dt = 0.016, opts = null) {
    lightningTimer += dt;
    const camPos = opts?.cameraPos || null;
    activeStorms.forEach((storm) => {
      const host = storm.group?.parent;
      if (host && !host.visible) return;
      if (camPos && host) {
        host.getWorldPosition(tmpStormWorld);
        const maxDistSq = opts?.maxDistSq ?? 16000;
        if (camPos.distanceToSquared(tmpStormWorld) > maxDistSq) return;
      }
      if (storm.mesh) {
        // Counter-clockwise anticyclonic rotation in southern hemisphere
        storm.mesh.rotation.z -= dt * storm.spinSpeed;
      }
      if (storm.cirrusMesh) {
        // Upper ammonia cirrus moves with slightly different velocity for parallax
        storm.cirrusMesh.rotation.z -= dt * storm.cirrusSpinSpeed;
      }
      if (storm.flashMesh) {
        const rate = storm.lightningRate || 0.45;
        if (Math.random() < dt * rate) {
          // Lightning burst
          storm.flashMesh.material.opacity = 0.75 + Math.random() * 0.25;
        } else if (storm.flashMesh.material.opacity > 0) {
          storm.flashMesh.material.opacity = Math.max(0, storm.flashMesh.material.opacity - dt * 5.0);
        }
      }
    });
  }

  /**
   * Returns the world coordinates of the planet's iconic storm for cinematic camera alignment.
   */
  function getStormWorldTarget(planetId, fallbackPosition = new THREE.Vector3()) {
    const storm = activeStorms.get(planetId);
    if (!storm || !storm.group) return null;
    const worldPos = new THREE.Vector3();
    storm.group.getWorldPosition(worldPos);
    return worldPos;
  }

  return {
    attachStormsToBodies,
    update,
    getStormWorldTarget,
    setStormDiveLayer,
    getStorm: (id) => activeStorms.get(id)
  };
}
