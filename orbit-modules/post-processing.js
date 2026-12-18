import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

export const createPostProcessor = (renderer, scene, camera) => {
  let composer = null;
  let isEnabled = false;
  let bloomPass = null;

  const init = (options = {}) => {
    if (composer) return;
    
    try {
      const size = renderer.getSize(new THREE.Vector2());
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(size.x, size.y);
      
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      // UnrealBloomPass tuned for refined astronomical realism:
      // threshold: 0.96 ensures only bright stellar cores and specular highlights glow
      // strength: 0.22 provides soft, elegant stellar radiance without blinding glare
      // radius: 0.2 creates clean optical light bleeding
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(size.x, size.y),
        options.strength ?? 0.22,
        options.radius ?? 0.2,
        options.threshold ?? 0.96
      );
      composer.addPass(bloomPass);

      isEnabled = true;
    } catch (e) {
      console.warn("Post-processing init failed, falling back to standard renderer:", e);
      isEnabled = false;
    }
  };

  const render = (dt) => {
    if (isEnabled && composer) {
      composer.render(dt);
    } else {
      renderer.render(scene, camera);
    }
  };

  const resize = (width, height) => {
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(width, height);
      if (bloomPass) {
        bloomPass.resolution.set(width, height);
      }
    }
  };

  const setBloomParams = (strength, radius, threshold) => {
    if (bloomPass) {
      if (strength !== undefined) bloomPass.strength = strength;
      if (radius !== undefined) bloomPass.radius = radius;
      if (threshold !== undefined) bloomPass.threshold = threshold;
    }
  };

  const toggle = () => {
    isEnabled = !isEnabled;
    if (isEnabled && !composer) {
      init();
    }
    return isEnabled;
  };

  const setEnabled = (enabled) => {
    isEnabled = !!enabled;
    if (isEnabled && !composer) init();
    return isEnabled;
  };

  return { init, render, resize, toggle, setEnabled, setBloomParams, isEnabled: () => isEnabled };
};

