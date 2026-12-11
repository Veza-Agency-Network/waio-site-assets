import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; mod=importlib.import_module(sys.argv[2] if len(sys.argv)>2 else 'netcache')
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); mod.install(ctx); pg=ctx.new_page()
    pg.goto(sys.argv[1], wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    print(json.dumps(pg.evaluate('''()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.bottom+scrollY)]};
     return {hero:q('.waio_hero'), tiles:q('.waio_hero_actions'), logosSec:q('.waio_section.is-tight-top'), logos:q('.waio_logos'), shiftSec:q('.waio_section.is-shift'), shiftEyebrow:q('.is-shift .waio_eyebrow'),
       offersSec:q('.waio_section.is-offers'), offers:q('.waio_offers'), offersHead:q('.waio_offers_head'), planes:[...document.querySelectorAll('.waio_offers_plane')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.bottom+scrollY)]}), stack:q('.waio_offers_stack'), note:q('.waio_offers_note'),
       runs:q('.waio_runs_visual'), steps:q('.waio_steps'), step:q('.waio_step')}}'''),indent=0))
    for sel,name in (('.waio_section.is-tight-top','logos'),('.waio_section.is-offers','offers'),('.waio_steps','steps')):
        top=pg.evaluate(f"document.querySelector('{sel}').getBoundingClientRect().top+scrollY")
        pg.evaluate(f"scrollTo(0,{top}-200)"); pg.wait_for_timeout(1500)
        h=pg.evaluate('document.documentElement.scrollHeight')
        pg.screenshot(path=f'/home/claude/waio/shots/mob-{name}.png')
    b.close()
