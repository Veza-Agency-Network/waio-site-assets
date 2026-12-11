"""Full staging QA: 4 widths (8-core emulation), interactions, keyboard, reduced motion. Usage: qa.py url outdir"""
import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel as netcache
url, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); rep = {}
CORES = "Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
def open_page(b, w, reduced=False):
    ctx = b.new_context(viewport={'width': w, 'height': 900}, is_mobile=w < 800, has_touch=w < 800, device_scale_factor=1,
                        reduced_motion='reduce' if reduced else 'no-preference')
    ctx.add_init_script(CORES); netcache.install(ctx); pg = ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.goto(url, wait_until='load', timeout=120000); pg.wait_for_timeout(3500)
    return ctx, pg, errs
def sweep(pg):
    h = pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0, h, 500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(120)
    pg.wait_for_timeout(800)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for w in (1440, 992, 768, 390):
        ctx, pg, errs = open_page(b, w)
        pg.screenshot(path=f'{out}/hero-{w}.png')
        sweep(pg)
        info = pg.evaluate('''() => { const R=document.documentElement;
          const wide=[...document.querySelectorAll('.waio_page *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>R.clientWidth+1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('[aria-hidden=true],.waio_logos_track,.waio_slider_track,.waio-sc_l,.waio-sc_r')}).slice(0,6).map(e=>e.className.baseVal??e.className);
          const hid=[...document.querySelectorAll('[data-waio-reveal]')].filter(e=>getComputedStyle(e).opacity<0.5).length;
          return {poster: document.querySelector('.waio_page').classList.contains('is-poster'), canvas: !!document.querySelector('.waio_hero canvas'),
            sw: R.scrollWidth, cw: R.clientWidth, overflowEls: wide, revealHiddenAfterSweep: hid, reveals: document.querySelectorAll('[data-waio-reveal]').length,
            h1: document.querySelectorAll('h1').length, imgsNoAlt: [...document.querySelectorAll('.waio_page img')].filter(i=>!i.hasAttribute('alt')).length,
            smallTargets: [...document.querySelectorAll('.waio_page a,.waio_page button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<24||r.width<24)}).map(e=>(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,24)).slice(0,8)} }''')
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(600)
        pg.screenshot(path=f'{out}/full-{w}.png', full_page=True)
        if w in (1440, 390):
            t = {}
            def act(name, js_before, click_sel, js_after):
                try:
                    pg.locator(click_sel).first.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
                    a = pg.evaluate(js_before); pg.locator(click_sel).first.click(); pg.wait_for_timeout(900); z = pg.evaluate(js_after)
                    t[name] = {'before': a, 'after': z, 'changed': a != z}
                except Exception as e: t[name] = {'error': str(e)[:160]}
            cur = "()=>[...document.querySelectorAll('.waio_slider_tab')].findIndex(e=>e.classList.contains('is-on'))"
            act('slider_next', cur, '.waio_slider_arrow >> nth=1', cur)
            exp = "()=>[...document.querySelectorAll('.waio_offers_toggle')].map(e=>e.getAttribute('aria-expanded')).join()"
            act('offers_toggle', exp, '.waio_offers_toggle >> nth=0', exp)
            fit = "()=>[...document.querySelectorAll('.waio_fit_option')].map(e=>(e.getAttribute('aria-checked')||e.getAttribute('aria-pressed')||'')+e.className.replace('waio_fit_option','')).join('|')+' :: '+(document.querySelector('.waio_fit_status')||{}).textContent"
            act('fit_option', fit, '.waio_fit_option >> nth=1', fit)
            ask = "()=>[...document.querySelectorAll('.waio_ask_answer, [class*=ask_answer]')].filter(e=>e.offsetHeight>0&&getComputedStyle(e).visibility!='hidden').map(e=>e.textContent.trim().slice(0,40)).join(' / ')"
            act('ask_question', ask, '.waio_ask_question >> nth=1', ask)
            mq = "()=>{const b=document.querySelector('.waio_motion-button');return b.getAttribute('aria-label')+'|'+b.textContent.trim()}"
            act('marquee_pause', mq, '.waio_motion-button', mq)
            pg.screenshot(path=f'{out}/after-interact-{w}.png')
            # keyboard
            pg.evaluate('scrollTo(0,0)'); pg.mouse.click(5, 5); foc = []
            for i in range(14):
                pg.keyboard.press('Tab'); pg.wait_for_timeout(80)
                foc.append(pg.evaluate('''()=>{const e=document.activeElement;const s=getComputedStyle(e);return (e.getAttribute('aria-label')||e.textContent.trim()).slice(0,22)+' | outline:'+s.outlineStyle+' '+s.outlineWidth+' shadow:'+(s.boxShadow!='none')}'''))
            pg.keyboard.press('Tab'); pg.screenshot(path=f'{out}/focus-{w}.png')
            t['keyboard'] = foc; info['interactions'] = t
        info['errors'] = errs[:15]; rep[w] = info; ctx.close()
    for w in (1440, 390):
        ctx, pg, errs = open_page(b, w, reduced=True); sweep(pg)
        rep[f'{w}-reduced'] = pg.evaluate('''()=>({poster: document.querySelector('.waio_page').classList.contains('is-poster'),
          hiddenReveal: [...document.querySelectorAll('[data-waio-reveal]')].filter(e=>getComputedStyle(e).opacity<0.99).length,
          marqueeMoving: (()=>{const t=document.querySelector('.waio_logos_track');return t?getComputedStyle(t).transform:'none'})(),
          gsapTweens: window.gsap?gsap.globalTimeline.getChildren(true,true,false).filter(x=>x.isActive()).length:-1})''')
        rep[f'{w}-reduced']['errors'] = errs[:8]
        pg.evaluate('scrollTo(0,0)'); pg.screenshot(path=f'{out}/reduced-{w}.png', full_page=True); ctx.close()
    b.close()
print(json.dumps(rep, indent=1))
