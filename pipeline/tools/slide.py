import sys, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"])
    for w in (1440,390):
        ctx=b.new_context(viewport={'width':w,'height':900},is_mobile=w<800,has_touch=w<800); netcache.install(ctx); pg=ctx.new_page()
        pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2000)
        pg.locator('.waio_slider_tab').first.scroll_into_view_if_needed(); pg.evaluate('scrollBy(0,-300)'); pg.wait_for_timeout(2500)
        pg.screenshot(path=f'/home/claude/waio/shots/qa2/slider-{w}.png')
        pg.locator('.waio_ask_question').first.scroll_into_view_if_needed(); pg.wait_for_timeout(800); pg.screenshot(path=f'/home/claude/waio/shots/qa2/ask-{w}.png'); ctx.close()
    b.close()
