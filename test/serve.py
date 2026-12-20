"""Local preview with the same security headers as web.config: python3 serve.py [port]"""
import http.server, re, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
csp = re.search(r'Content-Security-Policy" value="([^"]+)"', (root/'site/web.config').read_text())[1]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.woff2': 'font/woff2'}
    def __init__(self, *a): super().__init__(*a, directory=str(root/'site'))
    def translate_path(self, p): return str(root/p.split('?')[0].lstrip('/')) if p.startswith('/test/') and '..' not in p else super().translate_path(p)
    def end_headers(self):
        self.send_header('Content-Security-Policy', csp); self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8137), H).serve_forever()
