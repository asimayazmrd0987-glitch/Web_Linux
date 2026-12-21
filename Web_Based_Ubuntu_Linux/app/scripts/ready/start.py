"""Serve only the packaged HyperLinux site on this computer."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import sys
import webbrowser

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.wasm':'application/wasm', '.js':'text/javascript',
                      '.gz':'application/octet-stream'}

if __name__ == '__main__':
    root = Path(__file__).resolve().parent
    target = root / 'site'
    if not target.exists():
        target = root.parent.parent / 'dist'
    if not (target / 'index.html').exists():
        sys.exit('Extract the entire Ready ZIP or build the site first.')
    os.chdir(target)
    address = ('127.0.0.1', 8712)
    with ThreadingHTTPServer(address, Handler) as http:
        url = 'http://127.0.0.1:8712/'
        print('HyperLinux is running at', url, 'Press Ctrl+C to stop.', flush=True)
        if '--no-browser' not in sys.argv:
            webbrowser.open(url)
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            pass
