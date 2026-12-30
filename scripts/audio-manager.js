// Cinematic transitions and WebAudio ambient pad manager for Astronomy DZ
(() => {
  let audioCtx = null;
  let padOscA = null;
  let padOscB = null;
  let padGain = null;
  let isPlaying = false;

  window.astroAudioManager = {
    playAmbient: () => {
      if (isPlaying) return;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      try {
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
        padGain = audioCtx.createGain();
        padGain.gain.value = 0.035;
        padOscA = audioCtx.createOscillator();
        padOscB = audioCtx.createOscillator();
        padOscA.type = "sine";
        padOscB.type = "triangle";
        padOscA.frequency.value = 65.41;
        padOscB.frequency.value = 98.0;
        padOscA.connect(padGain);
        padOscB.connect(padGain);
        padGain.connect(audioCtx.destination);
        padOscA.start();
        padOscB.start();
        isPlaying = true;
      } catch {
        isPlaying = false;
      }
    },
    stopAmbient: () => {
      if (!isPlaying) return;
      try {
        padOscA?.stop();
        padOscB?.stop();
        padGain?.disconnect();
      } catch { /* ignore */ }
      padOscA = null;
      padOscB = null;
      padGain = null;
      isPlaying = false;
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const app = document.querySelector(".app");
    if (app && !document.body.classList.contains("dz-reduced-motion")) {
      app.style.opacity = "0";
      app.style.transform = "scale(0.985)";
      app.style.transition = "opacity 0.55s ease-out, transform 0.55s ease-out";
      requestAnimationFrame(() => {
        app.style.opacity = "1";
        app.style.transform = "scale(1)";
      });
    }
  });
})();
