import { normalizeArabic } from "./utils.js";

function buildComparisonTable(topics, lang = "ar") {
  if (!topics || topics.length < 2) return "";

  const properties = [
    "diameter_km",
    "mass_kg",
    "distance_from_sun_km",
    "temperature_c",
    "moons",
    "age_years"
  ];

  const labels = {
    ar: {
      diameter_km: "القطر (كم)",
      mass_kg: "الكتلة (كغ)",
      distance_from_sun_km: "المسافة من الشمس (كم)",
      temperature_c: "درجة الحرارة (°C)",
      moons: "عدد الأقمار",
      age_years: "العمر (سنة)"
    },
    en: {
      diameter_km: "Diameter (km)",
      mass_kg: "Mass (kg)",
      distance_from_sun_km: "Distance from Sun (km)",
      temperature_c: "Temperature (°C)",
      moons: "Number of Moons",
      age_years: "Age (years)"
    }
  };

  const headers = topics.map((t) => `<th>${lang === "ar" ? t.nameAr : t.nameEn}</th>`).join("");
  const rows = properties
    .map((prop) => {
      const cells = topics
        .map((t) => {
          const value = t[prop];
          if (value === undefined || value === null) return "<td>-</td>";
          if (typeof value === "number") {
            if (prop === "age_years" || prop === "distance_from_sun_km" || prop === "mass_kg") {
              return `<td>${value.toExponential(2)}</td>`;
            }
            return `<td>${value.toLocaleString()}</td>`;
          }
          return `<td>${value}</td>`;
        })
        .join("");
      return `<tr><td><strong>${labels[lang][prop]}</strong></td>${cells}</tr>`;
    })
    .join("");

  return `
    <div class="comparison-table-container">
      <table class="comparison-table">
        <thead><tr><th></th>${headers}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function buildPlanetComparison(topicIds, knowledgeBase, lang = "ar") {
  if (!knowledgeBase || !knowledgeBase.getTopicById || topicIds.length < 2) return null;

  const topics = topicIds
    .map((id) => knowledgeBase.getTopicById(id))
    .filter((t) => t && t.category === "planet");

  if (topics.length < 2) return null;

  const title = lang === "ar" ? "مقارنة الكواكب" : "Planet Comparison";
  const description = lang === "ar" ? "إليك مقارنة تفصيلية بين الكواكب المختارة:" : "Here is a detailed comparison of the selected planets:";

  const table = buildComparisonTable(topics, lang);

  const insights = topics
    .map((t) => {
      const icon = t.category === "planet" ? "🪐" : "⭐";
      return `<div class="comparison-insight">${icon} <strong>${lang === "ar" ? t.nameAr : t.nameEn}:</strong> ${t.description}</div>`;
    })
    .join("");

  return `
    <div class="assistant-card-card">
      <div class="assistant-card-header">
        <span class="assistant-card-icon">🔬</span>
        <div>
          <strong>${title}</strong>
          <div class="assistant-card-type">${description}</div>
        </div>
      </div>
      <div class="assistant-card-body">
        ${table}
        <div class="comparison-insights">${insights}</div>
      </div>
    </div>
  `;
}

export { buildPlanetComparison, buildComparisonTable };
