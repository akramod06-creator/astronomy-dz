// Gamification and Quiz Engine
// Triggers small quizzes after reading about planets/scholars

export const createQuizEngine = () => {
  let score = parseInt(localStorage.getItem('astro_score') || '0');
  
  const quizzes = [
    { q: "أي كوكب يشتهر بحلقاته العظيمة؟", opts: ["زحل", "المريخ", "الأرض", "المشتري"], ans: 0 },
    { q: "من هو أول من بنى مرصداً فلكياً في التاريخ الإسلامي؟", opts: ["البتاني", "الخوارزمي", "الخليفة المأمون", "البيروني"], ans: 2 },
    { q: "ما هو الكوكب الأقرب للشمس؟", opts: ["الزهرة", "عطارد", "بلوتو", "المشتري"], ans: 1 }
  ];

  const renderQuiz = (containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Pick random quiz
    const quiz = quizzes[Math.floor(Math.random() * quizzes.length)];
    
    let html = `
      <div class="quiz-box" style="border:1px solid #7ecbff; padding:15px; border-radius:10px; margin-top:20px;">
        <h4 style="color:#eaf4ff;">تحدي المستكشف 🚀</h4>
        <p style="margin-top:10px;">${quiz.q}</p>
        <div style="display:flex; gap:10px; margin-top:15px; flex-wrap:wrap;">
    `;
    
    quiz.opts.forEach((opt, idx) => {
      html += `<button class="quiz-btn" data-idx="${idx}" style="background:#0a2448; color:#fff; padding:8px 15px; border:1px solid #7ecbff; border-radius:5px; cursor:pointer;">${opt}</button>`;
    });

    html += `</div><p class="quiz-result" style="margin-top:10px; font-weight:bold;"></p></div>`;
    container.innerHTML = html;

    container.querySelectorAll('.quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const selected = parseInt(e.target.getAttribute('data-idx'));
        const resultP = container.querySelector('.quiz-result');
        if (selected === quiz.ans) {
          score += 10;
          localStorage.setItem('astro_score', score);
          resultP.style.color = '#37d8a3';
          resultP.textContent = `إجابة صحيحة! نقاطك الآن: ${score}`;
        } else {
          resultP.style.color = '#ff7c74';
          resultP.textContent = "إجابة خاطئة، حاول مرة أخرى.";
        }
      });
    });
  };

  const getScore = () => score;

  return { renderQuiz, getScore };
};
