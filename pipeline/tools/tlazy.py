import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    ctx=b.new_context(viewport={'width':1440,'height':900}); localrel.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    S="(()=>({ver:WAIO.version, scenes:document.querySelectorAll('[data-scene]').length, mounted:document.querySelectorAll('[data-scene] .waio-sc_stage').length, note:getComputedStyle(document.querySelector('.waio_ask_note')).color, orbName:(()=>{const a=document.querySelector('.waio_cta_orb');return a.getAttribute('aria-label')+'|'+a.querySelector('.waio_cta_orb-label').getAttribute('aria-hidden')})()}))()"
    print('at load', pg.evaluate(S))
    h=pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0,h,400): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(1500); print('after scroll', pg.evaluate(S))
    # count rAF callbacks per second while parked at top vs bottom
    for pos in ('top','bottom'):
        pg.evaluate('scrollTo(0,0)' if pos=='top' else 'scrollTo(0,document.documentElement.scrollHeight)'); pg.wait_for_timeout(1500)
        t=pg.evaluate('''()=>new Promise(r=>{const o=performance.now();let busy=0;const po=new PerformanceObserver(l=>{});const s=performance.now();let n=0;function f(){n++;if(performance.now()-s<2000)requestAnimationFrame(f);else r(n)}requestAnimationFrame(f)})''')
        print(' frames/2s at', pos, t)
    print('errors', errs); b.close()
