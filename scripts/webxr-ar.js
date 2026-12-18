// WebXR AR module for Sky Atlas
// Allows pointing the phone at the sky to overlay constellations and stars

export const createWebXRController = (canvas, scene, camera, renderer) => {
  let arEnabled = false;

  const initAR = async () => {
    if (!navigator.xr) {
      console.warn("WebXR not supported on this device/browser.");
      return false;
    }

    try {
      const isSupported = await navigator.xr.isSessionSupported('immersive-ar');
      if (!isSupported) {
        console.warn("AR not supported on this device.");
        return false;
      }

      renderer.xr.enabled = true;
      arEnabled = true;
      return true;
    } catch (e) {
      console.error("Failed to initialize WebXR:", e);
      return false;
    }
  };

  const startSession = async () => {
    if (!arEnabled) return;
    try {
      const session = await navigator.xr.requestSession('immersive-ar', {
        optionalFeatures: ['dom-overlay'],
        domOverlay: { root: document.body }
      });
      renderer.xr.setSession(session);
      
      session.addEventListener('end', () => {
        // Handle exit
      });
      
    } catch (e) {
      console.error("Could not start AR session:", e);
    }
  };

  return {
    initAR,
    startSession,
    isSupported: () => arEnabled
  };
};
