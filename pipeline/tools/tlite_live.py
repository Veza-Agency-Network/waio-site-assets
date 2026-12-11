import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
from tintro import PROBE
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"])
    for w,h,mob,red in ((390,844,True,False),(390,844,True,True),(1440,900,False,False)):
        ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob,reduced_motion='reduce' if red else 'no-preference')
        ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});"); ctx.add_init_script(PROBE); localrel.install(ctx)
        reqs=[]; pg=ctx.new_page(); errs=[]
        pg.on('request', lambda r: reqs.append(r.url) if 'waio-hub' in r.url else None)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='commit', timeout=120000)
        pg.wait_for_timeout(500); 
        if w==390 and not red: pg.screenshot(path='/home/claude/waio/shots/lite-0500.png')
        pg.wait_for_timeout(4000)
        tag=f'{w}{"-reduced" if red else ""}'
        pg.screenshot(path=f'/home/claude/waio/shots/lite-{tag}.png')
        print(tag, 'hub requested:', len(reqs), 'lite:', pg.evaluate("document.querySelector('.waio_hero').className"), 'wave canvas:', pg.evaluate("!!document.querySelector('.waio_hero_wave')"), pg.evaluate('window.__log'), errs)
        ctx.close()
    b.close()
