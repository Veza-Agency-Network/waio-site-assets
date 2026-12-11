import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}); localrel.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
    pg.locator('.waio_slider_viewport').scroll_into_view_if_needed(); pg.wait_for_timeout(1500)
    M="[...document.querySelectorAll('.waio_slide')].map(s=>s.querySelector('[data-scene] .waio-sc_stage')?1:0).join('')"
    print('mounted per slide', pg.evaluate(M))
    for i in range(5):
        pg.locator('.waio_slider_arrow').nth(1).click(); pg.wait_for_timeout(1300); print(' after next', i+1, pg.evaluate(M), 'active has nodes:', pg.evaluate("document.querySelector('.waio_slide.is-on [data-scene] .waio-sc_stage')?.children.length||0"))
    pg.screenshot(path='/home/claude/waio/shots/lazy-slide.png'); print(errs); b.close()
