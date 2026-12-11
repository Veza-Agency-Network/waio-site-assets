"""Render a local page at several widths: full-page screenshots, console errors,
horizontal-overflow check. Usage: python3 shoot.py <html> <outdir> [widths] [--reduced]"""
import sys, os, json, http.server, threading, functools
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache

html = os.path.abspath(sys.argv[1]); out = sys.argv[2]
widths = [int(w) for w in (sys.argv[3].split(',') if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else '1440,992,768,390'.split(','))]
reduced = '--reduced' in sys.argv
os.makedirs(out, exist_ok=True)
root, name = os.path.dirname(html), os.path.basename(html)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/{name}'
report = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for w in widths:
        ctx = b.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce' if reduced else 'no-preference',
                            device_scale_factor=1, has_touch=w < 800, is_mobile=w < 800)
        netcache.install(ctx)
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        pg.goto(url, wait_until='load', timeout=90000); pg.wait_for_timeout(2500)
        # scroll through so scroll-driven / observer content runs
        h = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, h, 700):
            pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(120)
        pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(800)
        info = pg.evaluate('''() => {
          const de=document.documentElement, W=de.clientWidth, wide=[];
          document.querySelectorAll('body *').forEach(el=>{const r=el.getBoundingClientRect();
            if(r.width>0 && (r.right>W+1) && getComputedStyle(el).position!=='fixed'){
              let p=el.parentElement,clipped=false;while(p){const o=getComputedStyle(p).overflowX;if(o==='hidden'||o==='clip'){clipped=true;break}p=p.parentElement}
              if(!clipped) wide.push((el.className&&el.className.baseVal===undefined?el.className:el.tagName)+' r='+Math.round(r.right));}});
          return {scrollW:de.scrollWidth, clientW:W, height:de.scrollHeight, overflow:wide.slice(0,15)}; }''')
        pg.screenshot(path=f'{out}/w{w}{"-rm" if reduced else ""}.png', full_page=True)
        info['errors'] = errs[:20]; report[w] = info
        ctx.close()
    b.close()
srv.shutdown()
print(json.dumps(report, indent=1))
