import sys, os, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netcache as localrel
URL='https://vezadigital.webflow.io/waio/hub-new'
PROBE='''(()=>{const log=[];window.__log=log;const t0=performance.now();let seen={};
 function tick(){const n=performance.now();const h=document.querySelector('.waio_hero_content h1'),l=document.querySelector('.waio_logos'),e=document.querySelector('.waio_hero_content .waio_eyebrow'),tl=document.querySelector('.waio_hero_content .waio_tiles');
  [['eyebrow',e],['h1',h],['tiles',tl],['logos',l]].forEach(([k,el])=>{if(!el)return;const o=+getComputedStyle(el).opacity;if(o>0.02&&!seen[k+'In']){seen[k+'In']=1;log.push([k+' starts',Math.round(n)])}if(o>0.98&&!seen[k+'Full']){seen[k+'Full']=1;log.push([k+' full',Math.round(n)])}});
  if(window.WAIO&&WAIO.heroAt&&!seen.hero){seen.hero=1;log.push(['scene start',Math.round(WAIO.heroAt)])}
  if(n<9000)requestAnimationFrame(tick)} requestAnimationFrame(tick)})()'''
def run(b,label,cores,reduced=False,w=1440):
    ctx=b.new_context(viewport={'width':w,'height':900},reduced_motion='reduce' if reduced else 'no-preference',is_mobile=w<800)
    ctx.add_init_script(f"Object.defineProperty(navigator,'hardwareConcurrency',{{get:()=>{cores}}});Object.defineProperty(navigator,'deviceMemory',{{get:()=>8}});")
    ctx.add_init_script(PROBE); localrel.install(ctx); pg=ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL, wait_until='commit', timeout=120000)
    shots=[]
    for ms in (700,1500,2300,3400):
        pg.wait_for_timeout(ms - (shots[-1] if shots else 0)); shots.append(ms)
        if label=='3D 1440': pg.screenshot(path=f'/home/claude/waio/shots/intro-{ms}.png')
    pg.wait_for_timeout(2500)
    print(label, pg.evaluate('window.__log'), 'poster', pg.evaluate("document.querySelector('.waio_hero').classList.contains('is-poster')"), 'intro class left', pg.evaluate("document.documentElement.classList.contains('waio-intro')"), 'btn', pg.evaluate("(()=>{const b=document.querySelector('.waio_motion-button');return b?getComputedStyle(b).opacity:null})()"), errs)
    ctx.close()
if __name__ == "__main__":
  with sync_playwright() as p:
        b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"])
        run(b,'3D 1440',8); run(b,'3D 390',8,w=390); run(b,'poster',2); run(b,'reduced',8,True)
        b.close()
