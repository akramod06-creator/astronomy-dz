import * as THREE from "three";

// A basic shader simulating a black hole's gravitational lensing and accretion disk
export const createBlackHole = (radius = 5) => {
  const geometry = new THREE.SphereGeometry(radius, 64, 64);
  
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      // Very basic faked lensing & event horizon
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      float rim = 1.0 - max(dot(viewDir, normal), 0.0);
      
      // Black center (Event Horizon)
      vec3 color = vec3(0.0);
      
      // Glowing Accretion disk/rim
      if (rim > 0.8) {
        color = vec3(1.0, 0.4, 0.1) * smoothstep(0.8, 1.0, rim) * 2.0;
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geometry, material);
  return mesh;
};
