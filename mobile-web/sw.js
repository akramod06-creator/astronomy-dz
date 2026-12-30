const CACHE_NAME = "astronomydz-v134-mobile-perf-touch-20261230";

const ASSETS = [
  "./",
  "./index.html",
  "./identity-theme.css",
  "./orbit.html",
  "./orbit.js",
  "./orbit-modules/data.js",
  "./orbit-modules/audio-signatures.js",
  "./orbit-modules/science-sources.js",
  "./orbit-modules/adaptive-quality.js",
  "./orbit-modules/mobile-scheduler.js",
  "./orbit-modules/ephemeris-engine.js",
  "./orbit-modules/ephemeris-jpl.js",
  "./orbit-modules/time-system.js",
  "./orbit-modules/weather-engine.js",
  "./orbit-modules/world-immersion.js",
  "./orbit-modules/scientific-data.js",
  "./orbit-modules/spacecraft-telemetry.js",
  "./orbit-modules/orbital-trajectory.js",
  "./orbit-modules/surface-landmarks.js",
  "./orbit-modules/surface-details.js",
  "./orbit-modules/surface-sky-engine.js",
  "./orbit-modules/atmospheric-engine.js",
  "./orbit-modules/planetary-storms.js",
  "./orbit-modules/phenomena-engine.js",
  "./orbit-modules/moon-phenomena.js",
  "./orbit-modules/navigation-radar.js",
  "./orbit-modules/n-body-physics.js",
  "./orbit-modules/post-processing.js",
  "./orbit-modules/eva-character.js",
  "./orbit-modules/rover-engine.js",
  "./orbit-modules/reentry-plasma.js",
  "./orbit-modules/interstellar-data.js",
  "./orbit-modules/interstellar-engine.js",
  "./orbit-modules/black-hole-shader.js",
  "./orbit-modules/procedural-universe.js",
  "./orbit-modules/real-sky-engine.js",
  "./orbit-modules/missions-photo.js",
  "./orbit-modules/orbital-sandbox-extras.js",
  "./orbit-modules/hud-controller.js",
  "./orbit-modules/atmosphere-shader.js",
  "./orbit-modules/halo-shader.js",
  "./orbit-modules/terrain-engine.js",
  "./orbit-modules/terrain-lod-controller.js",
  "./orbit-modules/surface-transition.js",
  "./orbit-modules/flight-computer.js",
  "./space-explorer.html",
  "./space-events-engine.js",
  "./space-events-engine.js?v=20261213-events1",
  "./space-explorer.js",
  "./space-explorer.js?v=20261213-events1",
  "./astrophysics-lab.html",
  "./astrophysics-lab.js",
  "./planets.html",
  "./planets.js",
  "./bot.html",
  "./bot.js",
  "./bot.js?v=20260217-hybrid5-astrochat",
  "./chatbot.js",
  "./uiEffects.js",
  "./astronomyData.js",
  "./ai/ai-integration.js",
  "./ai/contextMemory.js",
  "./ai/conversationMemory.js",
  "./ai/deepAstronomy.js",
  "./ai/entityExtraction.js",
  "./ai/intentDetection.js",
  "./ai/knowledgeBase.js",
  "./ai/knowledgeSearch.js",
  "./ai/physicsCalculator.js",
  "./ai/pipeline.js",
  "./ai/planetComparison.js",
  "./ai/responseBuilder.js",
  "./ai/responseComposer.js",
  "./ai/speech-to-text.js",
  "./ai/staticKnowledge.js",
  "./ai/text-to-speech.js",
  "./ai/topicClassifier.js",
  "./ai/utils.js",
  "./ai/validation.js",
  "./ai/voice-conversation.js",
  "./style.css",
  "./script.js",
  "./app-settings.js",
  "./tabs.js",
  "./quran.html",
  "./quran.js",
  "./scholars.html",
  "./scholars.js",
  "./settings.html",
  "./offline.html",
  "./404.html",
  "./manifest.webmanifest",
  "./pwa-register.js",
  "./favicon.ico",
  "./assets/logo.png",
  "./assets/astronomy-dz-badge.jpg",
  "./assets/images/astro-dz-identity.jpg",
  "./assets/images/astro-dz-identity.png",
  "./assets/menu-icons/bot.jpg",
  "./assets/menu-icons/planets.png",
  "./assets/menu-icons/scholars.png",
  "./assets/menu-icons/quran.png",
  "./assets/menu-icons/orbit.png",
  "./assets/menu-icons/astrophysics-lab.png",
  "./assets/menu-icons/space-explorer.png",
  "./assets/menu-icons/settings.png",
  "./assets/menu-icons/README.txt",
  "./assets/images/astro-bot-bg.jpg",
  "./assets/images/astrophysics-lab-bg.jpg",
  "./assets/images/developer-about-bg.jpg",
  "./assets/images/space-bg.jpg",
  "./assets/images/thumbs/mercury.jpg",
  "./assets/images/thumbs/venus.jpg",
  "./assets/images/thumbs/earth.jpg",
  "./assets/images/thumbs/mars.jpg",
  "./assets/images/thumbs/jupiter.jpg",
  "./assets/images/thumbs/saturn.jpg",
  "./assets/images/thumbs/uranus.jpg",
  "./assets/images/thumbs/neptune.jpg",
  "./assets/images/thumbs/pluto.jpg",
  "./assets/images/thumbs/ceres.jpg",
  "./assets/images/thumbs/eris.jpg",
  "./assets/images/thumbs/haumea.jpg",
  "./assets/images/thumbs/makemake.jpg",
  "./scripts/warp-effect.js",
  "./assets/vendor/three/build/three.module.js",
  "./assets/vendor/three/examples/jsm/controls/OrbitControls.js",
  "./assets/vendor/three/examples/jsm/postprocessing/EffectComposer.js",
  "./assets/vendor/three/examples/jsm/postprocessing/MaskPass.js",
  "./assets/vendor/three/examples/jsm/postprocessing/Pass.js",
  "./assets/vendor/three/examples/jsm/postprocessing/RenderPass.js",
  "./assets/vendor/three/examples/jsm/postprocessing/ShaderPass.js",
  "./assets/vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js",
  "./assets/vendor/three/examples/jsm/shaders/CopyShader.js",
  "./assets/vendor/three/examples/jsm/shaders/LuminosityHighPassShader.js"
];

const NETWORK_FIRST_DESTINATIONS = new Set(["document", "script", "style", "worker", "sharedworker"]);
const NETWORK_FIRST_EXTENSIONS = /\.(js|mjs|css|html)$/i;

self.addEventListener("message", (event) => {
  if (event?.data?.type === "SKIP_WAITING") self.skipWaiting();
});

const fetchWithRetry = async (request) => {
  try {
    return await fetch(request);
  } catch (firstErr) {
    return await fetch(request);
  }
};

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Precache core shell & JS modules in gentle batches so browser connections stay free
    const batchSize = 6;
    for (let i = 0; i < ASSETS.length; i += batchSize) {
      const slice = ASSETS.slice(i, i + batchSize);
      await Promise.allSettled(slice.map((url) => cache.add(url).catch(() => null)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((k) => k !== CACHE_NAME)
        .map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.cache === "only-if-cached" && event.request.mode !== "same-origin") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Immutable Three.js vendor modules: cache-first with safe network retry fallback
  if (url.pathname.includes("/assets/vendor/three/")) {
    event.respondWith((async () => {
      const cached = (await caches.match(event.request, { ignoreSearch: true }))
        || (await caches.match(url.pathname));
      if (cached) return cached;
      try {
        const network = await fetchWithRetry(event.request);
        if (network && network.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(event.request, network.clone()).catch(() => {});
        }
        return network;
      } catch {
        return Response.error();
      }
    })());
    return;
  }

  const isNavigate = event.request.mode === "navigate";
  const isDynamicAsset = NETWORK_FIRST_DESTINATIONS.has(event.request.destination)
    || NETWORK_FIRST_EXTENSIONS.test(url.pathname);

  if (isNavigate || isDynamicAsset) {
    event.respondWith((async () => {
      try {
        const network = await fetchWithRetry(event.request);
        if (network && network.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(event.request, network.clone()).catch(() => {});
        }
        return network;
      } catch {
        const cached = (await caches.match(event.request, { ignoreSearch: true }))
          || (await caches.match(url.pathname));
        if (cached) return cached;
        if (isNavigate) return (await caches.match("./offline.html", { ignoreSearch: true })) || Response.error();
        return Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const network = await fetchWithRetry(event.request);
      if (network && network.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, network.clone()).catch(() => {});
      }
      return network;
    } catch {
      return cached || Response.error();
    }
  })());
});
