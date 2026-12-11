import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[1] if len(sys.argv)>1 else 'localrel')
C='''(()=>{const tb=document.querySelector('.waio_slider_tabs'),a=tb.querySelector('.is-on'),r=tb.getBoundingClientRect(),t=a.getBoundingClientRect();
 return {row:[Math.round(r.left),Math.round(r.width)], active:a.textContent.trim(), activeCentreOff:Math.round(t.left+t.width/2-(r.left+r.width/2)), fullyVisible:t.left>=r.left-1&&t.right<=r.right+1, docOverflow:document.documentElement.scrollWidth>innerWidth}})()'''
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); mod.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
    pg.evaluate("document.querySelector('.waio_slider_tabs').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1500)
    print('start', pg.evaluate(C)); pg.screenshot(path='/home/claude/waio/shots/tabs-0.png')
    pg.locator('.waio_slider_tab').nth(2).click(); pg.wait_for_timeout(1200); print('tap 3', pg.evaluate(C)); pg.screenshot(path='/home/claude/waio/shots/tabs-1.png')
    pg.evaluate("document.querySelectorAll('.waio_slider_arrow')[1].click()"); pg.wait_for_timeout(1200); print('next', pg.evaluate(C))
    pg.locator('.waio_slider_tab').nth(5).click(); pg.wait_for_timeout(1200); print('tap 6', pg.evaluate(C)); pg.screenshot(path='/home/claude/waio/shots/tabs-2.png')
    bx=pg.locator('.waio_slide.is-on').bounding_box(); x0,y0=bx['x']+bx['width']*0.3,bx['y']+60
    pg.mouse.move(x0,y0); pg.mouse.down(); [pg.mouse.move(x0+250*k/10,y0) for k in range(1,11)]; pg.mouse.up(); pg.wait_for_timeout(1200); print('swipe back', pg.evaluate(C))
    print(errs); b.close()
