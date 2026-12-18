/**
 * Interstellar Destinations Scientific Catalog (Pillar 4)
 *
 * Pure data & provenance metadata (zero Three.js imports).
 */

export const INTERSTELLAR_DESTINATIONS = Object.freeze([
  {
    id: "solar_system",
    nameAr: "المجموعة الشمسية (النظام الأم)",
    distanceLy: 0,
    starClass: "G2V",
    provenance: "measured",
    summaryAr: "العودة إلى النظام الشمسي الرئيسي واستكشاف الكواكب الثمانية والأقمار والكويكبات."
  },
  {
    id: "proxima_centauri",
    nameAr: "قنطورس الأقرب (Proxima Centauri b)",
    distanceLy: 4.246,
    starClass: "M5.5Ve قزم أحمر",
    hostRadius: 4.2,
    hostColor: 0xff5a36,
    planets: [
      { id: "proxima_b", nameAr: "بروكسيما بي", orbitR: 16, r: 1.45, color: 0xb4532a, oceanTint: 0x3b82f6, speed: 0.42 }
    ],
    provenance: "uncertain",
    summaryAr: "أقرب نجم للشمس؛ الكوكب Proxima b مقيد مدّياً في المنطقة الصالحة للسكن مع إشعاعات توهج نجمي قوية."
  },
  {
    id: "trappist_1",
    nameAr: "نظام ترابيست-1 (TRAPPIST-1)",
    distanceLy: 40.66,
    starClass: "M8V قزم فائق البرودة",
    hostRadius: 3.4,
    hostColor: 0xff3b1f,
    planets: [
      { id: "trappist_1d", nameAr: "ترابيست-1d", orbitR: 11, r: 1.05, color: 0xc2956e, speed: 0.58 },
      { id: "trappist_1e", nameAr: "ترابيست-1e (محيطي)", orbitR: 16, r: 1.32, color: 0x38bdf8, speed: 0.39 },
      { id: "trappist_1f", nameAr: "ترابيست-1f (جليدي)", orbitR: 22, r: 1.38, color: 0xbae6fd, speed: 0.27 }
    ],
    provenance: "uncertain",
    summaryAr: "سبعة كواكب صخرية مرصوصة في رنين مداري متناغم؛ يقع TRAPPIST-1e في قلب النطاق المعتدل (تمثيل سطحي تخيلي مبني على الكثافة)."
  },
  {
    id: "gargantua_sgr_a",
    nameAr: "الرامي A* / الثقب الأسود (Sgr A*)",
    distanceLy: 26673,
    starClass: "ثقب أسود فائق الكتلة (4.3M كتلة شمسية)",
    hostRadius: 5.5,
    hostColor: 0x000000,
    planets: [],
    provenance: "simulated",
    summaryAr: "أفق الحدث الفائق الكتلة مع قرص تراكم بلازمي دوّار وتشوّه عدسي جاذبي (محاكاة بصرية فيزيائية)."
  }
]);

export function getInterstellarDestination(id) {
  return INTERSTELLAR_DESTINATIONS.find((d) => d.id === id) || INTERSTELLAR_DESTINATIONS[0];
}
