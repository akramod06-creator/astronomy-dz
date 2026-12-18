(() => {
  // Real-Time Astronomical Events & Stargazing Calendar Engine for Astronomy DZ
  // Computes upcoming conjunctions, oppositions, greatest elongations, lunar phases,
  // supermoons, equinoxes/solstices, meteor showers (with live Moon interference),
  // and solar/lunar eclipses relative to the observer's time and coordinates.

  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const DAY_MS = 86400000;

  const METEOR_SHOWERS = [
    {
      id: "quadrantids",
      month: 0, day: 4, startDay: 1, endDay: 6,
      ar: "زخة شهب الرباعيات",
      en: "Quadrantids Meteor Shower",
      zhr: 110,
      raDeg: 230.1, decDeg: 48.5,
      parent: "2003 EH1",
      tipAr: "ذروة حادة وقصيرة؛ أفضل رصد قبل الفجر باتجاه الشمال الشرقي.",
      tipEn: "Sharp peak; best watched in pre-dawn hours looking northeast."
    },
    {
      id: "lyrids",
      month: 3, day: 22, startDay: 16, endDay: 25,
      ar: "زخة شهب القيثاريات",
      en: "Lyrids Meteor Shower",
      zhr: 18,
      raDeg: 271.4, decDeg: 33.6,
      parent: "C/1861 G1 Thatcher",
      tipAr: "شهب سريعة قد تترك ذيولاً مضيئة؛ الأفضل بعد منتصف الليل قرب نجم النسر الواقع.",
      tipEn: "Fast meteors with occasional bright trains; best after midnight near Vega."
    },
    {
      id: "eta-aquariids",
      month: 4, day: 6, startDay: 1, endDay: 12,
      ar: "زخة شهب إيتا الدلويات",
      en: "Eta Aquariids Meteor Shower",
      zhr: 50,
      raDeg: 338.0, decDeg: -1.0,
      parent: "1P/Halley",
      tipAr: "من بقايا مذنب هالي؛ راقب الأفق الشرقي قبل الفجر بساعتين.",
      tipEn: "Debris from Halley's Comet; look east in the 2 hours before dawn."
    },
    {
      id: "perseids",
      month: 7, day: 12, startDay: 8, endDay: 16,
      ar: "زخة شهب البرشاويات",
      en: "Perseids Meteor Shower",
      zhr: 100,
      raDeg: 48.0, decDeg: 58.0,
      parent: "109P/Swift-Tuttle",
      tipAr: "أشهر زخة صيفية غنية بالشهب اللامعة والملونة؛ بالعين المجردة في سماء مظلمة.",
      tipEn: "Rich summer shower with bright fireballs; naked-eye viewing in dark skies."
    },
    {
      id: "draconids",
      month: 9, day: 8, startDay: 6, endDay: 10,
      ar: "زخة شهب التنينيات",
      en: "Draconids Meteor Shower",
      zhr: 15,
      raDeg: 262.0, decDeg: 54.0,
      parent: "21P/Giacobini-Zinner",
      tipAr: "من الزخات النادرة التي تُرصد في المساء الباكر فور حلول الظلام.",
      tipEn: "Rare evening shower best viewed right after nightfall."
    },
    {
      id: "orionids",
      month: 9, day: 21, startDay: 17, endDay: 25,
      ar: "زخة شهب الجباريات",
      en: "Orionids Meteor Shower",
      zhr: 20,
      raDeg: 95.0, decDeg: 15.6,
      parent: "1P/Halley",
      tipAr: "شهب سريعة جداً من مخلفات مذنب هالي قرب كوكبة الجبار بعد منتصف الليل.",
      tipEn: "Very fast meteors from Halley's Comet near Orion after midnight."
    },
    {
      id: "leonids",
      month: 10, day: 17, startDay: 14, endDay: 20,
      ar: "زخة شهب الأسديات",
      en: "Leonids Meteor Shower",
      zhr: 15,
      raDeg: 152.0, decDeg: 22.0,
      parent: "55P/Tempel-Tuttle",
      tipAr: "شهب خاطفة السرعة (71 كم/ث) في ساعات الفجر.",
      tipEn: "Ultra-fast meteors (71 km/s) best viewed in pre-dawn hours."
    },
    {
      id: "geminids",
      month: 11, day: 14, startDay: 10, endDay: 16,
      ar: "زخة شهب التوأميات",
      en: "Geminids Meteor Shower",
      zhr: 120,
      raDeg: 112.0, decDeg: 32.5,
      parent: "3200 Phaethon",
      tipAr: "ملك زخات الشهب! شهب بطيئة ولامعة تبدأ من الساعة 21:00 وتبلغ الذروة فجراً.",
      tipEn: "King of meteor showers! Bright, steady meteors visible from 21:00 until dawn."
    },
    {
      id: "ursids",
      month: 11, day: 22, startDay: 19, endDay: 24,
      ar: "زخة شهب الدببيات",
      en: "Ursids Meteor Shower",
      zhr: 10,
      raDeg: 217.0, decDeg: 75.8,
      parent: "8P/Tuttle",
      tipAr: "زخة شتوية قرب نجم القطب؛ تحتاج صبراً وسماءً صافية بعيدة عن أضواء المدن.",
      tipEn: "Winter shower near Polaris; best in clear rural skies."
    }
  ];

  // NASA GSFC verified Solar & Lunar Eclipses (2025 - 2029)
  const ECLIPSE_CATALOG = [
    {
      id: "tle-2025-03",
      iso: "2025-03-14T06:58:00Z",
      kind: "lunar_total",
      ar: "خسوف كلي للقمر (القمر الدموي)",
      en: "Total Lunar Eclipse (Blood Moon)",
      targetKey: "moon:moon",
      regionAr: "الأمريكتان وغرب أوروبا وغرب أفريقيا/المغرب العربي قبيل الفجر",
      regionEn: "Americas, Western Europe & NW Africa near dawn",
      tipAr: "لا يتطلب حماية للعين؛ راقب تحوّل لون القمر إلى النحاسي المحمر قرب الغروب القمري.",
      tipEn: "Safe for naked eye; watch the Moon turn coppery red before setting."
    },
    {
      id: "pse-2025-03",
      iso: "2025-03-29T10:47:00Z",
      kind: "solar_partial",
      ar: "كسوف جزئي للشمس",
      en: "Partial Solar Eclipse",
      targetKey: "sun:sun",
      regionAr: "أوروبا وشمال أفريقيا (مرئي جزئياً في شمال الجزائر والمغرب العربي)",
      regionEn: "Europe & North Africa (visible partially across Algeria)",
      tipAr: "تحذير: استخدم نظارات كسوف معتمدة ISO 12312-2 فقط ولا تنظر للشمس مباشرة.",
      tipEn: "Warning: Use certified ISO 12312-2 eclipse glasses only."
    },
    {
      id: "tle-2025-09",
      iso: "2025-09-07T18:11:00Z",
      kind: "lunar_total",
      ar: "خسوف كلي للقمر",
      en: "Total Lunar Eclipse",
      targetKey: "moon:moon",
      regionAr: "مرئي في العالم العربي والجزائر عند شروق القمر مساءً، وآسيا وأوروبا",
      regionEn: "Visible across Arab world, Algeria at moonrise, Europe & Asia",
      tipAr: "مشهد نادر للقمر وهو يشرق مخسوفاً بلون أحمر نحاسي في الأفق الشرقي.",
      tipEn: "Watch the eclipsed red Moon rising above the eastern horizon."
    },
    {
      id: "tle-2026-03",
      iso: "2026-03-03T11:33:00Z",
      kind: "lunar_total",
      ar: "خسوف كلي للقمر",
      en: "Total Lunar Eclipse",
      targetKey: "moon:moon",
      regionAr: "المحيط الهادئ والأمريكتان وشرق آسيا وأستراليا",
      regionEn: "Pacific, Americas, East Asia & Oceania",
      tipAr: "يمكنك محاكاته هنا في القبة السماوية باختيار موقع في غرب أمريكا أو شرق آسيا.",
      tipEn: "Simulate it in the sky dome by switching location to East Asia or Americas."
    },
    {
      id: "tse-2026-08",
      iso: "2026-08-12T17:46:00Z",
      kind: "solar_total",
      ar: "كسوف كلي للشمس (شمال المتوسط)",
      en: "Total Solar Eclipse (Atlantic / Spain)",
      targetKey: "sun:sun",
      regionAr: "كلي في إسبانيا وآيسلندا، وجزئي عميق جداً في الجزائر والمغرب العربي قبيل الغروب!",
      regionEn: "Total in Spain & Iceland; deep partial eclipse across Algeria before sunset!",
      tipAr: "حدث ضخم! في الجزائر سيكون كسوفاً جزئياً عميقاً قبيل الغروب — جهّز فلاتر شمسية معتمدة.",
      tipEn: "Major event! Deep partial eclipse before sunset in Algeria — use certified solar filters."
    },
    {
      id: "ple-2026-08",
      iso: "2026-08-28T04:12:00Z",
      kind: "lunar_partial",
      ar: "خسوف جزئي عميق للقمر",
      en: "Deep Partial Lunar Eclipse",
      targetKey: "moon:moon",
      regionAr: "مرئي في الجزائر والمغرب العربي وغرب أوروبا والأمريكتين قبل الفجر",
      regionEn: "Visible in Algeria, North Africa, Western Europe & Americas pre-dawn",
      tipAr: "يغطي ظل الأرض أكثر من 93% من قرص القمر قبيل الفجر!",
      tipEn: "Over 93% of the Moon enters Earth's umbra before dawn."
    },
    {
      id: "ase-2027-02",
      iso: "2027-02-06T16:00:00Z",
      kind: "solar_annular",
      ar: "كسوف حلقي للشمس",
      en: "Annular Solar Eclipse",
      targetKey: "sun:sun",
      regionAr: "أمريكا الجنوبية وغرب أفريقيا",
      regionEn: "South America & West Africa",
      tipAr: "حلقة نار شمسية؛ يتطلب نظارات حماية شمسية معتمدة.",
      tipEn: "Ring of fire eclipse; certified solar filter required."
    },
    {
      id: "tse-2027-08",
      iso: "2027-08-02T10:07:00Z",
      kind: "solar_total",
      ar: "كسوف القرن الكلي للشمس (يعبر شمال أفريقيا!)",
      en: "Great North Africa Total Solar Eclipse",
      targetKey: "sun:sun",
      regionAr: "مسار الكلية يعبر مضيق جبل طارق، شمال المغرب، شمال الجزائر، تونس، ليبيا، ومصر!",
      regionEn: "Totality crosses Morocco, Northern Algeria, Tunisia, Libya, and Egypt!",
      tipAr: "أطول كسوف كلي في القرن الـ21 فوق أراضي الجزائر والعالم العربي (حتى 6 دقائق ظلاماً نهارياً)!",
      tipEn: "Historic totality across Northern Algeria & Arab world (up to 6m 22s of totality)!"
    },
    {
      id: "tle-2028-12",
      iso: "2028-12-31T16:52:00Z",
      kind: "lunar_total",
      ar: "خسوف كلي للقمر ليلة رأس السنة",
      en: "New Year's Eve Total Lunar Eclipse",
      targetKey: "moon:moon",
      regionAr: "أوروبا وأفريقيا والعالم العربي وآسيا",
      regionEn: "Europe, Africa, Arab world & Asia",
      tipAr: "خسوف كلي مرئي بوضوح بالعين المجردة في سماء المساء.",
      tipEn: "Total lunar eclipse clearly visible in evening skies."
    }
  ];

  function angularSeparationRad(ra1, dec1, ra2, dec2) {
    const cosD = Math.sin(dec1) * Math.sin(dec2) + Math.cos(dec1) * Math.cos(dec2) * Math.cos(ra1 - ra2);
    return Math.acos(Math.max(-1, Math.min(1, cosD)));
  }

  function compassDirection(azDeg, lang) {
    const dirsAr = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
    const dirsEn = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const idx = Math.round(((azDeg % 360) + 360) % 360 / 45) % 8;
    return lang === "en" ? dirsEn[idx] : dirsAr[idx];
  }

  function findOptimalViewingTime(centerMs, key, ctx) {
    // Check if the event's peak happens during daylight; if so, find best dark-sky hour within +/- 12h
    const { jd, skySnapshot, raDec2AltAz, objByKey } = ctx;
    const peakHorSun = (() => {
      const s = skySnapshot(jd(centerMs));
      return raDec2AltAz(s.sun.ra, s.sun.dec, jd(centerMs)).alt * RAD;
    })();
    const peakObj = objByKey(key, jd(centerMs));
    const peakAlt = peakObj ? raDec2AltAz(peakObj.ra, peakObj.dec, jd(centerMs)).alt * RAD : -90;

    if (peakHorSun < -4 && peakAlt > 6) {
      return { viewMs: centerMs, viewAltDeg: peakAlt, viewAzDeg: raDec2AltAz(peakObj.ra, peakObj.dec, jd(centerMs)).az * RAD, isPeakVisible: true };
    }

    let bestMs = centerMs;
    let bestScore = -999;
    let bestAlt = peakAlt;
    let bestAz = 0;

    for (let h = -11; h <= 11; h += 1) {
      const t = centerMs + h * 3600000;
      const j = jd(t);
      const snap = skySnapshot(j);
      const sunAlt = raDec2AltAz(snap.sun.ra, snap.sun.dec, j).alt * RAD;
      const obj = objByKey(key, j, snap);
      if (!obj) continue;
      const hor = raDec2AltAz(obj.ra, obj.dec, j);
      const altDeg = hor.alt * RAD;
      const azDeg = hor.az * RAD;
      const darkBonus = sunAlt < -12 ? 40 : (sunAlt < -6 ? 25 : (sunAlt < 0 ? 10 : -50));
      const score = altDeg + darkBonus - Math.abs(h) * 0.4;
      if (altDeg > 3 && sunAlt < 0 && score > bestScore) {
        bestScore = score;
        bestMs = t;
        bestAlt = altDeg;
        bestAz = azDeg;
      }
    }

    return {
      viewMs: bestMs,
      viewAltDeg: bestAlt,
      viewAzDeg: bestAz,
      isPeakVisible: false,
      hasDarkWindow: bestScore > -100
    };
  }

  function computeEvents(baseMs, ctx, lang = "ar") {
    const { jd, skySnapshot, raDec2AltAz, objByKey, PLANETS } = ctx;
    const events = [];
    const scanStart = baseMs - DAY_MS; // Include events that peaked within last 24h (still active tonight)

    // 1. Meteor Showers (Current year and next year)
    const baseYear = new Date(baseMs).getFullYear();
    [baseYear, baseYear + 1].forEach((yr) => {
      METEOR_SHOWERS.forEach((sh) => {
        const peakMs = new Date(yr, sh.month, sh.day, 2, 0, 0, 0).getTime();
        if (peakMs < scanStart - 3 * DAY_MS || peakMs > baseMs + 370 * DAY_MS) return;

        const jPeak = jd(peakMs);
        const snap = skySnapshot(jPeak);
        const moonIllum = Math.round((snap.moon.illumination || 0) * 100);
        const moonNote = moonIllum < 25
          ? (lang === "en" ? `Dark sky (${moonIllum}% Moon) — ideal!` : `سماء مثالية (القمر ${moonIllum}%)!`)
          : moonIllum < 65
            ? (lang === "en" ? `Moderate moonlight (${moonIllum}% Moon)` : `إضاءة قمر متوسطة (${moonIllum}%)`)
            : (lang === "en" ? `Bright moonlight (${moonIllum}% Moon) reduces faint meteors` : `ضوء القمر (${moonIllum}%) قد يقلل الشهب الخافتة`);

        const radHor = raDec2AltAz(sh.raDeg * DEG, sh.decDeg * DEG, jPeak);
        const radAltDeg = radHor.alt * RAD;
        const radAzDeg = radHor.az * RAD;

        events.push({
          id: `${sh.id}-${yr}`,
          category: "meteor",
          timeMs: peakMs,
          viewMs: peakMs,
          activeWindowMs: [
            new Date(yr, sh.month, sh.startDay, 18, 0, 0).getTime(),
            new Date(yr, sh.month, sh.endDay, 6, 0, 0).getTime()
          ],
          icon: "☄️",
          arTitle: sh.ar,
          enTitle: sh.en,
          subtitleAr: `الذروة: ~${sh.zhr} شهاب/ساعة • ${moonNote}`,
          subtitleEn: `Peak: ~${sh.zhr} meteors/hr • ${moonNote}`,
          tipAr: sh.tipAr,
          tipEn: sh.tipEn,
          equipment: "naked_eye",
          targetKey: "",
          radiant: { ra: sh.raDeg * DEG, dec: sh.decDeg * DEG, ar: sh.ar, en: sh.en, zhr: sh.zhr },
          altDeg: radAltDeg,
          azDeg: radAzDeg,
          moonIllum
        });
      });
    });

    // 2. Solar & Lunar Eclipses (2025 - 2029)
    ECLIPSE_CATALOG.forEach((ec) => {
      const peakMs = Date.parse(ec.iso);
      if (peakMs < scanStart || peakMs > baseMs + 730 * DAY_MS) return;
      const view = findOptimalViewingTime(peakMs, ec.targetKey, ctx);
      events.push({
        id: ec.id,
        category: "eclipse",
        timeMs: peakMs,
        viewMs: peakMs,
        activeWindowMs: [peakMs - 2 * 3600000, peakMs + 2 * 3600000],
        icon: ec.kind.startsWith("solar") ? "🌑" : "🩸",
        arTitle: ec.ar,
        enTitle: ec.en,
        subtitleAr: ec.regionAr,
        subtitleEn: ec.regionEn,
        tipAr: ec.tipAr,
        tipEn: ec.tipEn,
        equipment: ec.kind.startsWith("solar") ? "solar_filter" : "naked_eye",
        targetKey: ec.targetKey,
        altDeg: view.viewAltDeg,
        azDeg: view.viewAzDeg
      });
    });

    // 3. Moon Phases (Full Moon / New Moon / Quarters + Supermoon check over 90 days)
    let prevPhaseAngle = null;
    const phaseTargets = [
      { angle: 0, id: "new", icon: "🌑", ar: "محاق القمر (أفضل ليالي السدم والمجرات)", en: "New Moon (Darkest Sky for Deep Sky)", tipAr: "القمر غائب طوال الليل — فرصة ذهبية لتصوير درب التبانة والسدم.", tipEn: "Moonless night — ideal for Milky Way & deep sky imaging." },
      { angle: 90, id: "fq", icon: "🌓", ar: "التربيع الأول للقمر", en: "First Quarter Moon", tipAr: "أفضل طور لتلسكوب الهواة: ظل الفوهات القمرية يظهر بوضوح مذهل في المساء.", tipEn: "Best phase for telescopes: sharp crater shadows along the terminator." },
      { angle: 180, id: "full", icon: "🌕", ar: "اكتمال البدر", en: "Full Moon", tipAr: "قرص القمر مضاء 100% طوال الليل؛ راقبه عند الشروق بحجم كبير ظاهرياً.", tipEn: "100% illuminated all night; impressive near moonrise." },
      { angle: 270, id: "lq", icon: "🌗", ar: "التربيع الأخير للقمر", en: "Last Quarter Moon", tipAr: "يرصد في النصف الثاني من الليل والفجر بتفاصيل واضحة على حافته المظلمة.", tipEn: "Visible after midnight through dawn with crisp crater shadows." }
    ];

    for (let h = 0; h <= 90 * 24; h += 6) {
      const t = scanStart + h * 3600000;
      const snap = skySnapshot(jd(t));
      const elongDeg = ((snap.moon.l - snap.sun.l) * RAD % 360 + 360) % 360;
      if (prevPhaseAngle !== null) {
        phaseTargets.forEach((pt) => {
          let crossed = false;
          if (pt.angle === 0) {
            crossed = prevPhaseAngle > 300 && elongDeg < 60;
          } else {
            crossed = prevPhaseAngle < pt.angle && elongDeg >= pt.angle;
          }
          if (crossed) {
            // Refine to ~30 min
            let exactT = t;
            const prevNorm = pt.angle === 0 && prevPhaseAngle > 300 ? prevPhaseAngle - 360 : prevPhaseAngle;
            const currNorm = pt.angle === 0 && elongDeg < 60 ? elongDeg : elongDeg;
            const frac = (pt.angle - prevNorm) / Math.max(0.01, currNorm - prevNorm);
            exactT = (t - 6 * 3600000) + Math.max(0, Math.min(1, frac)) * 6 * 3600000;

            const exactSnap = skySnapshot(jd(exactT));
            const isSuper = pt.id === "full" && exactSnap.moon.distKm < 362000;
            const isMicro = pt.id === "full" && exactSnap.moon.distKm > 403000;
            const view = findOptimalViewingTime(exactT, "moon:moon", ctx);

            let arTitle = pt.ar;
            let enTitle = pt.en;
            if (isSuper) {
              arTitle = "🌕 القمر العملاق (Supermoon)";
              enTitle = "🌕 Supermoon (Perigee Full Moon)";
            } else if (isMicro) {
              arTitle = "🌕 البدر الأصغر (Micromoon)";
              enTitle = "🌕 Micromoon (Apogee Full Moon)";
            }

            events.push({
              id: `phase-${pt.id}-${Math.round(exactT / DAY_MS)}`,
              category: "moon",
              timeMs: exactT,
              viewMs: view.viewMs,
              activeWindowMs: [exactT - 6 * 3600000, exactT + 6 * 3600000],
              icon: isSuper ? "🌕✨" : pt.icon,
              arTitle,
              enTitle,
              subtitleAr: `المسافة: ${Math.round(exactSnap.moon.distKm).toLocaleString("ar-DZ")} كم`,
              subtitleEn: `Distance: ${Math.round(exactSnap.moon.distKm).toLocaleString("en-US")} km`,
              tipAr: pt.tipAr,
              tipEn: pt.tipEn,
              equipment: pt.id === "fq" || pt.id === "lq" ? "binoculars" : "naked_eye",
              targetKey: "moon:moon",
              altDeg: view.viewAltDeg,
              azDeg: view.viewAzDeg
            });
          }
        });
      }
      prevPhaseAngle = elongDeg;
    }

    // 4. Planetary & Lunar Conjunctions (< 5.2 deg separation over 150 days)
    const pairDefs = [
      ["moon:moon", "planet:venus", 5.5],
      ["moon:moon", "planet:jupiter", 5.5],
      ["moon:moon", "planet:saturn", 5.5],
      ["moon:moon", "planet:mars", 5.5],
      ["planet:venus", "planet:jupiter", 4.5],
      ["planet:venus", "planet:saturn", 4.5],
      ["planet:venus", "planet:mars", 4.5],
      ["planet:mars", "planet:jupiter", 4.5],
      ["planet:mars", "planet:saturn", 4.5],
      ["planet:jupiter", "planet:saturn", 4.5]
    ];

    const stepH = 12;
    const totalSteps = Math.floor((150 * 24) / stepH);
    const sepSeries = new Map();
    pairDefs.forEach(([a, b]) => sepSeries.set(`${a}|${b}`, []));

    for (let s = 0; s <= totalSteps; s += 1) {
      const t = scanStart + s * stepH * 3600000;
      const j = jd(t);
      const snap = skySnapshot(j);
      pairDefs.forEach(([a, b]) => {
        const oa = objByKey(a, j, snap);
        const ob = objByKey(b, j, snap);
        if (!oa || !ob) return;
        const sepDeg = angularSeparationRad(oa.ra, oa.dec, ob.ra, ob.dec) * RAD;
        const sunSepA = angularSeparationRad(oa.ra, oa.dec, snap.sun.ra, snap.sun.dec) * RAD;
        sepSeries.get(`${a}|${b}`).push({ t, sepDeg, sunSepA });
      });
    }

    pairDefs.forEach(([a, b, maxSep]) => {
      const series = sepSeries.get(`${a}|${b}`);
      for (let i = 1; i < series.length - 1; i += 1) {
        const prev = series[i - 1];
        const curr = series[i];
        const next = series[i + 1];
        if (curr.sepDeg <= prev.sepDeg && curr.sepDeg <= next.sepDeg && curr.sepDeg <= maxSep && curr.sunSepA > 14) {
          // Refine local minimum to 1 hour
          let bestT = curr.t;
          let bestSep = curr.sepDeg;
          for (let h = -10; h <= 10; h += 1) {
            const rt = curr.t + h * 3600000;
            const rj = jd(rt);
            const rsnap = skySnapshot(rj);
            const ra = objByKey(a, rj, rsnap);
            const rb = objByKey(b, rj, rsnap);
            const sdeg = angularSeparationRad(ra.ra, ra.dec, rb.ra, rb.dec) * RAD;
            if (sdeg < bestSep) {
              bestSep = sdeg;
              bestT = rt;
            }
          }
          const jBest = jd(bestT);
          const snapBest = skySnapshot(jBest);
          const oa = objByKey(a, jBest, snapBest);
          const ob = objByKey(b, jBest, snapBest);
          const nameA = lang === "en" ? oa.ref.en : oa.ref.ar;
          const nameB = lang === "en" ? ob.ref.en : ob.ref.ar;
          const view = findOptimalViewingTime(bestT, b, ctx);

          events.push({
            id: `conj-${a}-${b}-${Math.round(bestT / DAY_MS)}`,
            category: "conjunction",
            timeMs: bestT,
            viewMs: view.viewMs,
            activeWindowMs: [bestT - 12 * 3600000, bestT + 12 * 3600000],
            icon: a.startsWith("moon") ? "🌙✨" : "🪐✨",
            arTitle: `اقتران ${oa.ref.ar} و${ob.ref.ar} (${bestSep.toFixed(1)}°)`,
            enTitle: `${oa.ref.en} – ${ob.ref.en} Conjunction (${bestSep.toFixed(1)}°)`,
            subtitleAr: bestSep < 1.5
              ? `تقارب وثيق جداً (${bestSep.toFixed(2)}°) — مشهد مذهل بالمنظار والعين!`
              : `انفصال زاوي ${bestSep.toFixed(1)}° في نفس الإطار البصري`,
            subtitleEn: bestSep < 1.5
              ? `Ultra-close pairing (${bestSep.toFixed(2)}°) — stunning in binoculars!`
              : `Angular separation ${bestSep.toFixed(1)}° in the same sky view`,
            tipAr: `ابحث عن ${nameA} و${nameB} متجاورين؛ يظهران معاً بوضوح في القبة والمنظار الثنائي.`,
            tipEn: `Look for ${nameA} and ${nameB} side-by-side in the twilight or night sky.`,
            equipment: bestSep < 2.0 ? "binoculars" : "naked_eye",
            targetKey: b,
            altDeg: view.viewAltDeg,
            azDeg: view.viewAzDeg
          });
        }
      }
    });

    // 5. Planetary Oppositions (Mars, Jupiter, Saturn) & Venus Greatest Elongations (365 days)
    ["mars", "jupiter", "saturn"].forEach((pid) => {
      let prevDiff = null;
      for (let d = 0; d <= 365; d += 2) {
        const t = scanStart + d * DAY_MS;
        const j = jd(t);
        const snap = skySnapshot(j);
        const pObj = objByKey(`planet:${pid}`, j, snap);
        const elongDeg = angularSeparationRad(pObj.ra, pObj.dec, snap.sun.ra, snap.sun.dec) * RAD;
        if (prevDiff !== null && elongDeg > 174 && elongDeg < prevDiff.elong && prevDiff.growing) {
          const peakT = prevDiff.t;
          const view = findOptimalViewingTime(peakT, `planet:${pid}`, ctx);
          const pNameAr = PLANETS[pid].ar;
          const pNameEn = PLANETS[pid].en;
          events.push({
            id: `opp-${pid}-${Math.round(peakT / DAY_MS)}`,
            category: "conjunction",
            timeMs: peakT,
            viewMs: view.viewMs,
            activeWindowMs: [peakT - 7 * DAY_MS, peakT + 7 * DAY_MS],
            icon: "🪐🌟",
            arTitle: `تقابل كوكب ${pNameAr} (أقصى لمعان في السنة)`,
            enTitle: `${pNameEn} at Opposition (Brightest of the Year)`,
            subtitleAr: `الكوكب في أقرب مسافة للأرض ويظهر طوال الليل من الغروب حتى الفجر`,
            subtitleEn: `Closest to Earth — shines all night from sunset to dawn`,
            tipAr: `أفضل موعد في السنة لتصوير ${pNameAr} ورصد أقماره وتفاصيله بالتلسكوب.`,
            tipEn: `Best time of the year to observe and image ${pNameEn} through a telescope.`,
            equipment: "telescope",
            targetKey: `planet:${pid}`,
            altDeg: view.viewAltDeg,
            azDeg: view.viewAzDeg
          });
        }
        prevDiff = { t, elong: elongDeg, growing: prevDiff ? elongDeg >= prevDiff.elong : false };
      }
    });

    // 6. Equinoxes & Solstices (Meeus Ch. 27 formula for JDE0, accurate to ~minutes for 2000-2100)
    const jdToMs = (jde) => (jde - 2440587.5) * DAY_MS;
    const seasonSpecs = [
      {
        fn: (y) => 2451623.80984 + 365242.37404 * y + 0.05169 * y * y - 0.00411 * y * y * y,
        icon: "🌸", ar: "الاعتدال الربيعي", en: "Vernal Equinox",
        tipAr: "يتساوى طول الليل والنهار وتشرق الشمس من الشرق تماماً.",
        tipEn: "Day and night are equal; Sun rises due East."
      },
      {
        fn: (y) => 2451716.56767 + 365241.62603 * y + 0.00325 * y * y + 0.00888 * y * y * y,
        icon: "☀️", ar: "الانقلاب الصيفي", en: "Summer Solstice",
        tipAr: "أطول نهار في نصف الكرة الشمالي وأقصر ليل للرصد.",
        tipEn: "Longest day and shortest night in the Northern Hemisphere."
      },
      {
        fn: (y) => 2451810.21715 + 365242.01767 * y - 0.11575 * y * y + 0.00337 * y * y * y,
        icon: "🍂", ar: "الاعتدال الخريفي", en: "Autumnal Equinox",
        tipAr: "تساوي الليل والنهار وبداية ليالي الخريف الطويلة للرصد.",
        tipEn: "Equal day and night, ushering in long autumn observing nights."
      },
      {
        fn: (y) => 2451900.05952 + 365242.74049 * y - 0.06223 * y * y - 0.00823 * y * y * y,
        icon: "❄️", ar: "الانقلاب الشتوي", en: "Winter Solstice",
        tipAr: "أطول ليلة في السنة في النصف الشمالي — وقت ممتاز لساعات الرصد الطويلة!",
        tipEn: "Longest night of the year in the North — maximum stargazing hours!"
      }
    ];
    [baseYear, baseYear + 1].forEach((yr) => {
      const y = (yr - 2000) / 1000;
      seasonSpecs.forEach((se, idx) => {
        const t = jdToMs(se.fn(y));
        if (t < scanStart || t > baseMs + 370 * DAY_MS) return;
        const j = jd(t);
        const snap = skySnapshot(j);
        const sunHor = raDec2AltAz(snap.sun.ra, snap.sun.dec, j);
        events.push({
          id: `season-${yr}-${idx}`,
          category: "season",
          timeMs: t,
          viewMs: t,
          activeWindowMs: [t - 12 * 3600000, t + 12 * 3600000],
          icon: se.icon,
          arTitle: se.ar,
          enTitle: se.en,
          subtitleAr: "حدث فلكي موسمي يحدد تغيّر مسار الشمس والفصول",
          subtitleEn: "Seasonal astronomical milestone marking Earth's axial tilt",
          tipAr: se.tipAr,
          tipEn: se.tipEn,
          equipment: "naked_eye",
          targetKey: "sun:sun",
          altDeg: sunHor.alt * RAD,
          azDeg: sunHor.az * RAD
        });
      });
    });

    // Sort chronologically
    events.sort((a, b) => a.timeMs - b.timeMs);

    return events.map((ev) => {
      const dirLabel = compassDirection(ev.azDeg || 0, lang);
      return {
        ...ev,
        dirLabel
      };
    });
  }

  function computeSkyConditions(tMs, ctx, lang = "ar") {
    const { jd, skySnapshot, raDec2AltAz } = ctx;
    const j = jd(tMs);
    const snap = skySnapshot(j);
    const sunHor = raDec2AltAz(snap.sun.ra, snap.sun.dec, j);
    const moonHor = raDec2AltAz(snap.moon.ra, snap.moon.dec, j);
    const sunAltDeg = sunHor.alt * RAD;
    const moonAltDeg = moonHor.alt * RAD;
    const moonIllum = Math.round((snap.moon.illumination || 0) * 100);

    let skyStateAr = "نهار";
    let skyStateEn = "Daylight";
    let qualityAr = "رصد الشمس والقمر فقط";
    let qualityEn = "Daytime only";
    let tone = "day";

    if (sunAltDeg < -18) {
      skyStateAr = "ظلام فلكي تام";
      skyStateEn = "Astronomical Dark";
      qualityAr = moonIllum < 30 || moonAltDeg < 0 ? "ممتاز لكل الأجرام ★" : "جيد للكواكب والقمر";
      qualityEn = moonIllum < 30 || moonAltDeg < 0 ? "Prime Deep-Sky ★" : "Good for Planets & Moon";
      tone = "prime";
    } else if (sunAltDeg < -6) {
      skyStateAr = "شفق فلكي / بحري";
      skyStateEn = "Astronomical Twilight";
      qualityAr = "تظهر الكواكب والنجوم اللامعة";
      qualityEn = "Bright planets & stars visible";
      tone = "twilight";
    } else if (sunAltDeg <= 0) {
      skyStateAr = "شفق الغروب / الفجر";
      skyStateEn = "Civil Twilight";
      qualityAr = "الزهرة والمشتري والهلال فقط";
      qualityEn = "Venus, Jupiter & crescent only";
      tone = "twilight";
    }

    return {
      sunAltDeg,
      moonAltDeg,
      moonIllum,
      skyState: lang === "en" ? skyStateEn : skyStateAr,
      quality: lang === "en" ? qualityEn : qualityAr,
      tone
    };
  }

  window.ADZAstroEvents = {
    computeEvents,
    computeSkyConditions,
    compassDirection
  };
})();
