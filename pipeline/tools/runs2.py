import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,1181,992,768,390):
        ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(1200)
        pg.evaluate("document.querySelector('.waio_runs_visual').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2500)
        print(w, json.dumps(pg.evaluate('''()=>{const v=document.querySelector('.waio_runs_visual'),V=v.getBoundingClientRect(),h=document.querySelector('.waio_runs_head').getBoundingClientRect();
          const els=[...v.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.height>30&&r.width>30&&r.width<V.width*0.6&&getComputedStyle(e).opacity>0.05});
          const tops=els.map(e=>e.getBoundingClientRect().top-V.top), bots=els.map(e=>e.getBoundingClientRect().bottom-V.top);
          const st=v.firstElementChild;return {visH:Math.round(V.height), gapHeadToVis:Math.round(V.top-h.bottom), contentTop:Math.round(Math.min(...tops)), contentBottom:Math.round(Math.max(...bots)), stage:st?st.className+' '+getComputedStyle(st).transform:''}}''')))
        ctx.close()
    b.close()
