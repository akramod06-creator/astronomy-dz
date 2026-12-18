import * as THREE from "three";

export const createProceduralUniverse = (scene) => {
  let isEnabled = false;
  let currentSector = null;
  const SECTOR_SIZE = 50000; // AU
  const proceduralObjects = new THREE.Group();
  scene.add(proceduralObjects);

  // Simple pseudo-random function
  const seededRandom = (seed) => {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  const generateSector = (cx, cy, cz) => {
    // Clear previous
    while (proceduralObjects.children.length > 0) {
      const child = proceduralObjects.children[0];
      if (child.material) child.material.dispose();
      if (child.geometry) child.geometry.dispose();
      proceduralObjects.remove(child);
    }

    const seed = Math.abs(cx * 73856093 ^ cy * 19349663 ^ cz * 83492791);
    
    // Generate 50-100 stars in this sector
    const starCount = 50 + Math.floor(seededRandom(seed) * 50);
    
    // Simple instanced mesh for stars
    const geometry = new THREE.SphereGeometry(20, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const instancedMesh = new THREE.InstancedMesh(geometry, material, starCount);
    
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const rx = (seededRandom(seed + i * 1) - 0.5) * SECTOR_SIZE;
      const ry = (seededRandom(seed + i * 2) - 0.5) * SECTOR_SIZE;
      const rz = (seededRandom(seed + i * 3) - 0.5) * SECTOR_SIZE;
      
      dummy.position.set(cx * SECTOR_SIZE + rx, cy * SECTOR_SIZE + ry, cz * SECTOR_SIZE + rz);
      
      // Spectral types: O, B, A, F, G, K, M
      const tempR = seededRandom(seed + i * 4);
      let color = 0xffffff;
      if (tempR > 0.9) color = 0x9fb6ff; // O/B
      else if (tempR > 0.7) color = 0xd9e5ff; // A
      else if (tempR > 0.5) color = 0xfff4e8; // F/G
      else if (tempR > 0.2) color = 0xffd2a1; // K
      else color = 0xffa57c; // M
      
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
      instancedMesh.setColorAt(i, new THREE.Color(color));
    }
    
    instancedMesh.instanceMatrix.needsUpdate = true;
    instancedMesh.instanceColor.needsUpdate = true;
    
    proceduralObjects.add(instancedMesh);
  };

  const update = (cameraPosition) => {
    if (!isEnabled) return;
    
    // Determine which sector the camera is in
    const sx = Math.floor(cameraPosition.x / SECTOR_SIZE);
    const sy = Math.floor(cameraPosition.y / SECTOR_SIZE);
    const sz = Math.floor(cameraPosition.z / SECTOR_SIZE);
    
    const sectorKey = `${sx},${sy},${sz}`;
    
    // If entered a new sector, generate it
    // Wait, in deep space (e.g., 50000 AU), generating local stars based on sector
    if (currentSector !== sectorKey) {
      // Only generate if far from solar system (Solar system is at 0,0,0)
      if (sx !== 0 || sy !== 0 || sz !== 0) {
        generateSector(sx, sy, sz);
      } else {
        // We are in the home solar system, clear procedural stars to avoid clutter
        while (proceduralObjects.children.length > 0) {
          proceduralObjects.remove(proceduralObjects.children[0]);
        }
      }
      currentSector = sectorKey;
    }
  };

  const toggle = (enabled) => {
    isEnabled = enabled;
    if (!isEnabled) {
      while (proceduralObjects.children.length > 0) {
        proceduralObjects.remove(proceduralObjects.children[0]);
      }
      currentSector = null;
    }
  };

  return { update, toggle, isEnabled: () => isEnabled };
};
