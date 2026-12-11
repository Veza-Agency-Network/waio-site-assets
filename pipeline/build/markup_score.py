"""Score page: ported board markup -> Webflow-ready sections (out/score.sections.json).
Steve (11 Dec): closing CTA becomes the orb CTA (the boxed CTA with a second URL field goes); FAQ kept as drawn
(the hub has no FAQ). The board's designer note under the FAQ is not page copy and is dropped."""
import re, json, os
from bs4 import BeautifulSoup
B = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(B, '..', 'out')
soup = BeautifulSoup(open(os.path.join(B, '..', 'port', 'score.markup.html')).read(), 'html.parser')
page = soup.select_one('.waio_page')
CALL, CONTACT, HUB = '/waio/book-a-call', '/contact', '/waio/hub-new'
def cls(el, *add): el['class'] = el.get('class', []) + [a for a in add if a not in el.get('class', [])]
def nostyle(el):
    if el.has_attr('style'): del el['style']
for sel in ['header.waio_mock-nav', '.waio_subnav', 'footer.waio_footer', '.waio-sc_note']:
    for e in page.select(sel): e.decompose()
STYLE2CLS = {
  'padding-bottom:128px': 'is-score', 'align-items:center': 'is-align-center', 'margin-top:16px': 'is-spaced',
  'margin-top: 24px; width: 497px': 'is-score-title', 'margin-top:24px;max-width:34ch': 'is-score-lead', 'margin-top:8px': 'is-gap-xs',
  'margin-top:18px': 'is-gap-s', 'margin-top:56px': 'waio_runs_scene', 'margin-top: 16px; width: 386px': 'is-read-title',
  'margin-top:18px;max-width:40ch': 'is-read-text', 'margin-top:28px': 'is-gap-m', 'height: 457px': 'is-read-card',
  '--w:33%': 'is-w-33', '--w:78%': 'is-w-78', '--w:40%': 'is-w-40', '--w:10%': 'is-w-10', '--w:50%': 'is-w-50',
  'font-size:15px': 'is-small',
}
# offers stack: same classes as the hub's (hub markup.py)
for p, k in zip(page.select('.waio_offers_plane'), ['is-top', 'is-mid', 'is-base']): nostyle(p); cls(p, k)
nostyle(page.select_one('.waio_offers_beam'))
for it, k, href in zip(page.select('.waio_offers_item'), ['is-agents', 'is-growth', 'is-foundations'], ['/waio/agents', '/waio/growth', '/waio/foundations']):
    nostyle(it); cls(it, k)
    h3 = it.find('h3'); nostyle(h3); h3['class'] = ['waio_offers_heading']
    for a in it.select('a'):
        t = a.get_text(' ', strip=True)
        a['href'] = CALL if t == 'Book a call' else href
missing = []
for el in page.find_all(style=True):
    if el.name in ('svg', 'path', 'rect', 'text', 'g', 'circle', 'line', 'stop', 'img'): continue
    if el.find_parent('section', class_='waio-sc_cl2'): continue
    st = el['style'].strip().rstrip(';'); c = STYLE2CLS.get(st)
    if c is None: missing.append((el.name, st)); continue
    nostyle(el); cls(el, c)
if missing: print('UNMAPPED STYLES:', missing)
# links
LINKS = {'Contact Us': CONTACT, 'Contact us': CONTACT, 'Get your score': '#aivc', 'Get the full report': '#aivc', 'Check another site': '#aivc', 'Back': '#aivc', 'Send my report': '#aivc'}
left = []
for a in page.select('a[href]'):
    if a['href'] not in ('#',) and not a['href'].endswith('.dc.html'): continue
    t = a.get_text(' ', strip=True)
    if a['href'].endswith('.dc.html') and 'growth' in a['href']: a['href'] = '/waio/growth'; continue
    if t in LINKS: a['href'] = LINKS[t]
    else: left.append(t)
if left: print('LINKS LEFT:', left)
# closing CTA: the orb section (same markup as the offer pages), copy from the board's boxed CTA
cl = page.select_one('section.waio-sc_cl2')
orb_src = json.load(open(os.path.join(OUT, 'foundations.sections.json')))[-1]['html']
orb = BeautifulSoup(orb_src, 'html.parser').section
orb.select_one('.waio_cta_head h2').clear(); orb.select_one('.waio_cta_head h2').append('Know where you stand.')
orb.select_one('.waio_cta_text').string = 'Get your score in seconds, then talk to us about moving it.'
lk = orb.select_one('.waio_cta_link a'); lk['href'] = '#aivc'; lk['data-ga'] = 'get-score'
lk.contents[0].replace_with('Get your score ')
cl.replace_with(orb)
for d in page.select('[hidden]'): d['hidden'] = 'hidden'
FIX = [('viewbox=', 'viewBox='), ('<lineargradient', '<linearGradient'), ('</lineargradient>', '</linearGradient>'), ('<radialgradient', '<radialGradient'),
       ('</radialgradient>', '</radialGradient>'), ('gradientunits=', 'gradientUnits='), ('gradienttransform=', 'gradientTransform='),
       ('preserveaspectratio=', 'preserveAspectRatio='), ('<clippath', '<clipPath'), ('</clippath>', '</clipPath>'), ('<textpath', '<textPath'), ('</textpath>', '</textPath>'), ('startoffset=', 'startOffset=')]
def fix(h):
    for a, b in FIX: h = h.replace(a, b)
    return h
secs = []
for top in page.find_all('section'):
    if top.find_parent('section'): continue
    c = top.get('class', []); secs.append({'name': '.'.join(c[:3]), 'html': fix(str(top))})
json.dump(secs, open(os.path.join(OUT, 'score.sections.json'), 'w'), indent=1)
print('sections:', [s['name'] for s in secs]); print('links:', sorted({a['href'] for a in page.select('a[href]')}))
ids = re.findall(r' id="([^"]+)"', ''.join(s['html'] for s in secs)); print('dup ids:', sorted({x for x in ids if ids.count(x) > 1}))
