"""Template page sections -> WHTML insertion units. <button>/<form> become placeholders (rebuilt as DOM elements).
Usage: wf_plan_tpl.py <page> -> ../out/<page>.plan.json"""
import json, os, sys
from bs4 import BeautifulSoup, NavigableString, Tag
B = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(B, '..', 'out'); name = sys.argv[1]
FIX = [('viewbox=', 'viewBox='), ('<lineargradient', '<linearGradient'), ('</lineargradient>', '</linearGradient>'), ('<radialgradient', '<radialGradient'),
       ('</radialgradient>', '</radialGradient>'), ('gradientunits=', 'gradientUnits='), ('gradienttransform=', 'gradientTransform='),
       ('preserveaspectratio=', 'preserveAspectRatio='), ('<clippath', '<clipPath'), ('</clippath>', '</clipPath>'), ('<textpath', '<textPath'), ('</textpath>', '</textPath>'), ('startoffset=', 'startOffset=')]
def fix(h):
    for a, b in FIX: h = h.replace(a, b)
    return h
RES = {'type', 'class', 'id', 'for'}
def inner_parts(el):
    out = []
    for c in el.contents:
        if isinstance(c, NavigableString):
            t = str(c).strip()
            if t: out.append(f'<span>{t}</span>')
        elif isinstance(c, Tag): out.append(fix(str(c)))
    return out
def spec(el, ph):
    attrs = {k: (' '.join(v) if isinstance(v, list) else v) for k, v in el.attrs.items() if k not in RES}
    s = {'ph': ph, 'tag': el.name, 'classes': el.get('class', []), 'attrs': attrs, 'id': el.get('id'), 'type': el.get('type')}
    if el.name == 'form': s['children'] = [spec(c, None) for c in el.find_all(['input', 'button'], recursive=False)]
    else: s['inner'] = inner_parts(el) if el.name == 'button' else []
    return s
units, n = [], 0
for sec in json.load(open(os.path.join(OUT, f'{name}.sections.json'))):
    if 'html' not in sec: units.append({'name': sec['name']}); continue
    soup = BeautifulSoup(sec['html'], 'html.parser'); top = soup.find(True); specs = []
    for el in top.find_all(['form', 'button']):
        if el.name == 'button' and el.find_parent('form'): continue
        n += 1; ph = f'ph{n}'; specs.append(spec(el, ph))
        # placeholder keeps the button's classes first (so the importer creates them as base styles) and its inner
        # content, which is moved into the rebuilt <button> afterwards; forms are rebuilt whole
        c = ' '.join(el.get('class', []) + ['waio_ph']) if el.name == 'button' else 'waio_ph'
        inner = ''.join(str(x) for x in el.contents) if el.name == 'button' else ''
        inner = ''.join(f'<span>{str(x).strip()}</span>' if isinstance(x, NavigableString) and str(x).strip() else (str(x) if isinstance(x, Tag) else '') for x in el.contents) if el.name == 'button' else ''
        el.replace_with(BeautifulSoup(f'<div class="{c}" data-ph="{ph}">{inner}</div>', 'html.parser'))
    units.append({'name': sec['name'], 'html': fix(str(top)), 'controls': specs})
json.dump(units, open(os.path.join(OUT, f'{name}.plan.json'), 'w'), indent=1)
for u in units: print(u['name'], len(u.get('html', '')), len(u.get('controls', [])))
