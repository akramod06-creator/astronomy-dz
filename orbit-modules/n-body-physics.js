export const createNBodyEngine = (bodiesData) => {
  let isEnabled = false;
  const G = 6.67430e-11; // Gravitational constant
  
  // Create physics states from bodies
  let physicsBodies = Object.keys(bodiesData).map(id => {
    const b = bodiesData[id];
    return {
      id,
      mass: b.mass || 1e24, // fallback mass
      // Position and velocity will be synced from ephemeris when enabled
      pos: { x: 0, y: 0, z: 0 },
      vel: { x: 0, y: 0, z: 0 }
    };
  });

  const toggle = (enabled, currentPositions) => {
    isEnabled = enabled;
    if (isEnabled && currentPositions) {
      // Initialize velocities (simple orbital mechanics approx v = sqrt(GM/r))
      // For a real N-body sandbox, we'd need exact velocity vectors from JPL
      // But for a game sandbox, circular approximation around the sun is fine to start
      const sun = currentPositions["sun"];
      physicsBodies.forEach(b => {
        const cp = currentPositions[b.id];
        if (cp) {
          b.pos.x = cp.x;
          b.pos.y = cp.y;
          b.pos.z = cp.z;
          
          if (b.id !== "sun" && sun) {
            const dx = cp.x - sun.x;
            const dz = cp.z - sun.z;
            const r = Math.sqrt(dx*dx + dz*dz) * 149597870700; // AU to meters
            if (r > 0) {
              const vMag = Math.sqrt(G * (bodiesData["sun"].mass || 1.989e30) / r); // m/s
              const vMagAuPerDay = vMag * 86400 / 149597870700; 
              // Tangent vector
              const nx = dx / (r / 149597870700);
              const nz = dz / (r / 149597870700);
              b.vel.x = nz * vMagAuPerDay;
              b.vel.z = -nx * vMagAuPerDay;
              b.vel.y = 0;
            }
          } else {
            b.vel = {x:0, y:0, z:0};
          }
        }
      });
    }
  };

  const update = (dtDays) => {
    if (!isEnabled) return null;

    // Very simple Euler integration for the sandbox
    for (let i = 0; i < physicsBodies.length; i++) {
      let b1 = physicsBodies[i];
      let ax = 0, ay = 0, az = 0;
      
      for (let j = 0; j < physicsBodies.length; j++) {
        if (i === j) continue;
        let b2 = physicsBodies[j];
        
        let dx = b2.pos.x - b1.pos.x;
        let dy = b2.pos.y - b1.pos.y;
        let dz = b2.pos.z - b1.pos.z;
        let distSq = dx*dx + dy*dy + dz*dz;
        
        if (distSq > 1e-10) {
          let dist = Math.sqrt(distSq);
          // F = G * m1 * m2 / r^2 -> a = G * m2 / r^2
          // scaled for AU and days
          let G_scaled = 2.959e-4; // Gaussian gravitational constant squared
          let force = G_scaled * (b2.mass / 1.989e30) / distSq;
          ax += force * (dx / dist);
          ay += force * (dy / dist);
          az += force * (dz / dist);
        }
      }
      
      b1.vel.x += ax * dtDays;
      b1.vel.y += ay * dtDays;
      b1.vel.z += az * dtDays;
    }

    const newPositions = {};
    for (let i = 0; i < physicsBodies.length; i++) {
      let b = physicsBodies[i];
      b.pos.x += b.vel.x * dtDays;
      b.pos.y += b.vel.y * dtDays;
      b.pos.z += b.vel.z * dtDays;
      newPositions[b.id] = { x: b.pos.x, y: b.pos.y, z: b.pos.z };
    }
    return newPositions;
  };

  const updateMass = (id, newMass) => {
    const b = physicsBodies.find(b => b.id === id);
    if (b) b.mass = newMass;
  };

  return { toggle, update, updateMass, isEnabled: () => isEnabled };
};
