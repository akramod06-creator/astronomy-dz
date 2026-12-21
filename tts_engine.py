import asyncio
import concurrent.futures
import re
import sys
import urllib.parse
import urllib.request


VOICE_MAP = {
    "ar": "ar-SA-HamedNeural",
    "fr": "fr-FR-HenriNeural",
    "en": "en-US-ChristopherNeural",
}

DEFAULT_RATES = {"ar": "+5%", "en": "+2%", "fr": "+2%"}
DEFAULT_PITCHES = {"ar": "+0Hz", "en": "+0Hz", "fr": "+0Hz"}


def normalize_tts_text(text: str, tl: str) -> str:
    """Normalize Markdown and Astronomy DZ terms for documentary narration."""
    tts_input = re.sub(r"https?://\S+", "", text or "")
    tts_input = re.sub(r"[\U00010000-\U0010ffff]", "", tts_input)
    tts_input = re.sub(r"[*_~`#|>•✧—–]", " ", tts_input)

    if tl == "ar":
        tts_input = re.sub(r"أكرم\s*أولاد\s*داو+د", "أَكْرَمْ أَوْلَادْ دَاوُود", tts_input, flags=re.I)
        tts_input = re.sub(r"أولاد\s*داو+د", "أَوْلَادْ دَاوُود", tts_input, flags=re.I)
        tts_input = re.sub(r"astronomy[\s_-]*dz[\s_-]*ai", "آسْتَرُونُومِي دِيزَاد إيه آي", tts_input, flags=re.I)
        tts_input = re.sub(r"astronomy[\s_-]*dz", "آسْتَرُونُومِي دِيزَاد", tts_input, flags=re.I)
        tts_input = re.sub(r"\bDZ\b", "دِيزَاد", tts_input, flags=re.I)
        tts_input = re.sub(r"\bNASA\b", "وكالة ناسا", tts_input, flags=re.I)
        tts_input = re.sub(r"\bJWST\b", "تلسكوب جيمس ويب", tts_input, flags=re.I)
        tts_input = re.sub(r"\bISS\b", "محطة الفضاء الدولية", tts_input, flags=re.I)
        tts_input = re.sub(r"(\d+)\s*(?:كم/ث|km/s)\b", r"\1 كيلومتر في الثانية", tts_input)
        tts_input = re.sub(r"(\d+)\s*(?:كم|km)\b", r"\1 كيلومتر", tts_input)
        tts_input = re.sub(r"(\d+)\s*(?:AU|وحدة فلكية)\b", r"\1 وحدة فلكية", tts_input)
        tts_input = re.sub(r"(\d+)\s*(?:ly|سنة ضوئية)\b", r"\1 سنة ضوئية", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*1[\.\)]\s*", " أولاً، ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*2[\.\)]\s*", " ثانياً، ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*3[\.\)]\s*", " ثالثاً، ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*4[\.\)]\s*", " رابعاً، ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*5[\.\)]\s*", " خامساً، ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*[-*•]\s*", "، ", tts_input)
    elif tl == "en":
        tts_input = re.sub(r"Astronomy\s*DZ\s*AI", "Astronomy Dezad AI", tts_input, flags=re.I)
        tts_input = re.sub(r"Astronomy\s*DZ", "Astronomy Dezad", tts_input, flags=re.I)
        tts_input = re.sub(r"\bDZ\b", "Dezad", tts_input, flags=re.I)
        tts_input = re.sub(r"\bdz\b", "dezad", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*1[\.\)]\s*", " First, ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*2[\.\)]\s*", " Second, ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*3[\.\)]\s*", " Third, ", tts_input)
    elif tl == "fr":
        tts_input = re.sub(r"Astronomy\s*DZ\s*AI", "Astronomy Dezad IA", tts_input, flags=re.I)
        tts_input = re.sub(r"Astronomy\s*DZ", "Astronomy Dezad", tts_input, flags=re.I)
        tts_input = re.sub(r"\bDZ\b", "Dezad", tts_input, flags=re.I)
        tts_input = re.sub(r"\bdz\b", "dezad", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*1[\.\)]\s*", " Premièrement, ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*2[\.\)]\s*", " Deuxièmement, ", tts_input)
        tts_input = re.sub(r"(?:^|\n)\s*3[\.\)]\s*", " Troisièmement, ", tts_input)

    return re.sub(r"\s+", " ", tts_input).strip()


def _run_coro_safe(coro_fn):
    """Run an async coroutine safely whether or not an event loop is already running."""
    try:
        asyncio.get_running_loop()
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
            return pool.submit(lambda: asyncio.run(coro_fn())).result(timeout=15)
    except RuntimeError:
        return asyncio.run(coro_fn())


def synthesize_tts_with_meta(q: str, tl: str = "ar", rate_param: str = "", pitch_param: str = ""):
    """Generate MP3 speech bytes + engine label using Microsoft Edge Neural voices, falling back to Google TTS."""
    lang = (tl or "ar").strip().lower()
    if lang not in VOICE_MAP:
        lang = "ar"

    voice = VOICE_MAP[lang]
    rate = rate_param.strip() if rate_param and rate_param.strip() else DEFAULT_RATES[lang]
    pitch = pitch_param.strip() if pitch_param and pitch_param.strip() else DEFAULT_PITCHES[lang]
    tts_input = normalize_tts_text(q, lang)
    if not tts_input:
        raise ValueError("Empty text after normalization")

    audio_data = None
    engine_used = "google-fallback"
    edge_error = ""

    try:
        import edge_tts

        async def fetch_edge():
            fallback_voice = "ar-DZ-IsmaelNeural" if lang == "ar" else "en-US-GuyNeural"
            errors = []
            for candidate_voice in (voice, fallback_voice):
                try:
                    com = edge_tts.Communicate(tts_input, candidate_voice, rate=rate, pitch=pitch)
                    buf = bytearray()
                    async for chunk in com.stream():
                        if chunk.get("type") == "audio":
                            buf.extend(chunk.get("data", b""))
                    if len(buf) > 0:
                        return bytes(buf), f"edge:{candidate_voice}", ""
                    errors.append(f"{candidate_voice}:empty")
                except Exception as exc:
                    errors.append(f"{candidate_voice}:{type(exc).__name__}:{exc}")
            return None, "google-fallback", "; ".join(errors)

        audio_data, engine_used, edge_error = _run_coro_safe(fetch_edge)
    except Exception as outer_exc:
        edge_error = f"{type(outer_exc).__name__}:{outer_exc}"
        audio_data = None

    if edge_error:
        print(f"[tts_engine] edge_tts fallback ({edge_error})", file=sys.stderr, flush=True)

    if not audio_data:
        fallback_url = (
            f"https://translate.google.com/translate_tts?ie=UTF-8&tl={lang}"
            f"&client=tw-ob&q={urllib.parse.quote(tts_input[:180])}"
        )
        req = urllib.request.Request(
            fallback_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            audio_data = resp.read()
        engine_used = "google-fallback"

    return audio_data, engine_used, edge_error


def synthesize_tts_bytes(q: str, tl: str = "ar", rate_param: str = "", pitch_param: str = "") -> bytes:
    """Backward-compatible helper returning only raw MP3 bytes."""
    audio_data, _, _ = synthesize_tts_with_meta(q, tl=tl, rate_param=rate_param, pitch_param=pitch_param)
    return audio_data
