import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,992,390):
        ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
        print(w, json.dumps(pg.evaluate('''()=>{const h=document.querySelector('.waio_runs_head'),v=document.querySelector('.waio_runs_visual');const q=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height)]};
          const kids=[...v.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().height>20).map(e=>e.getBoundingClientRect().top+scrollY);const cs=getComputedStyle(v);
          return {head:q(h), headHtml:h.innerHTML.slice(0,300), visual:q(v), firstContentTop:Math.round(Math.min(...kids)), vis:{h:cs.height,mt:cs.marginTop,pt:cs.paddingTop,minh:cs.minHeight,cls:v.className}, steps:q(document.querySelector('.waio_steps'))}}''')))
        ctx.close()
    b.close()
