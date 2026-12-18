// Astronomy knowledge dataset and shared content.
const UI_TEXTS = {
  ar: {
    title: "الموسوعة الفلكية الذكية",
    subtitle: "مساعدك الفضائي العلمي والتعليمي، جاهز للإجابة عن كل سؤال فلكي.",
    inputPlaceholder: "اكتب سؤالك الفلكي أو أمر مثل /help...",
    send: "إرسال",
    clear: "مسح المحادثة",
    welcome: "مرحباً بك في Astronomy DZ. أنا مستكشفك الفلكي الذكي، جاهز للإبحار معك في أسرار الكون والفضاء. ✨",
    greeting: "مرحباً! كيف يمكنني مساعدتك اليوم في علوم الفضاء؟",
    unclear: "لم أفهم سؤالك جيداً. حاول صياغته بصيغة مختلفة أو أضف كلمات مثل 'لماذا' أو 'كيف'.",
    direct: "يبدو أنني أحتاج تفاصيل أكثر لإعطاء إجابة دقيقة. جرّب سؤالاً مثل: لماذا المريخ أحمر؟",
    error: "واجهتني مشكلة في إعداد الإجابة. حاول مرة أخرى أو ابدأ بسؤال جديد.",
    help: "أرسل سؤالاً فلكياً أو استخدم الأوامر: /help, /planets, /moon, /mars, /today, /fact",
    factsLabel: "هل تعلم؟",
    suggestionLabel: "أسئلة مقترحة:",
    relatedLabel: "حقيقة إضافية:",
    missionLabel: "رسالة استكشافية:",
    loading: "يعمل المساعد الفلكي..."
  },
  en: {
    title: "Cosmic Explorer Assistant",
    subtitle: "Your futuristic astronomy guide for lessons, facts, and space inspiration.",
    inputPlaceholder: "Ask an astronomy question or use /help...",
    send: "Send",
    clear: "Clear Chat",
    welcome: "Hello space voyager ✨ Let's explore the universe together. Ask me anything about space and I'll explain it with facts.",
    greeting: "Hello! How can I help you in the universe today?",
    unclear: "I couldn't understand your question clearly. Try another phrasing or add keywords like 'why' or 'how'.",
    direct: "I need more detail to give an accurate answer. Try a question like: Why is Mars red?",
    error: "I had trouble preparing the answer. Please try again or ask a new topic.",
    help: "Type a space question or use commands: /help, /planets, /moon, /mars, /today, /fact",
    factsLabel: "Did you know?",
    suggestionLabel: "Suggested questions:",
    relatedLabel: "Related fact:",
    missionLabel: "Mission insight:",
    loading: "The space assistant is thinking..."
  },
  fr: {
    title: "Assistant Explorateur Cosmique",
    subtitle: "Votre guide astronomique intelligent pour explorer les mystères de l'Univers.",
    inputPlaceholder: "Posez votre question astronomique ou /help...",
    send: "Envoyer",
    clear: "Effacer",
    welcome: "Bienvenue explorateur du cosmos ✨ Découvrons ensemble les mystères de l'Univers. Posez-moi vos questions spatiales.",
    greeting: "Bonjour ! Comment puis-je vous aider aujourd'hui dans l'exploration du cosmos ?",
    unclear: "Je n'ai pas bien compris votre question. Essayez de reformuler ou d'ajouter 'pourquoi' ou 'comment'.",
    direct: "J'ai besoin de plus de précisions pour vous répondre. Essayez : Pourquoi Mars est-elle rouge ?",
    error: "Une erreur est survenue lors de la préparation de la réponse. Veuillez réessayer.",
    help: "Posez une question ou utilisez les commandes : /help, /planets, /moon, /mars, /today, /fact",
    factsLabel: "Le saviez-vous ?",
    suggestionLabel: "Questions suggérées :",
    relatedLabel: "Fait connexe :",
    missionLabel: "Aperçu de mission :",
    loading: "L'assistant astronomique réfléchit..."
  }
};

const PERSONALITY = {
  ar: {
    intro: ["مرحباً مستكشف الكون ✨", "لننطلق في رحلة بين النجوم 🚀", "هيا نكشف أسرار السماء معاً 🌌"],
    outro: ["هل تود معرفة حقيقة فلكية أخرى؟", "هل ترغب في معلومة جديدة عن الفضاء؟", "هل أنت مستعد للبصيرة الكونية التالية؟"]
  },
  en: {
    intro: ["Welcome cosmic explorer ✨", "Let's launch into the stars 🚀", "Ready for a deep space lesson? 🌌"],
    outro: ["Would you like to explore this topic more?", "Shall I share another space fact?", "Ready for the next cosmic insight?"]
  },
  fr: {
    intro: ["Bienvenue explorateur du cosmos ✨", "Partons en voyage parmi les étoiles 🚀", "Prêt pour une leçon spatiale ? 🌌"],
    outro: ["Souhaitez-vous explorer davantage ce sujet ?", "Voulez-vous découvrir un autre fait spatial ?", "Prêt pour la prochaine découverte cosmique ?"]
  }
};

const ASTRONOMY_MODULES = [
  {
    id: "planets",
    keywords: ["كوكب", "planets", "planet", "الكواكب", "planets"],
    arTitle: "الكواكب",
    enTitle: "Planets",
    summaryAr: "الكواكب هي أجسام صخرية أو غازية تدور حول نجم، وتختلف بحجمها ومسافتها عن النجم وخصائصها السطحية والغلافية.",
    summaryEn: "Planets are rocky or gaseous bodies orbiting a star; they differ in size, orbital distance, and surface or atmospheric characteristics.",
    factsAr: ["أسرع كوكب في النظام الشمسي هو عطارد، حيث يدور حول الشمس في 88 يوماً أرضياً.", "المشتري لديه 95 قمراً معروفاً وأكثر من 1,300 حلقة ضعيفة من الغبار."],
    factsEn: ["The fastest planet is Mercury, orbiting the Sun in 88 Earth days.", "Jupiter has 95 known moons and more than 1,300 faint rings of dust."],
    suggestionsAr: ["ما الفرق بين الكواكب الداخلية والخارجية؟", "كيف يؤثر حجم الكوكب على درجة حرارته؟"],
    suggestionsEn: ["What is the difference between inner and outer planets?", "How does planet size affect its temperature?"],
    icon: "🪐"
  },
  {
    id: "mars",
    keywords: ["المريخ", "mars", "الكوكب الأحمر", "mars facts", "ما هو المريخ"],
    arTitle: "المريخ",
    enTitle: "Mars",
    summaryAr: "المريخ هو الكوكب الرابع ويعرف بالكوكب الأحمر بسبب أكاسيد الحديد البنية على سطحه. قطره 6,779 كم ويبعد حوالي 227.9 مليون كم عن الشمس.",
    summaryEn: "Mars is the fourth planet, known as the Red Planet because of iron oxide on its surface. Its diameter is 6,779 km and it orbits 227.9 million km from the Sun.",
    factsAr: ["المريخ يضم أطول بركان في النظام الشمسي: أوليمبوس مونز.", "يوم المريخ يدوم 24.6 ساعة فقط."],
    factsEn: ["Mars hosts the solar system's tallest volcano, Olympus Mons.", "A day on Mars is 24.6 hours long."],
    suggestionsAr: ["هل يمكن للإنسان أن يعيش على المريخ؟", "ما هي المهام القادمة إلى المريخ؟"],
    suggestionsEn: ["Can humans live on Mars?", "What are NASA's next Mars missions?"],
    icon: "🔴",
    stats: {
      diameter: "6,779 كم",
      distance: "227.9 مليون كم",
      moons: "2",
      temperature: "-65°C"
    }
  },
  {
    id: "stars",
    keywords: ["نجم", "star", "النجوم", "stars"],
    arTitle: "النجوم",
    enTitle: "Stars",
    summaryAr: "النجوم كرات غازية تُصنف بحسب النوع والعمر ودرجة الحرارة، وهذه العوامل تحدد لونها وسطوعها ومسار تطورها.",
    summaryEn: "Stars are gas spheres classified by type, age, and temperature, which determine their color, brightness, and life cycle.",
    factsAr: ["درجة حرارة سطح الشمس 5778 كلفن، بينما يصل قلبها إلى 15 مليون كلفن.", "أقرب نجم إلى الأرض بعد الشمس هو بروكسيما سنتوري عند 4.24 سنة ضوئية."],
    factsEn: ["The Sun's surface is 5778 K, while its core reaches 15 million K.", "The closest star to Earth after the Sun is Proxima Centauri at 4.24 light years."],
    suggestionsAr: ["ما الفرق بين النجم والقزم؟", "كيف ينتهي عمر النجم؟"],
    suggestionsEn: ["What is the difference between a star and a dwarf?", "How does a star end its life?"],
    icon: "⭐"
  },
  {
    id: "black_holes",
    keywords: ["ثقب أسود", "black hole", "الثقوب السوداء"],
    arTitle: "الثقوب السوداء",
    enTitle: "Black Holes",
    summaryAr: "الثقوب السوداء مناطق في الفضاء ذات جاذبية شديدة للغاية وأفق حدث يحدد الحد الذي لا يعود منه أي ضوء أو مادة.",
    summaryEn: "Black holes are regions in space with extremely strong gravity and an event horizon marking the point of no return for light and matter.",
    factsAr: ["الثقب الأسود بكتلة شمسية واحدة له نصف قطر شوارزشيلد يبلغ 2.95 كم.", "أقرب ثقب أسود معروف، V616 Monocerotis، يبعد نحو 3,000 سنة ضوئية."],
    factsEn: ["A one-solar-mass black hole has a Schwarzschild radius of 2.95 km.", "The closest known black hole, V616 Monocerotis, is about 3,000 light years away."],
    suggestionsAr: ["كيف نرصد الثقب الأسود؟", "ما الفرق بين الثقب الأسود والدود؟"],
    suggestionsEn: ["How do we observe black holes?", "What is the difference between a black hole and a wormhole?"],
    icon: "⚫"
  },
  {
    id: "galaxies",
    keywords: ["مجرة", "galaxy", "المجرات"],
    arTitle: "المجرات",
    enTitle: "Galaxies",
    summaryAr: "المجرات تجمع النجوم والغاز والغبار وتصنف بحسب النوع والحجم، وتحتوي على مئات المليارات من النجوم.",
    summaryEn: "Galaxies gather stars, gas, and dust; they are classified by type and size and contain hundreds of billions of stars.",
    factsAr: ["أقرب مجرة رئيسية لنا هي أندروميدا على بعد 2.5 مليون سنة ضوئية.", "المجرة الحلزونية تحتوي على مئات المليارات من النجوم وهي عبارة عن قرص دوار."],
    factsEn: ["The nearest major galaxy is Andromeda, 2.5 million light years away.", "A spiral galaxy contains hundreds of billions of stars and has a disk structure."],
    suggestionsAr: ["كيف ستتدمر درب التبانة وأندروميدا؟", "ما الفرق بين المجرات الحلزونية والإهليلجية؟"],
    suggestionsEn: ["How will the Milky Way and Andromeda collide?", "What is the difference between spiral and elliptical galaxies?"],
    icon: "🌌"
  },
  {
    id: "moon_phases",
    keywords: ["طور القمر", "moon phase", "المراحل القمرية"],
    arTitle: "طور القمر",
    enTitle: "Moon Phases",
    summaryAr: "القمر يمر بمراحل من المحاق إلى البدر في دورة تستغرق حوالي 29.5 يوماً. يتغير المظهر بسبب موقع القمر بالنسبة للأرض والشمس.",
    summaryEn: "The Moon passes through phases from new moon to full moon in a cycle of about 29.5 days. Its appearance changes based on its position relative to Earth and the Sun.",
    factsAr: ["أطول عمر للقمر هو حوالي 29.5 يومًا، وهو ما يعرف بالشهر القمري.", "البدر الكامل يحدث عندما يكون القمر مقابل الأرض والشمس مباشرة."],
    factsEn: ["A full lunar cycle lasts about 29.5 days.", "A full moon occurs when the Moon is opposite the Sun with Earth in between."],
    suggestionsAr: ["ما الفرق بين البدر والمحاق؟", "كيف تتغير مراحل القمر؟"],
    suggestionsEn: ["What is the difference between full moon and new moon?", "How do moon phases change?"],
    icon: "🌙"
  },
  {
    id: "solar_system",
    keywords: ["النظام الشمسي", "solar system", "الشمس"],
    arTitle: "النظام الشمسي",
    enTitle: "Solar System",
    summaryAr: "النظام الشمسي يتألف من الشمس وثمانية كواكب وأقمار وكويكبات ومذنبات. الشمس هي النجم المركزي الذي يمد الكواكب بالطاقة.",
    summaryEn: "The solar system consists of the Sun, eight planets, moons, asteroids, and comets. The Sun is the central star powering the system.",
    factsAr: ["الشمس تمثل 99.86% من كتلة النظام الشمسي.", "الكويكبات الصغيرة توجد بشكل رئيسي في حزام الكويكبات بين المريخ والمشتري."],
    factsEn: ["The Sun makes up 99.86% of the solar system's mass.", "Most asteroids are located in the main belt between Mars and Jupiter."],
    suggestionsAr: ["ما هي مكونات النظام الشمسي؟", "ما الفرق بين الكواكب والأقمار؟"],
    suggestionsEn: ["What are the solar system's components?", "What is the difference between planets and moons?"],
    icon: "☀️"
  },
  {
    id: "space_missions",
    keywords: ["مهمة فضائية", "space mission", "المهمات الفضائية"],
    arTitle: "المهمات الفضائية",
    enTitle: "Space Missions",
    summaryAr: "المهمات الفضائية تستكشف الكواكب والأقمار والمجرات وتجمع بيانات وصوراً ومعلومات علمية عبر المركبات والأقمار الصناعية.",
    summaryEn: "Space missions explore planets, moons and galaxies, gathering data, images, and science from probes and satellites.",
    factsAr: ["مهمة أبولو 11 كانت أول هبوط بشري على القمر في عام 1969.", "أحدث مهمات المريخ تستخدم مركبات ومهام عودة عينات للاستعداد للرحلات المستقبلية."],
    factsEn: ["Apollo 11 was the first human landing on the Moon in 1969.", "Modern Mars missions use rovers and sample-return planning for future exploration."],
    suggestionsAr: ["ما هي مهام القمر الحالية؟", "ما هو برنامج أرتميس؟"],
    suggestionsEn: ["What are current Moon missions?", "What is the Artemis program?"],
    icon: "🚀"
  },
  {
    id: "telescopes",
    keywords: ["تلسكوب", "telescope", "التلسكوبات", "telescopes", "مرصد", "observatory", "المنظار الفلكي"],
    arTitle: "التلسكوبات",
    enTitle: "Telescopes",
    summaryAr: "التلسكوبات تجمع الضوء من الفضاء لعرض الأجرام السماوية بدقة أعلى، وتستخدم في الأرصاد الفلكية لرصد النجوم والمجرات والثقوب السوداء.",
    summaryEn: "Telescopes collect light from space to reveal celestial objects more clearly, used in astronomy to observe stars, galaxies, and black holes.",
    factsAr: ["التلسكوب البصري الأكبر حالياً قطر مرآته أكثر من 39 متراً.", "التلسكوبات الراديوية تكتشف موجات راديوية من مصادر بعيدة لا يمكن رؤيتها ضوئياً."],
    factsEn: ["The largest optical telescope today has a primary mirror over 39 meters.", "Radio telescopes detect radio waves from distant sources invisible to optical instruments."],
    suggestionsAr: ["كيف تعمل التلسكوبات الفضائية؟", "ما الفرق بين التلسكوب البصري والراديوي؟"],
    suggestionsEn: ["How do space telescopes work?", "What is the difference between optical and radio telescopes?"],
    icon: "🔭"
  },
  {
    id: "astronauts",
    keywords: ["رائد فضاء", "astronaut", "رواد الفضاء"],
    arTitle: "رواد الفضاء",
    enTitle: "Astronauts",
    summaryAr: "رواد الفضاء هم الأشخاص الذين يسافرون إلى الفضاء لأبحاث وتجارب علمية، سواء على متن مركبات مأهولة أو ضمن محطات فضائية.",
    summaryEn: "Astronauts are people who travel into space for research and experiments, aboard crewed spacecraft or space stations.",
    factsAr: ["أول رائد فضاء كان يوري غاغارين في مهمة سوفيتية عام 1961.", "رواد الفضاء يتدربون على الجاذبية المنخفضة والطوارئ الطبية ومهام المركبة."] ,
    factsEn: ["The first astronaut was Yuri Gagarin in 1961.", "Astronauts train for microgravity, medical emergencies, and spacecraft operations."],
    suggestionsAr: ["من هو أول رائد فضاء؟", "كيف يتدرب رواد الفضاء؟"],
    suggestionsEn: ["Who was the first astronaut?", "How do astronauts train?"],
    icon: "👨‍🚀"
  },
  {
    id: "satellites",
    keywords: ["قمر صناعي", "satellite", "الأقمار الصناعية"],
    arTitle: "الأقمار الصناعية",
    enTitle: "Satellites",
    summaryAr: "الأقمار الصناعية تدور حول الأرض وتستخدم للاتصالات والملاحة والطقس والمراقبة العلمية ومراقبة الكواكب.",
    summaryEn: "Satellites orbit Earth and are used for communications, navigation, weather, scientific observation, and planetary monitoring.",
    factsAr: ["أول قمر صناعي كان سبوتنيك 1 في عام 1957.", "هناك آلاف الأقمار الصناعية تدور حول الأرض بسرعة عالية."],
    factsEn: ["The first satellite was Sputnik 1 in 1957.", "There are thousands of satellites orbiting Earth at high speed."],
    suggestionsAr: ["كيف تعمل الأقمار الصناعية؟", "ما الفرق بين القمر الصناعي والمسبار؟"],
    suggestionsEn: ["How do satellites work?", "What is the difference between a satellite and a probe?"],
    icon: "🛰️"
  },
  {
    id: "cosmology",
    keywords: ["علم الكون", "cosmology", "الكون"],
    arTitle: "علم الكون",
    enTitle: "Cosmology",
    summaryAr: "علم الكون يدرس أصل الكون وتطوره وخصائصه، بما في ذلك الانفجار العظيم والمادة المظلمة والطاقة المظلمة.",
    summaryEn: "Cosmology studies the origin, evolution, and large-scale properties of the universe, including the Big Bang and dark matter.",
    factsAr: ["الانفجار العظيم يشير إلى أن الكون بدأ من حالة كثافة وحرارة عالية قبل 13.8 مليار سنة.", "المادة المظلمة لا تُرى مباشرة، لكن تأثيرها الجاذبي واضح في حركة المجرات."],
    factsEn: ["The Big Bang marks the universe's hot dense beginning about 13.8 billion years ago.", "Dark matter is unseen but inferred from gravitational effects on galaxies."],
    suggestionsAr: ["ما هو الانفجار العظيم؟", "ما هي المادة المظلمة؟"],
    suggestionsEn: ["What is the Big Bang?", "What is dark matter?"],
    icon: "🌠"
  },
  {
    id: "astrophysics",
    keywords: ["فيزياء فلكية", "astrophysics", "الجاذبية", "gravity"],
    arTitle: "الفيزياء الفلكية",
    enTitle: "Astrophysics",
    summaryAr: "الفيزياء الفلكية تشرح كيفية عمل النجوم والكواكب والمجرات والجاذبية والنسبية في الكون.",
    summaryEn: "Astrophysics explains how stars, planets, galaxies, gravity, and relativity work in the universe.",
    factsAr: ["الجاذبية تربط الكواكب في مداراتها حول الشمس.", "النظرية النسبية تغير فهمنا للمكان والزمان والجاذبية."],
    factsEn: ["Gravity keeps planets in orbit around the Sun.", "Relativity changes our understanding of space, time, and gravity."],
    suggestionsAr: ["ما هو تأثير الجاذبية؟", "كيف تعمل النظرية النسبية؟"],
    suggestionsEn: ["What is gravity's effect?", "How does relativity work?"],
    icon: "🔬"
  },
  {
    id: "quran_verses",
    keywords: ["القرآن", "quran", "آيات قرآنية", "verse"],
    arTitle: "آيات قرآنية كونية",
    enTitle: "Quran Verses",
    summaryAr: "هناك آيات في القرآن تتحدث عن خلق السماوات والأرض وتوازن الكون بأسلوب علمي محترم ومناسب للتأمل.",
    summaryEn: "The Quran contains verses about the creation of the heavens and earth, and the order of the universe, presented with spiritual meaning.",
    factsAr: ["القرآن يذكر أن السماء مرتفعة وأن الأرض ممهدة، وهو أمر يتناسب مع الصورة الكونية الحديثة.", "التأمل في الآيات يعزز التوازن بين العلم والإيمان دون تعارض."],
    factsEn: ["The Quran mentions the raised sky and spread earth, resonating with modern cosmic imagery.", "Reflecting on verses encourages harmony between science and faith."],
    suggestionsAr: ["ما معنى آية السماء؟", "كيف تربط الآيات بعلم الفلك؟"],
    suggestionsEn: ["What does the verse about the sky mean?", "How do verses relate to astronomy?"],
    icon: "📖"
  }
];

const DAILY_FACTS = {
  ar: [
    "أقرب مجرة لنا بعدد نجوم يقدر بـ 2.5 مليون سنة ضوئية.",
    "أعلى درجة حرارة في النظام الشمسي هي سطح الشمس عند 5778 كلفن.",
    "ضوء الشمس يحتاج حوالي 8 دقائق و20 ثانية ليصل إلى الأرض.",
    "المشتري لديه أكثر من 95 قمراً معروفاً ويظهر بلونه المتغير بسبب العواصف الهائلة.",
    "تتراوح درجة حرارة عطارد من -173 إلى 427°C خلال يوم واحد."
  ],
  en: [
    "The closest major galaxy is Andromeda, 2.5 million light years away.",
    "The hottest part of our solar system is the Sun's surface at 5778 K.",
    "Sunlight takes 8 minutes and 20 seconds to reach Earth.",
    "Jupiter has over 95 known moons and its color changes due to giant storms.",
    "Mercury's surface temperature swings from -173 to 427°C in one day."
  ]
};

const SPACE_QUOTES = {
  ar: [
    "السماء ليست الحدود، إنها بداية الرحلة.",
    "كل نجم يروي قصة الكون الذي ينتمي إليه.",
    "علم الفلك يدعونا للتفكر في مكاننا بين النجوم."
  ],
  en: [
    "The sky is not the limit; it is the beginning of the journey.",
    "Every star tells a story of the universe it inhabits.",
    "Astronomy invites us to reflect on our place among the stars."
  ]
};

const COMMANDS = [
  { key: "/help", descAr: "القائمة المساعدة", descEn: "Show available commands" },
  { key: "/planets", descAr: "معلومات عن الكواكب", descEn: "Planet summaries" },
  { key: "/moon", descAr: "مراحل القمر", descEn: "Moon phases" },
  { key: "/mars", descAr: "معلومات عن المريخ", descEn: "Mars facts" },
  { key: "/today", descAr: "معلومة اليوم", descEn: "Today's space fact" },
  { key: "/fact", descAr: "حقائق فلكية عشوائية", descEn: "Random astronomy fact" }
];

const PLANET_STATS = {
  mars: { diameter: "6,779 كم", distance: "227.9 مليون كم", moons: "2", temperature: "-65°C" },
  earth: { diameter: "12,742 كم", distance: "149.6 مليون كم", moons: "1", temperature: "15°C" },
  jupiter: { diameter: "139,822 كم", distance: "778.5 مليون كم", moons: "95", temperature: "-145°C" },
  saturn: { diameter: "116,464 كم", distance: "1.43 مليار كم", moons: "146", temperature: "-178°C" }
};

function getRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function normalizeText(text) {
  return (text || "").toString().toLowerCase()
    .replace(/[ -]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/[^ء-ي0-9a-z\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findTopic(question) {
  const normalized = normalizeText(question);
  if (!normalized) return null;
  let best = null;
  let bestScore = 0;
  ASTRONOMY_MODULES.forEach((module) => {
    const text = normalizeText(`${module.arTitle} ${module.enTitle} ${module.keywords.join(" ")} ${module.summaryAr} ${module.summaryEn}`);
    let score = 0;
    module.keywords.forEach((keyword) => {
      if (normalized.includes(normalizeText(keyword))) score += 3;
    });
    module.factsAr.forEach((fact) => {
      if (text.includes(normalizeText(fact))) score += 1;
    });
    if (score > bestScore) {
      bestScore = score;
      best = module;
    }
  });
  return bestScore > 1 ? best : null;
}

function findPlanetStats(question) {
  const normalized = normalizeText(question);
  return Object.keys(PLANET_STATS).find((key) => normalized.includes(key));
}

function getModuleById(id) {
  return ASTRONOMY_MODULES.find((item) => item.id === id) || null;
}

const QUESTION_ANSWERS = {
  [normalizeText("ما الفرق بين الكواكب الداخلية والخارجية؟")]: {
    ar: "الكواكب الداخلية أقرب إلى الشمس وصخرية مثل عطارد والزهرة والأرض والمريخ، بينما الكواكب الخارجية أكبر وغالباً غازية مثل المشتري وزحل.",
    en: "Inner planets are rocky worlds close to the Sun like Mercury, Venus, Earth and Mars, while outer planets are larger gas or ice giants like Jupiter and Saturn, colder and farther away."
  },
  [normalizeText("كيف يؤثر حجم الكوكب على درجة حرارته؟")]: {
    ar: "حجم الكوكب يؤثر على مدى احتفاظه بالحرارة؛ الكواكب الأكبر تحتفظ بالحرارة لفترة أطول بينما تفقد الكواكب الصغيرة دفئها أسرع.",
    en: "A planet's size affects its temperature by controlling how much heat it retains: larger planets hold heat longer, while smaller worlds lose it more quickly."
  },
  [normalizeText("هل يمكن للإنسان أن يعيش على المريخ؟")]: {
    ar: "العيش على المريخ ممكن تقنياً، لكن يحتاج دروع إشعاعية وغلافاً جوياً صناعياً وإمدادات مياه وطعام موثوقة.",
    en: "Humans could live on Mars technically, but it would require radiation shielding, an artificial atmosphere, and reliable water and food supplies."
  },
  [normalizeText("ما هي مهام ناسا القادمة إلى المريخ؟")]: {
    ar: "ناسا تخطط لمهمات مثل عودة عينات المريخ ومركبات استكشاف جديدة تمهيداً لرحلات مأهولة مستقبلية.",
    en: "NASA plans missions like Mars Sample Return to bring samples home, plus rover and orbiter missions to prepare for future crewed exploration."
  },
  [normalizeText("كيف نرصد الثقب الأسود؟")]: {
    ar: "نرصد تأثير الثقب الأسود في حركة النجوم والغاز القريب منه، وكذلك انبعاثات الأشعة السينية من المادة التي تسقط فيه.",
    en: "We detect black holes by their effects on nearby stars and gas, and by X-ray emissions from matter falling in; the hole itself is invisible."
  },
  [normalizeText("ما معنى آية السماء؟")]: {
    ar: "الآيات التي تتحدث عن السماء تدعو للتأمل في خلق الكون والترتيب الدقيق للأجرام السماوية.",
    en: "The verses about the sky invite reflection on the ordered creation of the universe."
  },
  [normalizeText("كيف تربط الآيات بعلم الفلك؟")]: {
    ar: "يمكن ربط الآيات بعلم الفلك بتفسيرها بروح علمية وروحانية دون الإخلال بالفرق بين العلم والنص القرآني.",
    en: "One can relate verses to astronomy with a respectful outlook that preserves the distinction between science and sacred text."
  }
};

function getSuggestedAnswer(question, lang = "ar") {
  const normalized = normalizeText(question);
  const entry = QUESTION_ANSWERS[normalized];
  return entry ? entry[lang] || entry.en : null;
}

export {
  UI_TEXTS,
  PERSONALITY,
  ASTRONOMY_MODULES,
  DAILY_FACTS,
  SPACE_QUOTES,
  COMMANDS,
  PLANET_STATS,
  getRandom,
  normalizeText,
  findTopic,
  findPlanetStats,
  getModuleById,
  getSuggestedAnswer
};
