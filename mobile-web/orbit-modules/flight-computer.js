import * as THREE from "three";

export const createFlightComputer = (config = {}) => {
  const {
    getSimTime = () => 0,
    getPrimaryBody = () => null,
    getTargetBody = () => null,
    getCamera = () => null
  } = config;

  let activeMode = "off";
  let targetId = null;

  const modeLabels = {
    off: "OFF",
    target: "TARGET",
    prograde: "PROGRADE",
    retrograde: "RETROGRADE",
    normal: "NORMAL",
    antinormal: "ANTI-NORMAL"
  };

  const getTelemetry = () => {
    const cam = getCamera();
    const primary = getPrimaryBody();
    const target = getTargetBody();

    if (!cam || !primary) return null;

    // Relative vectors
    const camPos = cam.position.clone();
    const primaryPos = primary.position || new THREE.Vector3();
    const relativePos = camPos.clone().sub(primaryPos);
    const altitude = relativePos.length();

    let distanceToTarget = 0;
    if (target && target.position) {
      distanceToTarget = camPos.distanceTo(target.position);
    }

    return {
      altitude,
      distanceToTarget,
      mode: activeMode,
      targetName: target ? target.name : "None",
      relativePos
    };
  };

  const setMode = (mode, tId) => {
    if (modeLabels[mode]) {
      activeMode = mode;
      targetId = tId;
    } else {
      activeMode = "off";
      targetId = null;
    }
  };

  const getMode = () => activeMode;
  const getTargetId = () => targetId;

  return {
    getTelemetry,
    setMode,
    getMode,
    getTargetId,
    modeLabels
  };
};
