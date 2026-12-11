import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1440,768,390):
        ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800,has_touch=w<800); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
        print(w, json.dumps(pg.evaluate('''()=>({small:[...document.querySelectorAll('.waio_page a,.waio_page button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.height<24||r.width<24)}).map(e=>{const r=e.getBoundingClientRect();return e.className+' '+Math.round(r.width)+'x'+Math.round(r.height)+' "'+(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,18)+'"'}),
          scrollers:['.waio_subnav_nav','.waio_subnav nav','.waio_slider_tabs'].map(s=>{const e=document.querySelector(s);if(!e)return s+' none';const c=getComputedStyle(e);return s+' ox='+c.overflowX+' sw='+e.scrollWidth+' cw='+e.clientWidth+' cls='+e.className}),
          tabParent:(()=>{const t=document.querySelector('.waio_slider_tab');let e=t.parentElement,o=[];while(e&&o.length<3){o.push(e.className+':'+getComputedStyle(e).overflowX);e=e.parentElement}return o})()})'''),indent=0)); ctx.close()
    b.close()
