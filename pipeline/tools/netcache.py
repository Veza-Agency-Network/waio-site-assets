"""Playwright route handler: external requests are fetched through the workspace proxy with curl
and cached on disk; analytics/tag hosts are blocked. Use: install(context)."""
import os, hashlib, subprocess, mimetypes
CACHE = '/home/claude/waio/.netcache'; os.makedirs(CACHE, exist_ok=True)
BLOCK = ('googletagmanager', 'google-analytics', 'hs-scripts', 'hubspot', 'linkedin', 'reddit', 'doubleclick', 'facebook', 'clarity')

def _handle(route):
    url = route.request.url
    if url.startswith('http://127.0.0.1') or url.startswith('data:'): return route.continue_()
    if any(b in url for b in BLOCK): return route.abort()
    key = hashlib.sha1(url.encode()).hexdigest(); f = os.path.join(CACHE, key)
    fresh = '.webflow.io' in url.split('/')[2] if '://' in url else False
    if fresh or not os.path.exists(f):
        r = subprocess.run(['curl', '-s', '-L', '-m', '30', '-o', f, '-w', '%{http_code} %{content_type}', url], capture_output=True, text=True)
        open(f + '.meta', 'w').write(r.stdout)
    meta = open(f + '.meta').read().split(' ', 1) if os.path.exists(f + '.meta') else ['200', '']
    code = int(meta[0] or 0)
    if code != 200 or not os.path.exists(f): return route.abort()
    ct = (meta[1] if len(meta) > 1 else '') or mimetypes.guess_type(url.split('?')[0])[0] or 'application/octet-stream'
    route.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': ct, 'access-control-allow-origin': '*'})

def install(ctx): ctx.route('**/*', _handle)
