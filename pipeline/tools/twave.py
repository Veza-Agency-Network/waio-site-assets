import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); localrel.install(ctx); pg=ctx.new_page()
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(3000)
    print(pg.evaluate('''()=>{const l=[...document.querySelectorAll('.waio_hero_wave-layer')];return l.map(c=>({cls:c.className,w:c.clientWidth,h:c.clientHeight,px:c.width+'x'+c.height,tf:getComputedStyle(c).transform,anim:getComputedStyle(c).animationName}))}'''))
    a=pg.evaluate("getComputedStyle(document.querySelector('.waio_hero_wave-layer.is-front')).transform"); pg.wait_for_timeout(1000); b2=pg.evaluate("getComputedStyle(document.querySelector('.waio_hero_wave-layer.is-front')).transform"); print('moving:', a!=b2, a, b2)
    # JS per frame: count long tasks / rAF work over 3s
    print('rAF callbacks from waio in 2s:', pg.evaluate('''()=>new Promise(r=>{let n=0;const o=window.requestAnimationFrame;const s=performance.now();(function f(){n++;if(performance.now()-s<2000)o(f);else r(n)})()})'''))
    pg.screenshot(path='/home/claude/waio/shots/wave2-390.png', clip={'x':0,'y':0,'width':390,'height':620}); b.close()
