import * as THREE from "three";

/**
 * Sun-Aware Atmospheric Halo Shader
 * Creates a physically plausible Fresnel rim that illuminates on the day/twilight limb
 * and fades smoothly on the night side, keeping mobile fragment cost minimal.
 */

export const createHaloMaterial = (config = {}) => {
  const {
    color = new THREE.Color(0x55aaff),
    twilightColor = new THREE.Color(0xff9966),
    power = 3.0,
    multiplier = 1.2,
    sunDirection = new THREE.Vector3(1, 0, 0)
  } = config;

  const vertexShader = `
    varying vec3 vViewNormal;
    varying vec3 vViewDir;
    varying vec3 vWorldNormal;
    void main() {
      vViewNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewDir = normalize(-mvPosition.xyz);
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 haloColor;
    uniform vec3 twilightColor;
    uniform vec3 sunDirection;
    uniform float power;
    uniform float multiplier;
    varying vec3 vViewNormal;
    varying vec3 vViewDir;
    varying vec3 vWorldNormal;

    void main() {
      vec3 nView = normalize(vViewNormal);
      float fresnel = 1.0 - clamp(abs(dot(nView, normalize(vViewDir))), 0.0, 1.0);
      float rim = pow(fresnel, power) * multiplier;

      vec3 nWorld = normalize(vWorldNormal);
      float ndotl = dot(nWorld, normalize(sunDirection));
      float dayFactor = smoothstep(-0.22, 0.42, ndotl);
      float twilightBand = exp(-pow(ndotl * 3.8, 2.0)) * 0.45;
      vec3 tinted = mix(haloColor, twilightColor, twilightBand);

      float finalAlpha = rim * (0.04 + 0.96 * dayFactor);
      gl_FragColor = vec4(tinted, clamp(finalAlpha, 0.0, 0.95));
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms: {
      haloColor: { value: new THREE.Color(color) },
      twilightColor: { value: new THREE.Color(twilightColor) },
      sunDirection: { value: sunDirection.clone().normalize() },
      power: { value: power },
      multiplier: { value: multiplier }
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
};

export const PLANET_HALO_PRESETS = {
  earth: { color: 0x4f9bff, twilightColor: 0xff8a55, power: 3.8, multiplier: 1.15, scale: 1.032 },
  mars: { color: 0xff8b4c, twilightColor: 0x7cb8ff, power: 3.4, multiplier: 0.95, scale: 1.026 },
  venus: { color: 0xffcf7e, twilightColor: 0xff9b48, power: 2.6, multiplier: 1.35, scale: 1.048 },
  titan: { color: 0xffaa38, twilightColor: 0xd96b27, power: 2.8, multiplier: 1.25, scale: 1.042 },
  jupiter: { color: 0xffddaa, twilightColor: 0xe89b66, power: 4.8, multiplier: 0.72, scale: 1.018 },
  saturn: { color: 0xeedd99, twilightColor: 0xd9a76a, power: 4.8, multiplier: 0.72, scale: 1.018 },
  uranus: { color: 0x88d4ff, twilightColor: 0x5aa6d8, power: 4.6, multiplier: 0.75, scale: 1.02 },
  neptune: { color: 0x4477ff, twilightColor: 0x5b9bff, power: 4.6, multiplier: 0.8, scale: 1.02 }
};
