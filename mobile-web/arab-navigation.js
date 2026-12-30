(() => {
  const $ = (id) => document.getElementById(id);
  const cap = window.ADZCapability?.classifyDevice?.() || { dprCap: 1.5 };
  const DPR = Math.min(window.devicePixelRatio || 1, cap.dprCap || 1.6);

  const canvas = $("desertSkyCanvas");
  const ctx = canvas?.getContext("2d");
  const slider = $("compassSlider");
  const feedback = $("navFeedback");

  const DESERT_STARS = [
    { name: "نجم القطب (الجدي)", az: 0, alt: 36.7, r: 5.5, color: "#fff3b8", isPolaris: true },
    { name: "ظهر الدب الأكبر (Dubhe)", az: 16, alt: 52, r: 4.2, color: "#ffd89e" },
    { name: "المراق (Merak)", az: 24, alt: 46, r: 3.8, color: "#d8ebff" },
    { name: "الفخذ", az: 31, alt: 49, r: 3.3, color: "#d8ebff" },
    { name: "الجون", az: 39, alt: 57, r: 4.0, color: "#eef6ff" },
    { name: "المئزر", az: 45, alt: 61, r: 3.8, color: "#eef6ff" },
    { name: "القائد", az: 53, alt: 64, r: 4.0, color: "#cfe2ff" },
    { name: "ذات الكرسي (الكف الخضيب)", az: 332, alt: 50, r: 4.0, color: "#ffebc2" },
    { name: "سهيل (جنوباً)", az: 180, alt: 12, r: 5.2, color: "#fff1d0" }
  ];

  let viewAz = 180;

  function drawSky() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * DPR));
    const h = Math.max(1, Math.round(rect.height * DPR));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#020816");
    grad.addColorStop(0.75, "#07142b");
    grad.addColorStop(1, "#1b140d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#0e0b08";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.85);
    ctx.quadraticCurveTo(w * 0.25, h * 0.78, w * 0.55, h * 0.84);
    ctx.quadraticCurveTo(w * 0.82, h * 0.89, w, h * 0.81);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    const cx = w * 0.5;
    const reticleY = h * 0.52;
    ctx.strokeStyle = "rgba(243, 198, 105, 0.7)";
    ctx.lineWidth = 1.6 * DPR;
    ctx.beginPath();
    ctx.arc(cx, reticleY, 16 * DPR, 0, Math.PI * 2);
    ctx.stroke();

    const projectStar = (azDeg, altDeg) => {
      const diff = ((azDeg - viewAz + 540) % 360) - 180;
      if (Math.abs(diff) > 78) return null;
      const x = cx + (diff / 70) * (w * 0.48);
      const y = h * 0.84 - (altDeg / 85) * (h * 0.76);
      return { x, y };
    };

    const merak = projectStar(24, 46);
    const dubhe = projectStar(16, 52);
    const polaris = projectStar(0, 36.7);
    if (merak && dubhe && polaris) {
      ctx.save();
      ctx.setLineDash([4 * DPR, 4 * DPR]);
      ctx.strokeStyle = "rgba(110, 225, 255, 0.55)";
      ctx.beginPath();
      ctx.moveTo(merak.x, merak.y);
      ctx.lineTo(dubhe.x, dubhe.y);
      ctx.lineTo(polaris.x, polaris.y);
      ctx.stroke();
      ctx.restore();
    }

    DESERT_STARS.forEach((st) => {
      const p = projectStar(st.az, st.alt);
      if (!p) return;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, st.r * DPR, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `${Math.round(12 * DPR)}px Cairo, sans-serif`;
      ctx.fillStyle = st.isPolaris ? "#ffe292" : "#cde3ff";
      ctx.fillText(st.name, p.x + 8 * DPR, p.y - 6 * DPR);
    });
  }

  // Direct touch/mouse pan over canvas
  if (canvas) {
    let dragging = false;
    let lastX = 0;
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      viewAz = ((Math.round(viewAz - dx * 0.45) % 360) + 360) % 360;
      if (slider) slider.value = String(viewAz);
      $("compassDegLabel").textContent = `${viewAz}°`;
      drawSky();
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  slider?.addEventListener("input", () => {
    viewAz = Number(slider.value) || 0;
    $("compassDegLabel").textContent = `${viewAz}°`;
    drawSky();
  });

  $("lockNorthBtn")?.addEventListener("click", () => {
    const err = Math.min(viewAz, 360 - viewAz);
    if (err <= 10) {
      feedback.innerHTML = "✅ <strong>أحسنت! (+30 XP)</strong> — اهتديت بنجمي «الدليلين» إلى نجم القطب وحددت الشمال الحقيقي بدقة!";
      try {
        window.ADZPassport?.recordMission?.("arab_nav_polaris", 30);
        renderTracks();
      } catch { /* ignore */ }
    } else {
      feedback.innerHTML = `🧭 خطأ التوجيه ${err}° — اسحب السماء للبحث عن كوكبة بنات نعش (الدب الأكبر) واتبع خط المراق ← ظهر الدب نحو نجم القطب (عند ~0°).`;
    }
  });

  function computeQiblaDeg(latDeg, lonDeg) {
    const toRad = Math.PI / 180;
    const phi1 = latDeg * toRad;
    const lam1 = lonDeg * toRad;
    const phi2 = 21.4225 * toRad;
    const lam2 = 39.8262 * toRad;
    const dLon = lam2 - lam1;
    const y = Math.sin(dLon) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    return (((Math.atan2(y, x) * 180) / Math.PI) % 360 + 360) % 360;
  }

  $("findQiblaHintBtn")?.addEventListener("click", () => {
    const city = window.ADZSettings?.getCityCoords?.() || { lat: 36.7538, lon: 3.0588, ar: "الجزائر" };
    const qDeg = Math.round(computeQiblaDeg(city.lat, city.lon));
    const dirWord = window.ADZAstroCore?.compassDirAr?.(qDeg) || "شرق/جنوب شرق";
    feedback.innerHTML = `🕌 اتجاه القبلة الدقيق من <b>${city.ar || city.en}</b> (${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°): <b>${qDeg}°</b> من الشمال الجغرافي (${dirWord}).`;
  });

  // All 28 Authentic Arabic Lunar Mansions (منازل القمر الـ 28)
  const MANSIONS = [
    { name: "1. الشرطان", season: "الربيع (16 أبريل)", sign: "قرنا الحمل", use: "أول منازل الربيع؛ يتساوى فيها وقت الزراعة والاعتدال." },
    { name: "2. البطين", season: "الربيع (29 أبريل)", sign: "ثلاثة نجوم خفية في بطن الحمل", use: "يشتد فيه الحر التدريجي وتنضج سنابل القمح المبكرة." },
    { name: "3. الثريا", season: "الربيع / الصيف (12 مايو)", sign: "عنقدة من 7 نجوم لامعة في الثور", use: "من أشهر علامات المواسم والزراعة والملاحة العربية قديماً وحديثاً." },
    { name: "4. الدبران", season: "أواخر الربيع (25 مايو)", sign: "نجم أحمر ساطع يتبع الثريا", use: "يُعرف بالتويبع لدورانه خلف الثريا ويدل على اشتداد الحرارة." },
    { name: "5. الهقعة", season: "الصيف (7 يونيو)", sign: "ثلاثة نجوم صغيرة فوق منكب الجبار", use: "دخول الصيف الفعلي وبداية رياح السموم." },
    { name: "6. الهنعة", season: "الصيف (20 يونيو)", sign: "نجمتان في مجرة التوأمين", use: "الانقلاب الصيفي وأطول نهار في السنة شمالاً." },
    { name: "7. الذراع", season: "الصيف (3 يوليو)", sign: "رأس التوأم المقدم والمؤخر (كاستور وبولكس)", use: "ذروة القيظ ومرجع صيفي للملاحين في بحر العرب." },
    { name: "8. النثرة", season: "الصيف (16 يوليو)", sign: "لطخة سحابية (عنقود M44 في السرطان)", use: "أشد أيام القيظ المعروفة عند العرب بجمرة القيظ." },
    { name: "9. الطرفة", season: "الصيف (29 يوليو)", sign: "عينا برج الأسد", use: "تبشّر ببدء انكسار لهيب الليل واقتراب نسائم الفجر اللطيفة." },
    { name: "10. الجبهة", season: "الصيف (11 أغسطس)", sign: "أربعة نجوم في صدر الأسد (منها قلب الأسد)", use: "بداية تلطّف الأجواء ليلاً وبشرى قرب طلوع سهيل." },
    { name: "11. الزبرة (الخرتان)", season: "أواخر الصيف (24 أغسطس)", sign: "كتفا برج الأسد", use: "يتزامن مع طلوع سهيل اليماني وبداية برد الليل." },
    { name: "12. الصرفة", season: "أول الخريف (6 سبتمبر)", sign: "ذنب الأسد (Denebola)", use: "سميت الصرفة لانصراف الحر الشديد عند طلوعها فجراً." },
    { name: "13. العواء", season: "الخريف (19 سبتمبر)", sign: "خمسة نجوم في برج العذراء", use: "بداية الاعتدال الخريفي واعتدال الطقس في بلدان المتوسط." },
    { name: "14. السماك الأعزل", season: "الخريف (2 أكتوبر)", sign: "نجم ساطع أزرق-أبيض في العذراء (Spica)", use: "بداية موسم الأمطار الخريفية وبذر الحبوب." },
    { name: "15. الغفر", season: "الخريف (15 أكتوبر)", sign: "ثلاثة نجوم خفية بين العذراء والميزان", use: "دخول موسم الوسم وأمطار الإنبات." },
    { name: "16. الزبانا", season: "الخريف (28 أكتوبر)", sign: "كفتا الميزان", use: "انخفاض ملموس في الحرارة وهبوب الرياح الباردة." },
    { name: "17. الإكليل", season: "الخريف (10 نوفمبر)", sign: "رأس برج العقرب", use: "علامة دخول الشتاء المبكر واشتداد البرودة ليلاً." },
    { name: "18. القلب", season: "نهاية الخريف (23 نوفمبر)", sign: "قلب العقرب الأحمر (Antares)", use: "واضح الصيف مساءً وطالع الفجر مع اشتداد برد الشتاء." },
    { name: "19. الشولة", season: "الشتاء (6 ديسمبر)", sign: "نجمتان في ذيل العقرب", use: "بداية المربعانية والشتاء الحقيقي في العالم العربي." },
    { name: "20. النعائم", season: "الشتاء (19 ديسمبر)", sign: "ثمانية نجوم في برج القوس", use: "تزامن مع الانقلاب الشتوي وأطول ليلة في السنة." },
    { name: "21. البلدة", season: "الشتاء (1 يناير)", sign: "رقعة هادئة شرق القوس", use: "أبرد فترات السنة والموجات الشتوية الباردة." },
    { name: "22. سعد الذابح", season: "الشتاء (14 يناير)", sign: "نجمتان في رأس الجدي", use: "مطلع أول «السعود» الأربعة في الموروث العربي." },
    { name: "23. سعد بلع", season: "الشتاء (27 يناير)", sign: "نجوم في كوكبة الدلو", use: "أمطار شتوية غزيرة وتفتح أوراق الأشجار." },
    { name: "24. سعد السعود", season: "أواخر الشتاء (9 فبراير)", sign: "نجم ساطع في الدلو", use: "انكسار قسوة البرد ودخول دفء النهار («سعد السعود يذوب فيه كل جلمود»)." },
    { name: "25. سعد الأخبية", season: "أول الربيع (22 فبراير)", sign: "أربعة نجوم كالخيمة في الدلو", use: "بشائر الدفء وخروج الزرع والنبات." },
    { name: "26. الفرغ المقدم", season: "أوائل الربيع (7 مارس)", sign: "الضلع الغربي لمربع الفرس الأعظم", use: "علامة اقتراب الاعتدال الربيعي والأمطار الربيعية." },
    { name: "27. الفرغ المؤخر", season: "الربيع (20 مارس)", sign: "الضلع الشرقي للفرس الأعظم", use: "الاعتدال الربيعي وتساوي الليل والنهار." },
    { name: "28. الرشا (بطن الحوت)", season: "الربيع (2 أبريل)", sign: "في كوكبة المرأة المسلسلة والحوت", use: "خاتمة المنازل الـ 28 وتقود لدورة الربيع الجديدة." }
  ];

  function renderMansion(idx) {
    const m = MANSIONS[idx] || MANSIONS[0];
    $("mansionNameLabel").textContent = m.name;
    $("mansionCard").innerHTML = `
      <div><b>الموسم وتاريخ الطلوع فجراً:</b> ${m.season}</div>
      <div><b>الموقع الفلكي:</b> ${m.sign}</div>
      <div><b>الدلالة التراثية والعملية:</b> ${m.use}</div>
    `;
  }
  $("mansionSlider")?.addEventListener("input", (e) => renderMansion(Number(e.target.value)));
  renderMansion(0);

  function renderTracks() {
    const passport = window.ADZPassport?.load?.() || { xp: 0, visitedWorlds: [], completedMissions: [], unlockedModules: [] };
    const rank = window.ADZPassport?.getRank?.(passport.xp) || { current: { badge: "🔭", title: "مبتدئ" } };
    $("passportOverallBadge").textContent = `${rank.current.badge} ${rank.current.title} • ${passport.xp} XP`;

    const tracks = [
      {
        title: "1️⃣ مسار مستكشف المجموعة الشمسية",
        desc: "زيارة 4 عوالم في المدار ثلاثي الأبعاد أو أطلس الكواكب.",
        pct: Math.min(100, Math.round(((passport.visitedWorlds.length) / 4) * 100)),
        link: "./orbit.html",
        cta: "افتح المدار 3D"
      },
      {
        title: "2️⃣ مسار الراصد السماوي الميداني",
        desc: "استكشاف القبة السماوية AR والملاحة بالنجوم.",
        pct: (passport.unlockedModules.includes("sky-explorer") ? 50 : 0) + (passport.completedMissions.includes("arab_nav_polaris") ? 50 : 0),
        link: "./space-explorer.html",
        cta: "افتح المرصد AR"
      },
      {
        title: "3️⃣ مسار الفيزياء الفلكية والمدارات",
        desc: "إنجاز تجارب مختبر الفيزياء وتصميم مدار هوهمان ناجح.",
        pct: Math.min(100, Math.round((passport.completedMissions.filter((m) => m.startsWith("lab:") || m.startsWith("mission_")).length / 3) * 100)),
        link: "./mission-studio.html",
        cta: "استوديو المهمات"
      },
      {
        title: "4️⃣ مسار التراث الفلكي والإعجاز",
        desc: "إتمام مهام علماء المسلمين (البيروني، الصوفي) والتدبر الكوني.",
        pct: Math.min(100, Math.round((passport.completedMissions.filter((m) => m.startsWith("scholar:") || m.startsWith("quran:")).length / 4) * 100)),
        link: "./scholars.html",
        cta: "مختبر العلماء"
      }
    ];

    $("tracksGrid").innerHTML = tracks.map((t) => `
      <div class="track-card">
        <strong>${t.title}</strong>
        <div style="font-size:12px;color:#b8d3f2;">${t.desc}</div>
        <div class="bar-bg"><div class="bar-fill" style="width:${t.pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span>الإنجاز: ${t.pct}%</span>
          <a href="${t.link}" style="color:#f3c669;text-decoration:none;font-weight:700;">${t.cta} ↗</a>
        </div>
      </div>
    `).join("");
  }

  renderTracks();
  drawSky();
  window.addEventListener("resize", drawSky);
})();
