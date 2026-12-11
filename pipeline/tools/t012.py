import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
URL='https://vezadigital.webflow.io/waio/hub-new'
ST='''()=>{const r=document.querySelector('[data-slider]');const s=r.querySelector('.waio_slide.is-on');const sr=s.getBoundingClientRect();
 return {ver:WAIO.version, secScroll:r.scrollLeft, center:Math.round(sr.left+sr.width/2-innerWidth/2), focusableHidden:[...r.querySelectorAll('.waio_slide:not(.is-on) a,.waio_slide:not(.is-on) button')].filter(e=>e.tabIndex>=0).length, focusableActive:[...r.querySelectorAll('.waio_slide.is-on a')].filter(e=>e.tabIndex>=0).length}}'''
NAV='''()=>{const n=document.querySelector('.waio_subnav'),b=n.querySelector('.waio_subnav_brand').getBoundingClientRect(),l=[...n.querySelectorAll('.waio_subnav_link')],last=l[l.length-1].getBoundingClientRect(),nv=n.querySelector('nav');
 const left=b.left, right=Math.min(last.right, nv.getBoundingClientRect().right); return {groupLeft:Math.round(left), groupRight:Math.round(right), vw:innerWidth, offCentre:Math.round((left+right)/2-innerWidth/2), navOverflow:nv.scrollWidth>nv.clientWidth}}'''
def page(b,w):
    ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800,has_touch=w<800); localrel.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL, wait_until='load', timeout=120000); pg.wait_for_timeout(2500); return ctx,pg,errs
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader"])
    for w in (1440,992,768,390):
        ctx,pg,errs=page(b,w); print(w,'nav',pg.evaluate(NAV)); pg.screenshot(path=f'/home/claude/waio/shots/v012-nav-{w}.png',clip={'x':0,'y':0,'width':w,'height':150})
        if w==1440:
            # reveal: state of the shift heading before and during entry
            h=pg.locator('.is-shift .waio_heading-display, .is-shift .waio_heading-h2').first
            print(' before', pg.evaluate("e=>{const c=getComputedStyle(e);return [c.opacity,c.filter,c.transform]}", h.element_handle()))
            pg.evaluate("scrollTo(0, document.querySelector('.is-shift').offsetTop-500)"); pg.wait_for_timeout(350)
            print(' mid', pg.evaluate("e=>{const c=getComputedStyle(e);return [c.opacity,c.filter]}", h.element_handle())); pg.screenshot(path='/home/claude/waio/shots/v012-reveal-mid.png')
            pg.wait_for_timeout(1800); print(' end', pg.evaluate("e=>{const c=getComputedStyle(e);return [c.opacity,c.filter,e.style.cssText]}", h.element_handle())); pg.screenshot(path='/home/claude/waio/shots/v012-reveal-end.png')
            print(' kinds', pg.evaluate("(()=>{const o={};document.querySelectorAll('[data-waio-reveal]').forEach(e=>{const k=e.getAttribute('data-waio-reveal');o[k]=(o[k]||0)+1});return o})()"))
            # slider: focus a hidden-slide link (must not be focusable now), force-focus anyway, cancelled drag
            pg.locator('.waio_slider_viewport').scroll_into_view_if_needed(); pg.wait_for_timeout(1500); print(' slider start', pg.evaluate(ST))
            pg.evaluate("document.querySelectorAll('.waio_slide')[3].querySelector('a').focus()"); pg.wait_for_timeout(600); print(' after forced focus', pg.evaluate(ST))
            bx=pg.locator('.waio_slide.is-on').bounding_box(); x0,y0=bx['x']+150,bx['y']+80
            pg.mouse.move(x0,y0); pg.mouse.down(); pg.mouse.move(x0-60,y0); pg.mouse.move(x0-200,y0)
            pg.evaluate("window.dispatchEvent(new PointerEvent('pointercancel'))"); pg.mouse.move(x0+300,y0); pg.wait_for_timeout(1300); print(' after cancel + move', pg.evaluate(ST)); pg.mouse.up()
            for dx in (-300,-300,300,-40): 
                bx=pg.locator('.waio_slide.is-on').bounding_box(); x0,y0=bx['x']+150,bx['y']+80
                pg.mouse.move(x0,y0); pg.mouse.down(); [pg.mouse.move(x0+dx*k/10,y0) for k in range(1,11)]; pg.mouse.up(); pg.wait_for_timeout(1300)
                print(' drag',dx, pg.evaluate(ST))
            pg.locator('.waio_slider_tab').nth(4).click(); pg.wait_for_timeout(1200); print(' tab click', pg.evaluate(ST))
            pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(500); print(' after tabbing', pg.evaluate(ST), pg.evaluate("document.activeElement.textContent.trim().slice(0,30)"))
            # full sweep: nothing left hidden
            hgt=pg.evaluate('document.documentElement.scrollHeight')
            for y in range(0,hgt,500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(120)
            pg.wait_for_timeout(2000); print(' hidden after sweep', pg.evaluate("[...document.querySelectorAll('[data-waio-reveal]')].filter(e=>getComputedStyle(e).opacity<0.99||getComputedStyle(e).filter!='none').map(e=>e.className).slice(0,5)"))
        print(' errors',errs); ctx.close()
    ctx=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce'); localrel.install(ctx); pg=ctx.new_page(); pg.goto(URL,wait_until='load',timeout=120000); pg.wait_for_timeout(2500)
    print('reduced: reveal-marked', pg.evaluate("document.querySelectorAll('[data-waio-reveal]').length"), 'blurred', pg.evaluate("[...document.querySelectorAll('.waio_page *')].filter(e=>getComputedStyle(e).filter.includes('blur')).length")); ctx.close()
    b.close()
