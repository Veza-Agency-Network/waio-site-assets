"""Template pages (Foundations, Growth, Agents): turn the ported board markup into Webflow-ready sections.
- the stand-in Veza nav, the sub nav, logo marquee, fit check and footer are dropped (Webflow components)
- every inline style becomes a class (src/waio.template.css)
- every '#' link gets its real destination (bound to Webflow pages after insert)
- ask label becomes aria-label on the input; hidden answers use hidden="hidden"
Usage: python3 markup_tpl.py <page>  ->  ../out/<page>.sections.json (ordered list of {name, html}) and ../out/<page>.links.json"""
import re, json, os, sys
from bs4 import BeautifulSoup
B = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(B, '..', 'out')
name = sys.argv[1] if len(sys.argv) > 1 else 'foundations'
soup = BeautifulSoup(open(os.path.join(B, '..', 'port', f'{name}.markup.html')).read(), 'html.parser')
page = soup.select_one('.waio_page')
HUB, CALL, SCORE, CONTACT = '/waio/hub-new', '/waio/book-a-call', '/waio/ai-visibility-audit', '/contact'
def cls(el, *add): el['class'] = el.get('class', []) + [a for a in add if a not in el.get('class', [])]
def nostyle(el):
    if el.has_attr('style'): del el['style']
STYLE2CLS = {  # inline style -> class added (waio.template.css section 1)
  'margin-top:14px': 'is-spaced', 'margin-top:24px': 'is-gap-l', 'margin-top:48px;align-items:center': 'is-covers', 'margin-top:56px': 'waio_runs_scene',
  'width: 410px': 'is-paths-title', 'margin-top:16px': 'is-paths-text', 'font-size:15px': 'is-small', 'top:78%': 'is-layer-1', 'top:50%': 'is-layer-2', 'top:22%': 'is-layer-3', 'margin-top:18px;max-width:46ch': 'is-intro',
}
# 1 components and stand-ins out
for sel in ['header.waio_mock-nav', '.waio_subnav', 'footer.waio_footer', '.waio-sc_note']:  # .waio-sc_note: board annotations, not page copy
    for e in page.select(sel): e.decompose()
logos = page.select_one('.waio_logos_marquee'); logos_sec = logos.find_parent('section') if logos else None
fit = page.select_one('section[data-fit]')
# 2 inline styles
missing = []
for el in page.find_all(style=True):
    if el.name in ('svg', 'path', 'rect', 'text', 'g', 'circle', 'line', 'stop', 'img'): continue
    st = el['style'].strip().rstrip(';')
    if el.name == 'label': continue
    if el.find_parent('section', attrs={'data-fit': True}): continue
    c = STYLE2CLS.get(st)
    if c is None: missing.append((el.name, st)); continue
    nostyle(el); cls(el, c)
if missing: print('UNMAPPED STYLES:', missing)
# 3 links by visible text (per page). Internal links are bound to Webflow pages after insertion.
LINKS = {
  'Book a Call': CALL, 'Contact Us': CONTACT, 'How WAIO works': HUB, 'WAIO': HUB, 'WAIO Score': SCORE,
  'WAIO Growth': '/waio/growth', 'WAIO Agents': '/waio/agents', 'WAIO Foundations': '/waio/foundations',
  'Explore WAIO Growth': '/waio/growth', 'Explore WAIO Agents': '/waio/agents', 'Explore WAIO Foundations': '/waio/foundations',
  'Webflow MCP Readiness Checklist': '/resources/ebooks/webflow-mcp-readiness-checklist',
  # Foundations service chips
  'Webflow development': '/webflow-agency', 'Webflow Enterprise': '/webflow-agency/webflow-enterprise-agency', 'Webflow maintenance': '/webflow-agency/webflow-maintenance',
  'creative work': '/services/creative', 'web design': '/services/creative/web-design', 'visual identity': '/services/creative/visual-identity-branding',
  'migrations to Webflow': '/services/migrations', 'integrations': '/webflow-agency/webflow-integrations', 'apps': '/webflow-agency/webflow-apps',
  # proof tiles (CMS case studies)
  'Liquibase': '/case-studies/liquibase', 'TSIA (GA4)': '/case-studies/tsia', 'Concordium (GA4)': '/case-studies/concordium', 'Grata (GA4)': '/case-studies/grata',
  # Growth services and inline links
  '01 Answer engine optimization': '/services/answer-engine-optimization', '02 Webflow SEO': '/webflow-agency/webflow-seo', '03 Technical SEO audit': '/services/technical-seo-audit',
  '04 Link building strategy': '/services/link-building-strategy', '05 SEO content optimization': '/services/seo-content-optimization', '06 Conversion rate optimization': '/webflow-agency/conversion-rate-optimization',
  'B2B growth marketing': '/services/marketing-strategy', 'baseline': SCORE, 'content strategy services': '/services/marketing-strategy/content-strategy', 'Shipwell': '/case-studies/shipwell', 'Chili Piper': '/case-studies/chili-piper', 'Grata': '/case-studies/grata',
}
left = []
for a in page.select('a[href]'):
    if a['href'] != '#' and not a['href'].endswith('.dc.html'): continue
    t = a.get_text(' ', strip=True)
    if 'waio_proof_card' in a.get('class', []): t = a.select_one('.waio_proof_source').get_text(' ', strip=True)
    if 'waio_cta_orb' in a.get('class', []): t = 'Book a Call'
    if t in LINKS: a['href'] = LINKS[t]
    else: left.append(t)
if left: print('LINKS LEFT:', left)
# 3b Growth globe (Steve, 11 Dec): keep the globe, relabel the data to a listed Growth service. Proposal: AI answers
#    citing the page in each market (answer engine optimization), still labelled Sample data. Needs Steve's sign-off.
GLOBE = {'chip': 'AI answers', 'chipValue': '3 engines · 9 markets', 'tag': 'Cited',
         # v0.3.2: click to switch, card scale 1.08 with even 30px gaps, chip aligned to the cards
         'click': True, 'cs': 1.08, 'ct': [119, 339, 559], 'chipAt': [96, 48],
         'markets': [{'code': 'ChatGPT', 'path': 'New York', 'lat': 40.7, 'lon': -74, 'city': 'New York'},
                     {'code': 'Perplexity', 'path': 'Berlin', 'lat': 52.5, 'lon': 13.4, 'city': 'Berlin'},
                     {'code': 'Gemini', 'path': 'Tokyo', 'lat': 35.7, 'lon': 139.7, 'city': 'Tokyo'}]}
for g in page.select('[data-scene="globe"]'):
    o = json.loads(g.get('data-opts') or '{}'); o.update(GLOBE); g['data-opts'] = json.dumps(o)
# 4 ask: label -> aria-label, input class; hidden answers get hidden="hidden"
lab = page.select_one('label[for="apin"]'); inp = page.select_one('#apin')
if lab and inp: inp['aria-label'] = lab.get_text(strip=True); cls(inp, 'waio_ask_input'); lab.decompose()
for d in page.select('[hidden]'): d['hidden'] = 'hidden'
for b in page.select('.waio_ask_question'):
    cta = b.get('data-cta', '')
    if cta: b['data-cta-href'] = CALL if cta == 'Book a Call' else SCORE
# 5 closing CTA: the orb is named by its visible label (hub v0.1.7), arrow hidden
orb = page.select_one('a.waio_cta_orb')
if orb and orb.has_attr('aria-label'): del orb['aria-label']
lab = page.select_one('.waio_cta_orb-label')
if lab and lab.has_attr('aria-hidden'): del lab['aria-hidden']
for sv in (lab.find_all('svg') if lab else []): sv['aria-hidden'] = 'true'
mark = page.select_one('.waio_cta_head svg')
if mark: nostyle(mark); cls(mark, 'waio_cta_mark')
# 6 sections in order, with markers where components go
FIX = [('viewbox=', 'viewBox='), ('<lineargradient', '<linearGradient'), ('</lineargradient>', '</linearGradient>'), ('<radialgradient', '<radialGradient'),
       ('</radialgradient>', '</radialGradient>'), ('gradientunits=', 'gradientUnits='), ('gradienttransform=', 'gradientTransform='),
       ('preserveaspectratio=', 'preserveAspectRatio='), ('<clippath', '<clipPath'), ('</clippath>', '</clipPath>'), ('<textpath', '<textPath'), ('</textpath>', '</textPath>'),
       ('startoffset=', 'startOffset=')]
def fix(h):
    for a, b in FIX: h = h.replace(a, b)
    return h
secs = []
for top in page.find_all(['section'], recursive=True):
    if top.find_parent('section'): continue
    if top is logos_sec: secs.append({'name': 'COMPONENT:WAIO / Logo Marquee'}); continue
    if top is fit: secs.append({'name': 'COMPONENT:WAIO / Fit Check'}); continue
    c = top.get('class', []); nm = '.'.join(c[:3]) + ('[' + top.get('data-p', '') + ']')
    secs.append({'name': nm, 'html': fix(str(top))})
json.dump(secs, open(os.path.join(OUT, f'{name}.sections.json'), 'w'), indent=1)
links = sorted({a['href'] for a in page.select('a[href]')})
json.dump(links, open(os.path.join(OUT, f'{name}.links.json'), 'w'), indent=1)
ids = re.findall(r' id="([^"]+)"', ''.join(s.get('html', '') for s in secs))
print('sections:', [s['name'] for s in secs]); print('links:', links); print('dup ids:', sorted({x for x in ids if ids.count(x) > 1}))
