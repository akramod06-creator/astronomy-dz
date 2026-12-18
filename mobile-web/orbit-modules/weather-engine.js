import * as THREE from 'three';

/**
 * WeatherEngine
 * Simulates body-specific atmospheric dynamics:
 * - Liquid methane rain on Titan
 * - Iron-oxide dust storms on Mars
 * - Sulfuric acid mist on Venus
 * - Cryo-volcanic ice plumes on Europa & Enceladus
 * - Supersonic methane ice storms on Uranus & Neptune
 * - Jovian & Saturnian ammonia/water storm jets
 * - Volcanic sulfur embers on Io
 * - Thin nitrogen frost on Triton & Pluto
 */
export class WeatherEngine {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isActive = false;
    this.particlesCount = options.maxParticles || 350;
    this.activeCount = this.particlesCount;
    this.currentKind = null;
    this.currentRadius = 1.0;
    this.stormBoost = 1.0;

    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.particlesCount * 3);
    this.lifetimes = new Float32Array(this.particlesCount);

    for (let i = 0; i < this.particlesCount; i++) {
      this.resetParticle(i, 0, 0, 0, 20);
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setDrawRange(0, this.activeCount);

    // Soft circular particle texture for photorealistic droplets / dust
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.7)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const particleTex = new THREE.CanvasTexture(canvas);

    this.material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.12,
      map: particleTex,
      transparent: true,
      opacity: 0.6,
      blending: THREE.NormalBlending,
      depthWrite: false
    });

    this.particleSystem = new THREE.Points(this.geometry, this.material);
    this.particleSystem.renderOrder = -800;
    this.particleSystem.visible = false;

    this.scene.add(this.particleSystem);
    this.time = 0;
    this.baseVelocity = new THREE.Vector3();
  }

  resetParticle(i, cx, cy, cz, spread) {
    this.positions[i * 3] = cx + (Math.random() - 0.5) * spread;
    this.positions[i * 3 + 1] = cy + (Math.random() - 0.2) * (spread * 0.6);
    this.positions[i * 3 + 2] = cz + (Math.random() - 0.5) * spread;
    this.lifetimes[i] = Math.random() * 100;
  }

  setDensityScale(scale = 1.0) {
    const clamped = Math.max(0.25, Math.min(1, scale));
    this.activeCount = Math.max(40, Math.floor(this.particlesCount * clamped));
    this.geometry.setDrawRange(0, this.activeCount);
  }

  setStormBoost(mult = 1.0) {
    this.stormBoost = Math.max(0.3, Math.min(3.5, mult));
  }

  /**
   * Activate weather according to planetary climate profile and radius.
   */
  activate(climateProfile, planetRadius = 1.0, densityScale = 1.0) {
    if (!climateProfile) return;

    this.currentRadius = planetRadius || 1.0;
    this.setDensityScale(densityScale);
    this.stormBoost = 1.0;

    const kind = climateProfile.kind;
    const pressureBar = Number(climateProfile.pressureBar) || 0;

    // Pure airless vacuum worlds have zero atmospheric weather (ice-ocean plumes & volcanic vents still animate)
    if (
      kind === 'airless'
      || kind === 'airless-ice'
      || kind === 'vacuum'
      || kind === 'rocky'
      || (pressureBar < 0.0005 && kind !== 'ice-ocean' && kind !== 'volcanic' && kind !== 'nitrogen' && kind !== 'dwarf-ice')
    ) {
      this.particleSystem.visible = false;
      this.isActive = false;
      this.currentKind = null;
      return;
    }

    this.isActive = true;
    this.particleSystem.visible = true;
    this.currentKind = kind;
    const windKmh = climateProfile.windKmh || 15;
    const speedScale = Math.min(2.8, Math.max(0.2, windKmh / 50));

    // Scale particle size proportionally to body radius
    const baseParticleSize = Math.min(0.28, Math.max(0.035, this.currentRadius * 0.0042));

    if (kind === 'dusty') {
      // Mars: Swirling iron-oxide dust devils
      this.material.color.setHex(0xd9753e);
      this.material.size = baseParticleSize * 1.25;
      this.material.opacity = 0.56;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(1.4, 0.12, 0.6).normalize().multiplyScalar(speedScale * 0.3);
    } else if (kind === 'acidic') {
      // Venus: Dense golden sulfuric acid mist drifting sluggishly
      this.material.color.setHex(0xd6a855);
      this.material.size = baseParticleSize * 2.3;
      this.material.opacity = 0.44;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(0.6, -0.06, 0.25).normalize().multiplyScalar(speedScale * 0.15);
    } else if (kind === 'methane') {
      // Titan: Heavy, slow-falling liquid methane rain in dense 1.5-bar orange haze
      this.material.color.setHex(0xd49b55);
      this.material.size = baseParticleSize * 1.4;
      this.material.opacity = 0.65;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(0.35, -1.8, 0.1).normalize().multiplyScalar(speedScale * 0.34);
    } else if (kind === 'ice-ocean') {
      // Europa / Enceladus: Cryo-volcanic ice crystal geyser plumes in microgravity
      this.material.color.setHex(0xe8f4ff);
      this.material.size = baseParticleSize * 0.95;
      this.material.opacity = 0.72;
      this.material.blending = THREE.AdditiveBlending;
      this.baseVelocity.set(0.15, 0.55, 0.1).normalize().multiplyScalar(0.22);
    } else if (kind === 'volcanic') {
      // Io: Rising glowing volcanic sulfur ash & embers
      this.material.color.setHex(0xffa63b);
      this.material.size = baseParticleSize * 1.1;
      this.material.opacity = 0.7;
      this.material.blending = THREE.AdditiveBlending;
      this.baseVelocity.set(0.2, 0.65, 0.15).normalize().multiplyScalar(0.28);
    } else if (kind === 'nitrogen' || kind === 'dwarf-ice') {
      // Triton / Pluto: Thin slow drifting nitrogen ice snow
      this.material.color.setHex(0xdbeeff);
      this.material.size = baseParticleSize * 0.85;
      this.material.opacity = 0.42;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(0.5, -0.25, 0.2).normalize().multiplyScalar(0.14);
    } else if (kind === 'habitable') {
      // Earth: Atmospheric mist & light rain breeze
      this.material.color.setHex(0xdceeff);
      this.material.size = baseParticleSize;
      this.material.opacity = 0.42;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(0.8, -0.9, 0.3).normalize().multiplyScalar(speedScale * 0.25);
    } else if (kind === 'gas') {
      // Jupiter & Saturn: Furious horizontal ammonia/methane jet streams (500-1800 km/h)
      this.material.color.setHex(0xe8d2b0);
      this.material.size = baseParticleSize * 1.85;
      this.material.opacity = 0.72;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(4.2, 0.1, 1.2).normalize().multiplyScalar(speedScale * 0.95);
    } else if (kind === 'ice' || kind === 'gas_ice') {
      // Uranus & Neptune: Supersonic high-altitude methane ice crystal storms (>2000 km/h)
      this.material.color.setHex(0xa8dcff);
      this.material.size = baseParticleSize * 1.65;
      this.material.opacity = 0.76;
      this.material.blending = THREE.NormalBlending;
      this.baseVelocity.set(5.8, 0.15, 1.6).normalize().multiplyScalar(speedScale * 1.25);
    } else {
      this.material.color.setHex(0xaaaaaa);
      this.material.size = baseParticleSize;
      this.material.opacity = 0.4;
      this.baseVelocity.set(1.0, 0.0, 0.5).normalize().multiplyScalar(speedScale * 0.3);
    }
  }

  deactivate() {
    this.isActive = false;
    this.particleSystem.visible = false;
  }

  /**
   * Update particle positions per frame in a tight sphere around the observer.
   */
  update(cameraPosition, dt = 0.016) {
    if (!this.isActive) return;

    this.time += dt;
    const spread = Math.min(22, Math.max(2.5, this.currentRadius * 0.04));
    const halfSpread = spread * 0.5;
    const posAttr = this.geometry.attributes.position;
    const arr = posAttr.array;
    const vxBase = this.baseVelocity.x * this.stormBoost;
    const vyBase = this.baseVelocity.y * this.stormBoost;
    const vzBase = this.baseVelocity.z * this.stormBoost;
    const stepDt = dt * 8;

    for (let i = 0; i < this.activeCount; i++) {
      const ix = i * 3;
      const life = this.lifetimes[i];
      const turbulenceX = Math.sin(this.time * 2.2 + life) * 0.12 * this.stormBoost;
      const turbulenceY = Math.cos(this.time * 1.8 + life * 0.9) * 0.08 * this.stormBoost;
      const turbulenceZ = Math.sin(this.time * 2.5 + life * 1.3) * 0.12 * this.stormBoost;

      arr[ix] += (vxBase + turbulenceX) * stepDt;
      arr[ix + 1] += (vyBase + turbulenceY) * stepDt;
      arr[ix + 2] += (vzBase + turbulenceZ) * stepDt;

      const dx = arr[ix] - cameraPosition.x;
      const dy = arr[ix + 1] - cameraPosition.y;
      const dz = arr[ix + 2] - cameraPosition.z;

      if (Math.abs(dx) > halfSpread || Math.abs(dy) > halfSpread || Math.abs(dz) > halfSpread) {
        arr[ix] = cameraPosition.x + (Math.random() - 0.5) * spread;
        arr[ix + 1] = cameraPosition.y + (Math.random() - 0.25) * halfSpread;
        arr[ix + 2] = cameraPosition.z + (Math.random() - 0.5) * spread;
      }
    }

    posAttr.needsUpdate = true;
  }
}
