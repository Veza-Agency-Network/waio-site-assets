import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
AXE=open('node_modules/axe-core/axe.min.js').read()
VARIANTS={
 'current':'',
 'name-from-content':"const a=document.querySelector('.waio_cta_orb');a.removeAttribute('aria-label');a.querySelector('.waio_cta_orb-label').removeAttribute('aria-hidden');",
 'ring-presentation':"document.querySelector('.waio_cta_orb-ring').setAttribute('role','presentation');document.querySelector('.waio_cta_orb-ring text').setAttribute('aria-hidden','true');",
 'ring-css-hidden-text':"const t=document.querySelector('.waio_cta_orb-ring text');t.setAttribute('aria-hidden','true');const a=document.querySelector('.waio_cta_orb');a.removeAttribute('aria-label');a.querySelector('.waio_cta_orb-label').removeAttribute('aria-hidden');",
}
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,js in VARIANTS.items():
        ctx=b.new_context(viewport={'width':1440,'height':900}); netcache.install(ctx); pg=ctx.new_page()
        pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
        if js: pg.evaluate("()=>{"+js+"}")
        pg.add_script_tag(content=AXE)
        r=pg.evaluate("""async()=>{const r=await axe.run(document.querySelector('.waio_cta'),{runOnly:{type:'rule',values:['label-content-name-mismatch','link-name']}, rules:{'label-content-name-mismatch':{enabled:true}}});
          const a=document.querySelector('.waio_cta_orb');return {viol:r.violations.map(v=>v.id), pass:r.passes.map(v=>v.id), inc:r.incomplete.map(v=>v.id), name:a.getAttribute('aria-label'), text:a.innerText.trim().slice(0,60)}}""")
        print(name, r); ctx.close()
    b.close()
