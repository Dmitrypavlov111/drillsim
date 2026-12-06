#!/usr/bin/env python3
"""Локальный сервер для ручного тестирования реконструированной версии.

Использование:  python3 tools/serve.py [порт]   (по умолчанию 8081)
Затем откройте http://localhost:8081/src/simulator/index.html
"""
import os
import sys
import functools
import http.server

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8081

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
    print(f"DrillSim dev server: http://localhost:{PORT}/src/simulator/index.html")
    httpd.serve_forever()
