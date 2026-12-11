"""Local preview of a template page: the staging hub page (real Nav, site CSS, site scripts, WAIO components)
with <main> rebuilt from out/<page>.sections.json and local dist files. Usage: harness_tpl.py <page>"""
import re, os, sys, json
from bs4 import BeautifulSoup
B = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(B, '..', 'test')
name = sys.argv[1] if len(sys.argv) > 1 else 'foundations'
s = open('/tmp/waio-live.html').read()
soup = BeautifulSoup(s, 'html.parser')
main = soup.select_one('main.waio_main')
comp = {'COMPONENT:WAIO / Logo Marquee': str(main.select_one('section.waio_section.is-plain.is-tight-top')),
        'COMPONENT:WAIO / Fit Check': str(main.select_one('section[data-fit]'))}
inner = ''.join(comp[x['name']] if 'html' not in x else x['html'] for x in json.load(open(os.path.join(B, '..', 'out', f'{name}.sections.json'))))
i = s.find('>', s.find('<main')) + 1; j = s.find('</main>')
out = s[:i] + inner + s[j:]
out = out.replace('data-waio="hub"', f'data-waio="{name}"', 1)
out = re.sub(r'<script>document\.documentElement\.classList\.add\("waio-intro"\)[^<]*</script>', '', out)
out = re.sub(r'<link[^>]*waio\.min\.css[^>]*>', '<link rel="stylesheet" href="waio.css">', out)
out = re.sub(r'<script[^>]*waio\.min\.js[^>]*></script>', '<script defer src="waio.js"></script>', out)
out = re.sub(r'<script>\(function\(\)\{if\(window\.matchMedia[^<]*waio-hub[^<]*</script>', '', out)
out = re.sub(r'<title>[^<]*</title>', f'<title>WAIO {name} (local test)</title>', out, count=1)
open(os.path.join(T, f'{name}-site.html'), 'w').write(out)
print('ok', len(out), 'cdn refs left:', out.count('waio-site-assets'))
