let openAIKey = "";

function setOpenAIKey(key) {
  openAIKey = key;
}

async function generateImage(prompt) {
  if (!openAIKey) {
    return "Please set your OpenAI API key first using /setkey YOUR_API_KEY.";
  }
  try {
    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAIKey}`
      },
      body: JSON.stringify({
        prompt: prompt || "Futuristic astronomy scene in space",
        n: 1,
        size: "512x512"
      })
    });
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to request OpenAI image service.");
    }
    const data = await response.json();
    const url = data.data?.[0]?.url || data.data?.[0]?.b64_json;
    if (!url) throw new Error("Image is not available.");
    return `<img src="${url}" alt="${prompt}" style="max-width:100%;border-radius:16px;">`;
  } catch (error) {
    return `Image generation error: ${error.message}`;
  }
}

async function fetchMoonPhase() {
  return "The moon phase module is under construction. Soon it will show current and upcoming phases.";
}

async function fetchSunriseSunset() {
  return "Sunrise and sunset data will be available soon through a real API.";
}

async function fetchVisiblePlanets() {
  return "Mars, Jupiter, and Saturn may be visible tonight based on your location. Real location support coming soon.";
}

async function fetchMeteorShowers() {
  return "Meteor shower information is being added. Stay tuned for future sky alerts.";
}

async function fetchISSTracker() {
  return "ISS tracking is under development. Soon it will show passes and upcoming opportunities.";
}

async function fetchEclipseAlerts() {
  return "Eclipse alerts will be provided soon as a real-time service.";
}

export {
  setOpenAIKey,
  generateImage,
  fetchMoonPhase,
  fetchSunriseSunset,
  fetchVisiblePlanets,
  fetchMeteorShowers,
  fetchISSTracker,
  fetchEclipseAlerts
};
