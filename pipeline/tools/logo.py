import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,390):
        ctx=b.new_context(viewport={'width':w,'height':700},is_mobile=w<800,has_touch=w<800); netcache.install(ctx); pg=ctx.new_page(); errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
        info=pg.evaluate('''()=>{const i=document.querySelector('.waio_subnav_brand img');const r=i.getBoundingClientRect();return {src:i.src.split('/').pop(),w:Math.round(r.width),h:Math.round(r.height),loaded:i.complete&&i.naturalWidth>0,svgLeft:!!document.querySelector('.waio_subnav_brand svg')}}''')
        pg.screenshot(path=f'/home/claude/waio/shots/logo-top-{w}.png', clip={'x':0,'y':0,'width':w,'height':140})
        pg.evaluate('scrollTo(0,1400)'); pg.wait_for_timeout(1500)
        pg.screenshot(path=f'/home/claude/waio/shots/logo-pill-{w}.png', clip={'x':0,'y':0,'width':w,'height':140})
        print(w, info, errs); ctx.close()
    b.close()
