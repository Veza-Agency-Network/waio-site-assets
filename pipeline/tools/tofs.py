import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
URL='https://vezadigital.webflow.io/waio/hub-new'
M='''()=>{const o=document.querySelector('.waio_offers'),R=o.getBoundingClientRect(),col=o.querySelector('.waio_offers_stack'),svg=o.querySelector('.waio_offers_links');
 const on=[...o.querySelectorAll('.waio_offers_link')].map(p=>p.classList.contains('is-on'));
 const ends=[...o.querySelectorAll('.waio_offers_item')].map((c,i)=>{const t=c.querySelector('.waio_offers_toggle').getBoundingClientRect();const d=o.querySelectorAll('.waio_offers_link')[i].getAttribute('d')||'';const ty=+d.split('H').pop().split(' ')[0]||0;const m=d.match(/L[\\d.]+ ([\\d.]+)H/);return Math.round((m?+m[1]:0)-(t.top+t.height/2-R.top))});
 return {stackTop:Math.round(col.getBoundingClientRect().top-R.top), stackTf:getComputedStyle(col).transform, svg:svg?getComputedStyle(svg).display:'none', on, endErr:ends, active:[...o.querySelectorAll('.waio_offers_item')].findIndex(c=>c.classList.contains('is-on'))}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    for w in (1440,1181,768,390):
        ctx=b.new_context(viewport={'width':w,'height':1000},is_mobile=w<800,has_touch=w<800); localrel.install(ctx); pg=ctx.new_page(); errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL, wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
        pg.evaluate("document.querySelector('.waio_offers').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2600)
        print(w,'start',pg.evaluate(M))
        for i,name in ((0,'agents'),(1,'growth'),(2,'foundations')):
            pg.locator('.waio_offers_toggle').nth(i).click(); pg.wait_for_timeout(1100)
            print(' ',name,pg.evaluate(M))
            if w in (1440,390):
                top=pg.evaluate("document.querySelector('.waio_offers').getBoundingClientRect().top+scrollY")
                pg.screenshot(path=f'/home/claude/waio/shots/ofs-{w}-{name}.png', full_page=True, clip={'x':0,'y':top-60,'width':w,'height':(760 if w>800 else 1250)})
        print(' errors',errs); ctx.close()
    b.close()
