#!/usr/bin/env python3
import argparse
import http.server
import os
import socket
import socketserver
import sys
import time
import webbrowser

from tts_engine import synthesize_tts_bytes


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

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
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

                audio_data = synthesize_tts_bytes(q, tl=tl, rate_param=rate_param, pitch_param=pitch_param)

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

    env_port = int(os.environ.get("PORT", "0") or "0")
    if args.port > 0:
        port = args.port
    elif env_port > 0:
        port = env_port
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
