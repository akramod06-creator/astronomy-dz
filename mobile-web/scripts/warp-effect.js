// Warp Drive Cinematic Effect for Astronomy DZ
// Uses THREE.js to create a star-stretch tunnel effect during camera transitions.

class WarpEffectManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.isActive = false;
    this.progress = 0;
    
    // Create particle system for warp streaks
    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1000;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2000;
      velocities[i] = 0;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1));
    
    const material = new THREE.PointsMaterial({
      color: 0xffdf96, // Golden star streaks
      size: 1.5,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    this.particles = new THREE.Points(geometry, material);
    this.particles.visible = false;
    
    // Attach to camera so it always moves with the viewer
    this.camera.add(this.particles);
    // Ensure camera is in scene
    this.scene.add(this.camera);
  }

  triggerWarp() {
    if (this.isActive) return;
    this.isActive = true;
    this.progress = 0;
    this.particles.visible = true;
    
    // Play a warp sound if AudioManager exists
    if (window.audioManager) {
      window.audioManager.playSound('warp'); // fallback or implement in audioManager
    }
  }

  update(deltaTime) {
    if (!this.isActive) return;
    
    this.progress += deltaTime;
    
    // Animation lasts for ~1.5 seconds
    const duration = 1.5;
    let t = this.progress / duration;
    
    if (t > 1) {
      this.isActive = false;
      this.particles.visible = false;
      this.camera.fov = 45; // Reset FOV
      this.camera.updateProjectionMatrix();
      return;
    }
    
    // FOV animation (warp stretch)
    // Starts at 45, goes to 120 at peak, back to 45
    const peak = 0.5;
    let fov = 45;
    if (t < peak) {
      fov = 45 + (120 - 45) * Math.pow(t / peak, 2);
    } else {
      fov = 120 - (120 - 45) * Math.pow((t - peak) / (1 - peak), 2);
    }
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
    
    // Particle animation
    const positions = this.particles.geometry.attributes.position.array;
    const velocities = this.particles.geometry.attributes.velocity.array;
    
    const opacity = Math.sin(t * Math.PI); // Fade in and out
    this.particles.material.opacity = opacity;
    
    for (let i = 0; i < positions.length / 3; i++) {
      velocities[i] += 50 * deltaTime; // Accelerate towards camera
      positions[i * 3 + 2] += velocities[i];
      
      // Reset if behind camera
      if (positions[i * 3 + 2] > 100) {
        positions[i * 3] = (Math.random() - 0.5) * 1000;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
        positions[i * 3 + 2] = -2000;
        velocities[i] = 0;
      }
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }
}

window.WarpEffectManager = WarpEffectManager;
