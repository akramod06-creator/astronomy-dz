/**
 * Atmospheric Re-entry Plasma Shader & PBR Space Environment Reflection Generator (Pillar 3)
 *
 * Pure factory pattern (zero top-level bare "three" imports).
 */

const PLASMA_PALETTES = {
  mars: { core: 0xffb36b, edge: 0xff4514 },    // CO2 Mars shock plasma
  venus: { core: 0xffa64d, edge: 0xe62e00 },   // Dense CO2 orange-crimson plasma
  earth: { core: 0xffedd5, edge: 0xf97316 },   // N2/O2 ionized white-amber plasma
  titan: { core: 0xfef08a, edge: 0xd97706 },   // N2/CH4 cyan-amber organic shock
  jupiter: { core: 0xe0f2fe, edge: 0x3b82f6 }, // H2/He blue-white hyper-velocity bow shock
  saturn: { core: 0xfef3c7, edge: 0x60a5fa },
  uranus: { core: 0xcffafe, edge: 0x06b6d4 },
  neptune: { core: 0xdbeafe, edge: 0x2563eb }
};

export function computeReentryThermalIntensity({
  heatLoad = 0,
  dynamicPressureKpa = 0,
  descentRps = 0,
  pressureBar = 0
} = {}) {
  if (pressureBar < 0.0005) return { intensity: 0, plasmaTempK: 0 };
  const heatFactor = Math.max(0, Number(heatLoad) || 0);
  const qFactor = Math.max(0, Number(dynamicPressureKpa) || 0);
  const velTerm = Math.max(0, Math.abs(descentRps) * 1.8);
  const raw = Math.min(1.0, (heatFactor * 0.42 + Math.min(1.5, qFactor / 8) * 0.45) * (0.3 + Math.min(1.2, velTerm)));
  const intensity = raw > 0.08 ? Math.min(1.0, raw) : 0;
  const plasmaTempK = intensity > 0 ? Math.round(900 + intensity * 6200) : 0;
  return { intensity, plasmaTempK };
}

export function createSpaceEnvironmentReflection(THREE, renderer, scene) {
  if (!THREE?.PMREMGenerator || !renderer || !scene || typeof document === "undefined") return null;
  try {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    // Upper hemisphere: deep crisp starlit cobalt-black + Milky Way scatter; Lower: warm horizon bounce
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#071022");
    grad.addColorStop(0.42, "#1c3358");
    grad.addColorStop(0.52, "#3b485e");
    grad.addColorStop(0.68, "#291e1a");
    grad.addColorStop(1.0, "#05070c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Solar key glare reflection spot so metallic helmets, visors & oceans gleam sharply
    const sunGlare = ctx.createRadialGradient(380, 74, 4, 380, 74, 96);
    sunGlare.addColorStop(0, "rgba(255, 250, 232, 1.0)");
    sunGlare.addColorStop(0.28, "rgba(255, 218, 150, 0.55)");
    sunGlare.addColorStop(1, "rgba(255, 190, 110, 0)");
    ctx.fillStyle = sunGlare;
    ctx.fillRect(260, 0, 250, 190);

    // Subtle crisp point stars reflected in visors & shiny ice
    ctx.fillStyle = "rgba(235, 244, 255, 0.85)";
    for (let i = 0; i < 120; i += 1) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 512;
      const sy = ((Math.sin(i * 78.233) * 19341.23) % 1 + 1) % 1 * 124;
      const sr = (i % 7 === 0) ? 1.5 : 0.85;
      ctx.fillRect(sx, sy, sr, sr);
    }

    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    if ("SRGBColorSpace" in THREE) eqTex.colorSpace = THREE.SRGBColorSpace;
    eqTex.needsUpdate = true;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(eqTex);
    scene.environment = envRT.texture;
    eqTex.dispose();
    pmrem.dispose();
    return envRT;
  } catch {
    return null;
  }
}

export function createReentryPlasmaEngine(THREE, camera) {
  if (!camera) return { update: () => {}, hide: () => {} };

  // Inverted hollow nosecone shock shield positioned smoothly ahead of viewport
  const coneGeo = new THREE.ConeGeometry(2.6, 4.2, 28, 1, true);
  coneGeo.rotateX(-Math.PI * 0.5);

  const uniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uCoreColor: { value: new THREE.Color(0xffb36b) },
    uEdgeColor: { value: new THREE.Color(0xff4514) }
  };

  const coneMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying float vRadial;
      void main() {
        vUv = uv;
        vRadial = length(position.xy) / 2.6;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uCoreColor;
      uniform vec3 uEdgeColor;
      varying vec2 vUv;
      varying float vRadial;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        if (uIntensity <= 0.02) discard;
        // Edge shockwave around peripheral screen FOV (keeps central vision clear)
        float rimMask = smoothstep(0.32, 0.92, vRadial);
        float streak = 0.55 + 0.45 * sin(vUv.x * 46.0 + uTime * 18.0 + hash(floor(vUv * 18.0)) * 3.0);
        float flicker = 0.8 + 0.2 * sin(uTime * 34.0 + vUv.y * 12.0);
        vec3 col = mix(uEdgeColor, uCoreColor, rimMask * streak);
        float alpha = clamp(rimMask * streak * flicker * uIntensity * 0.62, 0.0, 0.72);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const shieldMesh = new THREE.Mesh(coneGeo, coneMat);
  shieldMesh.position.set(0, 0, -2.5);
  shieldMesh.visible = false;
  shieldMesh.frustumCulled = false;
  camera.add(shieldMesh);

  const update = ({ worldId = "earth", heatLoad = 0, dynamicPressureKpa = 0, descentRps = 0, pressureBar = 0, dt = 0.016 } = {}) => {
    const { intensity } = computeReentryThermalIntensity({ heatLoad, dynamicPressureKpa, descentRps, pressureBar });
    if (intensity <= 0.04) {
      shieldMesh.visible = false;
      uniforms.uIntensity.value = 0;
      return 0;
    }
    const pal = PLASMA_PALETTES[worldId] || PLASMA_PALETTES.earth;
    uniforms.uCoreColor.value.setHex(pal.core);
    uniforms.uEdgeColor.value.setHex(pal.edge);
    uniforms.uTime.value += dt;
    uniforms.uIntensity.value += (intensity - uniforms.uIntensity.value) * Math.min(1, dt * 8);
    shieldMesh.visible = uniforms.uIntensity.value > 0.03;
    return uniforms.uIntensity.value;
  };

  const hide = () => {
    shieldMesh.visible = false;
    uniforms.uIntensity.value = 0;
  };

  return { shieldMesh, update, hide };
}
