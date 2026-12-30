/**
 * Astronomy DZ — Authentic Celestial Catalog (Bright Stars, Messier DSOs, Constellations & Galactic Spine)
 * Coordinates are J2000 Equatorial (RA in decimal hours for stars/DSOs, Dec in decimal degrees).
 * Includes authentic Arabic astronomical star and constellation names.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ADZCatalog = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  const BRIGHT_STARS = [
    // Canis Major & Minor
    { id: "sirius", en: "Sirius", ar: "الشعرى اليمانية", ra: 6.7525, dec: -16.7161, mag: -1.46, bv: 0.0 },
    { id: "adhara", en: "Adhara", ar: "العذارى", ra: 6.9771, dec: -28.9721, mag: 1.50, bv: -0.21 },
    { id: "wezen", en: "Wezen", ar: "الوزن", ra: 7.1399, dec: -26.3932, mag: 1.83, bv: 0.67 },
    { id: "mirzam", en: "Mirzam", ar: "المرزم", ra: 6.3783, dec: -17.9559, mag: 1.98, bv: -0.24 },
    { id: "aludra", en: "Aludra", ar: "العذرة", ra: 7.4016, dec: -29.3031, mag: 2.45, bv: -0.08 },
    { id: "procyon", en: "Procyon", ar: "الشعرى الشامية", ra: 7.6550, dec: 5.2250, mag: 0.34, bv: 0.42 },
    { id: "gomeisa", en: "Gomeisa", ar: "الغُميصاء", ra: 7.4525, dec: 8.2893, mag: 2.89, bv: -0.10 },

    // Orion
    { id: "rigel", en: "Rigel", ar: "رجل الجبار", ra: 5.2423, dec: -8.2016, mag: 0.13, bv: -0.03 },
    { id: "betelgeuse", en: "Betelgeuse", ar: "منكب الجوزاء", ra: 5.9195, dec: 7.4071, mag: 0.42, bv: 1.85 },
    { id: "bellatrix", en: "Bellatrix", ar: "الناجد / المرزم", ra: 5.4188, dec: 6.3497, mag: 1.64, bv: -0.22 },
    { id: "alnilam", en: "Alnilam", ar: "النظام", ra: 5.6036, dec: -1.2019, mag: 1.69, bv: -0.19 },
    { id: "alnitak", en: "Alnitak", ar: "النطاق", ra: 5.6793, dec: -1.9426, mag: 1.77, bv: -0.20 },
    { id: "mintaka", en: "Mintaka", ar: "المنطقة", ra: 5.5334, dec: -0.2991, mag: 2.23, bv: -0.22 },
    { id: "saiph", en: "Saiph", ar: "سيف الجبار", ra: 5.7959, dec: -9.6696, mag: 2.09, bv: -0.18 },

    // Carina / Puppis / Vela (Southern gems)
    { id: "canopus", en: "Canopus", ar: "سهيل", ra: 6.3992, dec: -52.6957, mag: -0.74, bv: 0.15 },
    { id: "miaplacidus", en: "Miaplacidus", ar: "ميابلاسيدوس", ra: 9.2200, dec: -69.7172, mag: 1.67, bv: 0.00 },
    { id: "avrior", en: "Avior", ar: "أفيور", ra: 8.3752, dec: -59.5095, mag: 1.86, bv: 1.28 },
    { id: "suhail", en: "Suhail", ar: "سهيل الوزن", ra: 9.1333, dec: -43.4326, mag: 2.23, bv: 1.66 },

    // Bootes & Virgo
    { id: "arcturus", en: "Arcturus", ar: "السماك الرامح", ra: 14.2610, dec: 19.1824, mag: -0.05, bv: 1.23 },
    { id: "izar", en: "Izar", ar: "الإزار", ra: 14.7498, dec: 27.0742, mag: 2.37, bv: 0.97 },
    { id: "muphrid", en: "Muphrid", ar: "مفرد الرامح", ra: 13.9114, dec: 18.3977, mag: 2.68, bv: 0.58 },
    { id: "spica", en: "Spica", ar: "السماك الأعزل", ra: 13.4199, dec: -11.1613, mag: 0.98, bv: -0.23 },
    { id: "vindemiatrix", en: "Vindemiatrix", ar: "المُتقدّم للقطاف", ra: 13.0363, dec: 10.9591, mag: 2.83, bv: 0.94 },
    { id: "porrima", en: "Porrima", ar: "زاوية العواء", ra: 12.6943, dec: -1.4494, mag: 2.74, bv: 0.36 },

    // Lyra, Cygnus, Aquila (Summer Triangle)
    { id: "vega", en: "Vega", ar: "النسر الواقع", ra: 18.6156, dec: 38.7837, mag: 0.03, bv: 0.00 },
    { id: "sheliak", en: "Sheliak", ar: "الشلياق", ra: 18.8347, dec: 33.3627, mag: 3.52, bv: 0.00 },
    { id: "sulafat", en: "Sulafat", ar: "السلحفاة", ra: 18.9824, dec: 32.6896, mag: 3.25, bv: -0.05 },
    { id: "deneb", en: "Deneb", ar: "ذنب الدجاجة / الردف", ra: 20.6905, dec: 45.2803, mag: 1.25, bv: 0.09 },
    { id: "sadr", en: "Sadr", ar: "صدر الدجاجة", ra: 20.3705, dec: 40.2567, mag: 2.23, bv: 0.67 },
    { id: "gienah-cyg", en: "Gienah", ar: "جناح الدجاجة", ra: 20.7702, dec: 33.9703, mag: 2.48, bv: 1.03 },
    { id: "albireo", en: "Albireo", ar: "منقار الدجاجة", ra: 19.5120, dec: 27.9597, mag: 3.05, bv: 1.13 },
    { id: "delta-cyg", en: "Fawaris", ar: "الفوارس", ra: 19.7495, dec: 45.1308, mag: 2.86, bv: -0.03 },
    { id: "altair", en: "Altair", ar: "النسر الطائر", ra: 19.8464, dec: 8.8683, mag: 0.77, bv: 0.22 },
    { id: "tarazed", en: "Tarazed", ar: "شاهين ترازاد", ra: 19.7710, dec: 10.6133, mag: 2.72, bv: 1.52 },
    { id: "alshain", en: "Alshain", ar: "الشاهين", ra: 19.9219, dec: 6.4068, mag: 3.71, bv: 0.86 },

    // Auriga & Taurus & Gemini
    { id: "capella", en: "Capella", ar: "العيوق", ra: 5.2782, dec: 45.9980, mag: 0.08, bv: 0.80 },
    { id: "menkalinan", en: "Menkalinan", ar: "منكب ذي العنان", ra: 5.9921, dec: 44.9474, mag: 1.90, bv: 0.03 },
    { id: "mahasim", en: "Mahasim", ar: "المعصم", ra: 5.9951, dec: 37.2126, mag: 2.65, bv: -0.08 },
    { id: "aldebaran", en: "Aldebaran", ar: "الدبران", ra: 4.5987, dec: 16.5093, mag: 0.85, bv: 1.54 },
    { id: "elnath", en: "Elnath", ar: "النطح", ra: 5.4382, dec: 28.6075, mag: 1.65, bv: -0.13 },
    { id: "alcyone", en: "Alcyone (Pleiades)", ar: "وسط الثريا", ra: 3.7914, dec: 24.1051, mag: 2.87, bv: -0.09 },
    { id: "pollux", en: "Pollux", ar: "رأس التوأم المؤخر", ra: 7.7553, dec: 28.0262, mag: 1.14, bv: 1.00 },
    { id: "castor", en: "Castor", ar: "رأس التوأم المقدم", ra: 7.5767, dec: 31.8883, mag: 1.58, bv: 0.03 },
    { id: "alhena", en: "Alhena", ar: "الهنعة", ra: 6.6285, dec: 16.3993, mag: 1.93, bv: 0.00 },
    { id: "tejat", en: "Tejat", ar: "التحيات", ra: 6.3827, dec: 22.5136, mag: 2.87, bv: 1.64 },

    // Ursa Major & Minor & Cassiopeia & Draco (Circumpolar North)
    { id: "polaris", en: "Polaris", ar: "نجم القطب (الجدي)", ra: 2.5303, dec: 89.2641, mag: 1.98, bv: 0.60 },
    { id: "kochab", en: "Kochab", ar: "كوكب الشمال", ra: 14.8451, dec: 74.1555, mag: 2.07, bv: 1.47 },
    { id: "pherkad", en: "Pherkad", ar: "الفرقد", ra: 15.3455, dec: 71.8340, mag: 3.00, bv: 0.05 },
    { id: "dubhe", en: "Dubhe", ar: "ظهر الدب الأكبر", ra: 11.0621, dec: 61.7510, mag: 1.79, bv: 1.07 },
    { id: "merak", en: "Merak", ar: "المراق", ra: 11.0307, dec: 56.3824, mag: 2.37, bv: 0.00 },
    { id: "phecda", en: "Phecda", ar: "الفخذ", ra: 11.8972, dec: 53.6948, mag: 2.44, bv: 0.00 },
    { id: "megrez", en: "Megrez", ar: "المغرز", ra: 12.2570, dec: 57.0326, mag: 3.31, bv: 0.08 },
    { id: "alioth", en: "Alioth", ar: "الجون", ra: 12.9005, dec: 55.9598, mag: 1.76, bv: -0.02 },
    { id: "mizar", en: "Mizar", ar: "المئزر", ra: 13.3988, dec: 54.9254, mag: 2.23, bv: 0.02 },
    { id: "alkaid", en: "Alkaid", ar: "القائد", ra: 13.7923, dec: 49.3133, mag: 1.85, bv: -0.19 },
    { id: "caph", en: "Caph", ar: "الكف الخضيب", ra: 0.1529, dec: 59.1498, mag: 2.28, bv: 0.34 },
    { id: "schedar", en: "Schedar", ar: "صدر ذات الكرسي", ra: 0.6751, dec: 56.5373, mag: 2.24, bv: 1.17 },
    { id: "gamma-cas", en: "Navi", ar: "سنام الناقة الأوسط", ra: 0.9451, dec: 60.7167, mag: 2.15, bv: -0.15 },
    { id: "ruchbah", en: "Ruchbah", ar: "الركبة", ra: 1.4303, dec: 60.2353, mag: 2.66, bv: 0.13 },
    { id: "segin", en: "Segin", ar: "ساق ذات الكرسي", ra: 1.9066, dec: 63.6701, mag: 3.35, bv: -0.15 },
    { id: "eltanin", en: "Eltanin", ar: "التنين", ra: 17.9434, dec: 51.4889, mag: 2.24, bv: 1.52 },
    { id: "rastaban", en: "Rastaban", ar: "رأس الثعبان", ra: 17.5072, dec: 52.3014, mag: 2.79, bv: 0.98 },
    { id: "thuban", en: "Thuban", ar: "الثعبان", ra: 14.0732, dec: 64.3759, mag: 3.67, bv: -0.05 },

    // Leo & Hydra & Corvus
    { id: "regulus", en: "Regulus", ar: "قلب الأسد", ra: 10.1395, dec: 11.9672, mag: 1.35, bv: -0.11 },
    { id: "algieba", en: "Algieba", ar: "الجبهة", ra: 10.3329, dec: 19.8415, mag: 2.01, bv: 1.15 },
    { id: "zosma", en: "Zosma", ar: "الزبرة", ra: 11.2351, dec: 20.5237, mag: 2.56, bv: 0.12 },
    { id: "denebola", en: "Denebola", ar: "ذنب الأسد / الصرفة", ra: 11.8177, dec: 14.5721, mag: 2.14, bv: 0.09 },
    { id: "alphard", en: "Alphard", ar: "الفرد", ra: 9.4598, dec: -8.6586, mag: 1.99, bv: 1.44 },

    // Scorpius & Sagittarius (Galactic Center!)
    { id: "antares", en: "Antares", ar: "قلب العقرب", ra: 16.4901, dec: -26.4320, mag: 1.06, bv: 1.83 },
    { id: "shaula", en: "Shaula", ar: "الشولة", ra: 17.5601, dec: -37.1038, mag: 1.62, bv: -0.22 },
    { id: "sargas", en: "Sargas", ar: "سرجس العقرب", ra: 17.6220, dec: -42.9978, mag: 1.86, bv: 0.40 },
    { id: "dschubba", en: "Dschubba", ar: "جبهة العقرب", ra: 16.0055, dec: -22.6217, mag: 2.29, bv: -0.12 },
    { id: "acrab", en: "Acrab", ar: "عقرب", ra: 16.0906, dec: -19.8055, mag: 2.56, bv: -0.07 },
    { id: "kaus-australis", en: "Kaus Australis", ar: "القوس الجنوبي", ra: 18.4029, dec: -34.3846, mag: 1.79, bv: -0.03 },
    { id: "nunki", en: "Nunki", ar: "النونكي", ra: 18.9211, dec: -26.2967, mag: 2.05, bv: -0.22 },
    { id: "ascella", en: "Ascella", ar: "الإبط", ra: 19.0434, dec: -29.8801, mag: 2.60, bv: 0.08 },
    { id: "kaus-media", en: "Kaus Media", ar: "القوس الأوسط", ra: 18.3499, dec: -29.8281, mag: 2.72, bv: 1.38 },

    // Pegasus, Andromeda, Perseus, Piscis Austrinus
    { id: "fomalhaut", en: "Fomalhaut", ar: "فم الحوت", ra: 22.9608, dec: -29.6222, mag: 1.16, bv: 0.09 },
    { id: "markab", en: "Markab", ar: "منكب الفرس", ra: 23.0793, dec: 15.2053, mag: 2.49, bv: -0.04 },
    { id: "scheat", en: "Scheat", ar: "ساعد الفرس", ra: 23.0629, dec: 28.0828, mag: 2.44, bv: 1.67 },
    { id: "algenib", en: "Algenib", ar: "الجنب", ra: 0.2206, dec: 15.1836, mag: 2.83, bv: -0.23 },
    { id: "enif", en: "Enif", ar: "أنف الفرس", ra: 21.7364, dec: 9.8750, mag: 2.38, bv: 1.53 },
    { id: "alpheratz", en: "Alpheratz", ar: "سرة الفرس", ra: 0.1398, dec: 29.0904, mag: 2.07, bv: -0.11 },
    { id: "mirach", en: "Mirach", ar: "المراق (المرأة المسلسلة)", ra: 1.1622, dec: 35.6206, mag: 2.07, bv: 1.58 },
    { id: "almach", en: "Almach", ar: "العناق", ra: 2.0650, dec: 42.3297, mag: 2.10, bv: 1.37 },
    { id: "mirfak", en: "Mirfak", ar: "مرفق الثريا", ra: 3.4054, dec: 49.8612, mag: 1.79, bv: 0.48 },
    { id: "algol", en: "Algol", ar: "رأس الغول", ra: 3.1361, dec: 40.9556, mag: 2.12, bv: -0.05 },

    // Centaurus & Crux & Eridanus & Aquarius & Aries
    { id: "achernar", en: "Achernar", ar: "آخر النهر", ra: 1.6286, dec: -57.2368, mag: 0.46, bv: -0.16 },
    { id: "rigil-kent", en: "Alpha Centauri", ar: "رجل قنطورس", ra: 14.6601, dec: -60.8340, mag: -0.01, bv: 0.71 },
    { id: "hadar", en: "Hadar", ar: "حضار", ra: 14.0637, dec: -60.3730, mag: 0.61, bv: -0.23 },
    { id: "acrux", en: "Acrux", ar: "نير الصليب الجنوبي", ra: 12.4433, dec: -63.0991, mag: 0.76, bv: -0.24 },
    { id: "mimosa", en: "Mimosa", ar: "ميموزا", ra: 12.7953, dec: -59.6888, mag: 1.25, bv: -0.23 },
    { id: "gacrux", en: "Gacrux", ar: "غاكروكس", ra: 12.5194, dec: -57.1132, mag: 1.63, bv: 1.59 },
    { id: "hamal", en: "Hamal", ar: "الحمل / الناطح", ra: 2.1196, dec: 23.4624, mag: 2.01, bv: 1.15 },
    { id: "sadalsuud", en: "Sadalsuud", ar: "سعد السعود", ra: 21.5260, dec: -5.5712, mag: 2.90, bv: 0.83 },
    { id: "sadalmelik", en: "Sadalmelik", ar: "سعد الملك", ra: 22.0964, dec: -0.3199, mag: 2.95, bv: 0.98 },
    { id: "diphda", en: "Diphda", ar: "الضفدع الثاني", ra: 0.7265, dec: -17.9866, mag: 2.04, bv: 1.02 },
    { id: "rasalhague", en: "Rasalhague", ar: "رأس الحواء", ra: 17.5822, dec: 12.5600, mag: 2.08, bv: 0.15 },
    { id: "alphecca", en: "Alphecca", ar: "نير الفكة", ra: 15.5781, dec: 26.7147, mag: 2.22, bv: -0.02 }
  ];

  const CONSTELLATION_LINES = [
    // Orion
    ["betelgeuse", "bellatrix"], ["bellatrix", "mintaka"], ["mintaka", "alnilam"], ["alnilam", "alnitak"],
    ["betelgeuse", "alnitak"], ["rigel", "mintaka"], ["saiph", "alnitak"], ["rigel", "saiph"],
    // Canis Major & Minor & Winter Hexagon
    ["sirius", "mirzam"], ["sirius", "wezen"], ["wezen", "adhara"], ["wezen", "aludra"],
    ["procyon", "gomeisa"], ["sirius", "procyon"],
    // Taurus & Auriga
    ["aldebaran", "elnath"], ["capella", "menkalinan"], ["menkalinan", "mahasim"], ["mahasim", "elnath"], ["elnath", "capella"],
    // Gemini
    ["castor", "pollux"], ["pollux", "alhena"], ["castor", "tejat"],
    // Ursa Major (Big Dipper) & Minor
    ["dubhe", "merak"], ["merak", "phecda"], ["phecda", "megrez"], ["megrez", "dubhe"],
    ["megrez", "alioth"], ["alioth", "mizar"], ["mizar", "alkaid"],
    ["polaris", "kochab"], ["kochab", "pherkad"],
    // Cassiopeia (W shape)
    ["caph", "schedar"], ["schedar", "gamma-cas"], ["gamma-cas", "ruchbah"], ["ruchbah", "segin"],
    // Summer Triangle + Cygnus + Lyra + Aquila
    ["vega", "deneb"], ["deneb", "altair"], ["altair", "vega"],
    ["deneb", "sadr"], ["sadr", "albireo"], ["gienah-cyg", "sadr"], ["sadr", "delta-cyg"],
    ["vega", "sheliak"], ["sheliak", "sulafat"], ["sulafat", "vega"],
    ["tarazed", "altair"], ["altair", "alshain"],
    // Leo & Bootes
    ["regulus", "algieba"], ["algieba", "zosma"], ["zosma", "denebola"], ["denebola", "regulus"],
    ["arcturus", "izar"], ["arcturus", "muphrid"],
    // Scorpius & Sagittarius
    ["acrab", "dschubba"], ["dschubba", "antares"], ["antares", "sargas"], ["sargas", "shaula"],
    ["kaus-australis", "kaus-media"], ["kaus-media", "nunki"], ["nunki", "ascella"], ["ascella", "kaus-australis"],
    // Pegasus Square & Andromeda & Perseus
    ["markab", "scheat"], ["scheat", "alpheratz"], ["alpheratz", "algenib"], ["algenib", "markab"],
    ["alpheratz", "mirach"], ["mirach", "almach"], ["almach", "algol"], ["algol", "mirfak"],
    // Southern Cross & Centaurus
    ["acrux", "gacrux"], ["mimosa", "rigil-kent"], ["rigil-kent", "hadar"]
  ];

  const CONSTELLATION_LABELS = [
    { id: "orion", anchor: "alnilam", ar: "الجبار", en: "Orion" },
    { id: "ursa-major", anchor: "alioth", ar: "الدب الأكبر", en: "Ursa Major" },
    { id: "ursa-minor", anchor: "polaris", ar: "الدب الأصغر", en: "Ursa Minor" },
    { id: "cassiopeia", anchor: "gamma-cas", ar: "ذات الكرسي", en: "Cassiopeia" },
    { id: "canis-major", anchor: "sirius", ar: "الكلب الأكبر", en: "Canis Major" },
    { id: "canis-minor", anchor: "procyon", ar: "الكلب الأصغر", en: "Canis Minor" },
    { id: "lyra", anchor: "vega", ar: "القيثارة", en: "Lyra" },
    { id: "aquila", anchor: "altair", ar: "العقاب", en: "Aquila" },
    { id: "cygnus", anchor: "sadr", ar: "الدجاجة", en: "Cygnus" },
    { id: "taurus", anchor: "aldebaran", ar: "الثور", en: "Taurus" },
    { id: "gemini", anchor: "pollux", ar: "التوأمان", en: "Gemini" },
    { id: "leo", anchor: "regulus", ar: "الأسد", en: "Leo" },
    { id: "virgo", anchor: "spica", ar: "العذراء", en: "Virgo" },
    { id: "bootes", anchor: "arcturus", ar: "العواء", en: "Boötes" },
    { id: "auriga", anchor: "capella", ar: "ممسك الأعنة", en: "Auriga" },
    { id: "scorpius", anchor: "antares", ar: "العقرب", en: "Scorpius" },
    { id: "sagittarius", anchor: "nunki", ar: "القوس", en: "Sagittarius" },
    { id: "pegasus", anchor: "markab", ar: "الفرس الأعظم", en: "Pegasus" },
    { id: "andromeda", anchor: "mirach", ar: "المرأة المسلسلة", en: "Andromeda" },
    { id: "perseus", anchor: "mirfak", ar: "حامل رأس الغول", en: "Perseus" },
    { id: "centaurus", anchor: "rigil-kent", ar: "قنطورس", en: "Centaurus" },
    { id: "crux", anchor: "acrux", ar: "الصليب الجنوبي", en: "Crux" }
  ];

  const DEEP_SKY = [
    { id: "m31", en: "Andromeda Galaxy (M31)", ar: "مجرة المرأة المسلسلة (M31)", ra: 0.712, dec: 41.269, mag: 3.4, type: "galaxy", arcmin: 178 },
    { id: "m42", en: "Orion Nebula (M42)", ar: "سديم الجبار (M42)", ra: 5.588, dec: -5.391, mag: 4.0, type: "nebula", arcmin: 65 },
    { id: "m45", en: "Pleiades (M45)", ar: "عنقود الثريا (M45)", ra: 3.792, dec: 24.117, mag: 1.6, type: "cluster", arcmin: 110 },
    { id: "m44", en: "Beehive Cluster (M44)", ar: "عنقود النثرة (M44)", ra: 8.674, dec: 19.667, mag: 3.7, type: "cluster", arcmin: 95 },
    { id: "m13", en: "Hercules Cluster (M13)", ar: "عنقود هرقل الكروي (M13)", ra: 16.695, dec: 36.467, mag: 5.8, type: "cluster", arcmin: 20 },
    { id: "m8", en: "Lagoon Nebula (M8)", ar: "سديم البحيرة (M8)", ra: 18.061, dec: -24.385, mag: 6.0, type: "nebula", arcmin: 90 },
    { id: "m20", en: "Trifid Nebula (M20)", ar: "سديم تريفيد (M20)", ra: 18.040, dec: -23.030, mag: 6.3, type: "nebula", arcmin: 28 },
    { id: "m16", en: "Eagle Nebula (M16)", ar: "سديم العقاب (M16)", ra: 18.313, dec: -13.790, mag: 6.0, type: "nebula", arcmin: 30 },
    { id: "m22", en: "Sagittarius Cluster (M22)", ar: "عنقود القوس الكروي (M22)", ra: 18.607, dec: -23.905, mag: 5.1, type: "cluster", arcmin: 32 },
    { id: "m57", en: "Ring Nebula (M57)", ar: "سديم الحلقة (M57)", ra: 18.893, dec: 33.029, mag: 8.8, type: "nebula", arcmin: 1.5 },
    { id: "m27", en: "Dumbbell Nebula (M27)", ar: "سديم الدمبل (M27)", ra: 19.993, dec: 22.721, mag: 7.5, type: "nebula", arcmin: 8 },
    { id: "m51", en: "Whirlpool Galaxy (M51)", ar: "مجرة الدوامة (M51)", ra: 13.498, dec: 47.195, mag: 8.4, type: "galaxy", arcmin: 11 },
    { id: "m81", en: "Bode's Galaxy (M81)", ar: "مجرة بود (M81)", ra: 9.926, dec: 69.065, mag: 6.9, type: "galaxy", arcmin: 27 },
    { id: "m104", en: "Sombrero Galaxy (M104)", ar: "مجرة السومبريرو (M104)", ra: 12.667, dec: -11.623, mag: 8.0, type: "galaxy", arcmin: 9 },
    { id: "m1", en: "Crab Nebula (M1)", ar: "سديم السرطان (M1)", ra: 5.575, dec: 22.015, mag: 8.4, type: "nebula", arcmin: 6 },
    { id: "m3", en: "Messier 3", ar: "العنقود الكروي M3", ra: 13.703, dec: 28.377, mag: 6.2, type: "cluster", arcmin: 18 },
    { id: "m7", en: "Ptolemy Cluster (M7)", ar: "عنقود بطليموس (M7)", ra: 17.898, dec: -34.793, mag: 3.3, type: "cluster", arcmin: 80 },
    { id: "m6", en: "Butterfly Cluster (M6)", ar: "عنقود الفراشة (M6)", ra: 17.668, dec: -32.217, mag: 4.2, type: "cluster", arcmin: 25 },
    { id: "omega-centauri", en: "Omega Centauri", ar: "أوميغا قنطورس", ra: 13.447, dec: -47.479, mag: 3.7, type: "cluster", arcmin: 36 },
    { id: "double-cluster", en: "Double Cluster", ar: "العنقود المزدوج (NGC 869/884)", ra: 2.333, dec: 57.133, mag: 4.3, type: "cluster", arcmin: 60 }
  ];

  // Authentic J2000 Galactic Equator spine points (b = 0 deg, every 10 deg in Galactic Longitude l)
  function getGalacticPlanePoints(stepDeg = 10) {
    const raNGP = 192.85948 * DEG;
    const decNGP = 27.12825 * DEG;
    const lNCP = 122.93192 * DEG;
    const pts = [];
    for (let lDeg = 0; lDeg < 360; lDeg += stepDeg) {
      const l = lDeg * DEG;
      const b = 0;
      const sinDec = Math.sin(decNGP) * Math.sin(b) + Math.cos(decNGP) * Math.cos(b) * Math.cos(lNCP - l);
      const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
      const y = Math.cos(b) * Math.sin(lNCP - l);
      const x = Math.cos(decNGP) * Math.sin(b) - Math.sin(decNGP) * Math.cos(b) * Math.cos(lNCP - l);
      let ra = raNGP + Math.atan2(y, x);
      ra = ((ra * RAD) % 360 + 360) % 360;
      pts.push({ lDeg, raHours: ra / 15, raDeg: ra, decDeg: dec * RAD });
    }
    return pts;
  }

  return {
    BRIGHT_STARS,
    CONSTELLATION_LINES,
    CONSTELLATION_LABELS,
    DEEP_SKY,
    getGalacticPlanePoints
  };
});
