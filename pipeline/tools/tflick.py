import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[1] if len(sys.argv)>1 else 'localrel')
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True); mod.install(ctx); pg=ctx.new_page()
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
    pg.evaluate("document.querySelector('.waio_slider_viewport').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1800)
    pg.evaluate("""()=>{window.__op=[];const tr=document.querySelector('.waio_slider_track');(function f(){window.__op.push(+getComputedStyle(tr).opacity);if(window.__op.length<400)requestAnimationFrame(f)})()}""")
    # simulate the address bar hiding and showing while scrolling
    for k in range(6):
        pg.set_viewport_size({'width':390,'height':844 if k%2==0 else 780}); pg.mouse.wheel(0, 60 if k%2==0 else -60); pg.wait_for_timeout(250)
    pg.wait_for_timeout(1200)
    ops=pg.evaluate('window.__op'); print('frames', len(ops), 'min opacity', min(ops), 'dips<0.9', sum(1 for o in ops if o<0.9))
    print('centred:', pg.evaluate("(()=>{const s=document.querySelector('.waio_slide.is-on').getBoundingClientRect();return Math.round(s.left+s.width/2-innerWidth/2)})()"))
    b.close()
