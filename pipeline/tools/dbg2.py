import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"])
    ctx=b.new_context(viewport={'width':1440,'height':900}); ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});")
    ctx.add_init_script('''(()=>{const L=window.__L=[];new MutationObserver(ms=>ms.forEach(m=>{if(m.target===document.documentElement)L.push(['htmlclass',document.documentElement.className,Math.round(performance.now())]);else L.push(['style',m.target.className.slice(0,30),(m.target.getAttribute('style')||'').slice(0,90),Math.round(performance.now())])})).observe(document,{attributes:true,subtree:true,attributeFilter:['class','style']});
      addEventListener('waio:hero',e=>L.push(['event',JSON.stringify(e.detail),Math.round(performance.now())]))})()''')
    localrel.install(ctx); pg=ctx.new_page(); pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(3000)
    for r in pg.evaluate("__L"):
        if r[0]!='style' or 'eyebrow' in r[1] or 'waio_hero' in r[1] or r[1]=='' : print(r)
    b.close()
