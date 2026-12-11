import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
URL=sys.argv[1]
JS='''()=>{const r=document.querySelector('[data-slider]');const vp=r.querySelector('.waio_slider_viewport'),tr=r.querySelector('.waio_slider_track');const sl=[...r.querySelectorAll('.waio_slide')];const i=sl.findIndex(s=>s.classList.contains('is-on'));
 const s=sl[i];const want=vp.clientWidth/2-(s.offsetLeft+s.offsetWidth/2);const m=new DOMMatrix(getComputedStyle(tr).transform);
 const vr=vp.getBoundingClientRect(),sr=s.getBoundingClientRect();return {cur:i,want:Math.round(want),now:Math.round(m.m41),slideCenterVsVp:Math.round((sr.left+sr.width/2)-(vr.left+vr.width/2)),inline:tr.style.transform}}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    ctx=b.new_context(viewport={'width':1440,'height':900}); netcache.install(ctx); pg=ctx.new_page()
    pg.goto(URL, wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
    pg.locator('.waio_slider_viewport').scroll_into_view_if_needed(); pg.wait_for_timeout(1500)
    box=pg.locator('.waio_slide.is-on').bounding_box(); print('slide box',box)
    def drag(x0,y0,dx,label,steps=12):
        pg.mouse.move(x0,y0); pg.mouse.down()
        for k in range(1,steps+1): pg.mouse.move(x0+dx*k/steps,y0)
        pg.mouse.up(); pg.wait_for_timeout(1300); print(label, pg.evaluate(JS))
    y=box['y']+box['height']*0.5
    # text-side drag (left column) and visual-side drag
    drag(box['x']+120,box['y']+60,-300,'drag left on text area')
    drag(box['x']+120,box['y']+60,-300,'drag left again')
    drag(box['x']+box['width']*0.7,y,-300,'drag left on visual')
    drag(box['x']+120,box['y']+60,300,'drag right')
    drag(box['x']+120,box['y']+60,-40,'small drag (should snap back)')
    # after a drag, just hover/move without button
    pg.mouse.move(200,y); pg.wait_for_timeout(200); pg.mouse.move(900,y); pg.wait_for_timeout(1200); print('after hover', pg.evaluate(JS))
    # resize after drag
    pg.set_viewport_size({'width':1200,'height':900}); pg.wait_for_timeout(1500); print('after resize', pg.evaluate(JS))
    pg.screenshot(path='/home/claude/waio/shots/drag-after.png')
    b.close()
