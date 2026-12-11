import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[1])
W=int(sys.argv[2])
ACT="[...document.querySelectorAll('.waio_slide')].findIndex(s=>s.classList.contains('is-on'))"
with sync_playwright() as p:
    b=p.chromium.launch(); mob=W<800
    ctx=b.new_context(viewport={'width':W,'height':844 if mob else 900},is_mobile=mob,has_touch=mob); mod.install(ctx); pg=ctx.new_page()
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('.waio_slider_viewport').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2500)
    cdp=ctx.new_cdp_session(pg)
    def flick(dx, steps, ms):
        pg.evaluate("window.__s=document.querySelector('.waio_slider_viewport').swiper; if(!window.__hooked){__hooked=1;window.__log=[];['touchStart','touchEnd','sliderMove','click','tap','slideChange','_slideClick'].forEach(function(n){__s.on(n,function(sw){__log.push(n+':'+Math.round(sw.touches.diff)+':'+sw.activeIndex+':t'+Math.round(performance.now()))})})} __log.length=0; __s.slideTo(1,0)"); pg.wait_for_timeout(400)
        bx=pg.locator('.waio_slide.is-on').bounding_box(); x0=bx['x']+bx['width']*0.6; y0=bx['y']+bx['height']*0.3
        if mob:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
            for k in range(1,steps+1):
                cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+dx*k/steps,'y':y0}]}); (pg.wait_for_timeout(ms) if ms else None)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            pg.mouse.move(x0,y0); pg.mouse.down()
            for k in range(1,steps+1): pg.mouse.move(x0+dx*k/steps,y0); (pg.wait_for_timeout(ms) if ms else None)
            pg.mouse.up()
        pg.wait_for_timeout(1100); L=pg.evaluate('__log.filter(function(x){return x.indexOf("sliderMove")<0})'); return pg.evaluate(ACT), L, pg.evaluate('__s.params.longSwipesMs')
    for dx,steps,ms in ((-60,3,0),(-60,3,0),(-40,3,0),(60,3,0),(-120,6,15)):
        print(W, f'flick {dx}px {steps}x{ms}ms from 1 ->', flick(dx,steps,ms))
    b.close()
