import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"])
    for w,h,mob in ((390,844,True),(768,1024,True),(1440,900,False)):
        ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});"); localrel.install(ctx); pg=ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(9000)
        asp=pg.evaluate("(()=>{const c=document.querySelector('.waio_hero canvas');return (c.clientWidth/c.clientHeight).toFixed(2)})()")
        pg.screenshot(path=f'/home/claude/waio/shots/tags-{w}.png'); print(w,'canvas aspect',asp,errs); ctx.close()
    b.close()
