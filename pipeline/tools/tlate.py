import sys, os, re, subprocess
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import localrel
from tintro import PROBE
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"])
    ctx=b.new_context(viewport={'width':1440,'height':900}); ctx.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});"); ctx.add_init_script(PROBE); localrel.install(ctx)
    def doc(route):
        html=subprocess.run(['curl','-s','-m','60',route.request.url],capture_output=True).stdout.decode()
        html=re.sub(r'\sintegrity="[^"]*"','',html)
        if 'waio-intro' not in html: html=html.replace('</head>', localrel.HEADJS+'</head>',1)
        m=re.search(r'<script defer src="([^"]*waio-hub\.min\.js)"[^>]*></script>', html)
        html=html.replace(m.group(0), '<script>setTimeout(function(){var s=document.createElement("script");s.src="%s";document.body.appendChild(s)},3000)</script>' % m.group(1))
        route.fulfill(status=200, body=html, headers={'content-type':'text/html; charset=utf-8'})
    ctx.route(re.compile(r'https://vezadigital\.webflow\.io/waio/hub-new.*'), doc)
    pg=ctx.new_page(); pg.goto('https://vezadigital.webflow.io/waio/hub-new', wait_until='commit', timeout=120000); pg.wait_for_timeout(7000)
    print('late scene', pg.evaluate('window.__log')); b.close()
