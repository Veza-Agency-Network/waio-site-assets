"""Compare computed styles element-by-element between the reference board and the port.
The port's markup is a bijective rename, so elements line up by document order.
Usage: python3 parity.py ref.html port.html [width]"""
import sys, os, json, http.server, threading, functools
from playwright.sync_api import sync_playwright

ref, port = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1440
PROPS = ['display', 'position', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingLeft', 'marginTop',
         'gridTemplateColumns', 'gap', 'borderTopWidth', 'borderRadius', 'backgroundImage', 'boxShadow', 'textAlign', 'zIndex', 'overflow', 'maxWidth']
JS = '''(props) => { const out=[]; const skip = el => el.closest('[data-scene] .waio-sc_stage, [data-scene] .stage, canvas, svg');
  document.querySelectorAll('body *').forEach(el => { if (el.tagName==='SCRIPT'||el.tagName==='STYLE'||skip(el)) return;
    const cs=getComputedStyle(el), r=el.getBoundingClientRect(); const o={tag:el.tagName, cls:(typeof el.className==='string'?el.className:''),
      x:Math.round(r.left), y:Math.round(r.top+scrollY), w:Math.round(r.width), h:Math.round(r.height)};
    props.forEach(p=>o[p]=cs[p]); out.push(o); }); return out; }'''

def serve(d):
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); H.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); return s

def grab(pw, f):
    s = serve(os.path.dirname(f)); b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl"])
    pg = b.new_page(viewport={'width': W, 'height': 900}, reduced_motion='reduce')
    pg.goto(f'http://127.0.0.1:{s.server_port}/{os.path.basename(f)}'); pg.wait_for_timeout(1200)
    d = pg.evaluate(JS, PROPS); b.close(); s.shutdown(); return d

with sync_playwright() as pw:
    a, b = grab(pw, ref), grab(pw, port)
print('elements', len(a), len(b))
diffs = []
for i, (x, y) in enumerate(zip(a, b)):
    if x['tag'] != y['tag']: diffs.append((i, 'TAG', x['tag'], y['tag'])); continue
    for k in ['x', 'y', 'w', 'h'] + PROPS:
        if x[k] != y[k] and not (k in 'xywh' and abs(x[k] - y[k]) <= 1):
            diffs.append((i, k, x['cls'][:30], str(x[k])[:50], y['cls'][:40], str(y[k])[:50]))
print('diffs', len(diffs))
seen = set()
for d in diffs:
    key = (d[1], d[2])
    if key in seen: continue
    seen.add(key); print(d)
    if len(seen) > 40: break
