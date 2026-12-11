import sys, os, json, http.server, threading, functools
from playwright.sync_api import sync_playwright
f=os.path.abspath(sys.argv[1]); m=json.load(open(sys.argv[2]))
old={k for k,v in m.items() if k!=v}; new=set(m.values())
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.dirname(f)); H.log_message=lambda *a:None
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"]); pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{s.server_port}/{os.path.basename(f)}')
    seen=set()
    h=pg.evaluate('document.documentElement.scrollHeight')
    for rnd in range(3):
        for y in range(0,h,450):
            pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(350)
            seen|=set(pg.evaluate("[...document.querySelectorAll('*')].flatMap(e=>[...e.classList])"))
    # click interactive bits
    for sel in ['.waio_slider_tab','.waio_offers_toggle','.waio_fit_option','.waio_ask_question','.waio_slider_arrow']:
        for i in range(pg.locator(sel).count()):
            try: pg.locator(sel).nth(i).click(timeout=1500); pg.wait_for_timeout(500)
            except Exception as e: pass
        seen|=set(pg.evaluate("[...document.querySelectorAll('*')].flatMap(e=>[...e.classList])"))
    pg.wait_for_timeout(4000); seen|=set(pg.evaluate("[...document.querySelectorAll('*')].flatMap(e=>[...e.classList])"))
    b.close()
s.shutdown()
print('classes seen',len(seen)); print('MISSED (old names in DOM):',sorted(c for c in seen if c in old))
print('unknown (not in map):',sorted(c for c in seen if c not in new and c not in old))
print('errors',errs[:5])
