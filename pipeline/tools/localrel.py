"""Route WAIO dist files to local builds and strip SRI from the staging document, for pre-release testing."""
import re, os, subprocess
DIST='/home/claude/waio-site-assets/dist'
LOADER='<script>(function(){if(window.matchMedia&&matchMedia("(max-width: 767px)").matches)return;var s=document.createElement("script");s.src="SRC";s.integrity="INTEGRITY";s.crossOrigin="anonymous";document.body.appendChild(s)})()</script>'
HEADJS='<script>document.documentElement.classList.add("waio-intro");setTimeout(function(){document.documentElement.classList.remove("waio-intro")},3500)</script>'
def install(ctx):
    import netcache
    def doc(route):
        r=subprocess.run(['curl','-s','-m','60',route.request.url],capture_output=True)
        html=r.stdout.decode('utf8','replace'); html=re.sub(r'\sintegrity="[^"]*"','',html); html=re.sub(r's\.integrity="[^"]*";','',html)
        if 'waio-intro' not in html: html=html.replace('</head>', HEADJS+'</head>',1)
        m=re.search(r'<script defer src="([^"]*waio-hub\.min\.js)"[^>]*></script>', html)
        if m: html=html.replace(m.group(0), LOADER.replace('SRC', m.group(1)).replace('INTEGRITY',''))
        route.fulfill(status=200, body=html, headers={'content-type':'text/html; charset=utf-8'})
    def asset(route):
        f=route.request.url.split('/dist/')[1].split('?')[0]
        ct='text/css' if f.endswith('.css') else 'application/javascript'
        route.fulfill(status=200, body=open(os.path.join(DIST,f),'rb').read(), headers={'content-type':ct,'access-control-allow-origin':'*'})
    netcache.install(ctx)
    ctx.route('**/waio-site-assets@*/dist/**', asset)
    ctx.route(re.compile(r'https://vezadigital\.webflow\.io/waio/hub-new.*'), doc)
