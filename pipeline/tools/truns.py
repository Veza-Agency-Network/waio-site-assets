import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,1181,992,768,390):
        ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800); localrel.install(ctx); pg=ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(1200)
        pg.evaluate("document.querySelector('.waio_runs_visual').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2600)
        r=pg.evaluate('''()=>{const v=document.querySelector('.waio_runs_visual'),V=v.getBoundingClientRect(),h=document.querySelector('.waio_runs_head h2').getBoundingClientRect();
          const els=[...v.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.height>30&&r.width>30&&r.width<V.width*0.6&&getComputedStyle(e).opacity>0.05});
          return {ver:WAIO.version, h2:document.querySelector('.waio_runs_head h2').textContent, headingToCards:Math.round(Math.min(...els.map(e=>e.getBoundingClientRect().top))-h.bottom)}}''')
        print(w, r, errs)
        if w in (1440,390):
            t=pg.evaluate("document.querySelector('.waio_runs_head').getBoundingClientRect().top+scrollY")
            pg.screenshot(path=f'/home/claude/waio/shots/runs-{w}.png', full_page=True, clip={'x':0,'y':t-40,'width':w,'height':(820 if w>800 else 560)})
        ctx.close()
    b.close()
