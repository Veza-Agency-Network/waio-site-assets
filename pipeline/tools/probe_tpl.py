import sys, json
from playwright.sync_api import sync_playwright
url, w, js = sys.argv[1], int(sys.argv[2]), sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': w, 'height': 900}, is_mobile=w < 800, has_touch=w < 800); pg = ctx.new_page()
    pg.goto(url, wait_until='load'); pg.wait_for_timeout(2000)
    h = pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0, h, 500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(80)
    pg.wait_for_timeout(800)
    print(json.dumps(pg.evaluate(js), indent=0)[:4000]); b.close()
