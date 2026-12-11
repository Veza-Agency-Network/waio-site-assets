// Port a WAIO Claude Design board into namespaced, Webflow-safe CSS / markup / JS.
// One bijective class map is applied everywhere, so behaviour is preserved exactly.
// Usage: node port.js <board-name>   (reads ../boards/<name>.{clean.css,markup.html,js})
const fs = require('fs'), path = require('path');
const postcss = require('postcss'), sp = require('postcss-selector-parser');
const acorn = require('acorn'), walk = require('acorn-walk'), MagicString = require('magic-string').default || require('magic-string');

const name = process.argv[2] || 'hub';
const B = path.join(__dirname, '..', 'boards');
const OUT = path.join(__dirname, '..', 'port'); fs.mkdirSync(OUT, { recursive: true });
let css = fs.readFileSync(`${B}/${name}.clean.css`, 'utf8');
let markup = fs.readFileSync(`${B}/${name}.markup.html`, 'utf8');
let js = fs.readFileSync(`${B}/${name}.js`, 'utf8');

const manual = JSON.parse(fs.readFileSync(process.env.MAP || path.join(__dirname, 'classmap.json'), 'utf8'));
if (process.env.MAP && name !== 'hub' && name !== 'score') manual.sl = 'waio_service-link'; // template .sl is a link chip, not the hub slide
const SITE_RESERVED = new Set(['is-fallback', 'is-inset', 'is-looping', 'is-paused']);
const seen = new Set(), modPos = new Map(); // name -> {first:n, later:n}
const note = (c, first) => { seen.add(c); const m = modPos.get(c) || { first: 0, later: 0 }; first ? m.first++ : m.later++; modPos.set(c, m); };
const noteList = (s) => s.split(/\s+/).filter(Boolean).forEach((c, i) => note(c, i === 0));

// ---------- collect ----------
const root = postcss.parse(css);
root.walkRules(r => {
  try { sp(s => { s.each(sel => sel.each(()=>{})); s.walkClasses(c => { const p = c.prev(); note(c.value, !(p && p.type === 'class')); }); }).processSync(r.selector); } catch (e) {}
});
markup.replace(/class="([^"]*)"/g, (_, v) => noteList(v)); markup.replace(/class='([^']*)'/g, (_, v) => noteList(v));

const ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script', locations: false });
const jsEdits = []; // {node, kind}
const SEL_FNS = new Set(['querySelector', 'querySelectorAll', 'closest', 'matches']);
const CL_FNS = new Set(['add', 'remove', 'toggle', 'contains', 'replace']);
function strNodes(n, out = []) { walk.full(n, x => { if ((x.type === 'Literal' && typeof x.value === 'string') || x.type === 'TemplateElement') out.push(x); }); return out; }
function flattenPlus(n, out = []) { if (n.type === 'BinaryExpression' && n.operator === '+') { flattenPlus(n.left, out); flattenPlus(n.right, out); } else out.push(n); return out; }
const handled = new Set();
function mark(n, kind) { if (handled.has(n)) return; handled.add(n); jsEdits.push({ n, kind }); }
walk.ancestor(ast, {
  CallExpression(n) {
    const c = n.callee, prop = c.type === 'MemberExpression' && !c.computed ? c.property.name : null;
    if (prop && SEL_FNS.has(prop) && n.arguments[0]) strNodes(n.arguments[0]).forEach(s => mark(s, 'sel'));
    if (prop && CL_FNS.has(prop) && c.object.type === 'MemberExpression' && c.object.property.name === 'classList')
      n.arguments.forEach(a => strNodes(a).forEach(s => mark(s, 'list')));
    if (c.type === 'Identifier' && c.name === 'push' && n.arguments.length === 2) strNodes(n.arguments[0]).forEach(s => mark(s, 'list'));
    if (prop === 'path' && n.arguments[1]) strNodes(n.arguments[1]).forEach(s => mark(s, 'list'));
    if (prop === 'el' && n.arguments[1]) strNodes(n.arguments[1]).forEach(s => mark(s, 'list'));
    if (prop === 'setAttribute' && n.arguments[0] && n.arguments[0].value === 'class' && n.arguments[1]) strNodes(n.arguments[1]).forEach(s => mark(s, 'list'));
  },
  Property(n) {
    const k = n.key && (n.key.name || n.key.value);
    if (k === 'class' || k === 'className') strNodes(n.value).forEach(s => mark(s, 'list'));
  },
  AssignmentExpression(n) {
    if (n.left.type === 'MemberExpression' && !n.left.computed && n.left.property.name === 'className') strNodes(n.right).forEach(s => mark(s, 'list'));
  },
  BinaryExpression(n, anc) {
    const parent = anc[anc.length - 2];
    if (parent && parent.type === 'BinaryExpression' && parent.operator === '+' ) return; // only top of chain
    if (n.operator !== '+') return;
    const parts = flattenPlus(n); let inClass = false;
    for (const p of parts) {
      if (p.type === 'Literal' && typeof p.value === 'string') {
        const r = scanHtml(p.value, inClass); inClass = r.open; if (r.touched || inClass) mark(p, 'html');
      } else if (inClass) strNodes(p).forEach(s => mark(s, 'list'));
    }
  },
});
// any remaining literal containing class=
walk.full(ast, x => { if (x.type === 'Literal' && typeof x.value === 'string' && /class=/.test(x.value)) mark(x, 'html'); if (x.type === 'TemplateElement' && /class=/.test(x.value.raw)) mark(x, 'html'); });

function scanHtml(s, startOpen) { // returns whether string ends inside an open class attribute
  let open = startOpen, touched = false, i = 0;
  if (open) { const q = s.search(/["']/); if (q < 0) return { open: true, touched: true }; open = false; touched = true; i = q + 1; }
  const re = /class=\\?(["'])/g; re.lastIndex = i; let m;
  while ((m = re.exec(s))) { touched = true; const end = s.indexOf(m[1], re.lastIndex); if (end < 0) { open = true; break; } re.lastIndex = end + 1; }
  return { open, touched };
}
// note JS classes
for (const { n, kind } of jsEdits) {
  const v = n.type === 'TemplateElement' ? n.value.raw : n.value;
  if (kind === 'list') v.split(/\s+/).filter(Boolean).forEach((c, i) => note(c, i === 0 && !/^\s/.test(v)));
  if (kind === 'sel') (v.match(/\.([a-zA-Z_][\w-]*)/g) || []).forEach(c => note(c.slice(1), true));
  if (kind === 'html') { (v.match(/class=\\?["']([^"']*)/g) || []).forEach(a => noteList(a.replace(/^class=\\?["']/, ''))); }
}

['h','p','img','faq','cta','pkt','box','scan','bad','ok'].forEach(c=>seen.add(c));
// ---------- map ----------
const map = {};
const used = new Set(Object.values(manual));
for (const c of seen) {
  if (manual[c]) { map[c] = manual[c]; continue; }
  if (c.startsWith('waio')) { map[c] = c; continue; }
  const m = modPos.get(c) || { first: 0, later: 0 };
  let n = c.startsWith('is-') ? c : (m.first === 0 ? 'is-' + c : 'waio-sc_' + c);
  if (SITE_RESERVED.has(n)) n = n.replace(/^is-/, 'is-waio-');
  while (used.has(n)) n += '-x';
  used.add(n); map[c] = n;
}
const R = c => map[c] || c;
const renameList = v => v.replace(/[^\s]+/g, t => (/^[a-zA-Z_][\w-]*$/.test(t) ? R(t) : t));
const renameSel = v => v.replace(/\.([a-zA-Z_][\w-]*)/g, (_, c) => '.' + R(c));

// ---------- CSS ----------
const kf = new Map();
root.walkAtRules('keyframes', a => { const nn = 'waio-' + a.params; kf.set(a.params, nn); a.params = nn; });
root.walkRules(r => {
  if (r.parent && r.parent.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
  r.selector = sp(s => {
    s.walkClasses(c => { c.value = R(c.value); });
    s.walkAttributes(a => { if (a.attribute === 'class' && a.value) { a.value = renameList(a.value.replace(/^["']|["']$/g, '')); a.quoteMark = '"'; } });
  }).processSync(r.selector);
  // drop global element rules (html, body, bare tags) that would leak into the site
  const parts = r.selector.split(',').map(x => x.trim()).filter(p => /[.#\[]/.test(p) && !/^(html|body)\b/.test(p));
  if (!parts.length) { r.remove(); return; }
  r.selector = parts.join(',');
});
root.walkDecls(/^(animation|animation-name)$/, d => { for (const [a, b] of kf) d.value = d.value.replace(new RegExp('\\b' + a + '\\b', 'g'), b); });
let outCss = root.toString();

// ---------- markup ----------
let outMarkup = markup.replace(/class="([^"]*)"/g, (_, v) => `class="${renameList(v)}"`).replace(/class='([^']*)'/g, (_, v) => `class="${renameList(v)}"`);

// ---------- JS ----------
const ms = new MagicString(js);
for (const { n, kind } of jsEdits) {
  const isT = n.type === 'TemplateElement';
  const raw = isT ? n.value.raw : js.slice(n.start + 1, n.end - 1);
  let out;
  if (kind === 'sel') out = renameSel(raw);
  else if (kind === 'list') out = renameList(raw);
  else out = raw.replace(/(class=\\?["'])([^"'\\]*)/g, (_, a, v) => a + renameList(v)).replace(/^([^"'<]*)(["'])/, (m0, pre, q) => m0); // html
  if (kind === 'html' && /^[^<"']*["']/.test(raw) && !/^class=/.test(raw)) {
    // literal that continues an open class attribute: tokens before the first quote are classes
    out = out.replace(/^([^"'<]*)(?=["'])/, (_, v) => renameList(v));
  }
  if (out !== raw) isT ? ms.overwrite(n.start, n.end, out) : ms.overwrite(n.start + 1, n.end - 1, out);
}
let outJs = ms.toString();
// data-driven classes: the readable scene builds 'rblk ' + b.k from block data
outJs = outJs.replace('"' + R('rblk') + ' " + b.k', '"' + R('rblk') + ' " + ' + JSON.stringify({h:R('h'),p:R('p'),img:R('img'),faq:R('faq'),cta:R('cta')}) + '[b.k]');
outJs = outJs.replace('"' + R('blk') + ' " + b[4]', '"' + R('blk') + ' " + ' + JSON.stringify({box:R('box'),ln:R('ln')}) + '[b[4]]');
outJs = outJs.replace('n.st.className = "' + R('st') + ' " + s;', 'n.st.className = "' + R('st') + ' " + (' + JSON.stringify({ok:R('ok'),bad:R('bad'),scan:R('scan')}) + '[s] || "");');
['h','p','img','faq','cta'].forEach(c=>{ if(!map[c]){ map[c]= 'waio-sc_'+c; } });

fs.writeFileSync(`${OUT}/${name}.css`, outCss);
fs.writeFileSync(`${OUT}/${name}.markup.html`, outMarkup);
fs.writeFileSync(`${OUT}/${name}.js`, outJs);
fs.writeFileSync(`${OUT}/${name}.classmap.json`, JSON.stringify(map, null, 1));
console.log('classes', seen.size, 'manual', Object.keys(map).filter(k => manual[k]).length, 'js edits', jsEdits.length, 'keyframes', kf.size);
