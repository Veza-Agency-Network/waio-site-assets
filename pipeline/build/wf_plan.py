"""Split the Webflow-ready hub markup into insertion units for the Webflow MCP.
<button> and <form> cannot go through the WHTML importer (it turns buttons into links and forms
into Webflow forms), so each is swapped for a placeholder and described as a spec to rebuild as
real DOM elements. Output: ../out/plan.json"""
import json, os, re
from bs4 import BeautifulSoup, NavigableString, Tag
B = os.path.dirname(__file__); OUT = os.path.join(B, '..', 'out')
soup = BeautifulSoup(open(os.path.join(OUT, 'hub.inner.html')).read(), 'html.parser')
RESERVED = {'type', 'class', 'id', 'for'}
units, n = [], 0
FIX = [('viewbox=', 'viewBox='), ('<lineargradient', '<linearGradient'), ('</lineargradient>', '</linearGradient>'),
       ('<radialgradient', '<radialGradient'), ('</radialgradient>', '</radialGradient>'), ('gradientunits=', 'gradientUnits='),
       ('gradienttransform=', 'gradientTransform='), ('preserveaspectratio=', 'preserveAspectRatio='), ('<clippath', '<clipPath'), ('</clippath>', '</clipPath>')]
def fix(h):
    for a, b in FIX: h = h.replace(a, b)
    return h

def inner_parts(el):
    parts = []
    for c in el.contents:
        if isinstance(c, NavigableString):
            t = str(c).strip()
            if t: parts.append(f'<span>{t}</span>')
        elif isinstance(c, Tag): parts.append(fix(str(c)))
    return parts

def spec(el, ph):
    attrs = {k: (' '.join(v) if isinstance(v, list) else v) for k, v in el.attrs.items() if k not in RESERVED}
    s = {'ph': ph, 'tag': el.name, 'classes': el.get('class', []), 'attrs': attrs, 'id': el.get('id')}
    if el.name == 'form':
        s['children'] = [spec(c, None) for c in el.find_all(['input', 'button'], recursive=False)]
    else:
        s['inner'] = inner_parts(el) if el.name == 'button' else []
    return s

for top in [c for c in soup.contents if isinstance(c, Tag)]:
    name = (top.get('class') or [top.name])[0] + ('' if not top.get('class') or len(top['class']) < 2 else '.' + top['class'][1])
    specs = []
    for el in top.find_all(['form', 'button']):
        if el.name == 'button' and el.find_parent('form'): continue
        n += 1; ph = f'ph{n}'
        specs.append(spec(el, ph))
        el.replace_with(BeautifulSoup(f'<div class="waio_ph" data-ph="{ph}"></div>', 'html.parser'))
    units.append({'name': name, 'tag': top.name, 'bytes': len(fix(str(top))), 'html': fix(str(top)), 'controls': specs})
json.dump(units, open(os.path.join(OUT, 'plan.json'), 'w'), indent=1)
classes = sorted({c for u in units for s in u['controls'] for c in s['classes'] + [cc for ch in s.get('children', []) for cc in ch['classes']]})
for u in units: print(f"{u['name']:<28} {u['bytes']:>7}  controls: {len(u['controls'])}")
print('control classes:', classes)
