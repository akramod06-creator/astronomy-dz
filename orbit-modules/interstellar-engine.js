import * as THREE from "three";
import { createBlackHole } from "./black-hole-shader.js";
import { createProceduralUniverse } from "./procedural-universe.js";
import { createRealSkyEngine } from "./real-sky-engine.js";
import { getInterstellarDestination } from "./interstellar-data.js";

/**
 * Interstellar Sector, Exoplanets, Black Hole & Deep Sky Renderer (Pillar 4)
 */
export function createInterstellarEngine(scene, camera, { mobileLiteMode = false, lowEndMobile = false } = {}) {
  const sectorGroup = new THREE.Group();
  sectorGroup.visible = false;
  scene.add(sectorGroup);

  const proceduralUniverse = createProceduralUniverse(scene);
  const realSky = createRealSkyEngine({
    scene,
    camera,
    radius: 3600,
    maxStars: mobileLiteMode ? 450 : 1400,
    mobile: mobileLiteMode,
    lowEnd: lowEndMobile
  });
  realSky.setEnabled(false);

  let currentId = "solar_system";
  let accretionMat = null;
  let spinningObjects = [];

  const clearSectorGroup = () => {
    spinningObjects = [];
    accretionMat = null;
    while (sectorGroup.children.length > 0) {
      const ch = sectorGroup.children[0];
      ch.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
      sectorGroup.remove(ch);
    }
  };

  const buildAccretionDiskMaterial = () => {
    const uniforms = {
      uTime: { value: 0 },
      uInnerColor: { value: new THREE.Color(0xfff1c9) },
      uOuterColor: { value: new THREE.Color(0xe65319) }
    };
    accretionMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPos;
        void main() {
          vUv = uv;
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uInnerColor;
        uniform vec3 uOuterColor;
        varying vec2 vUv;
        varying vec3 vPos;
        void main() {
          float r = length(vPos.xy);
          float band = 0.5 + 0.5 * sin(r * 4.5 - uTime * 3.8 + atan(vPos.y, vPos.x) * 3.0);
          float fine = 0.65 + 0.35 * sin(r * 14.0 + atan(vPos.y, vPos.x) * 6.0 - uTime * 6.2);
          float radialFade = smoothstep(6.2, 8.2, r) * (1.0 - smoothstep(18.0, 25.0, r));
          // Subtle relativistic Doppler beaming on left side
          float doppler = 0.78 + 0.38 * clamp(-vPos.x / max(6.0, r), -1.0, 1.0);
          vec3 col = mix(uOuterColor, uInnerColor, band * fine) * doppler * 1.45;
          gl_FragColor = vec4(col, radialFade * (0.45 + 0.45 * band));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    return accretionMat;
  };

  const enterDestination = (destId = "solar_system") => {
    const dest = getInterstellarDestination(destId);
    clearSectorGroup();
    currentId = dest.id;

    if (currentId === "solar_system") {
      sectorGroup.visible = false;
      proceduralUniverse.toggle(false);
      realSky.setEnabled(false);
      return dest;
    }

    sectorGroup.visible = true;
    proceduralUniverse.toggle(true);
    realSky.setEnabled(true);

    // Local starlight
    const starLight = new THREE.PointLight(dest.id === "gargantua_sgr_a" ? 0xffb36b : (dest.hostColor || 0xff6633), 4.2, 0, 0);
    sectorGroup.add(starLight);

    if (dest.id === "gargantua_sgr_a") {
      const bh = createBlackHole(dest.hostRadius);
      sectorGroup.add(bh);

      const diskGeo = new THREE.RingGeometry(6.2, 25.5, 96, 4);
      const disk = new THREE.Mesh(diskGeo, buildAccretionDiskMaterial());
      disk.rotation.x = Math.PI * 0.42;
      disk.rotation.y = 0.18;
      sectorGroup.add(disk);

      // Vertical gravitationally lensed photon halo behind horizon
      const lensedHalo = new THREE.Mesh(new THREE.RingGeometry(5.6, 8.8, 72), accretionMat);
      lensedHalo.rotation.y = 0.12;
      sectorGroup.add(lensedHalo);
    } else {
      const starGeo = new THREE.SphereGeometry(dest.hostRadius || 3.8, 40, 32);
      const starMat = new THREE.MeshStandardMaterial({
        color: dest.hostColor || 0xff5a36,
        emissive: dest.hostColor || 0xff451a,
        emissiveIntensity: 1.45,
        roughness: 0.9
      });
      const starMesh = new THREE.Mesh(starGeo, starMat);
      sectorGroup.add(starMesh);

      (dest.planets || []).forEach((p, idx) => {
        const orbitPts = [];
        for (let k = 0; k <= 64; k += 1) {
          const a = (k / 64) * Math.PI * 2;
          orbitPts.push(new THREE.Vector3(Math.cos(a) * p.orbitR, 0, Math.sin(a) * p.orbitR));
        }
        const orbitLine = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(orbitPts),
          new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.35 })
        );
        sectorGroup.add(orbitLine);

        const pMesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.r, 32, 24),
          new THREE.MeshStandardMaterial({
            color: p.color,
            roughness: p.oceanTint ? 0.35 : 0.85,
            metalness: p.oceanTint ? 0.12 : 0.02
          })
        );
        const angle = idx * 1.9 + 0.7;
        pMesh.position.set(Math.cos(angle) * p.orbitR, 0, Math.sin(angle) * p.orbitR);
        sectorGroup.add(pMesh);
        spinningObjects.push({ mesh: pMesh, orbitR: p.orbitR, speed: p.speed, angle });
      });
    }

    return dest;
  };

  const update = (dt = 0.016) => {
    if (currentId === "solar_system" || !sectorGroup.visible) return;
    if (accretionMat?.uniforms?.uTime) {
      accretionMat.uniforms.uTime.value += dt;
    }
    spinningObjects.forEach((obj) => {
      obj.angle += obj.speed * dt * 0.25;
      obj.mesh.position.set(Math.cos(obj.angle) * obj.orbitR, 0, Math.sin(obj.angle) * obj.orbitR);
      obj.mesh.rotation.y += dt * 0.22;
    });
    proceduralUniverse.update(camera.position);
    realSky.update(dt, camera);
  };

  const getCurrentId = () => currentId;

  return { enterDestination, update, getCurrentId, sectorGroup };
}
