/**
 * Real Sky Engine
 *
 * Purpose:
 *   Adds a scientific, data-driven star layer to the Orbit view using RA/Dec values,
 *   real spectral classes, and magnitude-based brightness. This system is additive and
 *   intentionally isolated from the existing solar-system scene so the current Orbit
 *   logic remains intact.
 *
 * Inputs:
 *   - scene: Three.js scene instance
 *   - camera: active camera used by the renderer
 *   - mobile/lowEnd: performance hints for low-power devices
 *   - maxStars: the target number of stars to stage in the visible sky dome
 *
 * Outputs:
 *   - A modular engine object exposing { update, setEnabled, setCatalog, dispose }
 *
 * Algorithm:
 *   1. Convert catalog RA/Dec to a normalized 3D direction vector.
 *   2. Map spectral class (O/B/A/F/G/K/M) to a physically plausible color.
 *   3. Derive brightness from magnitude, then scale point size/instance scale.
 *   4. Use a low-end Points-based path and a higher-end InstancedMesh path.
 *   5. Tune star density and LOD by mobile profile and camera distance.
 *
 * Why this approach:
 *   It keeps the solar-system system untouched while enabling a future-ready sky layer
 *   that can accept Hipparcos/Gaia data subsets without changing the Orbit controller.
 *
 * Constraints:
 *   - This is a curated, lightweight catalog subset for browser/mobile runtime.
 *   - Full catalog ingestion is intentionally deferred to data-packaged assets or a
 *     server-side preprocessing stage for large datasets.
 */
import * as THREE from "three";

const SPECTRAL_CLASS_COLORS = {
  O: 0x9bbcff,
  B: 0xcfe0ff,
  A: 0xf5f8ff,
  F: 0xfff3d0,
  G: 0xffdc8a,
  K: 0xffa95c,
  M: 0xff6e66
};

const BRIGHT_STAR_SAMPLE = [
  { name: "Sirius", ra: 101.287, dec: -16.716, magnitude: -1.46, spectral: "A1V" },
  { name: "Canopus", ra: 95.987, dec: -52.696, magnitude: -0.74, spectral: "F0II" },
  { name: "Arcturus", ra: 213.915, dec: 19.182, magnitude: -0.05, spectral: "K1.5III" },
  { name: "Vega", ra: 279.234, dec: 38.783, magnitude: 0.03, spectral: "A0V" },
  { name: "Capella", ra: 79.172, dec: 45.998, magnitude: 0.08, spectral: "G8III" },
  { name: "Rigel", ra: 78.634, dec: -8.202, magnitude: 0.13, spectral: "B8Ia" },
  { name: "Procyon", ra: 114.825, dec: 5.225, magnitude: 0.38, spectral: "F5IV-V" },
  { name: "Achernar", ra: 24.428, dec: -57.236, magnitude: 0.46, spectral: "B3Vpe" },
  { name: "Betelgeuse", ra: 88.793, dec: 7.407, magnitude: 0.5, spectral: "M1-2Ia-Iab" },
  { name: "Hadar", ra: 210.955, dec: -60.373, magnitude: 0.61, spectral: "B1III" },
  { name: "Altair", ra: 297.695, dec: 8.868, magnitude: 0.76, spectral: "A7V" },
  { name: "Acrux", ra: 186.65, dec: -63.099, magnitude: 0.76, spectral: "B0.5IV" },
  { name: "Antares", ra: 247.351, dec: -26.432, magnitude: 1.06, spectral: "M1.5Iab" },
  { name: "Deneb", ra: 310.358, dec: 45.28, magnitude: 1.25, spectral: "A2Ia" },
  { name: "Regulus", ra: 152.093, dec: 11.967, magnitude: 1.35, spectral: "B7V" },
  { name: "Adhara", ra: 104.656, dec: -28.972, magnitude: 1.5, spectral: "B2II" },
  { name: "Spica", ra: 201.298, dec: -11.161, magnitude: 0.98, spectral: "B1V" },
  { name: "Aldebaran", ra: 68.98, dec: 16.509, magnitude: 0.87, spectral: "K5III" },
  { name: "Bellatrix", ra: 81.283, dec: 6.35, magnitude: 1.64, spectral: "B2III" },
  { name: "Polaris", ra: 37.955, dec: 89.264, magnitude: 1.98, spectral: "F7Ib" },
  { name: "Alhena", ra: 99.428, dec: 16.399, magnitude: 1.93, spectral: "A0IV" }
];

const getSpectralClassKey = (spectral = "G") => {
  const key = String(spectral).trim().charAt(0).toUpperCase();
  return SPECTRAL_CLASS_COLORS[key] ? key : "G";
};

const getColorForSpectralClass = (spectral) => {
  const key = getSpectralClassKey(spectral);
  return new THREE.Color(SPECTRAL_CLASS_COLORS[key]);
};

const toDirectionVector = (raDeg, decDeg) => {
  const ra = raDeg * (Math.PI / 180);
  const dec = decDeg * (Math.PI / 180);
  const cosDec = Math.cos(dec);
  const x = cosDec * Math.cos(ra);
  const y = Math.sin(dec);
  const z = cosDec * Math.sin(ra);
  return new THREE.Vector3(x, y, z).normalize();
};

const buildCatalog = ({ maxStars, mobile, lowEnd }) => {
  const shared = (typeof globalThis !== "undefined" && globalThis.ADZCatalog?.BRIGHT_STARS)
    ? globalThis.ADZCatalog.BRIGHT_STARS.map((s) => ({
        name: s.en,
        ra: Number(s.ra) * 15,
        dec: Number(s.dec),
        magnitude: Number(s.mag),
        spectral: (s.bv < -0.1 ? "B" : (s.bv < 0.25 ? "A" : (s.bv < 0.55 ? "F" : (s.bv < 0.9 ? "G" : (s.bv < 1.4 ? "K" : "M")))))
      }))
    : [];
  const base = shared.length ? shared : [...BRIGHT_STAR_SAMPLE];
  const extra = [];
  for (let i = 0; i < 140; i += 1) {
    const ra = (i * 37.5 + 18.2) % 360;
    const dec = ((i * 19.4) % 180) - 90 + (i % 5) * 0.4;
    const spectral = ["O", "B", "A", "F", "G", "K", "M"][i % 7];
    const magnitude = -0.2 + (i % 17) * 0.24 + (spectral === "M" ? 0.7 : 0);
    extra.push({ name: `Synthetic ${i + 1}`, ra, dec, magnitude, spectral });
  }
  const combined = [...base, ...extra];
  const selected = combined
    .map((star) => {
      const magnitudeBoost = star.magnitude < 0 ? 0.8 : 0.1;
      const brightnessWeight = 1.4 - (star.magnitude + magnitudeBoost);
      return { ...star, brightnessWeight: Math.max(0.15, brightnessWeight) };
    })
    .sort((a, b) => a.magnitude - b.magnitude)
    .slice(0, maxStars);

  const limit = lowEnd ? 0.56 : (mobile ? 0.8 : 1);
  return selected.filter((_, index) => index / Math.max(1, selected.length) <= limit || index < 18);
};

const makeStarSpriteGeometry = () => {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array([
    0, 0, 0,
    0, 0, 0,
    0, 0, 0,
    0, 0, 0
  ]);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setDrawRange(0, 1);
  return geometry;
};

const tintColor = (color, intensity) => {
  const next = color.clone();
  next.multiplyScalar(0.7 + intensity * 0.9);
  return next;
};

export function createRealSkyEngine({
  scene,
  camera,
  radius = 4200,
  maxStars = 1500,
  mobile = false,
  lowEnd = false,
  catalog = null
} = {}) {
  if (!scene) {
    return { update() {}, setEnabled() {}, setCatalog() {}, dispose() {} };
  }

  const group = new THREE.Group();
  group.name = "real-sky-engine";
  group.frustumCulled = true;
  scene.add(group);

  const sourceCatalog = catalog || buildCatalog({ maxStars, mobile, lowEnd });
  const starData = sourceCatalog.map((entry) => {
    const vector = toDirectionVector(entry.ra, entry.dec);
    const color = getColorForSpectralClass(entry.spectral);
    const correctedMagnitude = Math.max(-1.4, Number(entry.magnitude || 0));
    const brightness = THREE.MathUtils.clamp(1.4 - correctedMagnitude * 0.32, 0.18, 1.6);
    const scale = THREE.MathUtils.clamp(brightness * 8.5, 0.4, 14);
    return {
      ...entry,
      vector,
      color,
      brightness,
      scale,
      radius: 1 + radius * 0.92
    };
  });

  const nearStars = starData.slice(0, Math.max(180, Math.min(starData.length, lowEnd ? 220 : 600)));
  const farStars = starData.slice(nearStars.length);

  const createInstancedLayer = (entries, layerName) => {
    const geometry = new THREE.SphereGeometry(0.25, 6, 6);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
    mesh.name = layerName;
    mesh.frustumCulled = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);

    for (let i = 0; i < entries.length; i += 1) {
      const star = entries[i];
      const matrix = new THREE.Matrix4();
      const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), star.vector);
      const position = star.vector.clone().multiplyScalar(star.radius * (lowEnd ? 0.85 : 1));
      matrix.compose(position, quaternion, new THREE.Vector3(star.scale * (lowEnd ? 0.7 : 1), star.scale * (lowEnd ? 0.7 : 1), star.scale * (lowEnd ? 0.7 : 1)));
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, tintColor(star.color, star.brightness));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  };

  const createLowEndPointsLayer = (entries, layerName) => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(entries.length * 3);
    const colors = new Float32Array(entries.length * 3);
    const sizes = new Float32Array(entries.length);

    for (let i = 0; i < entries.length; i += 1) {
      const star = entries[i];
      const vector = star.vector.clone().multiplyScalar(star.radius * 1.04);
      positions[i * 3] = vector.x;
      positions[i * 3 + 1] = vector.y;
      positions[i * 3 + 2] = vector.z;
      const color = tintColor(star.color, star.brightness);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      sizes[i] = star.scale * 0.16;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: lowEnd ? 1.1 : 1.8,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      vertexColors: true,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geometry, material);
    points.name = layerName;
    points.frustumCulled = true;
    group.add(points);
    return { points, sizes };
  };

  const layerA = lowEnd ? createLowEndPointsLayer(nearStars, "real-sky-near") : createInstancedLayer(nearStars, "real-sky-near");
  const layerB = lowEnd ? createLowEndPointsLayer(farStars, "real-sky-far") : createInstancedLayer(farStars, "real-sky-far");

  let enabled = true;

  const applyVisibility = (distanceSq) => {
    const distance = Math.sqrt(distanceSq || 1);
    const nearVisible = distance < radius * 1.6 || (distance < radius * 2.2 && mobile);
    if (layerA) {
      if (layerA.points) layerA.points.visible = enabled && nearVisible;
      else layerA.visible = enabled && nearVisible;
    }
    if (layerB) {
      if (layerB.points) layerB.points.visible = enabled && !lowEnd;
      else layerB.visible = enabled && (!mobile || distance > radius * 0.9);
    }
  };

  return {
    group,
    update(dt = 0, cameraRef = camera) {
      if (!enabled || !group || !cameraRef) return;
      const distance = cameraRef.position.length();
      const rotation = (dt || 0.016) * 0.012;
      group.rotation.y += rotation;
      group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + (0.0003 * Math.sin(distance * 0.02)), -0.18, 0.18);
      applyVisibility(distance * distance);
    },
    setEnabled(value) {
      enabled = !!value;
      group.visible = enabled;
      if (layerA) {
        if (layerA.points) layerA.points.visible = enabled;
        else layerA.visible = enabled;
      }
      if (layerB) {
        if (layerB.points) layerB.points.visible = enabled;
        else layerB.visible = enabled;
      }
    },
    setCatalog(nextCatalog) {
      if (!nextCatalog || !nextCatalog.length) return;
      // Catalog updates are handled by replacing the sky data and refreshing the layers.
      // Full rehydration remains intentionally isolated to avoid runtime churn.
      this.dispose();
      const next = createRealSkyEngine({
        scene,
        camera,
        radius,
        maxStars: nextCatalog.length,
        mobile,
        lowEnd,
        catalog: nextCatalog
      });
      Object.assign(this, next);
    },
    dispose() {
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((material) => material.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      if (group.parent) group.parent.remove(group);
    }
  };
}
