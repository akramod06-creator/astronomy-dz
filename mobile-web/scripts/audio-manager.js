// Cinematic transitions and audio manager for Astronomy DZ
// 1. Audio Manager
// 2. Page transition animations

(() => {
  // --- Audio Manager ---
  const audioFiles = [
    "./assets/audio/ambient-space.mp3",
    "./assets/audio/deep-cosmos.mp3"
  ];
  let currentAudio = null;
  let isPlaying = false;

  window.astroAudioManager = {
    playAmbient: () => {
      if (isPlaying) return;
      if (!currentAudio) {
        currentAudio = new Audio(audioFiles[0]);
        currentAudio.loop = true;
        currentAudio.volume = 0.3;
      }
      currentAudio.play().then(() => {
        isPlaying = true;
      }).catch(e => console.warn("Autoplay blocked:", e));
    },
    stopAmbient: () => {
      if (currentAudio) {
        currentAudio.pause();
        isPlaying = false;
      }
    }
  };

  // --- Page Transitions ---
  // Add a fade-in class to the main app container when the page loads
  document.addEventListener("DOMContentLoaded", () => {
    const app = document.querySelector(".app");
    if (app) {
      app.style.opacity = "0";
      app.style.transform = "scale(0.98)";
      app.style.transition = "opacity 0.8s ease-out, transform 0.8s ease-out";
      
      requestAnimationFrame(() => {
        app.style.opacity = "1";
        app.style.transform = "scale(1)";
      });
    }

    // Try to play audio on first interaction
    document.body.addEventListener("click", () => {
      // You can uncomment the below line to auto-play space ambient on click
      // window.astroAudioManager.playAmbient();
    }, { once: true });
  });

})();
