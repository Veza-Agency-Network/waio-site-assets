"""Render a remote URL (staging) at given widths: screenshots + console errors + overflow. Usage: remote.py url outdir widths [--reduced]"""
import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
url, out = sys.argv[1], sys.argv[2]; widths = [int(w) for w in sys.argv[3].split(',')]; reduced = '--reduced' in sys.argv
os.makedirs(out, exist_ok=True); rep = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for w in widths:
        ctx = b.new_context(viewport={'width': w, 'height': 900}, is_mobile=w < 800, has_touch=w < 800, reduced_motion='reduce' if reduced else 'no-preference')
        netcache.install(ctx); pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        pg.goto(url, wait_until='load', timeout=120000); pg.wait_for_timeout(3000)
        h = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, h, 600): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(150)
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(1200)
        info = pg.evaluate('''() => ({h: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
          waio: !!(window.WAIO && WAIO.version), gsap: !!window.gsap, st: !!window.ScrollTrigger, css: getComputedStyle(document.querySelector('.waio_page')||document.body).overflow,
          heroCanvas: (document.querySelector('.waio_hero canvas')||{}).width || 0})''')
        pg.screenshot(path=f'{out}/w{w}{"-rm" if reduced else ""}.png', full_page=True)
        info['errors'] = errs[:12]; rep[w] = info; ctx.close()
    b.close()
print(json.dumps(rep, indent=1))
