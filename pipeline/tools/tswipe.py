import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[1] if len(sys.argv)>1 else 'netcache')
W=int(sys.argv[2]) if len(sys.argv)>2 else 390
ACT="[...document.querySelectorAll('.waio_slide')].findIndex(s=>s.classList.contains('is-on'))"
with sync_playwright() as p:
    b=p.chromium.launch(); mob=W<800
    ctx=b.new_context(viewport={'width':W,'height':844 if mob else 900},is_mobile=mob,has_touch=mob); mod.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
    pg.evaluate("document.querySelector('.waio_slider_viewport').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2000)
    cdp=ctx.new_cdp_session(pg)
    def swipe(dx, steps=12, dur=250):
        bx=pg.locator('.waio_slide.is-on').bounding_box(); x0=bx['x']+bx['width']*(0.75 if dx<0 else 0.25); y0=bx['y']+bx['height']*0.35
        if mob:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
            for k in range(1,steps+1):
                cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+dx*k/steps,'y':y0+k*0.5}]}); pg.wait_for_timeout(dur//steps)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            pg.mouse.move(x0,y0); pg.mouse.down()
            for k in range(1,steps+1): pg.mouse.move(x0+dx*k/steps,y0); pg.wait_for_timeout(dur//steps)
            pg.mouse.up()
        pg.wait_for_timeout(1300)
        return pg.evaluate(ACT), pg.evaluate("(()=>{const s=document.querySelector('.waio_slide.is-on').getBoundingClientRect();return Math.round(s.left+s.width/2-innerWidth/2)})()")
    seq=[]
    for dx in (-220,-220,-220,160,-120,-300):
        seq.append((dx, swipe(dx)))
    print(W, 'start 0 ->', seq, errs); b.close()
