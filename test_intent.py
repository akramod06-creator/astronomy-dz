import re

def normalize_text(text):
    if not text:
        return ""
    text = str(text).lower()
    text = re.sub(r'[أإآ]', 'ا', text)
    text = re.sub(r'ى', 'ي', text)
    text = re.sub(r'[^a-zA-Z0-9\u0600-\u06FF\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

intent_keywords = {
    "mars": ["المريخ", "mars", "الكوكب الأحمر", "red planet", "المريخي"],
    "moon": ["القمر", "moon", "طور القمر", "moon phase", "القمري", "lunar"],
    "sun": ["الشمس", "sun", "solar", "الشمسي", "النجم الأقرب"],
    "black_holes": ["ثقب أسود", "black hole", "ثقوب سوداء", "black holes", "singularity"],
    "galaxies": ["مجرة", "galaxy", "المجرات", "galaxies", "درب التبانة", "milky way", "أندروميدا", "andromeda"],
    "stars": ["نجم", "star", "النجوم", "stars", "stellar", "النجمي"],
    "planets": ["كوكب", "planet", "الكواكب", "planets", "planetary", "الكوكبي"],
    "space_missions": ["مهمة فضائية", "space mission", "المهمات الفضائية", "missions", "أبولو", "apollo", "أرتميس", "artemis"],
    "meteors": ["شهب", "meteor", "مذنب", "comet", "asteroid", "كويكب", "meteors", "comets"],
    "satellites": ["قمر صناعي", "satellite", "الأقمار الصناعية", "satellites", "سبوتنيك", "sputnik"],
    "cosmology": ["علم الكون", "cosmology", "الكون", "cosmos", "انفجار كبير", "big bang", "مادة مظلمة", "dark matter"],
    "astrophysics": ["فيزياء فلكية", "astrophysics", "الفيزياء الفلكية", "gravity", "جاذبية", "relativity", "نسبية"],
    "quran": ["القرآن", "quran", "آيات", "verses", "إعجاز", "miracle"]
}

def detect_intent(message):
    normalized = normalize_text(message)
    if not normalized:
        return "unknown"

    best_intent = "unknown"
    best_score = 0

    for intent, keywords in intent_keywords.items():
        score = 0
        for keyword in keywords:
            if normalize_text(keyword) in normalized:
                score += 2
            words = normalized.split()
            for word in words:
                if word in normalize_text(keyword) or normalize_text(keyword) in word:
                    score += 1

        if score > best_score and score >= 2:
            best_score = score
            best_intent = intent

    return best_intent

# Test cases
test_questions = [
    "ما هو المريخ؟",
    "what is mars?",
    "tell me about black holes",
    "الثقوب السوداء",
    "what are stars?",
    "النجوم",
    "planets",
    "الكواكب",
    "how does the sun work?",
    "الشمس",
    "what is a galaxy?",
    "المجرات",
    "space missions",
    "المهمات الفضائية",
    "what are meteors?",
    "الشهب",
    "satellites",
    "الأقمار الصناعية",
    "cosmology",
    "علم الكون",
    "astrophysics",
    "الفيزياء الفلكية",
    "what is the moon?",
    "القمر",
    "random question about nothing"
]

print("Testing Intent Detection:")
for q in test_questions:
    intent = detect_intent(q)
    print(f'"{q}" -> {intent}')