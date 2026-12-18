function normalizeArabic(text) {
  if (!text) return "";
  return text
    .toString()
    .normalize("NFC")
    .toLowerCase()
    .replace(/[-–—]/g, " ")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْٰـ]/g, "")
    .replace(/[^ء-يa-z0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitWords(text) {
  return normalizeArabic(text).split(" ").filter(Boolean);
}

function compactText(text) {
  return normalizeArabic(text).replace(/\s+/g, "");
}

export { normalizeArabic, splitWords, compactText };
