import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}); localrel.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type in ('error','warning') else None)
    pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    print(pg.evaluate("({v:WAIO.version, ofs:[...document.querySelectorAll('[data-ofs]')].map(e=>e.className), svg:document.querySelectorAll('.waio_offers_links').length, svgParent:(document.querySelector('.waio_offers_links')||{}).parentElement?.className})"))
    print(errs[:6]); b.close()
