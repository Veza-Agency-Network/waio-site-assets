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
// template pages (Foundations, Growth, Agents): rules their boards add or change, scoped to those pages (build/tpl_layer.js)
if (fs.existsSync(PORT + '/template.css')) css += '\n' + fs.readFileSync(PORT + '/template.css', 'utf8');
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
// v0.3.18: no animated blur. It crashes Safari's engine, so it goes from every keyframe and from every element that starts blurred and transitions in.
let blurs = 0;
root.walkDecls(/^(-webkit-)?filter$/, d => {
  const inKf = d.parent.parent && d.parent.parent.type === 'atrule' && /keyframes/.test(d.parent.parent.name);
  if ((inKf && /blur|none/.test(d.value)) || /^blur\([2-6]px\)$/.test(d.value.trim())) { d.remove(); blurs++; }
});
console.log('animated blurs removed:', blurs);
const outCss = header + root.toString() + '\n' + fs.readFileSync(SRC + '/waio.layers.css', 'utf8') + '\n' + fs.readFileSync(SRC + '/waio.template.css', 'utf8');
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
// Template pages (v0.3.0): the Growth board's globe takes layout options (gx, gy, r, cs, cl, label, soft) so it can sit
// under the Growth statement. Defaults match the hub board, so scenes without options are unchanged.
{
  const gsrc = fs.readFileSync(PORT + '/growth.js', 'utf8');
  const a = gsrc.indexOf('// Globe.'), b = gsrc.indexOf('// Pipeline.', a);
  if (a < 0 || b < 0) throw new Error('growth globe markers not found');
  let globe = gsrc.slice(a, b);
  // v0.3.1: the chip and tag text are options too, so the Growth page can show a listed Growth service (AEO)
  // instead of hreflang. Defaults keep the board's text.
  const gp = [
    [`'<span>Hreflang</span><b>' + (M.length + EXTRA.length) + ' markets · 0 conflicts</b>'`,
     `'<span>' + (o.chip || "Hreflang") + '</span><b>' + (o.chipValue || ((M.length + EXTRA.length) + ' markets · 0 conflicts')) + '</b>'`],
    [`m.code + " · Indexed"`, `m.code + " · " + (o.tag || "Indexed")`],
    // v0.3.2: Growth sets the card tops (ct) and the chip position (chipAt) so the column has even gaps
    [`var CT = [110, 334, 558];`, `var CT = o.ct || [110, 334, 558];`],
    [`, { left: 40, top: 36 });`, `, o.chipAt ? { left: o.chipAt[0], top: o.chipAt[1] } : { left: 40, top: 36 });`],
    // v0.3.2: click mode (Growth). Cards are buttons: click, Enter or Space picks a market; no hover switch, no auto cycle
    [`    m.el.addEventListener("mouseenter", function () { activate(i, true); });`,
     `    if (o.click) {
      m.el.setAttribute("role", "button"); m.el.setAttribute("tabindex", "0"); m.el.setAttribute("aria-pressed", "false");
      m.el.addEventListener("click", function () { activate(i, true); });
      m.el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(i, true); } });
    } else m.el.addEventListener("mouseenter", function () { activate(i, true); });`],
    [`act = i; var m = M[i]; m.el.classList.add("is-on");`,
     `act = i; var m = M[i]; m.el.classList.add("is-on");
    if (o.click) M.forEach(function (q, j) { q.el.setAttribute("aria-pressed", j === i ? "true" : "false"); });`],
    [`if (now > cycleAt) {`, `if (!o.click && now > cycleAt) {`],
  ];
  for (const [x, y] of gp) { if (globe.split(x).length !== 2) throw new Error('globe patch: ' + x); globe = globe.split(x).join(y); }
  js = cut(js, '// Globe.', '// Pipeline.', globe);
}
// Readable scene (v0.3.3): replaced from src/waio.readable.js (no chip, even spacing, level rows, quieter reading line)
js = cut(js, '// Readable. One page next to', '// Page wiring:', fs.readFileSync(SRC + '/waio.readable.js', 'utf8'));
// v0.3.5: the Score widget only boots when its URL field is there (Book a Call has a different card)
js = js.replace('var wg = root.querySelector(".waio-sc_wg");\n  if (wg) {', 'var wg = root.querySelector(".waio-sc_wg");\n  if (wg && wg.querySelector("#u")) {');
// v0.3.17: launch fixes (Collin, 22 Dec 2026). Each patch must match exactly once.
{
  const lp = [
    // approval card: no placeholder name
    ['<b>[Name]</b><br><em>Marketing lead</em>', '<b>Marketing lead</b>'],
    // pipeline picture: three captions without numbers (the list below has four numbered steps)
    ['"0" + (i + 1) + " · " + S[i], { left: p[0] + w / 2 - 120, top: 650', 'S[i], { left: p[0] + w / 2 - 120, top: 650'],
    // fit check copy, a softer result for one mismatch, and a next step on it
    ['"Pick an answer on the left. The signal reads your fit as you go."', '"Pick an answer. The signal reads your fit as you go."'],
    [`"We can, and we'll tell you up front that we can't be responsible for growth on that scope."`, `'SEO on its own makes sense when your site already reads cleanly and rankings are the only gap. <a href="/webflow-agency/webflow-seo">See Webflow SEO</a>.'`],
    ['else if (T.b > 0) { v = "Wrong buy."; c = BAD; s = "Mismatch";', 'else if (T.b > 0) { v = T.b === 1 ? "One thing to talk through." : "Probably not a fit."; c = T.b === 1 ? "#fbbf24" : BAD; s = T.b === 1 ? "Partly aligned" : "Mismatch";'],
    ['p.className = "waio_fit_line"; p.textContent = r; why.appendChild(p);', 'p.className = "waio_fit_line"; p.innerHTML = r; why.appendChild(p);'],
    ['cta.hidden = !(T.n === 3 && T.b === 0);', 'cta.hidden = !(T.n === 3 && T.b <= 1);'],
    // Ask: listed questions only (the text field is gone); answers keep their links
    ['inp = form.querySelector("input"), btn = form.querySelector("button"), st = sec.querySelector(".waio_ask_status")', 'inp = form && form.querySelector("input"), btn = form && form.querySelector("button"), st = sec.querySelector(".waio_ask_status")'],
    ['a: b.nextElementSibling.textContent.trim(),', 'a: b.nextElementSibling.textContent.trim(), html: (b.nextElementSibling.querySelector("p") || b.nextElementSibling).innerHTML.trim(),'],
    ['function setBusy(v) { busy = v; btn.disabled = v; btn.textContent = v ? "Thinking" : "Ask"; }', 'function setBusy(v) { busy = v; qs.forEach(function (q) { q.setAttribute("aria-disabled", v ? "true" : "false"); }); if (btn) { btn.disabled = v; btn.textContent = v ? "Thinking" : "Ask"; } }'],
    ['inp.value = ""; setBusy(true);', 'if (inp) inp.value = ""; setBusy(true);'],
    [`<span class="waio-sc_tx"><span>' + esc(answer) + "</span>"`, `<span class="waio-sc_tx"><span>' + (item ? item.html : esc(answer)) + "</span>"`],
    ['clearInterval(typer);\n          if (cta)', 'clearInterval(typer); if (item) tx.innerHTML = item.html;\n          if (cta)'],
    ['mode(inp.value ? "listening" : "idle"); });\n        }', 'mode(inp && inp.value ? "listening" : "idle"); });\n        }'],
    ['  form.addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) ask(v); });', '  if (inp) {\n  form.addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) ask(v); });'],
    ['if (!busy && !inp.value) mode("idle"); });', 'if (!busy && !inp.value) mode("idle"); });\n  }'],
    ['Ask me anything about WAIO. Pick a question below or type your own.', 'Pick a question below and I’ll answer it.'],
    // AI answer picture: opens on a finished answer instead of about eight empty seconds
    ['  async function run() {\n    var d = Q[qi % Q.length];\n    reset(d); core.set("idle");', `  // first view: the finished state of the first question, then the loop starts on the next one
  async function first() {
    var d = Q[0]; reset(d); bar.classList.remove("waio-sc_typing");
    qt.textContent = d.q; eng.textContent = ENG[0]; page.classList.add("is-lit"); ans.classList.add("is-lit");
    ptags.querySelectorAll(".waio-sc_tag").forEach(function (t) { t.classList.add("is-on", "is-ok"); });
    L.forEach(function (b) { if (+b.dataset.w) { b.style.width = b.dataset.w + "px"; b.classList.add("is-on"); } });
    d.src.forEach(function (s) { var you = s === "yourdomain.com"; k.el("span", "waio-sc_src is-on" + (you ? " is-you" : ""), srcs, (you ? '<i class="waio-sc_cite waio-sc_mono">Cited</i>' : "") + s); });
    core.set("found"); await k.wait(3600); qi++; run();
  }
  async function run() {
    var d = Q[qi % Q.length];
    reset(d); core.set("idle");`],
    ['await k.wait(900);\n    qi++; run();\n  }\n  run();\n};\n\n// Globe.', 'await k.wait(900);\n    qi++; run();\n  }\n  first();\n};\n\n// Globe.'],
  ];
  for (const [x, y] of lp) { const n = js.split(x).length - 1; if (n !== 1) throw new Error('v0.3.17 patch matched ' + n + ' times: ' + x.slice(0, 80)); js = js.split(x).join(y); }
}
// v0.3.18: phones. One failing module never stops the rest of the page, and phones draw canvases at 1.5x at most.
{
  const a = js.indexOf('function boot(root) {'), b = js.indexOf('// WAIO Score widget (front end only', a);
  if (a < 0 || b < 0) throw new Error('boot markers not found');
  let n = 0;
  const bt = js.slice(a, b).replace(/ks\.push\((init\w+)\(([^()]*)\)\)/g, (x, f, args) => { n++; return `ks.push(safe(function () { return ${f}(${args}); }))`; });
  if (n < 8) throw new Error('safe modules: ' + n);
  js = js.slice(0, a) + `var WAIO_DPR = window.matchMedia && window.matchMedia("(max-width: 767px)").matches ? 1.5 : 2;
function safe(fn) { try { return fn() || { destroy: function () {} }; } catch (e) { if (window.console) console.warn("WAIO module skipped:", e); return { destroy: function () {} }; } }
` + bt + js.slice(b);
  const sc = 'SCENES[el.getAttribute("data-scene")](k, o);';
  if (js.split(sc).length !== 2) throw new Error('scene mount');
  js = js.replace(sc, 'safe(function () { SCENES[el.getAttribute("data-scene")](k, o); });');
  js = js.split('Math.min(window.devicePixelRatio || 1, 2)').join('Math.min(window.devicePixelRatio || 1, WAIO_DPR)').split('Math.min(2, window.devicePixelRatio || 1)').join('Math.min(WAIO_DPR, window.devicePixelRatio || 1)');
}
// v0.3.6: Ask orb settles smoothly. Opt-in "smooth" mode on MiniPresence: a critically damped
// spring stepped in seconds (no overshoot, same on 60Hz and 120Hz screens) and a gentler idle
// surface. Only the Ask section turns it on; scene tiles and the closing orb keep their motion.
{
  const mp = [
    // gentler idle surface: 1.5% slow swell instead of a 5% ripple
    [`r = q < 0.12 ? 0.08 * Math.cbrt(b) : 0.36 * (1 + 0.05 * Math.sin(t * 1.6 + ph * 3));`,
     `r = q < 0.12 ? 0.08 * Math.cbrt(b) : 0.36 * (1 + (this.smooth ? 0.015 * Math.sin(t * 0.8 + ph * 2) : 0.05 * Math.sin(t * 1.6 + ph * 3)));`],
    // critically damped follow (velocity in units per second)
    [`    var k = (0.05 + this.q[i] * 0.04) * (this.since > this.q[i] * 0.4 ? 1 : 0.2);`,
     `    if (this.smooth) {\n      var w0 = (5 + this.q[i] * 2) * (this.since > this.q[i] * 0.5 ? 1 : 0.45), st = Math.min(dt, 0.033);\n      for (var ax = 0; ax < 3; ax++) { var ia = i3 + ax; V[ia] += ((o[ax] - P[ia]) * w0 * w0 - 2 * w0 * V[ia]) * st; P[ia] += V[ia] * st; }\n      var vx = V[i3] * st, vy = V[i3 + 1] * st;\n    } else {\n    var k = (0.05 + this.q[i] * 0.04) * (this.since > this.q[i] * 0.4 ? 1 : 0.2);`],
    [`    P[i3] += V[i3]; P[i3 + 1] += V[i3 + 1]; P[i3 + 2] += V[i3 + 2];\n`,
     `    P[i3] += V[i3]; P[i3 + 1] += V[i3 + 1]; P[i3 + 2] += V[i3 + 2];\n    var vx = V[i3], vy = V[i3 + 1];\n    }\n`],
    [`(Math.abs(V[i3]) + Math.abs(V[i3 + 1])) * 20);`, `(Math.abs(vx) + Math.abs(vy)) * (this.smooth ? 8 : 20));`],
    // Ask turns it on
    [`  var mp = new MiniPresence(cv, 1400);\n`, `  var mp = new MiniPresence(cv, 1400); mp.smooth = true;\n`],
  ];
  for (const [x, y] of mp) { if (js.split(x).length !== 2) throw new Error('presence patch: ' + x.slice(0, 60)); js = js.split(x).join(y); }
}
// v0.3.15: Ask answer link arrow is the site's Untitled UI arrow-right (Text Link component)
{
  const a = `<svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5"/></svg>`;
  const b = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-7-7m7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  if (js.split(a).length !== 2) throw new Error('ask arrow patch');
  js = js.split(a).join(b);
}
// Score widget (v0.3.1): the board port turned the attribute name data-st into a class name; restore it
if (js.split('getAttribute("waio-sc_data-st")').length !== 2) throw new Error('score widget patch');
js = js.split('getAttribute("waio-sc_data-st")').join('getAttribute("data-st")');
// Offers stack (v0.3.1): the Score board opens the stack on a given layer (data-start, 1 = WAIO Growth)
{
  const a0 = '  paint();\n  // work flows up the stack, one layer at a time, until someone picks a layer';
  if (js.split(a0).length !== 2) throw new Error('offers start patch');
  js = js.split(a0).join('  var st0 = sec.getAttribute("data-start");\n  if (st0 !== null && st0 !== "") fixed = +st0;\n' + a0);
}
// Six disciplines slider (v0.2.3): the board's slider is replaced by src/waio.slider.js (Swiper for drag and
// swipe, board cross-fade for tabs and arrows). Replaces the v0.1.2/v0.2.2 patches to the old slider.
js = cut(js, 'function initSlider(root) {', 'function initFit2(root) {', fs.readFileSync(SRC + '/waio.slider.js', 'utf8'));
// v0.3.20: service index and score tabs tell screen readers which row is open
{
  const x = 'x.classList.toggle("is-on", x === r); if (rg[i])';
  if (js.split(x).length !== 2) throw new Error('service index patch');
  js = js.replace(x, 'x.classList.toggle("is-on", x === r); var b = x.querySelector("button"); if (b) b.setAttribute("aria-expanded", x === r ? "true" : "false"); if (rg[i])');
  const y = '    Array.prototype.forEach.call(rg, function (g, i) { g.addEventListener("mouseenter"';
  if (js.split(y).length !== 2) throw new Error('service index start');
  js = js.replace(y, '    act(box.querySelector(".waio-sc_svr.is-on") || rows[0]);\n' + y);
}
// v0.3.19: fit check on phones, one question at a time (src/waio.fit.js)
js = js.replace('function initFit2(root) {', () => fs.readFileSync(SRC + '/waio.fit.js', 'utf8') + '\nfunction initFit2(root) {');
// v0.3.22: Proof backdrop, drifting lines with light signals (src/waio.proof.js)
js = js.replace('function initFit2(root) {', () => fs.readFileSync(SRC + '/waio.proof.js', 'utf8') + '\nfunction initFit2(root) {');
{
  const f = 'ks.push(safe(function () { return initFit(f); }));';
  if (js.split(f).length !== 2) throw new Error('fit steps wiring');
  js = js.replace(f, f + ' safe(function () { return initFitSteps(f); });');
  const m = 'T.b + " mismatch" : "")';
  if (js.split(m).length !== 2) throw new Error('mismatch plural');
  js = js.replace(m, 'T.b + (T.b > 1 ? " mismatches" : " mismatch") : "")');
}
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
    var ks = []; try { ks = boot(root); } catch (e) { if (window.console) console.warn("WAIO start:", e); } var pf = safe(function () { return initProofField(root); }); if (pf) ks.push(pf); root.__waio = ks;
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
