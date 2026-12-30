export const ADAPTIVE_QUALITY_PROFILES = {
  ultra: { pixel: 1, star: 1, weather: 1, audioTick: 0.12, hideDust: false, hideLabels: false, hideTech: false },
  high: { pixel: 1, star: 1, weather: 1, audioTick: 0.15, hideDust: false, hideLabels: false, hideTech: false },
  balanced: { pixel: 0.82, star: 0.72, weather: 0.84, audioTick: 0.2, hideDust: false, hideLabels: false, hideTech: false },
  eco: { pixel: 0.66, star: 0.46, weather: 0.65, audioTick: 0.28, hideDust: true, hideLabels: true, hideTech: true }
};

export function pickAdaptiveTier({ mobileHint, mobileTier = "", sampledFps, currentTier }) {
  let nextTier = currentTier;
  if (mobileHint) {
    if (mobileTier === "flagship") {
      if (currentTier === "ultra") nextTier = "high";
      if (sampledFps < 38 && currentTier === "high") nextTier = "balanced";
      if (sampledFps < 26 && currentTier !== "eco") nextTier = "eco";
      else if (sampledFps > 42 && currentTier === "eco") nextTier = "balanced";
      else if (sampledFps > 54 && currentTier === "balanced") nextTier = "high";
    } else if (mobileTier === "mid") {
      if (currentTier === "ultra") nextTier = "high";
      if (sampledFps < 32 && currentTier === "high") nextTier = "balanced";
      if (sampledFps < 25 && currentTier !== "eco") nextTier = "eco";
      else if (sampledFps > 38 && currentTier === "eco") nextTier = "balanced";
      else if (sampledFps > 43 && currentTier === "balanced") nextTier = "high";
    } else {
      if (currentTier === "ultra" || currentTier === "high") nextTier = "balanced";
      if (sampledFps < 27 && currentTier !== "eco") nextTier = "eco";
      else if (sampledFps > 48 && currentTier === "eco") nextTier = "balanced";
    }
  } else {
    if (sampledFps < 32 && currentTier === "ultra") nextTier = "high";
    if (sampledFps < 36 && currentTier === "high") nextTier = "balanced";
    if (sampledFps > 52 && currentTier !== "high" && currentTier !== "ultra") nextTier = "high";
  }
  return nextTier;
}
