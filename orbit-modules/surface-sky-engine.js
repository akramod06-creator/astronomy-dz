import * as THREE from 'three';
import { AU_KM, SOLAR_RADIUS_KM, computeApparentAngularRadiusRad } from './scientific-data.js';

const WORLD_SKY_PROFILES = {
  earth: {
    density: 1.0,
    zenithColor: [0.09, 0.28, 0.78],
    horizonColor: [0.46, 0.72, 0.98],
    sunsetColor: [1.0, 0.44, 0.14],
    antiSolarTwilight: [0.35, 0.22, 0.48],
    mie: 0.012,
    alphaCap: 0.98
  },
  mars: {
    density: 0.86, // Vivid dusty Martian daytime veil so sky turns warm butterscotch by day & clear starry black at night
    zenithColor: [0.68, 0.38, 0.23],
    horizonColor: [0.96, 0.68, 0.46],
    sunsetColor: [0.32, 0.62, 0.98], // Iconic cool blue Martian twilight halo around the Sun!
    antiSolarTwilight: [0.42, 0.24, 0.20],
    mie: 0.036,
    alphaCap: 0.94
  },
  venus: {
    density: 1.0,
    zenithColor: [0.82, 0.62, 0.26],
    horizonColor: [0.96, 0.80, 0.46],
    sunsetColor: [0.95, 0.55, 0.16],
    antiSolarTwilight: [0.42, 0.26, 0.10],
    mie: 0.06,
    alphaCap: 0.99
  },
  titan: {
    density: 1.0,
    zenithColor: [0.68, 0.34, 0.09],
    horizonColor: [0.92, 0.56, 0.16],
    sunsetColor: [0.85, 0.36, 0.10],
    antiSolarTwilight: [0.38, 0.18, 0.08],
    mie: 0.045,
    alphaCap: 0.98
  },
  jupiter: {
    density: 1.0,
    zenithColor: [0.58, 0.42, 0.28],
    horizonColor: [0.86, 0.68, 0.46],
    sunsetColor: [0.94, 0.48, 0.20],
    antiSolarTwilight: [0.32, 0.22, 0.18],
    mie: 0.032,
    alphaCap: 0.97
  },
  saturn: {
    density: 1.0,
    zenithColor: [0.62, 0.52, 0.32],
    horizonColor: [0.88, 0.76, 0.50],
    sunsetColor: [0.94, 0.60, 0.26],
    antiSolarTwilight: [0.35, 0.28, 0.18],
    mie: 0.026,
    alphaCap: 0.96
  },
  uranus: {
    density: 1.0,
    zenithColor: [0.22, 0.66, 0.78],
    horizonColor: [0.52, 0.90, 0.94],
    sunsetColor: [0.64, 0.94, 0.98],
    antiSolarTwilight: [0.16, 0.38, 0.48],
    mie: 0.016,
    alphaCap: 0.96
  },
  neptune: {
    density: 1.0,
    zenithColor: [0.10, 0.28, 0.78],
    horizonColor: [0.34, 0.62, 0.98],
    sunsetColor: [0.52, 0.74, 1.0],
    antiSolarTwilight: [0.12, 0.22, 0.54],
    mie: 0.018,
    alphaCap: 0.97
  },
  pluto: {
    density: 0.14,
    zenithColor: [0.06, 0.14, 0.28],
    horizonColor: [0.38, 0.68, 0.98],
    sunsetColor: [0.62, 0.84, 1.0],
    antiSolarTwilight: [0.10, 0.18, 0.34],
    mie: 0.015,
    alphaCap: 0.36
  },
  triton: {
    density: 0.12,
    zenithColor: [0.08, 0.15, 0.26],
    horizonColor: [0.46, 0.74, 0.98],
    sunsetColor: [0.68, 0.86, 1.0],
    antiSolarTwilight: [0.12, 0.20, 0.34],
    mie: 0.012,
    alphaCap: 0.32
  },
  ceres: {
    density: 0.01,
    zenithColor: [0.01, 0.01, 0.02],
    horizonColor: [0.06, 0.06, 0.08],
    sunsetColor: [0.16, 0.14, 0.12],
    antiSolarTwilight: [0.01, 0.01, 0.02],
    mie: 0.002,
    alphaCap: 0.08
  },
  vesta: {
    density: 0.01,
    zenithColor: [0.01, 0.01, 0.02],
    horizonColor: [0.05, 0.05, 0.06],
    sunsetColor: [0.14, 0.12, 0.10],
    antiSolarTwilight: [0.01, 0.01, 0.02],
    mie: 0.001,
    alphaCap: 0.06
  },
  io: {
    // NASA Voyager / Galileo / New Horizons profile: pitch-black SO2 exosphere vacuum + faint cyan/violet plasma torus horizon glow
    density: 0.014,
    zenithColor: [0.00, 0.00, 0.01],
    horizonColor: [0.09, 0.16, 0.34],
    sunsetColor: [0.34, 0.46, 0.82],
    antiSolarTwilight: [0.08, 0.06, 0.18],
    mie: 0.002,
    alphaCap: 0.22
  },
  europa: {
    // NASA Galileo / Europa Clipper: ultra-thin O2 exosphere vacuum + pale sputtered ice horizon trace
    density: 0.009,
    zenithColor: [0.00, 0.00, 0.01],
    horizonColor: [0.16, 0.30, 0.56],
    sunsetColor: [0.42, 0.64, 0.94],
    antiSolarTwilight: [0.06, 0.10, 0.20],
    mie: 0.0015,
    alphaCap: 0.14
  },
  enceladus: {
    // NASA Cassini: pure space black zenith + delicate south-polar water-ice plume crystal horizon shimmer
    density: 0.012,
    zenithColor: [0.00, 0.00, 0.01],
    horizonColor: [0.36, 0.62, 0.90],
    sunsetColor: [0.68, 0.86, 1.00],
    antiSolarTwilight: [0.10, 0.18, 0.32],
    mie: 0.0025,
    alphaCap: 0.16
  }
};

class SurfaceSkyEngine {
  constructor(scene, camera, renderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.isActive = false;
    this.parentWorldPosition = null;
    this.parentAngularRadius = 0;
    this.parentTexture = null;
    this.hasParentBody = false;
    this.currentTargetId = null;

    this.skyGeo = new THREE.SphereGeometry(620, 36, 18);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        sunPosition: { value: new THREE.Vector3(0, 1, 0) },
        surfaceUp: { value: new THREE.Vector3(0, 1, 0) },
        zenithColor: { value: new THREE.Vector3(0.09, 0.28, 0.78) },
        horizonColor: { value: new THREE.Vector3(0.46, 0.72, 0.98) },
        sunsetColor: { value: new THREE.Vector3(1.0, 0.44, 0.14) },
        antiSolarTwilight: { value: new THREE.Vector3(0.35, 0.22, 0.48) },
        mie: { value: 0.012 },
        atmosphericDensity: { value: 1.0 },
        skyAlphaCap: { value: 0.98 },
        solarDiscCos: { value: Math.cos(0.0093) },
        solarScale: { value: 1.0 },
        starVisibility: { value: 1.0 },
        solarEclipseFactor: { value: 0.0 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 sunPosition;
        uniform vec3 surfaceUp;
        uniform float atmosphericDensity;
        uniform float skyAlphaCap;
        uniform vec3 zenithColor;
        uniform vec3 horizonColor;
        uniform vec3 sunsetColor;
        uniform vec3 antiSolarTwilight;
        uniform float mie;
        uniform float solarDiscCos;
        uniform float solarScale;
        uniform float solarEclipseFactor;

        varying vec3 vWorldPosition;

        void main() {
          vec3 up = normalize(surfaceUp);
          vec3 viewDir = normalize(vWorldPosition - cameraPosition);
          float viewElev = dot(viewDir, up);
          float sunElev = dot(sunPosition, up);
          float sunDot = dot(viewDir, sunPosition);

          // Real Sun disc + atmospheric horizon occlusion + solar eclipse totality attenuation
          float sunOcc = 1.0 - clamp(solarEclipseFactor, 0.0, 1.0) * 0.96;
          float aboveGroundSun = smoothstep(-0.025, 0.02, sunElev);
          float aboveHorizonView = smoothstep(-0.04, 0.015, viewElev);
          float discSoft = max(0.00018, (1.0 - solarDiscCos) * 0.28);
          float discEdge = smoothstep(solarDiscCos - discSoft, solarDiscCos + discSoft * 0.25, sunDot) * aboveGroundSun * sunOcc;
          float innerCorona = pow(max(sunDot, 0.0), mix(340.0, 48.0, clamp(solarScale * 0.42, 0.0, 1.0))) * (0.30 + 0.70 * clamp(solarScale, 0.08, 2.2)) * aboveGroundSun * (0.25 + 0.75 * sunOcc);
          float outerGlare = pow(max(sunDot, 0.0), 10.0) * (0.08 + mie * 3.0) * smoothstep(-0.14, 0.08, sunElev) * clamp(solarScale, 0.12, 1.8) * sunOcc;

          // Airless world: pitch-black space sky + blazing realistic Sun (transparent so stars shine at 100%)
          if (atmosphericDensity <= 0.01) {
            vec3 airlessSun = vec3(1.0, 0.97, 0.90) * (discEdge * 2.8 + innerCorona * 0.95);
            float a = clamp(discEdge * 0.99 + innerCorona * 0.65, 0.0, 0.99) * aboveHorizonView;
            gl_FragColor = vec4(airlessSun * aboveHorizonView, a);
            return;
          }

          // Photorealistic Sunrise / Sunset & Daytime Scattering
          float dayFactor = smoothstep(-0.08, 0.24, sunElev);
          float twilightBell = smoothstep(-0.22, -0.01, sunElev) * (1.0 - smoothstep(0.02, 0.28, sunElev));
          float horizonBand = pow(1.0 - clamp(max(viewElev, 0.0), 0.0, 1.0), 3.6);
          float solarSideGlow = pow(max(sunDot, 0.0), 2.8);
          float antiSolarBand = pow(max(-sunDot, 0.0), 2.0) * horizonBand;

          // Day gradient (zenith -> horizon) attenuated during solar eclipse totality
          vec3 daySky = mix(zenithColor, horizonColor, horizonBand) * dayFactor * (1.0 - solarEclipseFactor * 0.88);

          // Rich Sunset / Sunrise glow around horizon on sun's azimuth + Belt of Venus twilight opposite sun
          vec3 sunsetHorizon = sunsetColor * (twilightBell * (0.55 * horizonBand + 1.15 * solarSideGlow * (0.35 + 0.65 * horizonBand)));
          vec3 oppTwilight = antiSolarTwilight * (twilightBell * 0.65 * antiSolarBand);

          // Sun tint reddens smoothly at sunrise/sunset (or turns cool steel-blue on Mars!)
          vec3 sunTint = mix(vec3(1.0, 0.96, 0.88), sunsetColor, clamp(twilightBell * 0.88, 0.0, 1.0));
          vec3 totalColor = (daySky + sunsetHorizon + oppTwilight) * (0.55 + 0.45 * atmosphericDensity);
          totalColor += sunTint * (discEdge * 2.2 + innerCorona * 0.72 + outerGlare);

          // Subtle night airglow near horizon at midnight so horizon silhouette stays readable while zenith stars shine cleanly
          float nightFactor = 1.0 - smoothstep(-0.22, -0.05, sunElev);
          totalColor += zenithColor * (nightFactor * horizonBand * 0.06 * atmosphericDensity);

          // Filmic tone mapping
          totalColor = totalColor / (vec3(1.0) + totalColor * 0.45);
          totalColor = pow(max(totalColor, vec3(0.0)), vec3(1.0 / 2.2));

          // Alpha drops to near-0 at night or solar eclipse totality so stars emerge dramatically
          float skyVeilAlpha = (dayFactor * 0.98 * (1.0 - solarEclipseFactor * 0.82) + twilightBell * 0.74 * (0.35 + 0.65 * horizonBand)) * atmosphericDensity;
          skyVeilAlpha = clamp(skyVeilAlpha, 0.0, skyAlphaCap);
          skyVeilAlpha = max(skyVeilAlpha, clamp(discEdge * 0.99 + innerCorona * 0.58 + outerGlare * 0.35, 0.0, 0.99));
          skyVeilAlpha *= aboveHorizonView;

          gl_FragColor = vec4(totalColor * aboveHorizonView, skyVeilAlpha);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    });

    this.skyMesh = new THREE.Mesh(this.skyGeo, this.skyMat);
    // Draw AFTER stars (-1000) so daytime atmospheric scattering veils stars naturally & night lets stars shine cleanly!
    this.skyMesh.renderOrder = -990;
    this.skyMesh.visible = false;
    this.scene.add(this.skyMesh);

    this.parentPlanetGeo = new THREE.SphereGeometry(1, 64, 48);
    this.parentPlanetMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uHasMap: { value: 0.0 },
        uCloudMap: { value: null },
        uHasCloudMap: { value: 0.0 },
        uCloudOffset: { value: 0.0 },
        uWaterMap: { value: null },
        uHasWaterMap: { value: 0.0 },
        uCityMap: { value: null },
        uHasCityMap: { value: 0.0 },
        uFallbackColor: { value: new THREE.Color(0xdfc19e) },
        uSunDir: { value: new THREE.Vector3(1, 0.2, 0.4).normalize() },
        uSurfaceUp: { value: new THREE.Vector3(0, 1, 0) },
        uAtmoColor: { value: new THREE.Color(0xf6c78d) },
        uHasAurora: { value: 0.0 },
        uDayVeilAlpha: { value: 0.0 },
        uAtmosphereSkyColor: { value: new THREE.Color(0x182b4a) },
        uSphereCenter: { value: new THREE.Vector3() }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying float vPolar;
        void main() {
          vUv = uv;
          vPolar = abs(normal.y);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform sampler2D uCloudMap;
        uniform float uHasCloudMap;
        uniform float uCloudOffset;
        uniform sampler2D uWaterMap;
        uniform float uHasWaterMap;
        uniform sampler2D uCityMap;
        uniform float uHasCityMap;
        uniform vec3 uFallbackColor;
        uniform vec3 uSunDir;
        uniform vec3 uSurfaceUp;
        uniform vec3 uAtmoColor;
        uniform float uHasAurora;
        uniform float uDayVeilAlpha;
        uniform vec3 uAtmosphereSkyColor;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying float vPolar;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 sunDir = normalize(uSunDir);
          vec3 dirFromCam = normalize(vWorldPos - cameraPosition);
          float aboveHorizon = smoothstep(-0.015, 0.018, dot(dirFromCam, normalize(uSurfaceUp)));
          if (aboveHorizon <= 0.001) discard;

          vec3 texCol = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : uFallbackColor;
          float ndl = dot(N, sunDir);
          // Realistic planetary terminator + subtle sun-scattered limb darkening
          float diffuse = smoothstep(-0.08, 0.14, ndl) * pow(max(ndl, 0.0), 0.72);
          float viewLimb = clamp(dot(N, V), 0.0, 1.0);
          float limbDark = mix(0.42, 1.0, pow(viewLimb, 0.36));
          float fresnelRim = pow(1.0 - viewLimb, 3.2) * smoothstep(-0.35, 0.25, ndl);

          vec3 litColor = texCol * (diffuse * 1.18 * limbDark + 0.022);

          // Sunlit ocean specular glint (Earth "Blue Marble" oceans seen from Moon)
          float cloudAlpha = 0.0;
          if (uHasCloudMap > 0.5) {
            vec2 cloudUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
            cloudAlpha = clamp(texture2D(uCloudMap, cloudUv).r * 0.92, 0.0, 0.92);
          }
          if (uHasWaterMap > 0.5) {
            float waterMask = texture2D(uWaterMap, vUv).r;
            vec3 H = normalize(sunDir + V);
            float spec = pow(max(dot(N, H), 0.0), 42.0) * smoothstep(0.0, 0.25, ndl);
            litColor += vec3(1.0, 0.96, 0.88) * spec * waterMask * (1.0 - cloudAlpha * 0.88) * 0.42;
          }

          // Bright swirling Apollo cloud layer + soft terminator drop
          if (uHasCloudMap > 0.5) {
            float cloudLit = smoothstep(-0.06, 0.18, ndl) * pow(max(ndl, 0.0), 0.62) * mix(0.60, 1.0, pow(viewLimb, 0.25));
            vec3 cloudCol = vec3(0.96, 0.98, 1.0) * (cloudLit * 1.24 + 0.01);
            litColor = mix(litColor, cloudCol, cloudAlpha * clamp(0.18 + cloudLit * 0.82, 0.0, 0.92));
          }

          // Subtle nightside city lights on Earth's dark crescent
          if (uHasCityMap > 0.5) {
            float cityMask = texture2D(uCityMap, vUv).r;
            float nightFactor = 1.0 - smoothstep(-0.14, 0.08, ndl);
            litColor += vec3(1.0, 0.78, 0.48) * cityMask * nightFactor * (1.0 - cloudAlpha * 0.75) * 0.45;
          }

          litColor += uAtmoColor * fresnelRim * 0.52;
          if (uHasAurora > 0.05) {
            float auroraRing = exp(-pow((vPolar - 0.87) * 14.0, 2.0));
            litColor += vec3(0.24, 0.72, 1.0) * auroraRing * uHasAurora * (0.24 + 0.18 * (1.0 - diffuse));
          }

          // Atmospheric veil blend when viewed through planetary sky (Earth/Mars vs Titan dense tholin smog vs Moon/Io vacuum)
          litColor = mix(litColor, uAtmosphereSkyColor * 0.72 + litColor * 0.28, clamp(uDayVeilAlpha * 0.94, 0.0, 0.96));
          // Dark nightside still stays alpha = aboveHorizon so parent globe realistically occults background stars behind it!
          gl_FragColor = vec4(litColor, aboveHorizon);
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: false
    });
    this.parentPlanetMesh = new THREE.Mesh(this.parentPlanetGeo, this.parentPlanetMat);
    this.parentPlanetMesh.renderOrder = -985;
    this.parentPlanetMesh.frustumCulled = false;
    this.parentPlanetMesh.visible = false;

    const ringGeo = new THREE.RingGeometry(1.24, 2.34, 96);
    this.parentPlanetRingMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: new THREE.Vector3(1, 0.2, 0.4).normalize() },
        uSurfaceUp: { value: new THREE.Vector3(0, 1, 0) },
        uPlanetPos: { value: new THREE.Vector3() },
        uPlanetRadius: { value: 1.0 },
        uDayVeilAlpha: { value: 0.0 },
        uAtmosphereSkyColor: { value: new THREE.Color(0x182b4a) },
        uRingTint: { value: new THREE.Color(0xf2e3c2) }
      },
      vertexShader: `
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;
        void main() {
          vLocalPos = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSurfaceUp;
        uniform vec3 uPlanetPos;
        uniform float uPlanetRadius;
        uniform float uDayVeilAlpha;
        uniform vec3 uAtmosphereSkyColor;
        uniform vec3 uRingTint;
        varying vec3 vLocalPos;
        varying vec3 vWorldPos;

        float raySphereIntersect(vec3 ro, vec3 rd, vec3 center, float radius) {
          vec3 oc = ro - center;
          float b = dot(oc, rd);
          float c = dot(oc, oc) - radius * radius;
          float h = b * b - c;
          if (h < 0.0) return -1.0;
          return -b - sqrt(h);
        }

        void main() {
          vec3 dirFromCam = normalize(vWorldPos - cameraPosition);
          float aboveHorizon = smoothstep(-0.015, 0.018, dot(dirFromCam, normalize(uSurfaceUp)));
          if (aboveHorizon <= 0.001) discard;

          // Back-of-planet occlusion: discard ring pixel if ray hits Saturn's globe before reaching ring
          float distToRing = length(vWorldPos - cameraPosition);
          float tGlobe = raySphereIntersect(cameraPosition, dirFromCam, uPlanetPos, uPlanetRadius * 0.996);
          if (tGlobe > 0.0 && tGlobe < distToRing) discard;

          // Concentric radial Saturnian rings (C, B, Cassini Division, A, Encke gap)
          float rNorm = clamp((length(vLocalPos.xy) - 1.24) / (2.34 - 1.24), 0.0, 1.0);
          float bandDensity = 0.0;
          bandDensity += smoothstep(0.02, 0.14, rNorm) * 0.25; // C Ring
          bandDensity += smoothstep(0.18, 0.22, rNorm) * (1.0 - smoothstep(0.55, 0.59, rNorm)) * 0.88; // B Ring
          bandDensity += smoothstep(0.64, 0.68, rNorm) * (1.0 - smoothstep(0.95, 1.0, rNorm)) * 0.66; // A Ring
          float fineRipples = 0.82 + 0.18 * sin(rNorm * 135.0) * cos(rNorm * 42.0);
          // Cassini Division gap around 0.58..0.64
          float cassiniGap = 1.0 - smoothstep(0.57, 0.60, rNorm) * (1.0 - smoothstep(0.63, 0.66, rNorm)) * 0.94;
          float ringAlpha = clamp(bandDensity * fineRipples * cassiniGap, 0.0, 0.92) * aboveHorizon;
          if (ringAlpha <= 0.01) discard;

          // Saturn globe shadow cast across the rings
          float tShadow = raySphereIntersect(vWorldPos, normalize(uSunDir), uPlanetPos, uPlanetRadius * 0.995);
          float sunLit = tShadow > 0.0 ? 0.06 : 1.0;

          vec3 col = uRingTint * mix(vec3(0.86, 0.78, 0.68), vec3(1.0, 0.96, 0.88), rNorm) * sunLit;
          col = mix(col, uAtmosphereSkyColor * 0.72 + col * 0.28, clamp(uDayVeilAlpha * 0.94, 0.0, 0.96));
          gl_FragColor = vec4(col, ringAlpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      depthTest: false
    });
    this.parentPlanetRingMesh = new THREE.Mesh(ringGeo, this.parentPlanetRingMat);
    this.parentPlanetRingMesh.rotation.x = Math.PI * 0.5;
    this.parentPlanetRingMesh.frustumCulled = false;
    this.parentPlanetMesh.add(this.parentPlanetRingMesh);

    this.scene.add(this.parentPlanetMesh);

    // Pool of real 3D WebGL sky body spheres (Earth's Moon, Phobos, sibling moons/planets)
    // Rendered before foreground terrain (renderOrder = -983) so mountains naturally occlude rising/setting bodies,
    // with true 3D Lommel-Seeliger lunar phase shading, earthshine, and daytime atmospheric blending.
    const SKY_BODY_VERT = `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `;
    const SKY_BODY_FRAG = `
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform vec3 uFallbackColor;
      uniform vec3 uSunDir;
      uniform vec3 uSurfaceUp;
      uniform float uIsAirless;
      uniform float uEarthshine;
      uniform float uDayVeilAlpha;
      uniform vec3 uAtmosphereSkyColor;
      uniform float uSolarEclipseFactor;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 dirFromCam = normalize(vWorldPos - cameraPosition);
        float elev = dot(dirFromCam, normalize(uSurfaceUp));
        float aboveHorizon = smoothstep(-0.012, 0.018, elev);
        if (aboveHorizon <= 0.001) discard;

        vec3 texCol = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : uFallbackColor;
        float ndl = dot(N, normalize(uSunDir));
        float viewLimb = clamp(dot(N, V), 0.0, 1.0);

        float diffuse;
        if (uIsAirless > 0.5) {
          // Hapke / Lommel-Seeliger dusty regolith backscatter (authentic flat full Moon / sharp curved crescent)
          float posNdl = max(ndl, 0.0);
          float lommel = posNdl / max(posNdl + viewLimb * 0.48, 0.14);
          diffuse = smoothstep(-0.04, 0.08, ndl) * mix(pow(posNdl, 0.55), clamp(lommel * 1.18, 0.0, 1.15), 0.72);
        } else {
          float limbDark = mix(0.45, 1.0, pow(viewLimb, 0.36));
          diffuse = smoothstep(-0.08, 0.14, ndl) * pow(max(ndl, 0.0), 0.72) * limbDark;
        }

        // Subtle atmospheric horizon reddening when Moon/planet rises or sets near horizon
        float lowHorizonTint = pow(1.0 - clamp(elev, 0.0, 1.0), 3.0);
        vec3 horizonExtinct = mix(vec3(1.0), vec3(1.0, 0.76, 0.54), lowHorizonTint * smoothstep(0.01, 0.5, uDayVeilAlpha + 0.15) * 0.72);

        vec3 litColor = texCol * diffuse * (uIsAirless > 0.5 ? 1.48 : 1.24) * horizonExtinct;
        // Subtle Earthshine on lunar nightside + soft lunar eclipse copper umbra
        if (uEarthshine > 0.01) {
          litColor += texCol * vec3(0.20, 0.28, 0.42) * (0.065 * uEarthshine) * (1.0 - clamp(diffuse, 0.0, 1.0));
        }

        // Daytime sky veil: sunlit lunar face shines clearly ivory-white through blue sky while unlit side fades seamlessly
        float dayBlend = clamp(uDayVeilAlpha * 0.90, 0.0, 0.92);
        litColor = mix(litColor, max(litColor, uAtmosphereSkyColor * 0.72 + litColor * 0.65), dayBlend * 0.42);

        float dayAlpha = clamp(diffuse * 1.95 + 0.02, 0.0, 1.0);
        float nightAlpha = 1.0;
        float finalAlpha = mix(nightAlpha, dayAlpha, dayBlend) * aboveHorizon;
        gl_FragColor = vec4(litColor, finalAlpha);
      }
    `;

    this.skyBodyGeo = new THREE.SphereGeometry(1, 48, 32);
    this.skyBodyPool = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: null },
          uHasMap: { value: 0.0 },
          uFallbackColor: { value: new THREE.Color(0xd8dee9) },
          uSunDir: { value: new THREE.Vector3(1, 0.2, 0.4).normalize() },
          uSurfaceUp: { value: new THREE.Vector3(0, 1, 0) },
          uIsAirless: { value: 1.0 },
          uEarthshine: { value: 0.0 },
          uDayVeilAlpha: { value: 0.0 },
          uAtmosphereSkyColor: { value: new THREE.Color(0x182b4a) },
          uSolarEclipseFactor: { value: 0.0 }
        },
        vertexShader: SKY_BODY_VERT,
        fragmentShader: SKY_BODY_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: false
      });
      const mesh = new THREE.Mesh(this.skyBodyGeo, mat);
      mesh.renderOrder = -983;
      mesh.frustumCulled = false;
      mesh.visible = false;
      this.scene.add(mesh);
      this.skyBodyPool.push(mesh);
    }

    this.parentOverlay = document.createElement("canvas");
    this.parentOverlay.setAttribute("aria-hidden", "true");
    Object.assign(this.parentOverlay.style, {
      position: "absolute",
      inset: "0",
      zIndex: "2",
      width: "100%",
      height: "100%",
      pointerEvents: "none"
    });
    this.parentOverlayContext = this.parentOverlay.getContext("2d");
    this.renderer.domElement.parentElement?.appendChild(this.parentOverlay);
  }

  activate(targetId, currentClimate, parentBodyInfo, sunLightPosition, solarDistanceAu = 1.0) {
    this.isActive = true;
    this.currentTargetId = targetId;
    this.skyMesh.visible = true;

    const distAu = Math.max(0.30, Number(solarDistanceAu) || 1.0);
    const solarScale = 1.0 / distAu;
    // Exact solar angular radius (R_sun / d_km); avoids artificially clamping Jupiter/Saturn/Pluto sun size
    const exactAngularRad = computeApparentAngularRadiusRad(SOLAR_RADIUS_KM, distAu * AU_KM);
    this.solarAngularDeg = exactAngularRad * 2 * (180 / Math.PI);
    this.skyMat.uniforms.solarScale.value = solarScale;
    this.skyMat.uniforms.solarDiscCos.value = Math.cos(exactAngularRad);

    const preset = WORLD_SKY_PROFILES[targetId];
    const pressure = Number(currentClimate?.pressureBar || 0);
    if (preset) {
      this.skyMat.uniforms.atmosphericDensity.value = preset.density * (currentClimate?.pressureScale ? THREE.MathUtils.clamp(currentClimate.pressureScale, 0.35, 1.4) : 1.0);
      this.skyMat.uniforms.zenithColor.value.set(...preset.zenithColor);
      this.skyMat.uniforms.horizonColor.value.set(...preset.horizonColor);
      this.skyMat.uniforms.sunsetColor.value.set(...preset.sunsetColor);
      this.skyMat.uniforms.antiSolarTwilight.value.set(...preset.antiSolarTwilight);
      this.skyMat.uniforms.mie.value = preset.mie;
      this.skyMat.uniforms.skyAlphaCap.value = preset.alphaCap;
    } else if (pressure >= 0.005) {
      this.skyMat.uniforms.atmosphericDensity.value = Math.min(pressure, 1.0);
      this.skyMat.uniforms.zenithColor.value.set(0.18, 0.42, 0.85);
      this.skyMat.uniforms.horizonColor.value.set(0.45, 0.72, 0.96);
      this.skyMat.uniforms.sunsetColor.value.set(0.95, 0.50, 0.18);
      this.skyMat.uniforms.antiSolarTwilight.value.set(0.26, 0.18, 0.38);
      this.skyMat.uniforms.mie.value = 0.012;
      this.skyMat.uniforms.skyAlphaCap.value = 0.88;
    } else {
      this.skyMat.uniforms.atmosphericDensity.value = 0.0;
      this.skyMat.uniforms.skyAlphaCap.value = 0.0;
    }

    if (parentBodyInfo && (parentBodyInfo.texture || parentBodyInfo.radius)) {
      this.parentPlanetMesh.visible = true;
      this.hasParentBody = true;
      this.parentBodyId = parentBodyInfo.parentId || null;
      this.parentPlanetMat.uniforms.uMap.value = parentBodyInfo.texture || null;
      this.parentPlanetMat.uniforms.uHasMap.value = parentBodyInfo.texture ? 1.0 : 0.0;
      this.parentCloudMap = parentBodyInfo.cloudMap || null;
      this.parentWaterMap = parentBodyInfo.waterMap || null;
      this.parentCityMap = parentBodyInfo.cityMap || null;
      this.parentPlanetMat.uniforms.uCloudMap.value = this.parentCloudMap;
      this.parentPlanetMat.uniforms.uHasCloudMap.value = this.parentCloudMap ? 1.0 : 0.0;
      this.parentPlanetMat.uniforms.uWaterMap.value = this.parentWaterMap;
      this.parentPlanetMat.uniforms.uHasWaterMap.value = this.parentWaterMap ? 1.0 : 0.0;
      this.parentPlanetMat.uniforms.uCityMap.value = this.parentCityMap;
      this.parentPlanetMat.uniforms.uHasCityMap.value = this.parentCityMap ? 1.0 : 0.0;
      this.parentPlanetMat.uniforms.uHasAurora.value = (
        this.parentBodyId === "jupiter" ? 1.0
        : (this.parentBodyId === "saturn" ? 0.65 : (this.parentBodyId === "uranus" || this.parentBodyId === "neptune" ? 0.35 : 0.0))
      );
      this.parentPlanetMat.uniforms.uAtmoColor.value.setHex(
        this.parentBodyId === "jupiter" ? 0xf6c78d
        : (this.parentBodyId === "earth" ? 0x6fb8ff
          : (this.parentBodyId === "saturn" ? 0xead4a0
            : (this.parentBodyId === "mars" ? 0xf4a97d
              : (this.parentBodyId === "uranus" ? 0x8be2f0
                : (this.parentBodyId === "neptune" ? 0x5ca0ff : 0x8cc8ff)))))
      );
      this.parentPlanetMat.uniforms.uFallbackColor.value.setHex(
        this.parentBodyId === "jupiter" ? 0xd9b38c
        : (this.parentBodyId === "saturn" ? 0xe0c896
          : (this.parentBodyId === "earth" ? 0x5c9ce6
            : (this.parentBodyId === "mars" ? 0xc76d4f
              : (this.parentBodyId === "uranus" ? 0x95d2e1
                : (this.parentBodyId === "neptune" ? 0x5d8ce6 : 0xc8bfb8)))))
      );

      const distanceKm = parentBodyInfo.distance;
      const radiusKm = parentBodyInfo.radius;
      const apparentSize = computeApparentAngularRadiusRad(radiusKm, distanceKm);
      this.parentAngularRadius = apparentSize;
      this.parentTexture = parentBodyInfo.texture || null;
      this.parentWorldPosition = parentBodyInfo.worldPosition?.clone() || null;

      const skyDist = 480;
      const sphereRadius = Math.max(0.25, Math.tan(Math.min(1.2, apparentSize)) * skyDist);
      this.parentPlanetMesh.scale.setScalar(sphereRadius);
      this.parentPlanetRingMesh.visible = !!parentBodyInfo.hasRings;
      this.parentPlanetRingMesh.renderOrder = -984;
    } else {
      this.parentPlanetMesh.visible = false;
      this.hasParentBody = false;
      this.parentBodyId = null;
      this.parentWorldPosition = null;
      this.parentAngularRadius = 0;
      this.parentTexture = null;
      this.parentCloudMap = null;
      this.parentWaterMap = null;
      this.parentCityMap = null;
    }
  }

  deactivate() {
    this.isActive = false;
    this.currentTargetId = null;
    this.skyMesh.visible = false;
    this.parentPlanetMesh.visible = false;
    this.hasParentBody = false;
    if (Array.isArray(this.skyBodyPool)) {
      this.skyBodyPool.forEach((m) => { m.visible = false; });
    }
    this.parentOverlayContext?.clearRect(0, 0, this.parentOverlay.width, this.parentOverlay.height);
  }

  drawParentOverlay(cameraPosition, surfaceUp, sunWorldPosition) {
    const overlay = this.parentOverlay;
    const context = this.parentOverlayContext;
    const sourceCanvas = this.renderer.domElement;
    if (!overlay || !context) return;
    if (overlay.width !== sourceCanvas.width || overlay.height !== sourceCanvas.height) {
      overlay.width = sourceCanvas.width;
      overlay.height = sourceCanvas.height;
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, overlay.width, overlay.height);
    const markState = (state) => { overlay.dataset.skyState = state; };
    if (!this.parentPlanetMesh.visible || !this.parentWorldPosition || this.parentAngularRadius <= 0) {
      markState(`no-parent:${this.parentPlanetMesh.visible}:${!!this.parentWorldPosition}:${this.parentAngularRadius.toFixed(4)}`);
      return;
    }

    const direction = this.parentWorldPosition.clone().sub(cameraPosition);
    if (direction.lengthSq() < 0.000001) { markState("zero-direction"); return; }
    direction.normalize();
    const horizonDot = surfaceUp ? direction.dot(surfaceUp) : 1;
    if (horizonDot <= 0.015) { markState(`below-horizon:${horizonDot.toFixed(3)}`); return; }

    this.camera.updateMatrixWorld(true);
    const cameraForward = this.camera.getWorldDirection(new THREE.Vector3());
    const cameraRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
    const cameraUp = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    const viewDot = direction.dot(cameraForward);
    if (viewDot <= 0.0001) { markState(`behind-camera:${viewDot.toFixed(3)}`); return; }
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const projectedX = direction.dot(cameraRight) / (viewDot * tanHalfFov * this.camera.aspect);
    const projectedY = direction.dot(cameraUp) / (viewDot * tanHalfFov);
    if (Math.abs(projectedX) > 1.2 || Math.abs(projectedY) > 1.2) {
      markState(`outside:${projectedX.toFixed(2)},${projectedY.toFixed(2)}`);
      return;
    }

    const centerX = (projectedX * 0.5 + 0.5) * overlay.width;
    const centerY = (-projectedY * 0.5 + 0.5) * overlay.height;
    const radiusPx = Math.tan(this.parentAngularRadius)
      / Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5))
      * overlay.height * 0.5;
    if (radiusPx < 2 || centerX + radiusPx < 0 || centerX - radiusPx > overlay.width
      || centerY + radiusPx < 0 || centerY - radiusPx > overlay.height) { markState("offscreen"); return; }
    markState(`drawing:${Math.round(centerX)},${Math.round(centerY)},${Math.round(radiusPx)},${horizonDot.toFixed(2)}`);

    context.save();
    context.beginPath();
    context.arc(centerX, centerY, radiusPx, 0, Math.PI * 2);
    context.clip();
    const image = this.parentTexture?.image;
    if (image && (image.naturalWidth || image.width)) {
      context.drawImage(image, centerX - radiusPx, centerY - radiusPx, radiusPx * 2, radiusPx * 2);
    } else {
      context.fillStyle = this.parentPlanetMat.color.getStyle();
      context.fillRect(centerX - radiusPx, centerY - radiusPx, radiusPx * 2, radiusPx * 2);
    }

    const sunDirection = sunWorldPosition
      ? sunWorldPosition.clone().sub(this.parentWorldPosition).normalize()
      : new THREE.Vector3(1, 0, 0);
    const lightX = sunDirection.dot(cameraRight);
    const lightY = -sunDirection.dot(cameraUp);
    const shade = context.createLinearGradient(
      centerX + lightX * radiusPx,
      centerY + lightY * radiusPx,
      centerX - lightX * radiusPx,
      centerY - lightY * radiusPx
    );
    shade.addColorStop(0, "rgba(5, 8, 18, 0)");
    shade.addColorStop(0.58, "rgba(5, 8, 18, 0.04)");
    shade.addColorStop(1, "rgba(3, 5, 14, 0.62)");
    context.fillStyle = shade;
    context.fillRect(centerX - radiusPx, centerY - radiusPx, radiusPx * 2, radiusPx * 2);

    const limb = context.createRadialGradient(
      centerX - radiusPx * 0.28,
      centerY - radiusPx * 0.32,
      radiusPx * 0.12,
      centerX,
      centerY,
      radiusPx
    );
    limb.addColorStop(0.7, "rgba(255, 255, 255, 0)");
    limb.addColorStop(1, "rgba(18, 27, 46, 0.38)");
    context.fillStyle = limb;
    context.fillRect(centerX - radiusPx, centerY - radiusPx, radiusPx * 2, radiusPx * 2);
    context.restore();

    context.beginPath();
    context.arc(centerX, centerY, radiusPx, 0, Math.PI * 2);
    context.strokeStyle = "rgba(205, 222, 245, 0.72)";
    context.lineWidth = Math.max(1, overlay.width / 900);
    context.shadowColor = "rgba(188, 213, 255, 0.4)";
    context.shadowBlur = Math.max(3, radiusPx * 0.08);
    context.stroke();
    context.shadowBlur = 0;
  }

  drawSunAndTransits(cameraPosition, sunWorldPosition, transitBodies = []) {
    const overlay = this.parentOverlay;
    const context = this.parentOverlayContext;
    if (!overlay || !context || !sunWorldPosition || !Array.isArray(transitBodies) || !transitBodies.length) return;
    if (!this.parentPlanetMesh.visible) context.clearRect(0, 0, overlay.width, overlay.height);

    const sunDir = sunWorldPosition.clone().sub(cameraPosition);
    if (sunDir.lengthSq() < 0.000001) return;
    sunDir.normalize();

    this.camera.updateMatrixWorld(true);
    const cameraForward = this.camera.getWorldDirection(new THREE.Vector3());
    const viewDot = sunDir.dot(cameraForward);
    if (viewDot <= 0.02) return;

    const cameraRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
    const cameraUp = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const projSunX = sunDir.dot(cameraRight) / (viewDot * tanHalfFov * this.camera.aspect);
    const projSunY = sunDir.dot(cameraUp) / (viewDot * tanHalfFov);
    const sunX = (projSunX * 0.5 + 0.5) * overlay.width;
    const sunY = (-projSunY * 0.5 + 0.5) * overlay.height;
    const solarPx = Math.max(10, Math.min(44, overlay.height * 0.018));

    for (const tb of transitBodies) {
      if (!tb?.worldPosition) continue;
      const mDir = tb.worldPosition.clone().sub(cameraPosition);
      const dist = mDir.length();
      if (dist < 0.0001) continue;
      mDir.divideScalar(dist);
      const sunSepCos = mDir.dot(sunDir);
      if (sunSepCos < 0.996) continue; // Only highlight transits / close passages within ~5 deg of solar disc

      const mView = mDir.dot(cameraForward);
      if (mView <= 0.01) continue;
      const px = ((mDir.dot(cameraRight) / (mView * tanHalfFov * this.camera.aspect)) * 0.5 + 0.5) * overlay.width;
      const py = (-(mDir.dot(cameraUp) / (mView * tanHalfFov)) * 0.5 + 0.5) * overlay.height;
      const bodyR = Math.max(3, Math.min(solarPx * 0.48, (tb.radius || 0.08) / dist * overlay.height * 0.85));

      context.save();
      context.fillStyle = "rgba(8, 10, 16, 0.94)";
      context.strokeStyle = "rgba(255, 210, 140, 0.65)";
      context.lineWidth = 1.2;
      context.beginPath();
      context.ellipse(px, py, bodyR * 1.18, bodyR * 0.92, 0.25, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      if (Math.hypot(px - sunX, py - sunY) <= solarPx * 1.35) {
        context.fillStyle = "#fde68a";
        context.font = '600 12px "Cairo","Segoe UI",sans-serif';
        context.fillText(`عبور ${tb.name || "فوبوس"} أمام الشمس`, px + bodyR + 8, py - 4);
      }
      context.restore();
    }
  }

  drawSkyBodiesOverlay(cameraPosition, surfaceUp, sunWorldPosition, skyBodies = [], dayVeilAlpha = 0) {
    const overlay = this.parentOverlay;
    const context = this.parentOverlayContext;
    const sourceCanvas = this.renderer.domElement;
    if (!overlay || !context) return [];
    if (overlay.width !== sourceCanvas.width || overlay.height !== sourceCanvas.height) {
      overlay.width = sourceCanvas.width;
      overlay.height = sourceCanvas.height;
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, overlay.width, overlay.height);

    const visibleSummary = [];
    if (Array.isArray(this.skyBodyPool)) {
      this.skyBodyPool.forEach((m) => { m.visible = false; });
    }
    if (!Array.isArray(skyBodies) || !skyBodies.length) {
      overlay.dataset.skyState = "no-bodies";
      return visibleSummary;
    }

    this.camera.updateMatrixWorld(true);
    const cameraForward = this.camera.getWorldDirection(new THREE.Vector3());
    const cameraRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
    const cameraUp = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const upNorm = surfaceUp ? surfaceUp.clone().normalize() : new THREE.Vector3(0, 1, 0);
    const horizonSkyCol = this.skyMat.uniforms.horizonColor.value;
    let poolIdx = 0;

    // Sort farthest -> closest so closer moons naturally render over distant worlds
    const sorted = [...skyBodies].sort((a, b) => (b.distanceKm || 0) - (a.distanceKm || 0));

    for (const body of sorted) {
      if (!body?.worldPosition || !body.radiusKm || !body.distanceKm) continue;
      if (this.hasParentBody && this.parentPlanetMesh.visible && this.parentBodyId && body.id === this.parentBodyId) {
        // Real 3D parent planet globe is rendered natively in WebGL behind foreground terrain (zero 2D sticker outline!)
        const dir3d = body.worldPosition.clone().sub(cameraPosition).normalize();
        const horizonDot3d = surfaceUp ? dir3d.dot(surfaceUp) : 1;
        const viewDot3d = dir3d.dot(cameraForward);
        const angRad3d = computeApparentAngularRadiusRad(body.radiusKm, body.distanceKm);
        const angDeg3d = angRad3d * 2 * (180 / Math.PI);
        const rPx3d = (Math.tan(angRad3d) / Math.max(0.05, tanHalfFov)) * overlay.height * 0.5;
        const projX3d = viewDot3d > 0.001 ? dir3d.dot(cameraRight) / (viewDot3d * tanHalfFov * this.camera.aspect) : (dir3d.dot(cameraRight) >= 0 ? 4 : -4);
        const projY3d = viewDot3d > 0.001 ? dir3d.dot(cameraUp) / (viewDot3d * tanHalfFov) : (dir3d.dot(cameraUp) >= 0 ? 1 : -1);
        const isOff3d = viewDot3d <= 0.001 || Math.abs(projX3d) > 1.02 || Math.abs(projY3d) > 1.02;
        if (isOff3d && horizonDot3d > 0.02) {
          const rx = dir3d.dot(cameraRight);
          const ry = dir3d.dot(cameraUp);
          const len = Math.hypot(rx, ry) || 1;
          const nx = rx / len;
          const ny = -ry / len;
          const padX = Math.min(overlay.width * 0.42, Math.max(96, overlay.width * 0.44));
          const padY = Math.min(overlay.height * 0.40, Math.max(64, overlay.height * 0.40));
          const indX = overlay.width * 0.5 + nx * padX;
          const indY = overlay.height * 0.5 + ny * padY;
          context.save();
          context.fillStyle = "rgba(7, 13, 28, 0.78)";
          context.strokeStyle = "rgba(111, 184, 255, 0.78)";
          context.lineWidth = 1;
          const pillW = 122;
          const pillH = 26;
          const bx = Math.max(10, Math.min(overlay.width - pillW - 10, indX - pillW * 0.5));
          const by = Math.max(54, Math.min(overlay.height - pillH - 60, indY - pillH * 0.5));
          context.beginPath();
          if (context.roundRect) context.roundRect(bx, by, pillW, pillH, 13);
          else context.rect(bx, by, pillW, pillH);
          context.fill();
          context.stroke();
          context.fillStyle = "#bae6fd";
          context.font = '700 11px "Cairo","Segoe UI",sans-serif';
          const arrow = nx > 0.35 ? "→" : (nx < -0.35 ? "←" : "↑");
          const icon = body.id === "earth" ? "🌍" : "🪐";
          context.fillText(`${arrow} ${icon} ${body.name || body.id} (${angDeg3d.toFixed(2)}°)`, bx + 8, by + 17);
          context.restore();
        }
        if (horizonDot3d > -0.25 && viewDot3d > 0.05) {
          visibleSummary.push({ id: body.id, name: body.name, angDeg: angDeg3d, radiusPx: rPx3d });
        }
        continue;
      }
      const dir = body.worldPosition.clone().sub(cameraPosition);
      if (dir.lengthSq() < 0.000001) continue;
      dir.normalize();

      const horizonDot = surfaceUp ? dir.dot(surfaceUp) : 1;
      if (horizonDot <= -0.02) continue;
      const viewDot = dir.dot(cameraForward);

      const angRadiusRad = computeApparentAngularRadiusRad(body.radiusKm, body.distanceKm);
      const angDeg = angRadiusRad * 2 * (180 / Math.PI);
      const radiusPx = (Math.tan(angRadiusRad) / Math.max(0.05, tanHalfFov)) * overlay.height * 0.5;
      const projMargin = 1.25 + Math.min(2.6, (Math.tan(angRadiusRad) / Math.max(0.05, tanHalfFov)) * 1.15);
      const projX = viewDot > 0.001 ? dir.dot(cameraRight) / (viewDot * tanHalfFov * this.camera.aspect) : (dir.dot(cameraRight) >= 0 ? 4 : -4);
      const projY = viewDot > 0.001 ? dir.dot(cameraUp) / (viewDot * tanHalfFov) : (dir.dot(cameraUp) >= 0 ? 1 : -1);

      // Draw compact screen-edge compass cue if a major moon (e.g. Earth's Moon) is above horizon outside current viewport
      const isOffscreen = viewDot <= 0.001 || Math.abs(projX) > 1.02 || Math.abs(projY) > 1.02;
      if (isOffscreen && horizonDot > 0.02 && (body.id === "moon" || body.id === "phobos")) {
        const rx = dir.dot(cameraRight);
        const ry = dir.dot(cameraUp);
        const len = Math.hypot(rx, ry) || 1;
        const nx = rx / len;
        const ny = -ry / len;
        const padX = Math.min(overlay.width * 0.42, Math.max(96, overlay.width * 0.44));
        const padY = Math.min(overlay.height * 0.40, Math.max(64, overlay.height * 0.40));
        const indX = overlay.width * 0.5 + nx * padX;
        const indY = overlay.height * 0.5 + ny * padY;
        const degText = `${angDeg.toFixed(2)}°`;
        context.save();
        context.fillStyle = "rgba(7, 13, 28, 0.78)";
        context.strokeStyle = "rgba(243, 198, 105, 0.72)";
        context.lineWidth = 1;
        const pillW = 112;
        const pillH = 26;
        const bx = Math.max(10, Math.min(overlay.width - pillW - 10, indX - pillW * 0.5));
        const by = Math.max(54, Math.min(overlay.height - pillH - 60, indY - pillH * 0.5));
        context.beginPath();
        if (context.roundRect) context.roundRect(bx, by, pillW, pillH, 13);
        else context.rect(bx, by, pillW, pillH);
        context.fill();
        context.stroke();
        context.fillStyle = "#fde68a";
        context.font = '700 11px "Cairo","Segoe UI",sans-serif';
        const arrow = nx > 0.35 ? "→" : (nx < -0.35 ? "←" : "↑");
        context.fillText(`${arrow} 🌙 ${body.name || "القمر"} (${degText})`, bx + 8, by + 17);
        context.restore();
      }

      if (viewDot <= 0.001) continue;
      if (Math.abs(projX) > projMargin || Math.abs(projY) > projMargin) continue;
      const cx = (projX * 0.5 + 0.5) * overlay.width;
      const cy = (-projY * 0.5 + 0.5) * overlay.height;

      const isResolvedDisc = radiusPx >= 1.4 || angDeg >= 0.08;
      // Daylight opacity attenuation: resolved moons stay visible at daytime; starlight planets fade by day
      const daylightFade = isResolvedDisc
        ? Math.max(0.32, 1 - dayVeilAlpha * 0.58)
        : Math.max(0.0, 1 - dayVeilAlpha * 1.12);
      if (daylightFade <= 0.04) continue;

      if (horizonDot > 0.006) {
        visibleSummary.push({ id: body.id, name: body.name, angDeg, radiusPx });
      }

      if (isResolvedDisc && poolIdx < this.skyBodyPool.length) {
        // Real 3D WebGL spherical Moon / Sky Body at strict 1:1 NASA physical angular scale
        // (use Telescope O key for 3.5x-12x Apollo telephoto magnification)
        const slotMesh = this.skyBodyPool[poolIdx++];
        const skyDist = 485 - poolIdx * 0.35;
        const sphereScale = Math.max(0.18, Math.tan(Math.min(1.15, angRadiusRad)) * skyDist);
        const renderRadiusPx = radiusPx;
        slotMesh.visible = true;
        slotMesh.position.copy(cameraPosition).addScaledVector(dir, skyDist);
        slotMesh.scale.setScalar(sphereScale);
        if (body.quaternion) {
          slotMesh.quaternion.copy(body.quaternion);
        } else {
          slotMesh.quaternion.identity();
        }
        const u = slotMesh.material.uniforms;
        u.uMap.value = body.texture || null;
        u.uHasMap.value = body.texture ? 1.0 : 0.0;
        u.uFallbackColor.value.setStyle(body.colorCss || "#d8dee9");
        if (sunWorldPosition) {
          u.uSunDir.value.copy(sunWorldPosition).sub(body.worldPosition).normalize();
        }
        u.uSurfaceUp.value.copy(upNorm);
        u.uIsAirless.value = body.isAirless === false ? 0.0 : 1.0;
        u.uEarthshine.value = Number(body.earthshine || 0);
        u.uDayVeilAlpha.value = dayVeilAlpha;
        u.uAtmosphereSkyColor.value.setRGB(horizonSkyCol.x, horizonSkyCol.y, horizonSkyCol.z);

        // Optional crisp tiny sky label clearly above horizon (no flat 2D image sticker!)
        if (horizonDot > 0.035 && body.name && renderRadiusPx >= 3.2 && cx > 0 && cx < overlay.width && cy > 0 && cy < overlay.height) {
          context.save();
          context.globalAlpha = Math.max(0.38, daylightFade * 0.88);
          context.fillStyle = "rgba(241, 245, 249, 0.92)";
          context.font = '600 11px "Cairo","Segoe UI",sans-serif';
          const degText = angDeg >= 1 ? `${angDeg.toFixed(1)}°` : `${angDeg.toFixed(2)}°`;
          context.fillText(`${body.name} • ${degText}`, cx + Math.min(renderRadiusPx + 8, 90), cy - renderRadiusPx * 0.25);
          context.restore();
        }
        continue;
      }

      if (horizonDot <= 0.008) continue;
      if (cx + Math.max(4, radiusPx * 2.5) < 0 || cx - Math.max(4, radiusPx * 2.5) > overlay.width) continue;
      if (cy + Math.max(4, radiusPx * 2.5) < 0 || cy - Math.max(4, radiusPx * 2.5) > overlay.height) continue;

      // Sub-pixel / pinpoint star-like planet dot (e.g. Venus, Mars, Jupiter seen from Earth at true arcseconds)
      context.save();
      context.globalAlpha = daylightFade;
      const starR = Math.max(1.15, Math.min(2.3, 1.2 + angDeg * 7.5));
      context.fillStyle = body.colorCss || "#f8fafc";
      context.shadowColor = body.colorCss || "#e2e8f0";
      context.shadowBlur = starR * 3.0;
      context.beginPath();
      context.arc(cx, cy, starR, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      if (daylightFade > 0.35 && body.name) {
        context.fillStyle = "rgba(226, 232, 240, 0.85)";
        context.font = '600 10.5px "Cairo","Segoe UI",sans-serif';
        const arcTxt = angDeg >= 0.05 ? `${angDeg.toFixed(2)}°` : `${(angDeg * 3600).toFixed(0)} arcsec`;
        context.fillText(`${body.name} • ${arcTxt}`, cx + starR + 6, cy + 3);
      }
      context.restore();
    }

    overlay.dataset.skyState = `bodies:${visibleSummary.length}`;
    return visibleSummary;
  }

  update(sunLightPosition, cameraPosition, parentWorldPosition = null, surfaceUp = null, sunWorldPosition = null, transitBodies = [], skyBodies = [], parentQuaternion = null, solarEclipseFactor = 0, parentExtra = null) {
    if (!this.isActive) return { starVisibility: 1.0, visibleSkyBodies: [], solarAngularDeg: 0.53, eclipseFactor: 0 };

    const eclipseOcc = Math.max(0, Math.min(1, Number(solarEclipseFactor) || 0));
    this.skyMat.uniforms.solarEclipseFactor.value = eclipseOcc;
    this.skyMesh.position.copy(cameraPosition);
    if (surfaceUp) {
      this.skyMat.uniforms.surfaceUp.value.copy(surfaceUp).normalize();
    } else {
      this.skyMat.uniforms.surfaceUp.value.set(0, 1, 0);
    }

    const sunTarget = sunWorldPosition || sunLightPosition;
    const relSun = sunTarget.clone().sub(cameraPosition).normalize();
    this.skyMat.uniforms.sunPosition.value.copy(relSun);

    const sunElev = relSun.dot(this.skyMat.uniforms.surfaceUp.value);
    const dayLight = smoothstep(-0.14, 0.24, sunElev) * (1.0 - eclipseOcc * 0.88);
    const density = this.skyMat.uniforms.atmosphericDensity.value;
    const dayVeilAlpha = density <= 0.02 ? 0 : dayLight * Math.min(1.0, density * 1.1);
    const starVis = density <= 0.02
      ? 1.0
      : Math.max(density < 0.25 ? 0.40 : (eclipseOcc * 0.95), 1.0 - dayLight * Math.min(1.0, density * 1.35));
    this.skyMat.uniforms.starVisibility.value = starVis;

    if (this.hasParentBody && parentWorldPosition) {
      if (!this.parentWorldPosition) this.parentWorldPosition = new THREE.Vector3();
      this.parentWorldPosition.copy(parentWorldPosition);
      const dirToParent = this.parentWorldPosition.clone().sub(cameraPosition);
      if (dirToParent.lengthSq() > 0.000001) {
        dirToParent.normalize();
        const skyDist = 480;
        if (parentExtra?.distanceKm > 0 && parentExtra?.radiusKm > 0) {
          const liveAng = computeApparentAngularRadiusRad(parentExtra.radiusKm, parentExtra.distanceKm);
          this.parentAngularRadius = liveAng;
          this.parentPlanetMesh.scale.setScalar(Math.max(0.25, Math.tan(Math.min(1.2, liveAng)) * skyDist));
        }
        this.parentPlanetMesh.visible = true;
        this.parentPlanetMesh.position.copy(cameraPosition).addScaledVector(dirToParent, skyDist);
        if (parentQuaternion) this.parentPlanetMesh.quaternion.copy(parentQuaternion);
        const sunToParent = sunTarget.clone().sub(this.parentWorldPosition);
        if (sunToParent.lengthSq() > 0.000001) {
          this.parentPlanetMat.uniforms.uSunDir.value.copy(sunToParent.normalize());
        }
        this.parentPlanetMat.uniforms.uSurfaceUp.value.copy(this.skyMat.uniforms.surfaceUp.value);
        this.parentPlanetMat.uniforms.uDayVeilAlpha.value = dayVeilAlpha;
        const horizonColor = this.skyMat.uniforms.horizonColor.value;
        this.parentPlanetMat.uniforms.uAtmosphereSkyColor.value.setRGB(horizonColor.x, horizonColor.y, horizonColor.z);
        const liveTex = parentExtra?.texture || this.parentTexture || null;
        this.parentTexture = liveTex;
        this.parentPlanetMat.uniforms.uMap.value = liveTex;
        this.parentPlanetMat.uniforms.uHasMap.value = liveTex ? 1.0 : 0.0;
        const cMap = parentExtra?.cloudMap ?? this.parentCloudMap ?? null;
        const wMap = parentExtra?.waterMap ?? this.parentWaterMap ?? null;
        const ctyMap = parentExtra?.cityMap ?? this.parentCityMap ?? null;
        this.parentPlanetMat.uniforms.uCloudMap.value = cMap;
        this.parentPlanetMat.uniforms.uHasCloudMap.value = cMap ? 1.0 : 0.0;
        this.parentPlanetMat.uniforms.uCloudOffset.value = Number(parentExtra?.cloudOffset || 0);
        this.parentPlanetMat.uniforms.uWaterMap.value = wMap;
        this.parentPlanetMat.uniforms.uHasWaterMap.value = wMap ? 1.0 : 0.0;
        this.parentPlanetMat.uniforms.uCityMap.value = ctyMap;
        this.parentPlanetMat.uniforms.uHasCityMap.value = ctyMap ? 1.0 : 0.0;
        if (this.parentPlanetRingMesh.visible && this.parentPlanetRingMat?.uniforms) {
          this.parentPlanetRingMat.uniforms.uSunDir.value.copy(this.parentPlanetMat.uniforms.uSunDir.value);
          this.parentPlanetRingMat.uniforms.uSurfaceUp.value.copy(this.skyMat.uniforms.surfaceUp.value);
          this.parentPlanetRingMat.uniforms.uPlanetPos.value.copy(this.parentPlanetMesh.position);
          this.parentPlanetRingMat.uniforms.uPlanetRadius.value = this.parentPlanetMesh.scale.x;
          this.parentPlanetRingMat.uniforms.uDayVeilAlpha.value = dayVeilAlpha;
          this.parentPlanetRingMat.uniforms.uAtmosphereSkyColor.value.copy(this.parentPlanetMat.uniforms.uAtmosphereSkyColor.value);
          this.parentPlanetRingMat.uniforms.uRingTint.value.setHex(this.parentBodyId === "uranus" ? 0xc8e7fa : 0xf2e3c2);
        }
      } else {
        this.parentPlanetMesh.visible = false;
      }
    } else {
      this.parentPlanetMesh.visible = false;
    }

    const bodiesToDraw = Array.isArray(skyBodies) && skyBodies.length ? skyBodies : [];
    const visibleSkyBodies = this.drawSkyBodiesOverlay(cameraPosition, surfaceUp, sunTarget, bodiesToDraw, dayVeilAlpha);
    if (transitBodies?.length) {
      this.drawSunAndTransits(cameraPosition, sunTarget, transitBodies);
    }

    return {
      starVisibility: starVis,
      visibleSkyBodies,
      solarAngularDeg: this.solarAngularDeg || 0.53,
      eclipseFactor: eclipseOcc
    };
  }
}

function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export { SurfaceSkyEngine };
