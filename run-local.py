#!/usr/bin/env python3
import argparse
import http.server
import os
import socket
import socketserver
import sys
import time
import webbrowser


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
        ".js": "application/javascript",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def do_GET(self):
        if self.path.startswith("/api/tts"):
            try:
                import urllib.parse
                parsed = urllib.parse.urlparse(self.path)
                params = urllib.parse.parse_qs(parsed.query)
                q = params.get("q", [""])[0].strip()
                tl = params.get("tl", ["ar"])[0].strip().lower()
                rate_param = params.get("rate", [""])[0].strip()
                pitch_param = params.get("pitch", [""])[0].strip()
                if not q:
                    self.send_error(400, "Missing 'q'")
                    return

                # Map to official natural male documentary voices
                voice_map = {
                    "ar": "ar-SA-HamedNeural",
                    "fr": "fr-FR-HenriNeural",
                    "en": "en-US-ChristopherNeural"
                }
                voice = voice_map.get(tl, "ar-SA-HamedNeural")

                # Natural fluent documentary cadence: calm, fluent, engaging (not slow, not rushed)
                default_rates = { "ar": "+5%", "en": "+2%", "fr": "+2%" }
                default_pitches = { "ar": "+0Hz", "en": "+0Hz", "fr": "+0Hz" }
                rate = rate_param if rate_param else default_rates.get(tl, "+5%")
                pitch = pitch_param if pitch_param else default_pitches.get(tl, "+0Hz")

                audio_data = None
                try:
                    import asyncio
                    import edge_tts
                    import html
                    import re

                    tts_input = q
                    # Clean markdown symbols & emojis for clean, uninterrupted documentary narration
                    tts_input = re.sub(r'https?://\S+', '', tts_input)
                    tts_input = re.sub(r'[\U00010000-\U0010ffff]', '', tts_input)
                    tts_input = re.sub(r'[*_~`#|>•✧—–]', ' ', tts_input)

                    if tl == "ar":
                        # Specific Algerian DZ & developer name pronunciation
                        tts_input = re.sub(r'أكرم\s*أولاد\s*داو+د', 'أَكْرَمْ أَوْلَادْ دَاوُود', tts_input, flags=re.I)
                        tts_input = re.sub(r'أولاد\s*داو+د', 'أَوْلَادْ دَاوُود', tts_input, flags=re.I)
                        tts_input = re.sub(r'astronomy[\s_-]*dz[\s_-]*ai', 'آسْتَرُونُومِي دِيزَاد إيه آي', tts_input, flags=re.I)
                        tts_input = re.sub(r'astronomy[\s_-]*dz', 'آسْتَرُونُومِي دِيزَاد', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bDZ\b', 'دِيزَاد', tts_input, flags=re.I)
                        # Natural spoken astronomy terms
                        tts_input = re.sub(r'\bNASA\b', 'وكالة ناسا', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bJWST\b', 'تلسكوب جيمس ويب', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bISS\b', 'محطة الفضاء الدولية', tts_input, flags=re.I)
                        tts_input = re.sub(r'(\d+)\s*(?:كم/ث|km/s)\b', r'\1 كيلومتر في الثانية', tts_input)
                        tts_input = re.sub(r'(\d+)\s*(?:كم|km)\b', r'\1 كيلومتر', tts_input)
                        tts_input = re.sub(r'(\d+)\s*(?:AU|وحدة فلكية)\b', r'\1 وحدة فلكية', tts_input)
                        tts_input = re.sub(r'(\d+)\s*(?:ly|سنة ضوئية)\b', r'\1 سنة ضوئية', tts_input)
                        # Natural narrative transitions for lists
                        tts_input = re.sub(r'(?:^|\n)\s*1[\.\)]\s*', ' أولاً، ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*2[\.\)]\s*', ' ثانياً، ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*3[\.\)]\s*', ' ثالثاً، ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*4[\.\)]\s*', ' رابعاً، ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*5[\.\)]\s*', ' خامساً، ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*[-*•]\s*', '، ', tts_input)
                    elif tl == "en":
                        # In English: pronounce DZ as Dezad
                        tts_input = re.sub(r'Astronomy\s*DZ\s*AI', 'Astronomy Dezad AI', tts_input, flags=re.I)
                        tts_input = re.sub(r'Astronomy\s*DZ', 'Astronomy Dezad', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bDZ\b', 'Dezad', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bdz\b', 'dezad', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*1[\.\)]\s*', ' First, ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*2[\.\)]\s*', ' Second, ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*3[\.\)]\s*', ' Third, ', tts_input)
                    elif tl == "fr":
                        # In French: pronounce DZ as Dezad
                        tts_input = re.sub(r'Astronomy\s*DZ\s*AI', 'Astronomy Dezad IA', tts_input, flags=re.I)
                        tts_input = re.sub(r'Astronomy\s*DZ', 'Astronomy Dezad', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bDZ\b', 'Dezad', tts_input, flags=re.I)
                        tts_input = re.sub(r'\bdz\b', 'dezad', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*1[\.\)]\s*', ' Premièrement, ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*2[\.\)]\s*', ' Deuxièmement, ', tts_input)
                        tts_input = re.sub(r'(?:^|\n)\s*3[\.\)]\s*', ' Troisièmement, ', tts_input)

                    tts_input = re.sub(r'\s+', ' ', tts_input).strip()

                    async def fetch_edge():
                        # Try primary male voice first
                        for candidate_voice in [voice, "ar-DZ-IsmaelNeural" if tl == "ar" else "en-US-GuyNeural"]:
                            try:
                                com = edge_tts.Communicate(tts_input, candidate_voice, rate=rate, pitch=pitch)
                                buf = bytearray()
                                async for chunk in com.stream():
                                    if chunk.get("type") == "audio":
                                        buf.extend(chunk.get("data", b""))
                                if len(buf) > 0:
                                    return bytes(buf)
                            except Exception:
                                continue
                        return None

                    audio_data = asyncio.run(fetch_edge())
                except Exception as edge_err:
                    audio_data = None

                # Fallback to Google Translate TTS without referer
                if not audio_data:
                    import urllib.request
                    fallback_url = f"https://translate.google.com/translate_tts?ie=UTF-8&tl={tl}&client=tw-ob&q={urllib.parse.quote(tts_input)}"
                    req = urllib.request.Request(fallback_url, headers={
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
                    })
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        audio_data = resp.read()

                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Content-Length", str(len(audio_data)))
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Cache-Control", "public, max-age=86400")
                super().end_headers()
                self.wfile.write(audio_data)
                return
            except Exception as e:
                self.send_error(502, f"TTS Error: {e}")
                return

        return super().do_GET()

    def log_message(self, fmt, *args):
        # Keep console readable while server is running.
        return


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def find_free_port(candidates, host="0.0.0.0"):
    for port in candidates:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
                return port
            except OSError:
                continue
    raise RuntimeError("No free port available in candidate list.")


def get_lan_ips():
    ips = []
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None, socket.AF_INET):
            ip = info[4][0]
            if ip and not ip.startswith("127.") and not ip.startswith("169.254.") and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    return ips


def main():
    parser = argparse.ArgumentParser(description="Run Astronomy DZ local server.")
    parser.add_argument("--port", type=int, default=0, help="Optional fixed port.")
    parser.add_argument("--host", type=str, default="0.0.0.0", help="Host interface to bind (default 0.0.0.0 for LAN/mobile access).")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open browser.")
    args = parser.parse_args()

    os.chdir(os.path.dirname(os.path.abspath(__file__)))

    if args.port > 0:
        port = args.port
    else:
        port = find_free_port([5500, 8080, 8000, 3000, 5173], host=args.host)

    server = ThreadingHTTPServer((args.host, port), QuietHandler)
    local_url = f"http://127.0.0.1:{port}/index.html?t={int(time.time())}"

    print("Astronomy DZ local app is running.")
    print(f"PC Open: {local_url}")
    if args.host == "0.0.0.0":
        for ip in get_lan_ips():
            print(f"Mobile/LAN Open: http://{ip}:{port}/index.html")
    print("Press Ctrl+C to stop.")

    if not args.no_browser:
        webbrowser.open(local_url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        print("Server stopped.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Failed to start local server: {exc}")
        sys.exit(1)
