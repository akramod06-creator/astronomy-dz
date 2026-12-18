const G = 6.674e-11; // gravitational constant m^3 kg^-1 s^-2

function calculateGravity(mass_kg, radius_km) {
  const radius_m = radius_km * 1000;
  const g = (G * mass_kg) / (radius_m * radius_m);
  return g;
}

function calculateEscapeVelocity(mass_kg, radius_km) {
  const radius_m = radius_km * 1000;
  const v_escape = Math.sqrt((2 * G * mass_kg) / radius_m);
  return v_escape;
}

function calculateOrbitalPeriod(distance_km, mass_kg) {
  const distance_m = distance_km * 1000;
  const mass_sun = 1.989e30; // kg
  const period = 2 * Math.PI * Math.sqrt((distance_m ** 3) / (G * mass_sun));
  const days = period / (24 * 3600);
  return days;
}

function calculateLightTravel(distance_km) {
  const light_speed = 3e8; // m/s
  const distance_m = distance_km * 1000;
  const time_seconds = distance_m / light_speed;
  const time_minutes = time_seconds / 60;
  const time_hours = time_minutes / 60;
  return { seconds: time_seconds, minutes: time_minutes, hours: time_hours };
}

function calculateAstronomicalUnit() {
  const AU_km = 149600000;
  return AU_km;
}

function buildPhysicsCard(topic, lang = "ar") {
  if (!topic || !topic.mass_kg || !topic.diameter_km) return "";

  const radiusKm = Number(topic.diameter_km) / 2;
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) return "";
  const gravity = calculateGravity(topic.mass_kg, radiusKm);
  const escape_velocity = calculateEscapeVelocity(topic.mass_kg, radiusKm);
  const orbital_period = topic.distance_from_sun_km ? calculateOrbitalPeriod(topic.distance_from_sun_km, topic.mass_kg) : null;
  const light_travel = topic.distance_from_earth_km ? calculateLightTravel(topic.distance_from_earth_km) : null;

  const labels = {
    ar: {
      surface_gravity: "جاذبية السطح",
      escape_velocity: "سرعة الهروب",
      orbital_period: "الفترة المدارية",
      light_travel: "وقت وصول الضوء",
      ms: "م/ث",
      ms2: "م/ث²",
      days: "يوم",
      minutes: "دقيقة"
    },
    en: {
      surface_gravity: "Surface Gravity",
      escape_velocity: "Escape Velocity",
      orbital_period: "Orbital Period",
      light_travel: "Light Travel Time",
      ms: "m/s",
      ms2: "m/s²",
      days: "days",
      minutes: "minutes"
    },
    fr: {
      surface_gravity: "Gravité de surface",
      escape_velocity: "Vitesse de libération",
      orbital_period: "Période orbitale",
      light_travel: "Temps de trajet lumineux",
      ms: "m/s",
      ms2: "m/s²",
      days: "jours",
      minutes: "minutes"
    }
  };

  const l = labels[lang] || labels.en;

  const calculations = `
    <div class="physics-calculations">
      <div class="calc-row">
        <span class="calc-label">${l.surface_gravity}:</span>
        <span class="calc-value">${gravity.toFixed(2)} ${l.ms2}</span>
      </div>
      <div class="calc-row">
        <span class="calc-label">${l.escape_velocity}:</span>
        <span class="calc-value">${escape_velocity.toFixed(2)} ${l.ms}</span>
      </div>
      ${orbital_period ? `<div class="calc-row"><span class="calc-label">${l.orbital_period}:</span><span class="calc-value">${orbital_period.toFixed(2)} ${l.days}</span></div>` : ""}
      ${light_travel ? `<div class="calc-row"><span class="calc-label">${l.light_travel}:</span><span class="calc-value">${light_travel.minutes.toFixed(2)} ${l.minutes}</span></div>` : ""}
    </div>
  `;

  return calculations;
}

export { calculateGravity, calculateEscapeVelocity, calculateOrbitalPeriod, calculateLightTravel, buildPhysicsCard };
