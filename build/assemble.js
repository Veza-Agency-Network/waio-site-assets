// Assemble production files for waio-site-assets from the ported board + hand-written layers.
//   dist/waio.css      shared styles (ported board CSS, tokenised, + layers)
//   dist/waio.js       shared behaviour (board modules + GSAP motion + boot)
//   dist/waio-hub.js   hub-only: the three.js broadcast hero, three tree-shaken and bundled
const fs = require('fs'), path = require('path'), postcss = require('postcss');
const esbuild = require('esbuild');
const REPO = '/home/claude/waio-site-assets', SRC = REPO + '/src', DIST = REPO + '/dist';
const PORT = path.join(__dirname, '..', 'port');
const VERSION = process.argv[2] || '0.1.0';
fs.mkdirSync(DIST, { recursive: true });

// ---------------- CSS ----------------
const TOK = {
  '#05050f': 'background', '#08081d': 'surface', '#2820ff': 'blue', '#4d45ff': 'blue-light', '#7c3aed': 'violet',
  '#c4b5fd': 'violet-soft', '#a855f7': 'purple', '#c084fc': 'purple-soft', '#22d3ee': 'cyan', '#a5f3fc': 'cyan-soft',
  '#8f8bff': 'lavender', '#aba7ff': 'lavender-soft', '#a99cf5': 'heading-accent',
  'rgba(255,255,255,0.09)': 'line', 'rgba(255,255,255,0.16)': 'line-strong',
  'rgba(255,255,255,0.6)': 'text-muted', 'rgba(255,255,255,0.42)': 'text-subtle',
};
const tokRe = new RegExp('(' + Object.keys(TOK).map(k => k.replace(/[().]/g, '\\$&')).join('|') + ')(?![0-9a-fA-F])', 'gi');
let css = fs.readFileSync(PORT + '/hub.css', 'utf8');
const root = postcss.parse(css);
let tokenised = 0;
root.walkRules(r => {
  if (/waio_mock-nav(?!_left)/.test(r.selector)) { // the board's stand-in Veza nav: the real Nav component replaces it
    r.selector = r.selector.split(',').filter(s => !/waio_mock-nav(?!_left)/.test(s)).join(',');
    if (!r.selector.trim()) { r.remove(); return; }
  }
});
root.walkDecls(d => {
  if (d.parent.type === 'atrule') return;
  const inKf = d.parent.parent && d.parent.parent.type === 'atrule' && /keyframes/.test(d.parent.parent.name);
  if (inKf || /^--/.test(d.prop)) return;
  d.value = d.value.replace(tokRe, m => { tokenised++; return `var(--_waio---color--${TOK[m.toLowerCase()]}, ${m})`; });
  d.value = d.value.replace(/"Neue Montreal",\s*Geist,\s*Inter,\s*Arial,\s*sans-serif/g, 'var(--_waio---font--sans, "Neue Montreal"), Inter, Arial, sans-serif')
                   .replace(/"IBM Plex Mono"/g, 'var(--_waio---font--mono, "IBM Plex Mono")');
});
root.walkAtRules('media', a => { if (!a.nodes || !a.nodes.length) a.remove(); });
const header = `/*! waio.css v${VERSION} · WAIO pages on vezadigital.com · Veza Digital · built ${new Date().toISOString().slice(0, 10)}
   Source: Claude Design board "WAIO pages" (Page-waio-hub), ported 1:1 with a bijective class map
   (waio_ page classes, waio-sc_ scene internals, is- states). Edit src/, never dist/. */\n`;
const outCss = header + root.toString() + '\n' + fs.readFileSync(SRC + '/waio.layers.css', 'utf8');
fs.writeFileSync(DIST + '/waio.css', outCss);

// ---------------- JS ----------------
let js = fs.readFileSync(PORT + '/hub.js', 'utf8');
const heroStart = js.indexOf('// ---- v100: hub hero.'), heroEnd = js.indexOf('// ---- v103: footer wordmark.');
const hero = js.slice(heroStart, heroEnd);
js = js.slice(0, heroStart) + js.slice(heroEnd);
js = js.slice(0, js.indexOf('class Component extends DCLogic'));
function cut(src, startMarker, endMarker, repl) {
  const a = src.indexOf(startMarker); if (a < 0) throw new Error('marker not found: ' + startMarker);
  const b = src.indexOf(endMarker, a); if (b < 0) throw new Error('end marker not found: ' + endMarker);
  return src.slice(0, a) + repl + src.slice(b);
}
// board blocks replaced by the GSAP motion layer
js = cut(js, '  // WAIO subnav turns into a floating pill', '  root.querySelectorAll(".waio_footer_mark")', '');
js = cut(js, '  // client logos loop as a slow marquee', '  // headings and figures ease in', '');
js = cut(js, '  // headings and figures ease in', '  root.querySelectorAll("[data-ofs]")', '');
// Ask WAIO: answer links go to real pages, read from data-cta-href on each question (default Book a Call)
const askPatches = [
  ['cta: b.getAttribute("data-cta") || "" }', 'cta: b.getAttribute("data-cta") || "", href: b.getAttribute("data-cta-href") || "/waio/book-a-call" }'],
  ['cta = item ? item.cta : "Book a Call", at = 250;', 'cta = item ? item.cta : "Book a Call", href = item ? item.href : "/waio/book-a-call", at = 250;'],
  ['(cta ? \'<a href="#">\' + cta', '(cta ? \'<a href="\' + href + \'">\' + cta'],
  ['a.href = "#"; a.innerHTML = cta', 'a.href = href; a.innerHTML = cta'],
];
for (const [a, b] of askPatches) { if (!js.includes(a)) throw new Error('ask patch missing: ' + a); js = js.split(a).join(b); }
// Six disciplines slider (v0.1.2): keep the track aligned.
//  - off-screen slides are taken out of the tab order, so focus can never scroll the clipped section sideways
//  - the section snaps back if anything scrolls it anyway
//  - a drag that is cancelled (trackpad gesture, native image or link drag, release outside the window)
//    snaps back instead of leaving the track following the pointer
const sliderPatches = [
  ['s.setAttribute("aria-hidden", k === cur ? "false" : "true"); });',
   's.setAttribute("aria-hidden", k === cur ? "false" : "true"); s.querySelectorAll("a,button,input,select,textarea,[tabindex]").forEach(function (f) { if (k === cur) { if (f.hasAttribute("data-waio-tab")) { f.removeAttribute("tabindex"); f.removeAttribute("data-waio-tab"); } } else if (!f.hasAttribute("data-waio-tab")) { f.setAttribute("data-waio-tab", ""); f.setAttribute("tabindex", "-1"); } }); });'],
  ['drag = { x: e.clientX, moved: false }; });',
   'drag = { x: e.clientX, moved: false, id: e.pointerId }; });\n  vp.addEventListener("dragstart", function (e) { e.preventDefault(); });\n  root.addEventListener("scroll", function () { if (root.scrollLeft) root.scrollLeft = 0; });\n  window.addEventListener("pointercancel", onCancel);'],
  ['function onMove(e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { drag.moved = true; vp.classList.add("waio-sc_drag"); }',
   'function onCancel() { if (!drag) return; vp.classList.remove("waio-sc_drag"); var d = drag; go(cur); setTimeout(function () { if (drag === d) drag = null; }, 0); }\n  function onMove(e) { if (!drag) return; if (e.pointerType === "mouse" && e.buttons === 0) { onUp(e); return; } var dx = e.clientX - drag.x; if (Math.abs(dx) > 6 && !drag.moved) { drag.moved = true; vp.classList.add("waio-sc_drag"); try { vp.setPointerCapture(drag.id); } catch (err) {} }'],
  ['window.removeEventListener("pointerup", onUp);',
   'window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onCancel);'],
];
for (const [a, b] of sliderPatches) { const n = js.split(a).length - 1; if (n !== 1) throw new Error('slider patch matched ' + n + 'x: ' + a.slice(0, 60)); js = js.split(a).join(b); }
const core = `/*! waio.js v${VERSION} · shared behaviour for the WAIO pages · Veza Digital
   Board modules (scenes, slider, offers stack, steps, fit check, Ask WAIO, orb CTA, footer wordmark)
   plus the GSAP motion layer (nav, reveals, marquee). Boots every .waio_page on the page. */
(function () {

${js}
${fs.readFileSync(SRC + '/waio.motion.js', 'utf8')}
function start() {
  document.documentElement.classList.add("waio-js");
  document.querySelectorAll(".waio_page").forEach(function (root) {
    if (root.__waio) return;
    var ks = boot(root); root.__waio = ks;
    WAIO_MOTION.init(root).then(function (m) { m.forEach(function (k) { ks.push(k); }); });
  });
}
window.WAIO = window.WAIO || {}; window.WAIO.version = "${VERSION}"; window.WAIO.start = start;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
`;
fs.writeFileSync(DIST + '/waio.js', core);

// hub hero: three.js bundled, lite mode on small or low-power devices, poster when WebGL is unavailable
let heroSrc = hero
  .replace('var T = window.THREE;', 'var T = THREE_NS;')
  .replace('R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))', 'R.setPixelRatio(Math.min(window.devicePixelRatio || 1, WAIO_DPR))')
  .replace('try { this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true }); } catch (e) { return; }',
           'try { this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: !WAIO_LITE, powerPreference: "high-performance" }); } catch (e) { this.hero.classList.add("is-poster"); return; }');
if (!heroSrc.includes('THREE_NS') || !heroSrc.includes('WAIO_DPR') || !heroSrc.includes('is-poster')) throw new Error('hero patch failed');
const used = [...new Set([...heroSrc.matchAll(/\bT\.([A-Z][A-Za-z0-9]*)/g)].map(m => m[1]))].sort();
const hubEntry = `import { ${used.join(', ')} } from "three";
var THREE_NS = { ${used.join(', ')} };
var conn = navigator.connection || {};
var WAIO_LOWPOWER = !!(conn.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2));
var WAIO_LITE = WAIO_LOWPOWER || window.matchMedia("(max-width: 767px)").matches;
var WAIO_DPR = WAIO_LITE ? 1.25 : 2;
${heroSrc}
function startHero() {
  document.querySelectorAll("[data-bc]").forEach(function (sec) {
    if (sec.__waioBc) return;
    if (WAIO_LOWPOWER) { sec.classList.add("is-poster"); sec.__waioBc = true; return; }
    sec.__waioBc = initBc(sec);
  });
}
// after first paint, so the hero copy (the LCP) is never held up by the 3D scene
function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(startHero, { timeout: 1500 }); }
if (document.readyState === "complete") later(); else window.addEventListener("load", later);
`;
fs.writeFileSync(path.join(__dirname, 'hub-entry.js'), hubEntry);

(async () => {
  const banner = { js: `/*! waio-hub.js v${VERSION} · WAIO hub hero (three.js broadcast scene) · Veza Digital · three.js MIT */` };

  await esbuild.build({ entryPoints: [path.join(__dirname, 'hub-entry.js')], bundle: true, format: 'iife', target: ['es2018'], minify: true, outfile: DIST + '/waio-hub.min.js', banner, logLevel: 'warning', legalComments: 'none' });
  await esbuild.build({ entryPoints: [DIST + '/waio.js'], bundle: false, minify: true, target: ['es2018'], outfile: DIST + '/waio.min.js', logLevel: 'warning', legalComments: 'inline' });
  await esbuild.build({ entryPoints: [DIST + '/waio.css'], minify: true, loader: { '.css': 'css' }, outfile: DIST + '/waio.min.css', logLevel: 'warning', legalComments: 'inline' });
  for (const f of ['waio.css', 'waio.min.css', 'waio.js', 'waio.min.js', 'waio-hub.min.js']) console.log(f.padEnd(18), (fs.statSync(DIST + '/' + f).size / 1024).toFixed(1) + ' KB');
  console.log('colour values tokenised:', tokenised);
})();
