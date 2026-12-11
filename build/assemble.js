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
  // mobile browsers fire resize when the address bar shows or hides during a scroll: only re-place the track
  // when the width really changed, and never re-run the cross-fade for it (that was the flicker)
  ['  function onResize() { go(cur); }',
   '  var lastW = vp.clientWidth;\n  function onResize() { if (vp.clientWidth === lastW) return; lastW = vp.clientWidth; tr.style.transition = "none"; tr.style.opacity = "1"; tr.style.transform = "translateX(" + off(cur) + "px)"; }'],
  // keep the active tab in view: when the tab row scrolls (phones), centre the active tab so its neighbours show
  ['    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === cur); d.setAttribute("aria-current", k === cur ? "true" : "false"); });',
   '    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === cur); d.setAttribute("aria-current", k === cur ? "true" : "false"); });\n    var tb = dots[cur] && dots[cur].parentNode; if (tb && tb.scrollWidth > tb.clientWidth + 1) { var dl = dots[cur].offsetLeft - (tb.clientWidth - dots[cur].offsetWidth) / 2; tb.scrollTo({ left: Math.max(0, dl), behavior: tr.dataset.ready && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? "smooth" : "auto" }); }'],
  ['window.removeEventListener("pointerup", onUp);',
   'window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onCancel);'],
];
for (const [a, b] of sliderPatches) { const n = js.split(a).length - 1; if (n !== 1) throw new Error('slider patch matched ' + n + 'x: ' + a.slice(0, 60)); js = js.split(a).join(b); }
// Three stages (v0.1.3): the card column stays put; an elbow connector runs from each plane's corner
// to its card's header, and the active one lights up. Redrawn from the live layout every frame while
// a card opens or closes, and on resize.
const ofsPatches = [
  ['    col.style.transform = "translateY(" + (Y[a] - HEAD - a * STEP) + "px)";\n    lead.style.top = Y[a] + "px";\n',
   '    col.style.transform = ""; links(a); follow();\n'],
  ['  function pulse(i) { var p = planes[i];',
   `  var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), paths = [], dots = [], flow = document.createElementNS(NS, "path"), act = -1, fr = 0, until = 0;
  svg.setAttribute("class", "waio_offers_links"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  planes.forEach(function (p, i) {
    var g = document.createElementNS(NS, "path"); g.setAttribute("class", "waio_offers_link"); svg.appendChild(g); paths.push(g);
    var d0 = document.createElementNS(NS, "circle"), d1 = document.createElementNS(NS, "circle");
    [d0, d1].forEach(function (d) { d.setAttribute("r", "2.5"); d.setAttribute("class", "waio_offers_link-dot"); svg.appendChild(d); }); dots.push([d0, d1]);
  });
  flow.setAttribute("class", "waio_offers_link-flow"); flow.setAttribute("pathLength", "100"); svg.appendChild(flow);
  var box = col.parentNode; box.insertBefore(svg, col);
  function links(a) {
    if (a !== undefined) act = a;
    var on = getComputedStyle(col).position === "absolute"; svg.style.display = on ? "" : "none"; if (!on) return;
    var R = box.getBoundingClientRect(), hd = box.querySelector(".waio_offers_head");
    col.style.top = ((hd ? hd.offsetHeight : 96) + 32) + "px";
    svg.setAttribute("viewBox", "0 0 " + R.width + " " + R.height); svg.setAttribute("width", R.width); svg.setAttribute("height", R.height);
    var cl = col.getBoundingClientRect().left - R.left;
    planes.forEach(function (p, i) {
      var pr = p.getBoundingClientRect(), tg = cards[i].querySelector(".waio_offers_toggle").getBoundingClientRect();
      var sx = pr.right - R.left + 6, sy = pr.top + pr.height / 2 - R.top, ty = tg.top + tg.height / 2 - R.top, ex = cl - 6;
      var mx = sx + Math.min(26, (ex - sx) * 0.3), nx = Math.min(ex - 14, mx + Math.min(40, Math.abs(ty - sy) * 0.35 + 10));
      var d = "M" + sx + " " + sy + "H" + mx + "L" + nx + " " + ty + "H" + ex;
      paths[i].setAttribute("d", d); paths[i].classList.toggle("is-on", i === act);
      dots[i][0].setAttribute("cx", sx); dots[i][0].setAttribute("cy", sy); dots[i][1].setAttribute("cx", ex); dots[i][1].setAttribute("cy", ty);
      dots[i].forEach(function (c) { c.classList.toggle("is-on", i === act); });
      if (i === act) flow.setAttribute("d", d);
    });
  }
  // keep the lines on the cards while the open card grows and the one closing shrinks (700ms)
  function follow() { until = performance.now() + 900; if (fr) return; (function step() { links(); fr = performance.now() < until ? requestAnimationFrame(step) : 0; })(); }
  window.addEventListener("resize", follow);
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { links(); }); ro.observe(col); ro.observe(box); }
  function pulse(i) { var p = planes[i];`],
  ['  return { destroy: function () { clearInterval(tm); if (io) io.disconnect(); } };\n}\n\n// ---- v99: Ask WAIO.',
   '  return { destroy: function () { clearInterval(tm); if (io) io.disconnect(); if (ro) ro.disconnect(); window.removeEventListener("resize", follow); cancelAnimationFrame(fr); svg.remove(); } };\n}\n\n// ---- v99: Ask WAIO.'],
];
for (const [a, b] of ofsPatches) { const n = js.split(a).length - 1; if (n !== 1) throw new Error('offers patch matched ' + n + 'x: ' + a.slice(0, 60)); js = js.split(a).join(b); }
// Lighthouse (v0.1.7): below-the-fold work waits until it is near the screen.
//  - board scenes mount when within one screen of the viewport (unless a tab/path control drives them)
//  - the two fit-check canvases stop drawing while off screen
const lazyPatches = [
  ['  root.querySelectorAll("[data-scene]").forEach(function (el) { var k = mountScene(el); ks.push(k); if (el.id) byId[el.id] = k; });',
   `  root.querySelectorAll("[data-scene]").forEach(function (el) {
    var linked = el.id && root.querySelector('[data-stack="' + el.id + '"],[data-path="' + el.id + '"],[data-path2="' + el.id + '"]');
    if (linked || !window.IntersectionObserver) { var k = mountScene(el); ks.push(k); if (el.id) byId[el.id] = k; return; }
    var h = { k: null, destroy: function () { io.disconnect(); if (h.k && h.k.destroy) h.k.destroy(); } };
    var io = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; io.disconnect(); h.k = mountScene(el); }, { rootMargin: "100% 50%" });
    io.observe(el); ks.push(h);
  });`, 1],
  ['if (!alive) return; raf = requestAnimationFrame(draw);', 'if (!alive) return; raf = requestAnimationFrame(draw); if (cv.__waioOff) return;', 2],
  ['paint(); raf = requestAnimationFrame(draw);',
   'paint(); raf = requestAnimationFrame(draw);\n  if (window.IntersectionObserver) { var vio = new IntersectionObserver(function (es) { cv.__waioOff = !es[0].isIntersecting; }, { rootMargin: "120px" }); vio.observe(cv); }', 2],
];
for (const [a, b, want] of lazyPatches) { const n = js.split(a).length - 1; if (n !== want) throw new Error('lazy patch matched ' + n + 'x (want ' + want + '): ' + a.slice(0, 60)); js = js.split(a).join(b); }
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
// Intro order (v0.1.9, tightened for LCP): the wave fades in first (0 to 0.7s, with the camera glide), then the WAIO mark (0.2 to 0.9s);
// the hero copy follows from waio.js once the scene says it has started.
const heroIntro = [
  ['var intro = this.reduced ? 1 : Math.min(1, t / 2.8), e = 1 - Math.pow(1 - intro, 3);',
   'var intro = this.reduced ? 1 : Math.min(1, t / 2.8), e = 1 - Math.pow(1 - intro, 3);\n    var wv = this.reduced ? 1 : Math.min(1, t / 0.7); wv = 1 - Math.pow(1 - wv, 3);\n    var lg = this.reduced ? 1 : Math.min(1, Math.max(0, (t - 0.2) / 0.7)); lg = lg * lg * (3 - 2 * lg);'],
  ['L.material.opacity = (0.1 + 0.5 * Math.sin(near * Math.PI * 0.9)) * glow * (narrow ? 0.55 : 1);',
   'L.material.opacity = (0.1 + 0.5 * Math.sin(near * Math.PI * 0.9)) * glow * (narrow ? 0.55 : 1) * wv;'],
  ['LL.material.opacity = 0.14 * glow * (narrow ? 0.5 : 1);', 'LL.material.opacity = 0.14 * glow * (narrow ? 0.5 : 1) * wv;'],
  ['this.markMat.opacity = Math.min(1, (0.88 + PU * 0.12) * glow * e);', 'this.markMat.opacity = Math.min(1, (0.88 + PU * 0.12) * glow * lg);'],
  ['this.glowMat.opacity = Math.min(1, (0.3 + PU * 0.6) * glow * e);', 'this.glowMat.opacity = Math.min(1, (0.3 + PU * 0.6) * glow * lg);'],
  ['this.mirrorMat.opacity = (0.14 + PU * 0.14) * e;', 'this.mirrorMat.opacity = (0.14 + PU * 0.14) * lg;'],
  // v0.1.8: no floating tag labels when the hero is narrower than it is tall (phones, portrait tablets); beacons stay
  ['showTags = p.showTags !== false;', 'showTags = p.showTags !== false && cam.aspect >= 1;'],
];
for (const [a, b] of heroIntro) { const n = heroSrc.split(a).length - 1; if (n !== 1) throw new Error('hero intro patch matched ' + n + 'x: ' + a.slice(0, 60)); heroSrc = heroSrc.split(a).join(b); }
if (!heroSrc.includes('THREE_NS') || !heroSrc.includes('WAIO_DPR') || !heroSrc.includes('is-poster')) throw new Error('hero patch failed');
const used = [...new Set([...heroSrc.matchAll(/\bT\.([A-Z][A-Za-z0-9]*)/g)].map(m => m[1]))].sort();
const hubEntry = `import { ${used.join(', ')} } from "three";
var THREE_NS = { ${used.join(', ')} };
var conn = navigator.connection || {};
var WAIO_LOWPOWER = !!(conn.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2));
var WAIO_LITE = WAIO_LOWPOWER || window.matchMedia("(max-width: 767px)").matches;
var WAIO_DPR = WAIO_LITE ? 1.25 : 2;
${heroSrc}
function heroStarted(poster) {
  window.WAIO = window.WAIO || {}; window.WAIO.heroAt = performance.now(); window.WAIO.heroPoster = poster;
  window.dispatchEvent(new CustomEvent("waio:hero", { detail: { poster: poster } }));
}
function startHero() {
  document.querySelectorAll("[data-bc]").forEach(function (sec) {
    if (sec.__waioBc) return;
    if (WAIO_LOWPOWER) { sec.classList.add("is-poster"); sec.__waioBc = true; heroStarted(true); return; }
    sec.__waioBc = initBc(sec); heroStarted(sec.classList.contains("is-poster"));
  });
}
// start as soon as the script runs: the hero copy waits for the wave (capped in waio.js), so a late start would hold it up
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startHero); else startHero();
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
