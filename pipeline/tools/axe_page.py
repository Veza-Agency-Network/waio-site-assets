import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
AXE=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'node_modules/axe-core/axe.min.js')).read()
url=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,390):
        ctx=b.new_context(viewport={'width':w,'height':900}, is_mobile=w<800); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(url, wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
        h=pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0,h,600): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(100)
        pg.wait_for_timeout(1500)
        pg.add_script_tag(content=AXE)
        r=pg.evaluate("""async()=>{const r=await axe.run(document.querySelector('.waio_page'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
          return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,3).map(x=>x.target.join(' ')+' :: '+(x.failureSummary||'').slice(0,140))}))}""")
        print(w, json.dumps(r, indent=1)); ctx.close()
    b.close()
