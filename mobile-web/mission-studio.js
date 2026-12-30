(() => {
  const $ = (id) => document.getElementById(id);
  const cap = window.ADZCapability?.classifyDevice?.() || { dprCap: 1.5, targetFps: 0 };
  const DPR = Math.min(window.devicePixelRatio || 1, cap.dprCap || 1.6);

  // Sync Passport Pill
  function refreshPassportPill() {
    const el = $("studioPassportPill");
    if (!el || !window.ADZPassport) return;
    const st = window.ADZPassport.load();
    const rk = window.ADZPassport.getRank(st.xp);
    el.textContent = `${rk.current.badge} ${st.xp} XP`;
  }
  refreshPassportPill();

  // Tabs
  let activePane = "missionPane";
  document.querySelectorAll(".studio-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePane = btn.dataset.pane || "missionPane";
      document.querySelectorAll(".studio-tab").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".pane").forEach((p) => { p.hidden = p.id !== activePane; });
      if (activePane === "telescopePane") drawTelescopeView();
      if (activePane === "opsPane") refreshLiveOps();
    });
  });

  // =========================================================================
  // 1. ORBITAL MISSION DESIGNER (Hohmann Transfer Physics)
  // =========================================================================
  const TARGETS = {
    moon: { ar: "القمر (مدار أرضي مرتفع)", rAu: 0.48, periodDays: 27.32, idealDvKmS: 3.12, color: "#dce2eb", idealPhaseDeg: 40.0 },
    mercury: { ar: "عطارد", rAu: 0.387, periodDays: 87.97, idealDvKmS: 7.53, color: "#b6b1a8", idealPhaseDeg: -251.0 },
    venus: { ar: "الزهرة", rAu: 0.723, periodDays: 224.70, idealDvKmS: 2.50, color: "#ffd88a", idealPhaseDeg: -54.1 },
    mars: { ar: "المريخ", rAu: 1.524, periodDays: 686.98, idealDvKmS: 2.94, color: "#ff7f5c", idealPhaseDeg: 44.3 },
    jupiter: { ar: "المشتري", rAu: 5.204, periodDays: 4332.59, idealDvKmS: 8.79, color: "#f6bd78", idealPhaseDeg: 97.2 },
    saturn: { ar: "زحل", rAu: 9.537, periodDays: 10759.22, idealDvKmS: 10.29, color: "#f5dfac", idealPhaseDeg: 106.0 }
  };

  const mState = {
    target: "mars",
    phaseDeg: 44,
    dvBoost: 1.0,
    launched: false,
    progress: 0,
    shipPos: null,
    missionCompleted: false
  };

  function computeHohmannSummary(targetKey, dvScale) {
    const t = TARGETS[targetKey] || TARGETS.mars;
    const r1 = 1.0;
    const r2 = t.rAu * dvScale;
    const aTrans = 0.5 * (r1 + Math.max(0.35, r2));
    // Transfer half-period (Kepler's 3rd Law: T_years = a^(3/2))
    const transferDays = 0.5 * Math.pow(aTrans, 1.5) * 365.25;
    const userDv = t.idealDvKmS * dvScale;
    return { t, aTrans, r2, transferDays, userDv };
  }

  function syncMissionLabels() {
    const sum = computeHohmannSummary(mState.target, mState.dvBoost);
    $("phaseAngleVal").textContent = `${mState.phaseDeg}°`;
    $("deltaVVal").textContent = `${mState.dvBoost.toFixed(2)}x`;
    $("mReqDv").textContent = `${sum.t.idealDvKmS.toFixed(2)} كم/ث`;
    $("mUserDv").textContent = `${sum.userDv.toFixed(2)} كم/ث`;
    $("mTransferDays").textContent = `${Math.round(sum.transferDays)} يوماً`;
    $("mIdealPhase").textContent = `${sum.t.idealPhaseDeg}°`;
  }

  function launchMission() {
    mState.launched = true;
    mState.progress = 0;
    mState.missionCompleted = false;
    $("missionResultBox").textContent = "🚀 انطلقت المركبة في المدار الانتقالي! راقب الالتقاء...";
  }

  $("missionTargetSelect")?.addEventListener("change", (e) => {
    mState.target = e.target.value;
    mState.launched = false;
    syncMissionLabels();
  });
  $("phaseAngleSlider")?.addEventListener("input", (e) => {
    mState.phaseDeg = Number(e.target.value);
    syncMissionLabels();
  });
  $("deltaVSlider")?.addEventListener("input", (e) => {
    mState.dvBoost = Number(e.target.value);
    syncMissionLabels();
  });
  $("idealWindowBtn")?.addEventListener("click", () => {
    const ideal = TARGETS[mState.target]?.idealPhaseDeg || 44;
    mState.phaseDeg = Math.round(ideal);
    mState.dvBoost = 1.0;
    $("phaseAngleSlider").value = String(mState.phaseDeg);
    $("deltaVSlider").value = "1.00";
    syncMissionLabels();
  });
  $("launchMissionBtn")?.addEventListener("click", launchMission);

  const mCanvas = $("missionCanvas");
  const mCtx = mCanvas?.getContext("2d");
  let missionVisible = true;
  if (window.ADZCapability?.observeCanvasVisibility && mCanvas) {
    window.ADZCapability.observeCanvasVisibility(mCanvas, (vis) => { missionVisible = vis; });
  }

  function resizeStage(canvas) {
    if (!canvas) return { w: 1, h: 1 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * DPR));
    const h = Math.max(1, Math.round(rect.height * DPR));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h };
  }

  function drawMissionLoop(ts) {
    if (!document.hidden && missionVisible && activePane === "missionPane" && mCtx) {
      const { w, h } = resizeStage(mCanvas);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const t = TARGETS[mState.target] || TARGETS.mars;
      const maxAu = Math.max(1.8, t.rAu * 1.25);
      const pxPerAu = (Math.min(w, h) * 0.43) / maxAu;

      mCtx.fillStyle = "#030712";
      mCtx.fillRect(0, 0, w, h);

      // Sun
      mCtx.fillStyle = "#ffd966";
      mCtx.beginPath();
      mCtx.arc(cx, cy, Math.max(6, 10 * DPR), 0, Math.PI * 2);
      mCtx.fill();

      // Earth orbit (1 AU)
      mCtx.strokeStyle = "rgba(88, 175, 255, 0.45)";
      mCtx.lineWidth = 1.4 * DPR;
      mCtx.beginPath();
      mCtx.arc(cx, cy, 1.0 * pxPerAu, 0, Math.PI * 2);
      mCtx.stroke();

      // Target orbit
      mCtx.strokeStyle = `${t.color}66`;
      mCtx.beginPath();
      mCtx.arc(cx, cy, t.rAu * pxPerAu, 0, Math.PI * 2);
      mCtx.stroke();

      const sum = computeHohmannSummary(mState.target, mState.dvBoost);
      const r1 = 1.0;
      const r2 = sum.r2;
      const a = 0.5 * (r1 + r2);
      const e = Math.abs(r2 - r1) / Math.max(0.01, r1 + r2);
      const cFocus = a * e;
      const b = a * Math.sqrt(Math.max(0.01, 1 - e * e));
      const sign = r2 >= r1 ? -1 : 1;

      // Transfer ellipse preview
      mCtx.save();
      mCtx.setLineDash([5 * DPR, 5 * DPR]);
      mCtx.strokeStyle = "rgba(110, 240, 200, 0.55)";
      mCtx.beginPath();
      mCtx.ellipse(cx + sign * cFocus * pxPerAu, cy, a * pxPerAu, b * pxPerAu, 0, 0, Math.PI * 2);
      mCtx.stroke();
      mCtx.restore();

      const simElapsedDays = mState.launched ? mState.progress * sum.transferDays : 0;
      const earthAng = (simElapsedDays / 365.25) * Math.PI * 2;
      const targetStartRad = (mState.phaseDeg * Math.PI) / 180;
      const targetAng = targetStartRad + (simElapsedDays / t.periodDays) * Math.PI * 2;

      const ex = cx + Math.cos(earthAng) * r1 * pxPerAu;
      const ey = cy - Math.sin(earthAng) * r1 * pxPerAu;
      const tx = cx + Math.cos(targetAng) * t.rAu * pxPerAu;
      const ty = cy - Math.sin(targetAng) * t.rAu * pxPerAu;

      // Draw Earth
      mCtx.fillStyle = "#4fa8ff";
      mCtx.beginPath();
      mCtx.arc(ex, ey, 6 * DPR, 0, Math.PI * 2);
      mCtx.fill();

      // Draw Target
      mCtx.fillStyle = t.color;
      mCtx.beginPath();
      mCtx.arc(tx, ty, (mState.target === "jupiter" ? 9 : 6) * DPR, 0, Math.PI * 2);
      mCtx.fill();

      if (mState.launched) {
        mState.progress = Math.min(1, mState.progress + 0.0085);
        const theta = mState.progress * Math.PI;
        const ellAngle = r2 >= r1 ? theta : Math.PI - theta;
        const sx = cx + (sign * cFocus + a * Math.cos(ellAngle)) * pxPerAu;
        const sy = cy - b * Math.sin(ellAngle) * pxPerAu;

        mCtx.fillStyle = "#ffffff";
        mCtx.beginPath();
        mCtx.arc(sx, sy, 4.5 * DPR, 0, Math.PI * 2);
        mCtx.fill();

        if (mState.progress >= 1 && !mState.missionCompleted) {
          mState.missionCompleted = true;
          const phaseErr = Math.abs((((mState.phaseDeg - t.idealPhaseDeg + 540) % 360) - 180));
          const dvErr = Math.abs(mState.dvBoost - 1.0);
          if (phaseErr <= 14 && dvErr <= 0.12) {
            $("missionResultBox").innerHTML = `✅ <strong>التحام مداري ناجح مع ${t.ar}! (+35 XP)</strong><br>وصلت المركبة عند الأوج المداري تماماً بالتزامن مع وصول الكوكب!`;
            try {
              window.ADZPassport?.recordMission?.(`mission_hohmann_${mState.target}`, 35);
              refreshPassportPill();
            } catch { /* ignore */ }
          } else {
            $("missionResultBox").innerHTML = `⚠️ <strong>فقدت المركبة نقطة الالتقاء</strong> (خطأ الزاوية: ${phaseErr.toFixed(1)}° • خطأ Δv: ${(dvErr * 100).toFixed(0)}%). جرّب الزاوية المثالية ${t.idealPhaseDeg}° وΔv 1.00x!`;
          }
        }
      }
    }
    requestAnimationFrame(drawMissionLoop);
  }
  syncMissionLabels();
  requestAnimationFrame(drawMissionLoop);

  // =========================================================================
  // 2. VIRTUAL TELESCOPE EYEPIECE & BORTLE SIMULATOR
  // =========================================================================
  const BORTLE_LABELS = [
    "", "1 (صحراء مظلمة مثالية)", "2 (سماء مظلمة ممتازة)", "3 (ريف مظلم)",
    "4 (أطراف ريفية)", "5 (ضواحي متوسطة)", "6 (ضواحي مضيئة)",
    "7 (انتقال حضري)", "8 (سماء مدينة)", "9 (وسط مدينة شديد الإضاءة)"
  ];

  const tCanvas = $("telescopeCanvas");
  const tCtx = tCanvas?.getContext("2d");

  function drawTelescopeView() {
    if (!tCtx) return;
    const { w, h } = resizeStage(tCanvas);
    const target = $("scopeTargetSelect").value;
    const apertureMm = Number($("apSlider").value);
    const focalMm = Number($("flScopeSlider").value);
    const eyepieceMm = Number($("epSlider").value);
    const bortle = Number($("bortleSlider").value);

    const mag = focalMm / eyepieceMm;
    const maxUsefulMag = apertureMm * 2;
    const rayleighArcsec = 138 / apertureMm;
    const exitPupilMm = apertureMm / mag;

    $("apVal").textContent = `${apertureMm} مم`;
    $("flScopeVal").textContent = `${focalMm} مم`;
    $("epVal").textContent = `${eyepieceMm} مم`;
    $("bortleVal").textContent = BORTLE_LABELS[bortle] || String(bortle);

    $("scMag").textContent = `${Math.round(mag)}x`;
    $("scMaxMag").textContent = `${maxUsefulMag}x`;
    $("scRes").textContent = `${rayleighArcsec.toFixed(2)}"`;
    $("scPupil").textContent = `${exitPupilMm.toFixed(1)} مم`;

    const overMagPenalty = mag > maxUsefulMag ? Math.min(0.65, (mag - maxUsefulMag) / maxUsefulMag) : 0;
    const lightPollutionFog = (bortle - 1) / 8;
    const seeingJitter = Math.sin(performance.now() * 0.008) * (0.4 + overMagPenalty * 2.1);

    tCtx.fillStyle = "#010308";
    tCtx.fillRect(0, 0, w, h);

    const cx = w * 0.5 + seeingJitter * DPR;
    const cy = h * 0.5 - seeingJitter * 0.6 * DPR;
    const epR = Math.min(w, h) * 0.44;

    tCtx.save();
    tCtx.beginPath();
    tCtx.arc(cx, cy, epR, 0, Math.PI * 2);
    tCtx.clip();

    // Eyepiece sky background scaled by Bortle light pollution
    const skyR = Math.round(6 + lightPollutionFog * 38);
    const skyG = Math.round(10 + lightPollutionFog * 36);
    const skyB = Math.round(22 + lightPollutionFog * 44);
    tCtx.fillStyle = `rgb(${skyR},${skyG},${skyB})`;
    tCtx.fillRect(cx - epR, cy - epR, epR * 2, epR * 2);

    // Subtle background field stars
    const starVis = Math.max(0.15, 1 - lightPollutionFog * 0.72);
    for (let i = 0; i < 42; i += 1) {
      const a = i * 2.39996;
      const dist = Math.sqrt((i + 0.5) / 42) * epR * 0.94;
      tCtx.fillStyle = `rgba(220,238,255,${starVis * (0.3 + (i % 4) * 0.18)})`;
      tCtx.beginPath();
      tCtx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, (1 + (i % 2) * 0.6) * DPR, 0, Math.PI * 2);
      tCtx.fill();
    }

    const sharpness = Math.max(0.35, (apertureMm / 250) * (1 - overMagPenalty));
    tCtx.filter = overMagPenalty > 0.1 ? `blur(${(overMagPenalty * 3.5).toFixed(1)}px)` : "none";

    const scaleBoost = Math.min(3.4, Math.max(0.28, mag / 90));
    if (target === "saturn") {
      const pr = 26 * DPR * scaleBoost;
      tCtx.strokeStyle = `rgba(246, 224, 174, ${0.85 * sharpness + 0.12})`;
      tCtx.lineWidth = Math.max(2, pr * 0.28);
      tCtx.beginPath();
      tCtx.ellipse(cx, cy, pr * 2.25, pr * 0.62, -0.32, 0, Math.PI * 2);
      tCtx.stroke();
      tCtx.fillStyle = "#ebd09c";
      tCtx.beginPath();
      tCtx.arc(cx, cy, pr, 0, Math.PI * 2);
      tCtx.fill();
    } else if (target === "jupiter") {
      const pr = 34 * DPR * scaleBoost;
      const g = tCtx.createLinearGradient(cx, cy - pr, cx, cy + pr);
      g.addColorStop(0, "#d7c3a8");
      g.addColorStop(0.3, "#c47d50");
      g.addColorStop(0.5, "#f0dfc8");
      g.addColorStop(0.7, "#b66842");
      g.addColorStop(1, "#ccb79b");
      tCtx.fillStyle = g;
      tCtx.beginPath();
      tCtx.arc(cx, cy, pr, 0, Math.PI * 2);
      tCtx.fill();
      [-2.8, -1.6, 1.9, 3.2].forEach((offset) => {
        tCtx.fillStyle = "#fff1cf";
        tCtx.beginPath();
        tCtx.arc(cx + offset * pr * 0.9, cy - offset * pr * 0.18, 2.2 * DPR, 0, Math.PI * 2);
        tCtx.fill();
      });
    } else if (target === "mars") {
      const pr = 24 * DPR * scaleBoost;
      tCtx.fillStyle = "#d9693d";
      tCtx.beginPath();
      tCtx.arc(cx, cy, pr, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.fillStyle = "rgba(255,255,255,0.85)";
      tCtx.beginPath();
      tCtx.arc(cx, cy - pr * 0.82, pr * 0.24, 0, Math.PI * 2);
      tCtx.fill();
    } else if (target === "moon") {
      const pr = 64 * DPR * scaleBoost;
      tCtx.fillStyle = "#d4d8df";
      tCtx.beginPath();
      tCtx.arc(cx, cy, pr, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.fillStyle = "rgba(95,105,120,0.45)";
      [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.18], [-0.1, 0.35, 0.14]].forEach(([ox, oy, cr]) => {
        tCtx.beginPath();
        tCtx.arc(cx + ox * pr, cy + oy * pr, cr * pr, 0, Math.PI * 2);
        tCtx.fill();
      });
    } else {
      // Deep sky (M31 or M42) — strongly affected by Bortle light pollution & Aperture
      const contrast = Math.max(0.08, (1 - lightPollutionFog * 0.84) * Math.min(1.2, apertureMm / 150));
      const dsoR = 52 * DPR * Math.min(2.2, scaleBoost);
      const rad = tCtx.createRadialGradient(cx, cy, 0, cx, cy, dsoR);
      if (target === "m31") {
        rad.addColorStop(0, `rgba(255,244,218,${contrast})`);
        rad.addColorStop(0.45, `rgba(175,205,245,${contrast * 0.45})`);
      } else {
        rad.addColorStop(0, `rgba(145,235,215,${contrast})`);
        rad.addColorStop(0.5, `rgba(215,135,195,${contrast * 0.42})`);
      }
      rad.addColorStop(1, "rgba(0,0,0,0)");
      tCtx.fillStyle = rad;
      tCtx.beginPath();
      tCtx.ellipse(cx, cy, dsoR * 1.4, dsoR * (target === "m31" ? 0.55 : 0.9), -0.4, 0, Math.PI * 2);
      tCtx.fill();
    }

    tCtx.filter = "none";
    tCtx.restore();

    // Eyepiece barrel ring
    tCtx.strokeStyle = "rgba(212, 175, 55, 0.45)";
    tCtx.lineWidth = 3 * DPR;
    tCtx.beginPath();
    tCtx.arc(cx, cy, epR, 0, Math.PI * 2);
    tCtx.stroke();

    $("scopeTipBox").textContent = mag > maxUsefulMag
      ? `⚠️ تجاوزت حد التكبير العملي للتلسكوب (${maxUsefulMag}x): تصبح الصورة باهتة ومضببة! استعمل عدسة أطول (مثلاً ${Math.ceil(focalMm / maxUsefulMag)} مم).`
      : (bortle >= 7 && (target === "m31" || target === "m42")
        ? `💡 التلوث الضوئي (Bortle ${bortle}) يطمس السدم والمجرات؛ جرّب سماء ريفية أو رصد الكواكب والقمر!`
        : `✓ إعداد بصري متوازن: التكبير ${Math.round(mag)}x وبؤبؤ خارجي ${exitPupilMm.toFixed(1)} مم.`);
  }

  ["scopeTargetSelect", "apSlider", "flScopeSlider", "epSlider", "bortleSlider"].forEach((id) => {
    $(id)?.addEventListener("input", drawTelescopeView);
    $(id)?.addEventListener("change", drawTelescopeView);
  });

  // =========================================================================
  // 3. LIVE SPACE OPERATIONS
  // =========================================================================
  function refreshLiveOps() {
    // Dynamic Voyager 1 kinematics (~169.5 AU on 2026-01-01, receding ~3.58 AU/year at ~17 km/s)
    const voyagerEl = $("opsVoyagerDetail");
    if (voyagerEl) {
      const yearsSince2026 = (Date.now() - Date.UTC(2026, 0, 1)) / (365.25 * 86400000);
      const vAu = 169.5 + yearsSince2026 * 3.58;
      const vKmB = (vAu * 149.59787) / 1000;
      const oneWayHours = (vAu * 499.0) / 3600;
      voyagerEl.textContent = `المسافة الحالية: ~${vAu.toFixed(2)} وحدة فلكية (~${vKmB.toFixed(2)} مليار كم) • زمن ذهاب إشارة الضوء: ~${oneWayHours.toFixed(2)} ساعة!`;
    }
    if (!window.ADZLiveTelemetry) return;
    window.ADZLiveTelemetry.fetchLive().then((live) => {
      $("opsIssDetail").textContent = live.iss
        ? `خط العرض: ${live.iss.lat.toFixed(2)}° • خط الطول: ${live.iss.lon.toFixed(2)}° • الارتفاع: ${live.iss.altitudeKm} كم • السرعة: ${live.iss.velocityKmh.toLocaleString("en-US")} كم/س (${live.iss.visibility}).`
        : "وضع غير متصل — يتطلب اتصال إنترنت لمزامنة موقع ISS الحي.";
      $("opsKpDetail").textContent = live.spaceWeather
        ? `مؤشر الاضطراب Kp: ${live.spaceWeather.kp} (${live.spaceWeather.gScale}) • نشاط الشفق المقدر: ${Math.round(live.spaceWeather.auroraLevel * 100)}%.`
        : "بانتظار الاتصال بخدمة طقس الفضاء NOAA.";
      if (live.neoCloseApproaches?.length) {
        $("opsNeoDetail").innerHTML = live.neoCloseApproaches.map((a) =>
          `<div>☄️ <b>${a.name}</b> — ${a.approachTime} (${a.distLunar} LD • ${a.velKmS} كم/ث)</div>`
        ).join("");
      } else {
        $("opsNeoDetail").textContent = "كويكبات CNEOS: متاحة عند الاتصال أو عبر Vercel API.";
      }
    }).catch(() => {});
  }
})();
