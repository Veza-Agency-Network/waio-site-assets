import sys, os
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]; widths = [int(w) for w in (sys.argv[3] if len(sys.argv) > 3 else '1440,992,768,390').split(',')]
os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for w in widths:
        ctx = b.new_context(viewport={'width': w, 'height': 900}, is_mobile=w < 800, has_touch=w < 800)
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        pg.goto(url, wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
        h = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, h, 400): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(120)
        pg.wait_for_timeout(1500); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(500)
        info = pg.evaluate('''()=>{const R=document.documentElement;return {sw:R.scrollWidth,cw:R.clientWidth,h:R.scrollHeight,
          wide:[...document.querySelectorAll('.waio_page *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>R.clientWidth+1&&!e.closest('[aria-hidden=true],.waio_logos_track')}).slice(0,6).map(e=>(e.className.baseVal??e.className)+'')}}''')
        pg.screenshot(path=f'{out}/full-{w}.png', full_page=True)
        print(w, info, errs[:5]); ctx.close()
    b.close()
