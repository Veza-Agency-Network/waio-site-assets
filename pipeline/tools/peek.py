"""Viewport screenshot of one element after scrolling to it. Usage: peek.py page.html selector width out.png [wait_ms] [js]"""
import sys, os, http.server, threading, functools
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
f, sel, w, out = os.path.abspath(sys.argv[1]), sys.argv[2], int(sys.argv[3]), sys.argv[4]
wait = int(sys.argv[5]) if len(sys.argv) > 5 else 2500; js = sys.argv[6] if len(sys.argv) > 6 else None
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(f)); H.log_message = lambda *a: None
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    ctx = b.new_context(viewport={'width': w, 'height': 900}, is_mobile=w < 800, has_touch=w < 800); netcache.install(ctx)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{s.server_port}/{os.path.basename(f)}', wait_until='load', timeout=90000)
    pg.wait_for_timeout(800); pg.locator(sel).first.scroll_into_view_if_needed(); pg.wait_for_timeout(wait)
    if js: print(pg.evaluate(js)); pg.wait_for_timeout(1500)
    pg.screenshot(path=out); print('errors', errs)
    b.close()
s.shutdown()
