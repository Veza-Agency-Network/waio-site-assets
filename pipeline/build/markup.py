"""Turn the ported hub board markup into Webflow-ready markup.
- drops the board's stand-in Veza nav (the real Nav component is used)
- sub nav: inline WAIO wordmark, real links
- every inline style becomes a class (waio.layers.css section 3)
- every '#' link gets its real destination (bound to Webflow pages after insert)
- footer lists become nav links; Veza logo inline SVG
- adds the hero poster (WebGL fallback)
Outputs: ../out/hub.inner.html (everything inside .waio_page) and ../out/links.json"""
import re, json, os
from bs4 import BeautifulSoup, NavigableString

B = os.path.dirname(__file__)
OUT = os.path.join(B, '..', 'out'); os.makedirs(OUT, exist_ok=True)
html = open(os.path.join(B, '..', 'port', 'hub.markup.html')).read()
soup = BeautifulSoup(html, 'html.parser')
page = soup.select_one('.waio_page')

PAGES = {  # path -> Webflow page id (internal links are bound to pages after insertion)
 '/waio/hub-new': '6b1be87a5fd630a4cc811f8c', '/waio/foundations': '6b0ddb0740f4ea6b67d02d9d', '/waio/growth': '6b0ddb08fa06e2e8752fbf23',
 '/waio/agents': '6b0ddb096db9c73db8e0626a', '/waio/ai-visibility-audit': '6b0ddacf901f4d6ad88daa55', '/waio/book-a-call': '6b0dbf27c7ee934cbdf9511e',
 '/services/answer-engine-optimization': '6b05ad4d638f87cf5d32facc', '/services/ai-content-strategy': '6b05b0a1666eeb89a9f7331b',
 '/services/technical-seo-audit': '6b05af5f58449e614d25d9bc', '/webflow-agency/conversion-rate-optimization': '6b05ae46208ec38088198c48',
 '/webflow-agency': '6b0468daec01cf8ba2cdb737', '/services/migrations': '6b00aafd0e4a78284ebbe603', '/services/creative': '6b00aadd91d7944fba775703',
 '/case-studies': '6ac6b076383e46e733dd5afc', '/about-us': '6b0ddacee2ff649d9f303732', '/contact': '6b00a62f7cc712beb1638a29',
 '/blog': '6ac6aac3d5df0944c163f832', '/resources': '6b030cb5930835fccdc21869', '/glossary': '6ac5335c8295be0f073ca335',
}
CMS = ['/case-studies/tsia', '/case-studies/concordium', '/case-studies/grata', '/resources/ebooks/webflow-mcp-readiness-checklist',
       '/legal/privacy-policy', '/legal/terms-of-service']
FILES = ['/llms.txt', '/sitemap.xml']
SCORE, CALL = '/waio/ai-visibility-audit', '/waio/book-a-call'

def cls(el, *add):
    c = el.get('class', []) + [a for a in add if a not in el.get('class', [])]
    el['class'] = c
def nostyle(el):
    if el.has_attr('style'): del el['style']

# 1 stand-in nav out
page.select_one('header.waio_mock-nav').decompose()

# 2 sub nav
sn = page.select_one('.waio_subnav')
wordmark = page.select_one('svg.waio_footer_wordmark')
brand = sn.find('a')
brand['href'] = '/waio/hub-new'; brand['class'] = ['waio_subnav_brand']
brand.img.replace_with(BeautifulSoup(re.sub(r'class="[^"]*"', 'class="waio_subnav_logo" aria-hidden="true" focusable="false"', str(wordmark), count=1).replace(' role="img"', '').replace(' aria-label="WAIO"', ''), 'html.parser'))
for a, href in zip(sn.select('nav a'), ['/waio/hub-new', '/waio/foundations', '/waio/growth', '/waio/agents', SCORE]):
    a['href'] = href; cls(a, 'waio_subnav_link'); a['class'] = [c for c in a['class'] if c != 'is-current']
    if a.has_attr('aria-current'): del a['aria-current']
right = sn.select_one('.waio-sc_r')
if right and not right.get_text(strip=True): right.decompose()

# 3 hero: links, tile note, poster
tiles = page.select('.waio_tile')
tiles[0]['href'] = SCORE; tiles[1]['href'] = CALL
for sp in page.select('.waio_tile_text span[style]'): nostyle(sp); cls(sp, 'waio_tile_note')
hero = page.select_one('.waio_hero')
poster = soup.new_tag('div', attrs={'class': 'waio_hero_poster', 'aria-hidden': 'true'})
poster.append(BeautifulSoup(re.sub(r'class="[^"]*"', 'class="waio_hero_poster-mark" aria-hidden="true" focusable="false"', str(wordmark), count=1).replace(' role="img"', '').replace(' aria-label="WAIO"', ''), 'html.parser'))
hero.select_one('.waio_hero_veil').insert_after(poster)

# 4 shift
page.select_one('.waio_shift_action a')['href'] = SCORE

# 5 slider
sl = page.select_one('[data-slider]')
g = sl.select_one('.waio_grid'); nostyle(g); cls(g, 'is-align-end')
h = sl.select_one('.waio_heading-h2'); nostyle(h); cls(h, 'is-slider-title')
c = sl.select_one('.waio_col-9-12'); nostyle(c); cls(c, 'is-end')
for p in sl.select('.waio_slide_text p.waio_body'): nostyle(p); cls(p, 'is-slide')
for a, href in zip(sl.select('.waio_slide_text a.waio_text-link'), ['/services/answer-engine-optimization', '/services/ai-content-strategy',
        '/services/technical-seo-audit', '/webflow-agency/conversion-rate-optimization', '/webflow-agency', '/waio/agents']):
    nostyle(a); cls(a, 'is-slide'); a['href'] = href

# 6 proof
secs = page.select('section.waio_section')
proof = [s for s in secs if s.select_one('.waio_proof')][0]
h = proof.select_one('.waio_heading-h2'); nostyle(h); cls(h, 'is-spaced')
for a, href in zip(proof.select('.waio_proof_card'), ['/case-studies/tsia', '/case-studies/concordium', '/case-studies/grata']): a['href'] = href

# 7 offers
for p, k in zip(page.select('.waio_offers_plane'), ['is-top', 'is-mid', 'is-base']): nostyle(p); cls(p, k)
nostyle(page.select_one('.waio_offers_beam'))
for it, k, href in zip(page.select('.waio_offers_item'), ['is-agents', 'is-growth', 'is-foundations'], ['/waio/agents', '/waio/growth', '/waio/foundations']):
    nostyle(it); cls(it, k); it.select_one('.waio_button')['href'] = href
    h3 = it.find('h3'); nostyle(h3); h3['class'] = ['waio_offers_heading']

# 8 how it runs
runs = [s for s in secs if s.select_one('.waio_steps')][0]
hd = runs.select_one('.waio_container > div[style]'); nostyle(hd); hd['class'] = ['waio_runs_head']
h = runs.select_one('.waio_heading-h2'); nostyle(h); cls(h, 'is-spaced')

# 9 fit
fit = page.select_one('[data-fit]')
g = fit.select_one('.waio_grid'); nostyle(g); cls(g, 'is-align-end')
h = fit.select_one('.waio_heading-h2'); nostyle(h); cls(h, 'is-fit-title')
lab = fit.select_one('.waio_fit_signal .waio_eyebrow.is-muted'); nostyle(lab); lab['class'] = ['waio_eyebrow', 'waio_fit_signal-label']
nostyle(fit.select_one('.waio_fit_signal .waio_fit_status'))
nostyle(fit.select_one('.waio_fit_meter-label'))
fit.select_one('.waio_fit_cta')['href'] = CALL

# 10 ask: question CTAs get real hrefs; label becomes aria-label on the input
for b in page.select('.waio_ask_question'):
    cta = b.get('data-cta', '')
    if cta: b['data-cta-href'] = CALL if cta == 'Book a Call' else SCORE
lab = page.select_one('label[for="apin"]'); inp = page.select_one('#apin')
inp['aria-label'] = lab.get_text(strip=True); cls(inp, 'waio_ask_input'); lab.decompose()

# 11 orb CTA
orb = page.select_one('.waio_cta')
mark = orb.select_one('.waio_cta_head svg'); nostyle(mark); cls(mark, 'waio_cta_mark')
orb.select_one('a.waio_cta_orb')['href'] = CALL
orb.select_one('.waio_cta_link a')['href'] = SCORE

# 12 footer
ft = page.select_one('footer.waio_footer')
logo = BeautifulSoup(open(os.path.join(B, 'veza-logo.svg')).read(), 'html.parser').svg
logo['class'] = ['waio_footer_logo']; logo['role'] = 'img'; logo['aria-label'] = 'Veza Digital'; del logo['aria-hidden']
ft.select_one('img').replace_with(logo)
cta = ft.select_one('.waio_footer_cta')
cta.select_one('a.waio_button')['href'] = CALL
tl = cta.select_one('a.waio_text-link'); nostyle(tl); cls(tl, 'is-small'); tl['href'] = SCORE
FOOT = {'Overview': '/waio/hub-new', 'WAIO Foundations': '/waio/foundations', 'WAIO Growth': '/waio/growth', 'WAIO Agents': '/waio/agents',
        'AI Visibility Audit': SCORE, 'Webflow agency': '/webflow-agency', 'Migrations': '/services/migrations', 'Technical SEO': '/services/technical-seo-audit',
        'Answer engine optimization': '/services/answer-engine-optimization', 'Creative': '/services/creative', 'Work': '/case-studies',
        'About': '/about-us', 'Contact': '/contact', 'Blog': '/blog', 'Guides': '/resources', 'Glossary': '/glossary',
        'Webflow MCP Readiness Checklist': '/resources/ebooks/webflow-mcp-readiness-checklist', '/llms.txt': '/llms.txt', '/sitemap.xml': '/sitemap.xml'}
dropped = []
for col in ft.select('.waio_footer_cols > div'):
    h4 = col.find('h4'); label = h4.get_text(strip=True)
    nav = soup.new_tag('nav', attrs={'class': 'waio_footer_nav', 'aria-label': label})
    for li in col.find('ul').find_all('li', recursive=False):
        a = li.find('a')
        if a is None: nav.append(li.find('span')); continue   # the "structured data" status line
        t = a.get_text(strip=True)
        if t not in FOOT: dropped.append(t); continue
        a['href'] = FOOT[t]; nav.append(a)
    col.find('ul').replace_with(nav)
    cls(h4, 'waio_footer_heading')
for a, href in zip(ft.select('.waio_footer_links a'), ['/legal/privacy-policy', '/legal/terms-of-service', '#main-content']): a['href'] = href

# checks
left = [str(e)[:120] for e in page.select('[style]') if e.name not in ('rect', 'text', 'path', 'svg', 'g', 'circle', 'line', 'stop', 'linearGradient')]
hashes = [str(a)[:100] for a in page.select('a[href="#"]')]
inner = ''.join(str(c) for c in page.contents)
# SVG is case-sensitive: restore camelCase names the HTML parser lowercased
for a, b in [('viewbox=', 'viewBox='), ('<lineargradient', '<linearGradient'), ('</lineargradient>', '</linearGradient>'),
             ('<radialgradient', '<radialGradient'), ('</radialgradient>', '</radialGradient>'), ('gradientunits=', 'gradientUnits='),
             ('gradienttransform=', 'gradientTransform='), ('preserveaspectratio=', 'preserveAspectRatio='), ('<clippath', '<clipPath'),
             ('</clippath>', '</clipPath>'), ('clippathunits=', 'clipPathUnits='), ('<fegaussianblur', '<feGaussianBlur'), ('stddeviation=', 'stdDeviation=')]:
    inner = inner.replace(a, b)
# one wordmark drawn three times: give each copy its own gradient ids
def reid(html, cls, pre):
    i = html.find(cls); j = html.find('</svg>', i)
    seg = html[i:j].replace('id="ftg"', f'id="{pre}g"').replace('id="ftf"', f'id="{pre}f"').replace('url(#ftg)', f'url(#{pre}g)').replace('url(#ftf)', f'url(#{pre}f)')
    return html[:i] + seg + html[j:]
inner = reid(inner, 'class="waio_subnav_logo"', 'sn')
inner = reid(inner, 'class="waio_hero_poster-mark"', 'hp')
ids = re.findall(r' id="([^"]+)"', inner)
print('duplicate ids:', sorted({x for x in ids if ids.count(x) > 1}))
open(os.path.join(OUT, 'hub.inner.html'), 'w').write(inner)
links = sorted({a['href'] for a in page.select('a[href]')})
json.dump({'pages': PAGES, 'cms': CMS, 'files': FILES, 'used': links}, open(os.path.join(OUT, 'links.json'), 'w'), indent=1)
print('inline styles left:', left); print('# links left:', hashes); print('dropped footer items:', dropped)
print('unmapped hrefs:', [l for l in links if l not in PAGES and l not in CMS and l not in FILES and not l.startswith('#')])
print('bytes', len(inner))
