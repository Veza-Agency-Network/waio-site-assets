import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[1] if len(sys.argv)>1 else 'localrel')
W=int(sys.argv[2]) if len(sys.argv)>2 else 390
ACT="[...document.querySelectorAll('.waio_slide')].findIndex(s=>s.classList.contains('is-on'))"
CEN="(()=>{const s=document.querySelector('.waio_slide.is-on').getBoundingClientRect();return Math.round(s.left+s.width/2-innerWidth/2)})()"
with sync_playwright() as p:
    b=p.chromium.launch(); mob=W<800
    ctx=b.new_context(viewport={'width':W,'height':844 if mob else 900},is_mobile=mob,has_touch=mob); mod.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('.waio_slider_viewport').scrollIntoView({block:'center'})"); pg.wait_for_timeout(2500)
    print(W,'swiper:', pg.evaluate("!!(window.Swiper && document.querySelector('[data-slider]').classList.contains('is-swiper'))"), 'start', pg.evaluate(ACT), pg.evaluate(CEN))
    cdp=ctx.new_cdp_session(pg)
    def swipe(dx, steps=12, dur=250, label=''):
        bx=pg.locator('.waio_slide.is-on').bounding_box(); x0=bx['x']+bx['width']*(0.7 if dx<0 else 0.3); y0=bx['y']+bx['height']*0.3
        if mob:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
            for k in range(1,steps+1):
                cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+dx*k/steps,'y':y0+k*0.4}]}); pg.wait_for_timeout(max(1,dur//steps))
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            pg.mouse.move(x0,y0); pg.mouse.down()
            for k in range(1,steps+1): pg.mouse.move(x0+dx*k/steps,y0); pg.wait_for_timeout(max(1,dur//steps))
            pg.mouse.up()
        pg.wait_for_timeout(1100); r=(label or dx, pg.evaluate(ACT), pg.evaluate(CEN)); print(' ', r); return r
    swipe(-200,label='short swipe left'); swipe(-300,label='swipe left'); swipe(-60, steps=4, dur=60, label='quick flick left'); swipe(-W*0.9, label='long drag left'); swipe(200,label='swipe right'); swipe(-20,steps=3,label='tiny drag (stay)')
    pg.locator('.waio_slider_tab').nth(0).click(); pg.wait_for_timeout(1200); print('  tab 1 ->', pg.evaluate(ACT), pg.evaluate(CEN))
    pg.locator('.waio_slider_tab').nth(4).click(); pg.wait_for_timeout(1200); print('  tab 5 ->', pg.evaluate(ACT), pg.evaluate(CEN))
    pg.evaluate("document.querySelectorAll('.waio_slider_arrow')[0].click()"); pg.wait_for_timeout(1200); print('  prev arrow ->', pg.evaluate(ACT))
    pg.evaluate("document.querySelector('.waio_slider_viewport').focus()"); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(1200); print('  key right ->', pg.evaluate(ACT))
    if not mob:
        nb=pg.evaluate("(()=>{const s=document.querySelectorAll('.waio_slide')[%d];if(!s)return null;const r=s.getBoundingClientRect();return [r.left+40, r.top+r.height/2, r.left<innerWidth]})()" % 3)
        print('  peek slide 4 visible?', nb)
    print('  tabbable in hidden slides:', pg.evaluate("[...document.querySelectorAll('.waio_slide:not(.is-on) a')].filter(e=>e.tabIndex>=0).length"), 'errors', errs)
    pg.screenshot(path=f'/home/claude/waio/shots/swiper-{W}.png'); b.close()
