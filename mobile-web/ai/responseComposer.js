function composeResponse({ answer, topic, lang = "ar", intent, followUp }) {
  const shortAnswer = answer || (lang === "ar" ? "إليك شرح مختصر." : "Here is a concise explanation.");
  const scientific = topic?.description || (lang === "ar" ? "معلومة فلكية مفيدة." : "Useful astronomy information.");
  const example = followUp || (lang === "ar" ? "هل تريد مثالاً عملياً؟" : "Would you like a practical example?");
  const fact = topic?.facts?.[0] || (lang === "ar" ? "هذه معلومة مفيدة في الاستكشاف الفلكي." : "This is a useful astronomy fact.");
  const summary = lang === "ar"
    ? `الخلاصة: ${topic?.nameAr || topic?.nameEn || "هذا الموضوع"} مرتبط بالموضوع الذي سألته.`
    : `Summary: ${topic?.nameAr || topic?.nameEn || "This topic"} is connected to your question.`;

  return `
    <div class="assistant-card-card">
      <div class="assistant-card-body">
        <p><strong>${lang === "ar" ? "إجابة مختصرة" : "Short answer"}:</strong> ${shortAnswer}</p>
        <p><strong>${lang === "ar" ? "شرح علمي" : "Scientific explanation"}:</strong> ${scientific}</p>
        <p><strong>${lang === "ar" ? "مثال" : "Example"}:</strong> ${example}</p>
        <p><strong>${lang === "ar" ? "معلومة مثيرة" : "Interesting fact"}:</strong> ${fact}</p>
        <p><strong>${lang === "ar" ? "الخلاصة" : "Summary"}:</strong> ${summary}</p>
      </div>
    </div>
  `;
}

export { composeResponse };
