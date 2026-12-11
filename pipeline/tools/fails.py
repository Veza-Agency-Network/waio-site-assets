import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(); netcache.install(ctx); pg=ctx.new_page(); f=[]
    pg.on('requestfailed', lambda r: f.append(r.url[:120]))
    pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    print(f)
    print(pg.evaluate('''()=>{const q=document.querySelector('.waio_ask_question');const g=q.closest('section');return g.outerHTML.slice(0,2500)}'''))
    b.close()
