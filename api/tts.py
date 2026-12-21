import os
import sys
import urllib.parse
from http.server import BaseHTTPRequestHandler

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from tts_engine import synthesize_tts_with_meta


class handler(BaseHTTPRequestHandler):
    """Vercel Serverless Function serving /api/tts with Edge Neural Voices."""

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        try:
            parsed = urllib.parse.urlparse(self.path)
            params = urllib.parse.parse_qs(parsed.query)
            q = params.get("q", [""])[0].strip()
            tl = params.get("tl", ["ar"])[0].strip().lower()
            rate_param = params.get("rate", [""])[0].strip()
            pitch_param = params.get("pitch", [""])[0].strip()

            if not q and not parsed.path.startswith("/api/tts"):
                self.send_response(302)
                self._send_cors_headers()
                self.send_header("Location", "https://akramod06-creator.github.io/astronomy-dz/")
                self.end_headers()
                return

            if not q:
                self.send_response(400)
                self._send_cors_headers()
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.end_headers()
                self.wfile.write(b"Missing 'q'")
                return

            audio_data, engine_used, edge_error = synthesize_tts_with_meta(q, tl=tl, rate_param=rate_param, pitch_param=pitch_param)
            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", "audio/mpeg")
            self.send_header("Content-Length", str(len(audio_data)))
            self.send_header("X-TTS-Engine", engine_used)
            if edge_error:
                self.send_header("X-TTS-Note", edge_error[:180])
            self.send_header("Cache-Control", "public, max-age=86400")
            self.end_headers()
            self.wfile.write(audio_data)
        except Exception as exc:
            self.send_response(502)
            self._send_cors_headers()
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(f"TTS Error: {exc}".encode("utf-8", errors="ignore"))
