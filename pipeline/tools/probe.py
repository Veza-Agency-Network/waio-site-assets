import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
url=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}); netcache.install(ctx, nocache=True) if 'nocache' in netcache.install.__code__.co_varnames else netcache.install(ctx)
    pg=ctx.new_page(); pg.goto(url,wait_until='load',timeout=120000); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate('''()=>({ver:WAIO&&WAIO.version,
     buttons:[...document.querySelectorAll('.waio_page button')].map(b=>[b.className,b.getAttribute('aria-label')||b.textContent.trim().slice(0,30),b.getAttribute('aria-expanded'),b.getAttribute('aria-pressed')]),
     links:[...document.querySelectorAll('.waio_page a')].map(a=>a.getAttribute('href')),
     inputs:[...document.querySelectorAll('.waio_page input')].map(i=>[i.type,i.name,i.className])})'''),indent=0))
    b.close()
