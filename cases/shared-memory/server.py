#!/usr/bin/env python3
"""
Simple HTTP Server with COOP and COEP headers enabled.
This is required for SharedArrayBuffer to work in modern browsers.
"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import sys

class CORSRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Required headers for SharedArrayBuffer
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        # Allow CORS for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

def run(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, CORSRequestHandler)
    print(f"""
╔═══════════════════════════════════════════════════════════════╗
║  Server running with SharedArrayBuffer support enabled!       ║
╚═══════════════════════════════════════════════════════════════╝

🌐 Open in browser: http://localhost:{port}/cancel-task.html

📋 Headers enabled:
   • Cross-Origin-Opener-Policy: same-origin
   • Cross-Origin-Embedder-Policy: require-corp

Press Ctrl+C to stop the server
""")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped")
        sys.exit(0)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    run(port)
