import * as THREE from "three";

/**
 * Atmospheric Scattering Shader for Planetary Skies
 * Based on Rayleigh and Mie scattering principles.
 */

export const createAtmosphereMaterial = (config = {}) => {
  const {
    planetRadius = 6371,
    atmosphereRadius = 6371 * 1.05,
    rayleigh = 2.0,
    mie = 0.005,
    mieDirectionalG = 0.8,
    // Rayleigh scattering coefficients for different colors
    // Earth: (5.5e-6, 13.0e-6, 22.4e-6) -> normalize roughly to (0.1, 0.3, 0.7)
    // Mars: dusty, redder
    rayleighColor = new THREE.Vector3(0.18, 0.45, 1.0),
    luminance = 1.0,
    samples = 16,
    lightSamples = 8
  } = config;

  const safeSamples = Math.max(4, Math.min(24, Math.round(samples)));
  const safeLightSamples = Math.max(2, Math.min(12, Math.round(lightSamples)));

  const uniforms = {
    cameraPos: { value: new THREE.Vector3() },
    sunDirection: { value: new THREE.Vector3(0, 1, 0) },
    planetRadius: { value: planetRadius },
    atmosphereRadius: { value: atmosphereRadius },
    rayleigh: { value: rayleigh },
    mie: { value: mie },
    mieDirectionalG: { value: mieDirectionalG },
    rayleighColor: { value: rayleighColor },
    luminance: { value: luminance }
  };

  const vertexShader = `
    varying vec3 vLocalPosition;
    varying vec3 vSunDirection;
    uniform vec3 sunDirection;

    void main() {
      vLocalPosition = position;
      // Transform sun direction to local space (assuming uniform scaling)
      vSunDirection = normalize((inverse(modelMatrix) * vec4(sunDirection, 0.0)).xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec3 vLocalPosition;
    varying vec3 vSunDirection;

    uniform vec3 cameraPos;
    uniform float planetRadius;
    uniform float atmosphereRadius;
    uniform float rayleigh;
    uniform float mie;
    uniform float mieDirectionalG;
    uniform vec3 rayleighColor;
    uniform float luminance;

    const float PI = 3.1415926535897932384626433832795;
    const int numSamples = ${safeSamples};
    const int numSamplesLight = ${safeLightSamples};

    vec2 hitSphere(vec3 origin, vec3 dir, float radius) {
      float b = dot(dir, origin);
      float c = dot(origin, origin) - radius * radius;
      float d = b * b - c;
      if (d < 0.0) return vec2(-1.0);
      float sq = sqrt(d);
      return vec2(-b - sq, -b + sq);
    }

    float opticalDepth(vec3 origin, vec3 dir, float rayLength) {
      vec2 hit = hitSphere(origin, dir, atmosphereRadius);
      if (hit.y < 0.0) return 0.0;
      float maxDist = min(hit.y, rayLength);
      float h = length(origin + dir * (maxDist * 0.5)) - planetRadius;
      float scaleHeight = (atmosphereRadius - planetRadius) * 0.25;
      return exp(-h / scaleHeight) * maxDist;
    }

    void main() {
      // Transform cameraPos to local space
      // For simplicity, we assume cameraPos is already passed as local space coordinate!
      vec3 rayDir = normalize(vLocalPosition - cameraPos);
      
      vec2 hitAtmo = hitSphere(cameraPos, rayDir, atmosphereRadius);
      if (hitAtmo.y < 0.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }

      float distToAtmoEnd = hitAtmo.y;
      
      vec2 hitPlanet = hitSphere(cameraPos, rayDir, planetRadius);
      float rayLength = distToAtmoEnd;
      if (hitPlanet.x > 0.0) {
        rayLength = min(rayLength, hitPlanet.x);
      }
      
      vec3 startPos = cameraPos;
      if (hitAtmo.x > 0.0) {
        startPos += rayDir * hitAtmo.x;
        rayLength -= hitAtmo.x;
      }
      
      if (rayLength <= 0.0) {
         gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
         return;
      }

      float stepSize = rayLength / float(numSamples);
      vec3 rayleighScattering = vec3(0.0);
      vec3 mieScattering = vec3(0.0);
      
      float scaleHeight = (atmosphereRadius - planetRadius) * 0.25;
      float currentOpticalDepth = 0.0;
      
      for (int i = 0; i < numSamples; i++) {
        vec3 samplePos = startPos + rayDir * (float(i) + 0.5) * stepSize;
        float height = length(samplePos) - planetRadius;
        
        float density = exp(-height / scaleHeight) * stepSize;
        currentOpticalDepth += density;
        
        float lightOpticalDepth = opticalDepth(samplePos, vSunDirection, atmosphereRadius * 2.0);
        
        vec3 tau = (rayleigh * rayleighColor + vec3(mie)) * (currentOpticalDepth + lightOpticalDepth);
        vec3 attenuation = exp(-tau);
        
        rayleighScattering += density * attenuation;
        mieScattering += density * attenuation;
      }
      
      float cosTheta = dot(rayDir, vSunDirection);
      float phaseR = 3.0 / (16.0 * PI) * (1.0 + cosTheta * cosTheta);
      float g = mieDirectionalG;
      float phaseDenom = max(0.0001, 1.0 + g * g - 2.0 * g * cosTheta);
      float phaseM = 3.0 / (8.0 * PI) * ((1.0 - g * g) * (1.0 + cosTheta * cosTheta)) / 
                     ((2.0 + g * g) * pow(phaseDenom, 1.5));
                     
      vec3 finalColor = (rayleighScattering * rayleigh * rayleighColor * phaseR + 
                         mieScattering * mie * phaseM) * luminance;
                         
      finalColor = vec3(1.0) - exp(-finalColor * 2.5);
      finalColor = pow(finalColor, vec3(1.0 / 2.2));
      
      float opacity = clamp(length(finalColor) * 1.5, 0.0, 1.0);
      
      gl_FragColor = vec4(finalColor, opacity);
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    side: THREE.BackSide,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
};

export const PLANET_ATMOSPHERE_PRESETS = {
  earth: {
    rayleigh: 1.8,
    mie: 0.005,
    rayleighColor: new THREE.Vector3(0.18, 0.45, 1.0),
    luminance: 1.2
  },
  mars: {
    rayleigh: 3.5,
    mie: 0.015,
    // Mars has a dusty red atmosphere with a blue tint near the sun
    rayleighColor: new THREE.Vector3(1.0, 0.35, 0.15),
    mieDirectionalG: 0.85,
    luminance: 1.0
  },
  venus: {
    rayleigh: 5.0,
    mie: 0.05,
    rayleighColor: new THREE.Vector3(0.9, 0.8, 0.5),
    luminance: 0.8
  },
  titan: {
    rayleigh: 3.0,
    mie: 0.02,
    rayleighColor: new THREE.Vector3(0.8, 0.5, 0.1),
    luminance: 0.7
  }
};
