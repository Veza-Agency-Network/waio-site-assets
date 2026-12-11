import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
URL=sys.argv[1]
ST='''()=>{const r=document.querySelector('[data-slider]');const vp=r.querySelector('.waio_slider_viewport');const s=r.querySelector('.waio_slide.is-on');const sr=s.getBoundingClientRect();
 return {secScroll:r.scrollLeft, vpScroll:vp.scrollLeft, contScroll:vp.parentElement.scrollLeft, slideCenterVsWindow:Math.round(sr.left+sr.width/2-innerWidth/2), vpOverflow:getComputedStyle(vp).overflowX}}'''
def fresh(b):
    ctx=b.new_context(viewport={'width':1440,'height':900}); netcache.install(ctx); pg=ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000); pg.wait_for_timeout(1500)
    pg.locator('.waio_slider_viewport').scroll_into_view_if_needed(); pg.wait_for_timeout(1200); return ctx,pg
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    ctx,pg=fresh(b); print('start', pg.evaluate(ST))
    # A: pointercancel mid-drag (what a native drag / trackpad gesture does), then hover
    bx=pg.locator('.waio_slide.is-on').bounding_box(); x0,y0=bx['x']+150,bx['y']+80
    pg.mouse.move(x0,y0); pg.mouse.down(); pg.mouse.move(x0-60,y0); pg.mouse.move(x0-200,y0)
    pg.evaluate("window.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true}))"); pg.evaluate("document.querySelector('.waio_slider_viewport').dispatchEvent(new PointerEvent('pointercancel',{bubbles:true}))")
    pg.evaluate("document.dispatchEvent(new MouseEvent('mouseup'))")
    # simulate: release happens outside (no pointerup reaches window), then mouse just moves
    ctx2=None
    pg.mouse.move(x0+300,y0); pg.wait_for_timeout(1200); print('A after cancel+hover (mouse still down)', pg.evaluate(ST))
    pg.mouse.up(); pg.wait_for_timeout(1200); print('A after final up', pg.evaluate(ST)); ctx.close()
    # B: keyboard focus into off-screen slide link
    ctx,pg=fresh(b)
    pg.evaluate("document.querySelectorAll('.waio_slide')[3].querySelector('a').focus()"); pg.wait_for_timeout(1200); print('B focus hidden slide link', pg.evaluate(ST), 'focusable in hidden slides:', pg.evaluate("[...document.querySelectorAll('.waio_slide:not(.is-on) a, .waio_slide:not(.is-on) button')].filter(e=>e.tabIndex>=0).length"))
    pg.screenshot(path='/home/claude/waio/shots/drag-B.png'); ctx.close()
    # C: text-selection drag dragged off the right edge
    ctx,pg=fresh(b); bx=pg.locator('.waio_slide.is-on').bounding_box()
    h=pg.locator('.waio_slide.is-on h3, .waio_slide.is-on .waio_heading-h2, .waio_slide.is-on [class*=title]').first.bounding_box(); print('title box',h)
    pg.mouse.move(h['x']+5,h['y']+h['height']/2); pg.mouse.down()
    for k in range(1,25): pg.mouse.move(h['x']+5+k*70, h['y']+h['height']/2)
    pg.mouse.move(1439,h['y']+h['height']/2); pg.wait_for_timeout(600); pg.mouse.up(); pg.wait_for_timeout(1300)
    print('C after selection-style drag', pg.evaluate(ST), 'selection:', pg.evaluate("String(getSelection()).slice(0,40)")); ctx.close()
    b.close()
