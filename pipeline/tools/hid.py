import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1440,'height':900}); netcache.install(ctx); pg=ctx.new_page()
    pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate('''()=>['.waio_fit_cta','.waio_fit_reset','.waio_ask_answer'].map(s=>[...document.querySelectorAll(s)].map(e=>s+' hiddenAttr='+e.hasAttribute('hidden')+' h='+e.offsetHeight))'''),indent=0))
    pg.locator('.waio_ask_question').nth(1).scroll_into_view_if_needed(); n0=pg.evaluate("document.querySelector('.waio_ask_messages').children.length")
    pg.locator('.waio_ask_question').nth(1).click(); pg.wait_for_timeout(4000)
    print('chat msgs', n0, '->', pg.evaluate("[...document.querySelector('.waio_ask_messages').children].map(c=>c.textContent.trim().slice(0,60))"))
    pg.screenshot(path='/home/claude/waio/shots/qa1/ask-1440.png'); b.close()
