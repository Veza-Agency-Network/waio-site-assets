import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    for w in (1440,1280,1181):
        ctx=b.new_context(viewport={'width':w,'height':1000}); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
        pg.evaluate("document.querySelector('.waio_offers').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2500)
        r=pg.evaluate('''()=>{const o=document.querySelector('.waio_offers'),R=o.getBoundingClientRect(),q=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left-R.left),Math.round(r.top-R.top),Math.round(r.width),Math.round(r.height)]};
          return {offers:q(o), attrs:[...o.attributes].map(a=>a.name), head:q(o.querySelector('.waio_offers_head')), planes:[...o.querySelectorAll('.waio_offers_plane')].map(q), planeTf:getComputedStyle(o.querySelector('.waio_offers_plane')).transform,
           stack:q(o.querySelector('.waio_offers_stack')), stackTf:getComputedStyle(o.querySelector('.waio_offers_stack')).transform, items:[...o.querySelectorAll('.waio_offers_item')].map(q), leader:q(o.querySelector('.waio_offers_leader')), note:q(o.querySelector('.waio_offers_note')), beam:q(o.querySelector('.waio_offers_beam')),
           kids:[...o.children].map(c=>c.className)}}''')
        print(w, json.dumps(r)); 
        if w==1440: pg.screenshot(path='/home/claude/waio/shots/ofs-now.png', clip={'x':0,'y':max(0,pg.evaluate("document.querySelector('.waio_offers').getBoundingClientRect().top")-40),'width':1440,'height':760})
        ctx.close()
    b.close()
