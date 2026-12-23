/*! waio.js v0.3.22 · shared behaviour for the WAIO pages · Veza Digital
   Board modules (scenes, slider, offers stack, steps, fit check, Ask WAIO, orb CTA, footer wordmark)
   plus the GSAP motion layer (nav, reveals, marquee). Boots every .waio_page on the page. */
(function () {


// A small 2D version of the WAIO presence for chats and widgets.
var MP_PAL_DEF = ["#4d45ff", "#7c3aed", "#22d3ee", "#8f8bff", "#ffffff"];
var MP_PATHS = [
"M10.0923 2.74107H75.6437L202.694 239.131L249.848 151.359L169.918 2.74107H235.469L282.589 90.4225L329.744 2.74107H395.295L315.4 151.359L362.519 239.131L489.569 2.74107H555.121L393.004 304.259H332.035L282.589 212.326L233.179 304.259H172.209L10.0923 2.74107Z",
"M453.83 304.259H513.83L542.908 250.75C561.369 240.134 574.754 235.887 585.832 235.887C614.909 235.887 626.448 263.914 659.678 263.914C677.679 263.914 701.68 255.847 738.142 231.215L778.296 304.259H838.296L673.987 2.74107H618.14L453.83 304.259ZM645.832 64.3188L734.449 223.996C721.064 231.215 709.988 233.763 700.294 233.763C670.294 233.763 654.602 206.16 620.909 206.16C603.831 206.16 582.138 213.379 552.139 234.188L645.832 64.3188Z",
"M872.177 2.74107H933.5V304.259H872.177V2.74107Z",
"M967.413 153.5C967.413 113.516 985.795 75.1705 1018.52 46.8973C1051.24 18.6246 1095.63 2.74107 1141.91 2.74107C1188.19 2.74107 1232.58 18.6246 1265.3 46.8973C1298.03 75.1705 1316.41 113.516 1316.41 153.5C1316.41 193.484 1298.03 231.83 1265.3 260.103C1232.58 288.376 1188.19 304.259 1141.91 304.259C1095.63 304.259 1051.24 288.376 1018.52 260.103C985.795 231.83 967.413 193.484 967.413 153.5ZM1026.95 153.5C1026.95 167.532 1029.92 181.425 1035.7 194.389C1041.48 207.352 1049.94 219.132 1060.62 229.054C1071.29 238.975 1083.97 246.846 1097.91 252.215C1111.87 257.585 1126.81 260.348 1141.91 260.348C1157.01 260.348 1171.96 257.585 1185.91 252.215C1199.85 246.846 1212.53 238.975 1223.2 229.054C1233.88 219.132 1242.35 207.352 1248.13 194.389C1253.9 181.425 1256.88 167.532 1256.88 153.5C1256.88 139.468 1253.9 125.574 1248.13 112.611C1242.35 99.6475 1233.88 87.8685 1223.2 77.9465C1212.53 68.0248 1199.85 60.1545 1185.91 54.7848C1171.96 49.4151 1157.01 46.6515 1141.91 46.6515C1126.81 46.6515 1111.87 49.4151 1097.91 54.7848C1083.97 60.1545 1071.29 68.0248 1060.62 77.9465C1049.94 87.8685 1041.48 99.6475 1035.7 112.611C1029.92 125.574 1026.95 139.468 1026.95 153.5Z"
];
function mpMark(n) {
  var cw = 330, ch = 77, cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
  var x = cv.getContext("2d"); x.scale(0.25, 0.25); x.fillStyle = "#fff";
  MP_PATHS.forEach(function (d) { x.fill(new Path2D(d), "evenodd"); });
  var data = x.getImageData(0, 0, cw, ch).data, pts = [];
  for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) if (data[(yy * cw + xx) * 4 + 3] > 128) pts.push(xx, yy);
  var out = new Float32Array(n * 2), m = pts.length / 2;
  for (var i = 0; i < n; i++) { var k = (Math.random() * m) | 0; out[i * 2] = (pts[k * 2] + Math.random()) / cw - 0.5; out[i * 2 + 1] = (pts[k * 2 + 1] + Math.random()) / cw - 0.117; }
  return out;
}
function MiniPresence(canvas, n, pal) { var MP_PAL = pal || MP_PAL_DEF;
  this.c = canvas; this.n = n; this.id = "idle"; this.since = 0; this.kick = 0;
  this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3);
  this.a = new Float32Array(n); this.b = new Float32Array(n); this.q = new Float32Array(n); this.col = []; this.sz = new Float32Array(n);
  for (var i = 0; i < n; i++) {
    this.a[i] = Math.random(); this.b[i] = Math.random(); this.q[i] = Math.random();
    this.col.push(MP_PAL[Math.random() < 0.06 ? 4 : (Math.random() * 4) | 0]);
    this.sz[i] = 1 + Math.pow(Math.random(), 4) * 2;
    var ang = Math.random() * 6.283; this.p[i * 3] = Math.cos(ang) * 1.4; this.p[i * 3 + 1] = Math.sin(ang) * 1.4; this.p[i * 3 + 2] = 0;
  }
  this.mark = mpMark(n);
  this.mx = 0; this.my = 0;
}
MiniPresence.prototype.set = function (id) { if (id !== this.id) { this.id = id; this.since = 0; } };
// target in unit space (radius ~0.4 of the canvas)
MiniPresence.prototype.target = function (i, t, o) {
  var a = this.a[i], b = this.b[i], q = this.q[i], id = this.id, x, y, z, br = 0.8;
  if (id === "idle" || (id === "listening" && q < 0.3) || (id === "thinking" && q < 0.25)) {
    var ph = Math.acos(1 - 2 * a), th = b * 6.283 + t * 0.3, r = q < 0.12 ? 0.08 * Math.cbrt(b) : 0.36 * (1 + (this.smooth ? 0.015 * Math.sin(t * 0.8 + ph * 2) : 0.05 * Math.sin(t * 1.6 + ph * 3)));
    if (id !== "idle") r *= q < 0.12 ? 1 : 0.32;
    x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph); z = r * Math.sin(ph) * Math.sin(th); br = q < 0.12 ? 1.2 : 0.75;
  } else if (id === "listening") {
    var ring = i % 4, rr = 0.16 + ring * 0.075, an = b * 6.283 + t * (ring % 2 ? 0.4 : -0.4), voice = 0.5 + 0.5 * Math.sin(t * 5.3) * Math.sin(t * 1.7);
    x = Math.cos(an) * rr; z = Math.sin(an) * rr; y = Math.sin(t * 5 - ring) * 0.035 * voice;
    var yy = y * 0.91 - z * 0.41; z = y * 0.41 + z * 0.91; y = yy; br = 0.6 + 0.6 * voice;
  } else if (id === "reading") {
    var rad = Math.sqrt(a) * 0.44, ang = b * 6.283, sw = (t * 2.2) % 6.283, da = ((ang - sw) % 6.283 + 6.283) % 6.283;
    x = Math.cos(ang) * rad; z = Math.sin(ang) * rad; y = 0; var y2 = -z * 0.87; z = z * 0.5; y = y2;
    br = 0.4 + Math.exp(-da * 2.5) * 1.8;
  } else if (id === "thinking") {
    var orb = i % 3, oa = b * 6.283 + t * (0.9 + orb * 0.35), orr = 0.36;
    x = Math.cos(oa) * orr; y = Math.sin(oa) * orr * 0.32; z = Math.sin(oa) * orr * 0.95;
    var ra = orb * 2.1 + t * 0.15, cr = Math.cos(ra), sr = Math.sin(ra), xx = x * cr - y * sr; y = x * sr + y * cr; x = xx;
    br = 0.55 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(oa * 3 - t * 4), 4);
  } else if (id === "found") {
    var pulse = 0.75 + 0.25 * Math.sin(t * 6);
    if (q < 0.42) { var k = i % 12, dph = Math.acos(1 - 2 * ((k + 0.5) / 12)), dth = k * 2.4, len = 0.2 + Math.pow(a, 0.8) * 0.26 * pulse; x = Math.sin(dph) * Math.cos(dth) * len; y = Math.cos(dph) * len; z = Math.sin(dph) * Math.sin(dth) * len; br = 0.5 + a * 1.3; }
    else { var ph2 = Math.acos(1 - 2 * a), th2 = b * 6.283 + t * 0.6; x = 0.2 * Math.sin(ph2) * Math.cos(th2); y = 0.2 * Math.cos(ph2); z = 0.2 * Math.sin(ph2) * Math.sin(th2); }
  } else if (id === "speaking") {
    var X = (a - 0.5) * 0.9, env = Math.pow(Math.max(0, Math.sin(Math.PI * a)), 1.3), v2 = 0.55 + 0.45 * Math.sin(t * 3.1) * Math.sin(t * 1.3 + 1);
    x = X; y = (Math.sin(X * 14 - t * 6) * 0.07 + Math.sin(X * 38 + t * 9) * 0.018) * env * v2 + (q - 0.5) * (0.01 + env * 0.03); z = (b - 0.5) * 0.05; br = 0.55 + env * 0.8;
  } else {
    x = this.mark[i * 2] * 0.92; y = -this.mark[i * 2 + 1] * 0.92; z = (q - 0.5) * 0.02; br = 0.95;
  }
  o[0] = x; o[1] = y; o[2] = z; o[3] = br;
};
MiniPresence.prototype.frame = function (t, dt, scale) {
  var c = this.c; if (!c) return;
  var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  var dpr = Math.min(window.devicePixelRatio || 1, WAIO_DPR);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  var ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  this.since += dt; this.kick *= Math.pow(0.1, dt);
  var S = Math.min(w, h) * (scale || 1), cx = w / 2, cy = h / 2, o = [0, 0, 0, 0], P = this.p, V = this.v;
  var ry = this.mx * 0.5 + Math.sin(t * 0.3) * 0.1, rx = this.my * 0.3, cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
  for (var i = 0; i < this.n; i++) {
    var i3 = i * 3; this.target(i, t, o);
    if (this.smooth) {
      var w0 = (5 + this.q[i] * 2) * (this.since > this.q[i] * 0.5 ? 1 : 0.45), st = Math.min(dt, 0.033);
      for (var ax = 0; ax < 3; ax++) { var ia = i3 + ax; V[ia] += ((o[ax] - P[ia]) * w0 * w0 - 2 * w0 * V[ia]) * st; P[ia] += V[ia] * st; }
      var vx = V[i3] * st, vy = V[i3 + 1] * st;
    } else {
    var k = (0.05 + this.q[i] * 0.04) * (this.since > this.q[i] * 0.4 ? 1 : 0.2);
    var fx = (o[0] - P[i3]) * k, fy = (o[1] - P[i3 + 1]) * k, fz = (o[2] - P[i3 + 2]) * k;
    if (this.kick > 0.01) { var d = Math.hypot(P[i3], P[i3 + 1]) || 1; fx += P[i3] / d * this.kick * 0.02; fy += P[i3 + 1] / d * this.kick * 0.02; }
    V[i3] = V[i3] * 0.84 + fx; V[i3 + 1] = V[i3 + 1] * 0.84 + fy; V[i3 + 2] = V[i3 + 2] * 0.84 + fz;
    P[i3] += V[i3]; P[i3 + 1] += V[i3 + 1]; P[i3 + 2] += V[i3 + 2];
    var vx = V[i3], vy = V[i3 + 1];
    }
    var x = P[i3] * cyr + P[i3 + 2] * syr, z = -P[i3] * syr + P[i3 + 2] * cyr, y = P[i3 + 1] * cxr - z * sxr; z = P[i3 + 1] * sxr + z * cxr;
    var pr = 1 / (1 + z * 0.9), sx = cx + x * S * pr, sy = cy - y * S * pr;
    var br = Math.min(1, o[3] * 0.95 + (Math.abs(vx) + Math.abs(vy)) * (this.smooth ? 8 : 20));
    ctx.globalAlpha = br; ctx.fillStyle = this.col[i];
    var r = this.sz[i] * Math.max(0.6, S / 300) * pr;
    ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
};

// Shared scene kit for the WAIO idea boards. Stage space is 1440 x 810.
var NS = "http://www.w3.org/2000/svg";
var ICON = {
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.6-5.2"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  sparkle: '<path d="M12 3.5l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  pen: '<path d="M12 19l7-7 3 3-7 7z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>'
};
function icon(name, size, sw) {
  return '<svg class="waio-sc_ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.5) + '" stroke-linecap="round" stroke-linejoin="round">' + ICON[name] + '</svg>';
}
function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

function Kit(root) {
  var k = this; k.vis = true;
  k.root = root; k.alive = true; k.gen = 0; k.timers = []; k.tw = []; k.fr = [];
  k.stage = root.querySelector(".waio-sc_stage"); k.svg = root.querySelector("svg.waio-sc_fx");
  k.layer = k.svg.querySelector(".waio-sc_layer"); k.pk = k.svg.querySelector(".waio-sc_pk");
  k.base = [0.5, 0.7]; k.gx = 0.5; k.gy = 0.7; k.mx = 0.5; k.my = 0.6; k.inside = false; k.sx = 720; k.sy = 405; k.s = 1;
  k.reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  k.onMove = function (e) {
    var r = root.getBoundingClientRect(), kk = r.width ? root.offsetWidth / r.width : 1;
    var lx = (e.clientX - r.left) * kk, ly = (e.clientY - r.top) * kk;
    k.mx = lx / root.offsetWidth; k.my = ly / root.offsetHeight; k.inside = true;
    k.sx = (lx - (root.offsetWidth - 1440 * k.s) / 2) / k.s; k.sy = (ly - (root.offsetHeight - 810 * k.s) / 2) / k.s;
  };
  k.onLeave = function () { k.inside = false; };
  root.addEventListener("pointermove", k.onMove); root.addEventListener("pointerleave", k.onLeave);
  k.fit = function () { var s = Math.min(root.offsetWidth / 1440, root.offsetHeight / 810) || 1; k.s = s; k.stage.style.transform = "translate(-50%,-50%) scale(" + s + ")"; };
  k.fit(); window.addEventListener("resize", k.fit);
  if (window.IntersectionObserver) { k.io = new IntersectionObserver(function (es) { k.vis = es[0].isIntersecting; }, { rootMargin: "120px" }); k.io.observe(root); }
  var last = performance.now();
  k.loop = function (now) {
    if (!k.alive) return;
    if (!k.vis) { last = now; k.raf = requestAnimationFrame(k.loop); return; }
    var dt = Math.min(0.05, (now - last) / 1000); last = now; k.t = now / 1000;
    var tx = k.base[0] + (k.inside ? (k.mx - 0.5) * 0.22 : 0), ty = k.base[1] + (k.inside ? (k.my - 0.5) * 0.16 : 0);
    k.gx += (tx - k.gx) * 0.035; k.gy += (ty - k.gy) * 0.035;
    root.style.setProperty("--gx", (k.gx * 100).toFixed(2) + "%"); root.style.setProperty("--gy", (k.gy * 100).toFixed(2) + "%");
    for (var i = k.tw.length - 1; i >= 0; i--) { var w = k.tw[i]; var u = Math.min(1, (now - w.t0) / w.d); w.f(u); if (u >= 1) { k.tw.splice(i, 1); if (w.done) w.done(); } }
    for (var j = 0; j < k.fr.length; j++) k.fr[j](k.t, dt);
    k.raf = requestAnimationFrame(k.loop);
  };
  k.raf = requestAnimationFrame(k.loop);
}
Kit.prototype.destroy = function () {
  this.alive = false; cancelAnimationFrame(this.raf); this.timers.forEach(clearTimeout); if (this.io) this.io.disconnect();
  window.removeEventListener("resize", this.fit);
  this.root.removeEventListener("pointermove", this.onMove); this.root.removeEventListener("pointerleave", this.onLeave);
};
// A wait that never resolves once the scene restarts, so old sequences simply stop.
Kit.prototype.wait = function (ms) {
  var k = this, g = k.gen;
  return new Promise(function (res) {
    function go() { k.timers.push(setTimeout(function () { if (!k.alive || g !== k.gen) return; if (!k.vis) { go(); return; } res(); }, (k.reduced ? ms * 0.6 : ms) / (k.rate || 1))); }
    go();
  });
};
Kit.prototype.restart = function (fn) {
  this.gen++; this.timers.forEach(clearTimeout); this.timers = []; this.tw = [];
  while (this.pk.firstChild) this.pk.removeChild(this.pk.firstChild);
  fn();
};
Kit.prototype.tween = function (d, f) {
  var k = this, g = k.gen;
  return new Promise(function (res) { k.tw.push({ t0: performance.now(), d: d / (k.rate || 1), f: f, done: function () { if (g === k.gen) res(); } }); });
};
Kit.prototype.el = function (tag, cls, parent, html, css) {
  var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html;
  if (css) for (var p in css) e.style[p] = typeof css[p] === "number" ? css[p] + "px" : css[p];
  (parent || this.stage).appendChild(e); return e;
};
Kit.prototype.sv = function (tag, attrs, parent) {
  var e = document.createElementNS(NS, tag); for (var a in attrs) e.setAttribute(a, attrs[a]); (parent || this.layer).appendChild(e); return e;
};
Kit.prototype.path = function (d, cls) { return this.sv("path", { d: d, "class": "waio-sc_ln " + (cls || "") }); };
Kit.prototype.draw = function (p, ms) {
  var len = p.getTotalLength(); p.style.transition = "none"; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.opacity = 1;
  p.getBoundingClientRect();
  p.style.transition = "stroke-dashoffset " + ms + "ms cubic-bezier(.6,0,.2,1)"; p.style.strokeDashoffset = 0;
};
Kit.prototype.show = function (el, on) { if (on === false) el.classList.remove("is-on"); else el.classList.add("is-on"); };
// A soft packet with a short trail. src is an SVG path or a function u -> [x, y].
Kit.prototype.packet = function (src, ms, opt) {
  opt = opt || {}; var k = this, g = k.sv("g", { "class": "waio-sc_pkt" }, k.pk), dots = [], n = 7;
  for (var i = n - 1; i >= 0; i--) {
    var c = k.sv("circle", { r: i === 0 ? 3.2 : 2.6 - i * 0.28, fill: i === 0 ? "#ffffff" : (opt.color || "#8f8bff"), opacity: i === 0 ? 1 : 0.7 - i * 0.09 }, g);
    if (i === 0) c.setAttribute("filter", "url(#pg)"); dots[i] = c;
  }
  var halo = k.sv("circle", { r: 9, fill: "url(#ph)", opacity: 0.9 }, g);
  var len = typeof src === "function" ? 0 : src.getTotalLength();
  var rev = !!opt.reverse;
  function at(u) { u = Math.max(0, Math.min(1, u)); if (rev) u = 1 - u; if (len) { var p = src.getPointAtLength(u * len); return [p.x, p.y]; } return src(u); }
  return k.tween(ms, function (u) {
    var e = ease(u);
    for (var i = 0; i < n; i++) { var p = at(e - i * 0.022); dots[i].setAttribute("cx", p[0]); dots[i].setAttribute("cy", p[1]); }
    var h = at(e); halo.setAttribute("cx", h[0]); halo.setAttribute("cy", h[1]);
    g.setAttribute("opacity", Math.min(1, u * 6, (1 - u) * 6 + 0.2));
  }).then(function () { if (g.parentNode) g.parentNode.removeChild(g); });
};
// A WAIO presence tile: gradient glass tile with the particle presence inside.
Kit.prototype.core = function (x, y, size, label) {
  var k = this, tile = k.el("div", "waio-sc_core", k.stage, null, { left: x, top: y, width: size, height: size, borderRadius: Math.round(size * 0.23) });
  var cv = k.el("canvas", "", tile);
  var mp = new MiniPresence(cv, 360, ["#c9c7ff", "#a5f3fc", "#ffffff", "#8f8bff", "#ffffff"]);
  k.fr.push(function (t, dt) {
    if (k.inside) { var cx = x + size / 2, cy = y + size / 2; mp.mx += (Math.max(-1, Math.min(1, (k.sx - cx) / 500)) - mp.mx) * 0.05; mp.my += (Math.max(-1, Math.min(1, (k.sy - cy) / 400)) - mp.my) * 0.05; }
    else { mp.mx *= 0.96; mp.my *= 0.96; }
    mp.frame(t, dt, 0.92);
  });
  var lbl = null;
  if (label) lbl = k.el("div", "waio-sc_lbl waio-sc_mono", k.stage, label, { left: x + size / 2 - 160, top: y + size + 18, width: 320 });
  return { tile: tile, mp: mp, lbl: lbl, set: function (s) { mp.set(s); }, kick: function () { mp.kick = 1; tile.classList.remove("waio-sc_pulse"); void tile.offsetWidth; tile.classList.add("waio-sc_pulse"); } };
};
Kit.prototype.count = function (el, from, to, ms, fmt) {
  fmt = fmt || function (v) { return Math.round(v); };
  return this.tween(ms, function (u) { el.textContent = fmt(from + (to - from) * ease(u)); });
};

var SCENE_SVG = '<svg class="waio-sc_fx" viewBox="0 0 1440 810"><defs><filter id="pg" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="ph"><stop offset="0" stop-color="#a5f3fc" stop-opacity="0.55"/><stop offset="1" stop-color="#4d45ff" stop-opacity="0"/></radialGradient></defs><g class="waio-sc_layer"></g><g class="waio-sc_pk"></g></svg>';
var SCENES = {};
// Mount a scene into an element: <div class="wx embed" data-scene="audit" data-opts='{}'></div>
function mountScene(el) {
  if (!el.querySelector(".waio-sc_stage")) el.innerHTML = '<div class="waio-sc_bg"></div><div class="waio-sc_grid"></div><div class="waio-sc_stage">' + SCENE_SVG + '</div><div class="waio-sc_grain"></div>';
  var k = new Kit(el), o = {};
  // scenes inside the disciplines slider run a little faster
  k.rate = el.closest(".waio_slide") ? 1.25 : 1;
  try { o = JSON.parse(el.getAttribute("data-opts") || "{}"); } catch (e) {}
  safe(function () { SCENES[el.getAttribute("data-scene")](k, o); });
  return k;
}

// Idea 01 · Technical audit. WAIO crawls the site tree, flags issues one at a time, then fixes them.
SCENES.audit = function (k, o) {
  k.base = [0.5, 0.84];
  var NW = 196, NH = 46;
  var N = o.nodes || [
    { p: "/", x: 622, y: 92, par: -1, info: ["200", "0.9s", "Org"] },
    { p: "/services", x: 268, y: 232, par: 0, info: ["200", "1.1s", "Service"] },
    { p: "/blog", x: 622, y: 232, par: 0, info: ["200", "1.0s", "Blog"] },
    { p: "/case-studies", x: 976, y: 232, par: 0, info: ["200", "1.2s", "List"] },
    { p: "/services/seo", x: 150, y: 372, par: 1, info: ["200", "0.8s", "FAQPage"] },
    { p: "/services/migrations", x: 386, y: 372, par: 1, info: ["301", "2.4s", "None"], iss: "Redirect chain", fix: "301 → 200", fixInfo: ["200", "1.0s", "Service"] },
    { p: "/post/old-guide", x: 622, y: 372, par: 2, info: ["404", "n/a", "n/a"], iss: "404", fix: "Redirected", fixInfo: ["301", "0.9s", "Article"] },
    { p: "/case-studies/legacy", x: 976, y: 372, par: 3, info: ["200", "1.6s", "None"], iss: "No canonical", fix: "Canonical set", fixInfo: ["200", "1.1s", "Article"] }
  ];
  var CX = 720, CY = 652, CS = 132;

  // chrome
  var chip = k.el("div", "waio-sc_g waio-sc_chip waio-sc_mono", k.stage, icon("globe", 16) + '<span>' + (o.chip || "Site crawl") + '</span><b class="waio-sc_cnt">0 / ' + N.length + '</b>', { left: 40, top: 36 });
  var cnt = chip.querySelector(".waio-sc_cnt");
  var health = k.el("div", "waio-sc_g waio-sc_chip waio-sc_mono", k.stage, '<span>' + (o.score || "Site health") + '</span><b class="waio-sc_hv">··</b>', { right: 40, top: 36 });
  var hv = health.querySelector(".waio-sc_hv");
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Hover a page · click WAIO to rescan");
  var core = k.core(CX - CS / 2, CY - CS / 2, CS, "<b>WAIO</b> · " + (o.label || "Technical audit"));
  var tip = k.el("div", "waio-sc_g waio-sc_tip waio-sc_mono", k.stage, "");

  // nodes, edges, issue arcs
  N.forEach(function (n, i) {
    n.cx = n.x + NW / 2;
    n.el = k.el("div", "waio-sc_g waio-sc_node waio-sc_appear", k.stage, icon("file", 16) + '<span class="waio-sc_pth">' + n.p + '</span><span class="waio-sc_st"></span>', { left: n.x, top: n.y, width: NW, height: NH });
    n.st = n.el.querySelector(".waio-sc_st");
    if (n.par >= 0) {
      var P = N[n.par], y0 = P.y + NH, my = (y0 + n.y) / 2;
      n.edge = k.path("M" + P.cx + " " + y0 + " V" + my + " H" + n.cx + " V" + n.y, "waio-sc_edge");
      n.edge.style.opacity = 0;
    }
    if (n.iss) {
      n.tag = k.el("div", "waio-sc_tag waio-sc_mono", k.stage, n.iss, { top: n.y + NH + 14 });
      var ty = n.y + NH + 14 + 26;
      n.arc = k.path("M" + CX + " " + (CY - CS / 2 - 6) + " C" + CX + " " + (ty + 90) + " " + n.cx + " " + (ty + 70) + " " + n.cx + " " + (ty + 6), "waio-sc_dash");
    }
    n.el.addEventListener("mouseenter", function () { showTip(n); });
    n.el.addEventListener("mouseleave", function () { tip.classList.remove("is-on"); });
  });
  function placeTag(n) { n.tag.style.left = (n.cx - n.tag.offsetWidth / 2) + "px"; }
  function setStatus(n, s) {
    n.st.className = "waio-sc_st " + ({"ok":"is-ok","bad":"waio-sc_bad","scan":"is-scan"}[s] || "");
    n.st.innerHTML = s === "scan" ? '<i class="waio-sc_spin"></i>' : s === "bad" ? icon("alert", 16) : s === "ok" ? icon("check", 16) : "";
  }
  function showTip(n) {
    if (!n.el.classList.contains("is-on")) return;
    var inf = n.fixed ? n.fixInfo : n.info;
    tip.innerHTML = "<div><span>Status</span><b>" + inf[0] + "</b></div><div><span>LCP</span><b>" + inf[1] + "</b></div><div><span>Schema</span><b>" + inf[2] + "</b></div>";
    tip.style.left = (n.x + NW - 30) + "px"; tip.style.top = (n.y + NH + 8) + "px";
    tip.classList.add("is-on");
  }
  core.tile.addEventListener("click", function () { core.kick(); k.restart(run); });

  function reset() {
    N.forEach(function (n) {
      k.show(n.el, false); n.el.classList.remove("waio-sc_bad", "waio-sc_fixed"); n.fixed = false; setStatus(n, "");
      if (n.edge) { n.edge.style.transition = "opacity 600ms ease"; n.edge.style.opacity = 0; n.edge.classList.remove("is-hot"); }
      if (n.tag) { k.show(n.tag, false); n.tag.classList.remove("is-ok"); }
      if (n.arc) k.show(n.arc, false);
    });
    cnt.textContent = "0 / " + N.length; hv.textContent = "··";
  }

  async function run() {
    reset(); core.set("idle");
    await k.wait(900);
    core.set("reading");
    for (var i = 0; i < N.length; i++) {
      var n = N[i];
      if (n.edge) { k.draw(n.edge, 420); n.edge.classList.add("is-hot"); await k.packet(n.edge, 520); n.edge.classList.remove("is-hot"); }
      k.show(n.el); setStatus(n, "scan");
      (function (n) { k.wait(420).then(function () { setStatus(n, n.iss ? "" : "ok"); }); })(n);
      cnt.textContent = (i + 1) + " / " + N.length;
      await k.wait(180);
    }
    core.set("thinking");
    await k.wait(1500);
    var h0 = 100 - 6 * N.filter(function (n) { return n.iss; }).length; k.count(hv, 0, h0, 900);
    var bad = N.filter(function (n) { return n.iss; });
    for (var j = 0; j < bad.length; j++) {
      var b = bad[j];
      core.set("found"); core.kick();
      placeTag(b); k.show(b.arc);
      await k.packet(b.arc, 950);
      k.show(b.tag); b.el.classList.add("waio-sc_bad"); setStatus(b, "bad");
      await k.wait(1000);
    }
    core.set("idle");
    await k.wait(1500);
    for (var m = 0; m < bad.length; m++) {
      var f = bad[m];
      core.set("speaking");
      await k.packet(f.arc, 850, { color: "#22d3ee" });
      k.show(f.tag, false);
      await k.wait(380);
      f.tag.textContent = f.fix; f.tag.classList.add("is-ok"); placeTag(f); k.show(f.tag);
      f.el.classList.remove("waio-sc_bad"); f.el.classList.add("waio-sc_fixed"); f.fixed = true; setStatus(f, "ok");
      k.show(f.arc, false);
      k.count(hv, h0 + m * 6, m === bad.length - 1 ? 100 : h0 + (m + 1) * 6, 700);
      await k.wait(900);
    }
    core.set("signature");
    await k.wait(4200);
    core.set("idle");
    N.forEach(function (n) { k.show(n.el, false); if (n.tag) k.show(n.tag, false); if (n.edge) { n.edge.style.transition = "opacity 900ms ease"; n.edge.style.opacity = 0; } });
    await k.wait(1200);
    run();
  }
  run();
};

// Answer engine. A buyer asks, WAIO reads the structured page, the AI answer cites it.
SCENES.answer = function (k, o) {
  k.base = [0.5, 0.5];
  var Q = o.queries || [
    { q: "How do I move my site from WordPress to Webflow?", url: "yourdomain.com/guide", title: "Moving from WordPress to Webflow", tags: ["FAQPage", "HowTo", "Article"], src: ["yourdomain.com", "forum.example", "docs.example"] },
    { q: "Which Webflow agency suits a B2B SaaS rebuild?", url: "yourdomain.com/work", title: "B2B SaaS rebuilds on Webflow", tags: ["Organization", "Review", "Article"], src: ["yourdomain.com", "review.example", "list.example"] },
    { q: "Can Webflow handle SEO for a large site?", url: "yourdomain.com/enterprise-seo", title: "Enterprise SEO on Webflow", tags: ["FAQPage", "Breadcrumb", "Article"], src: ["docs.example", "yourdomain.com", "forum.example"] }
  ];
  var ENG = o.engines || ["ChatGPT", "Gemini", "Perplexity"];
  var CX = 720, CY = 392, CS = 140;

  var bar = k.el("div", "waio-sc_g waio-sc_qbar", k.stage, icon("search", 20) + '<span class="waio-sc_qt"></span><i class="waio-sc_caret"></i>', { left: 80, top: 112, width: 548, height: 62 });
  var qt = bar.querySelector(".waio-sc_qt");
  var page = k.el("div", "waio-sc_g waio-sc_pcard", k.stage, '<div class="waio-sc_mono waio-sc_url"></div><div class="waio-sc_rule"></div><div class="waio-sc_ttl"></div><div class="waio-sc_bar" style="width:300px;top:118px"></div><div class="waio-sc_bar" style="width:260px;top:134px"></div><div class="waio-sc_bar" style="width:280px;top:150px"></div><div class="waio-sc_tags"></div>', { left: 96, top: 456, width: 384, height: 236 });
  var purl = page.querySelector(".waio-sc_url"), pttl = page.querySelector(".waio-sc_ttl"), ptags = page.querySelector(".waio-sc_tags");
  var ans = k.el("div", "waio-sc_g waio-sc_acard", k.stage, '<div class="waio-sc_ahead waio-sc_mono">' + icon("sparkle", 18) + '<span class="waio-sc_eng">AI answer</span></div><div class="waio-sc_rule"></div><div class="waio-sc_lines"></div><div class="waio-sc_mono waio-sc_srcl">Sources</div><div class="waio-sc_srcs"></div>', { left: 880, top: 176, width: 420, height: 420 });
  var eng = ans.querySelector(".waio-sc_eng"), lines = ans.querySelector(".waio-sc_lines"), srcs = ans.querySelector(".waio-sc_srcs");
  var W = [340, 312, 330, 296, 180, 0, 322, 262];
  var L = W.map(function (w, i) { var b = k.el("div", "waio-sc_bar is-ln2", lines, null, { top: i * 22 + (i > 5 ? -6 : 0), width: 0 }); b.dataset.w = w; return b; });
  var core = k.core(CX - CS / 2, CY - CS / 2, CS, "<b>WAIO</b> · Answer engine");
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Click the question to ask another");

  var p1 = k.path("M628 143 C 700 143, " + CX + " 190, " + CX + " " + (CY - CS / 2 - 8), "waio-sc_dash");
  var p2 = k.path("M480 560 C 590 560, 620 500, " + (CX - 52) + " " + (CY + CS / 2 - 18), "waio-sc_dash");
  var p3 = k.path("M" + (CX + CS / 2 + 8) + " " + CY + " H872", "waio-sc_dash");
  [p1, p2, p3].forEach(function (p) { k.show(p); });

  var qi = 0;
  bar.style.cursor = "pointer";
  bar.addEventListener("click", function () { qi++; core.kick(); k.restart(run); });

  function reset(d) {
    qt.textContent = ""; purl.textContent = d.url; pttl.textContent = d.title; ptags.innerHTML = "";
    d.tags.forEach(function (t) { k.el("span", "waio-sc_tag waio-sc_mono waio-sc_st", ptags, t); });
    L.forEach(function (b) { b.style.width = "0px"; b.classList.remove("is-on"); });
    srcs.innerHTML = ""; eng.textContent = "AI answer"; page.classList.remove("is-lit"); ans.classList.remove("is-lit");
    bar.classList.add("waio-sc_typing");
  }
  // first view: the finished state of the first question, then the loop starts on the next one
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
    reset(d); core.set("idle");
    await k.wait(700);
    for (var c = 1; c <= d.q.length; c++) { qt.textContent = d.q.slice(0, c); await k.wait(26 + (d.q[c - 1] === " " ? 30 : 0)); }
    bar.classList.remove("waio-sc_typing");
    await k.wait(400);
    core.set("listening");
    await k.packet(p1, 1000);
    core.set("reading"); page.classList.add("is-lit");
    var tg = ptags.querySelectorAll(".waio-sc_tag");
    for (var i = 0; i < tg.length; i++) { tg[i].classList.add("is-on", "is-ok"); await k.wait(420); }
    await k.packet(p2, 900);
    core.set("thinking"); core.kick();
    await k.wait(1200);
    core.set("speaking"); eng.textContent = ENG[qi % ENG.length];
    await k.packet(p3, 600);
    ans.classList.add("is-lit");
    for (var j = 0; j < L.length; j++) { if (+L[j].dataset.w) { L[j].style.width = L[j].dataset.w + "px"; L[j].classList.add("is-on"); await k.wait(170); } }
    await k.wait(300);
    for (var s = 0; s < d.src.length; s++) {
      var you = d.src[s] === "yourdomain.com";
      var ch = k.el("span", "waio-sc_src" + (you ? " is-you" : ""), srcs, (you ? '<i class="waio-sc_cite waio-sc_mono">Cited</i>' : "") + d.src[s]);
      await k.wait(60); ch.classList.add("is-on");
      await k.wait(you ? 900 : 450);
    }
    core.set("found");
    await k.wait(4200);
    core.set("idle");
    L.forEach(function (b) { b.style.width = "0px"; });
    srcs.querySelectorAll(".waio-sc_src").forEach(function (e) { e.classList.remove("is-on"); });
    await k.wait(900);
    qi++; run();
  }
  first();
};

// Globe. Each locale page is routed to its market; the globe turns to meet it. Drag to spin.
SCENES.globe = function (k, o) {
  k.base = [0.64, 0.5];
  var GX = o.gx || 960, GY = o.gy || 405, R = o.r || 300, TILT = 0.38, CS = o.cs || 1, CL = o.cl || 150, AX = o.cs ? CL + 150 * CS + 8 : 300;
  var M = o.markets || [
    { code: "EN-US", path: "/en-us/", lat: 40.7, lon: -74, city: "New York" },
    { code: "DE-DE", path: "/de-de/", lat: 52.5, lon: 13.4, city: "Berlin" },
    { code: "JA-JP", path: "/ja-jp/", lat: 35.7, lon: 139.7, city: "Tokyo" }
  ];
  var EXTRA = [[51.5, -0.1], [-23.5, -46.6], [-33.9, 151.2], [19.1, 72.9], [1.35, 103.8], [48.9, 2.35]];
  var LAND = [[48, -100, 30, 22], [62, -110, 18, 30], [-14, -60, 26, 16], [50, 15, 12, 18], [5, 20, 30, 20], [50, 90, 22, 50], [22, 100, 12, 16], [-25, 134, 11, 18], [64, 60, 10, 40], [72, -40, 8, 18], [35, 138, 6, 4], [24, 45, 10, 10]];
  function hash(a, b) { var s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); }
  var D = [];
  for (var la = -78; la <= 80; la += 3.6) {
    var n = Math.max(6, Math.round(100 * Math.cos(la * Math.PI / 180)));
    for (var j = 0; j < n; j++) {
      var lo = -180 + j * 360 / n, land = false;
      for (var e = 0; e < LAND.length; e++) {
        var L = LAND[e], dl = ((lo - L[1] + 540) % 360) - 180;
        if (Math.pow((la - L[0]) / L[2], 2) + Math.pow(dl / L[3], 2) < 1) { land = true; break; }
      }
      if (land && hash(la, lo) > 0.18) D.push([la * Math.PI / 180, lo * Math.PI / 180]);
    }
  }
  var cv = k.el("canvas", "waio-sc_gcv", k.stage, null, { left: 0, top: 0, width: 1440, height: 810 });
  var ctx = cv.getContext("2d"), dpr = Math.min(WAIO_DPR, window.devicePixelRatio || 1);
  cv.width = 1440 * dpr; cv.height = 810 * dpr;

  var chip = k.el("div", "waio-sc_g waio-sc_chip waio-sc_mono", k.stage, icon("globe", 16) + '<span>' + (o.chip || "Hreflang") + '</span><b>' + (o.chipValue || ((M.length + EXTRA.length) + ' markets · 0 conflicts')) + '</b>', o.chipAt ? { left: o.chipAt[0], top: o.chipAt[1] } : { left: 40, top: 36 });
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Hover a locale · drag the globe");
  if (o.label !== false) k.el("div", "waio-sc_lbl waio-sc_mono", k.stage, "<b>WAIO</b> · International SEO", { left: GX - 160, top: GY + R + 34, width: 320 });

  var CT = o.ct || [110, 334, 558];
  M.forEach(function (m, i) {
    m.el = k.el("div", "waio-sc_g waio-sc_lcard", k.stage, '<div class="waio-sc_pv"></div><div class="waio-sc_mono waio-sc_code">' + m.code + '</div><div class="waio-sc_bar" style="top:118px;width:96px"></div><div class="waio-sc_bar" style="top:134px;width:72px"></div><div class="waio-sc_mono waio-sc_pth">' + m.path + '</div>', { left: CL, top: CT[i], width: 150, height: 176 });
    m.lab = k.el("div", "waio-sc_tag waio-sc_mono waio-sc_glab", k.stage, m.code + " · " + (o.tag || "Indexed"));
    m.y = CT[i] + 88;
    if (o.click) {
      m.el.setAttribute("role", "button"); m.el.setAttribute("tabindex", "0"); m.el.setAttribute("aria-pressed", "false");
      m.el.addEventListener("click", function () { activate(i, true); });
      m.el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(i, true); } });
    } else m.el.addEventListener("mouseenter", function () { activate(i, true); });
  });

  var rot = 0, rv = 0, target = 0, act = -1, drag = null, hold = 0, pk = null, rings = [];
  function proj(lat, lon) {
    var x = Math.cos(lat) * Math.sin(lon + rot), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + rot);
    var y2 = y * Math.cos(TILT) - z * Math.sin(TILT), z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
    return [GX + x * R, GY - y2 * R, z2];
  }
  function link(m) { var p = proj(m.lat * Math.PI / 180, m.lon * Math.PI / 180); return { a: [AX, m.y], c1: [AX + 170, m.y], c2: [p[0] - 150, p[1]], b: [p[0], p[1]], z: p[2] }; }
  function bez(L, u) { var v = 1 - u; return [v * v * v * L.a[0] + 3 * v * v * u * L.c1[0] + 3 * v * u * u * L.c2[0] + u * u * u * L.b[0], v * v * v * L.a[1] + 3 * v * v * u * L.c1[1] + 3 * v * u * u * L.c2[1] + u * u * u * L.b[1]]; }

  function activate(i, user) {
    if (i === act) return;
    if (act >= 0) { M[act].el.classList.remove("is-on"); k.show(M[act].lab, false); }
    act = i; var m = M[i]; m.el.classList.add("is-on");
    if (o.click) M.forEach(function (q, j) { q.el.setAttribute("aria-pressed", j === i ? "true" : "false"); });
    target = -m.lon * Math.PI / 180 - 0.42;
    while (target - rot > Math.PI) target -= Math.PI * 2; while (target - rot < -Math.PI) target += Math.PI * 2;
    pk = { m: m, t0: performance.now() + 500, d: 1300 };
    if (user) cycleAt = performance.now() + 7000;
  }
  var cycleAt = performance.now() + 4800;
  cv.style.pointerEvents = "auto"; cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", function (e) { var dx = k.sx - GX, dy = k.sy - GY; if (dx * dx + dy * dy > R * R) return; drag = { x: e.clientX, r: rot }; cv.style.cursor = "grabbing"; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", function (e) { if (drag) { rot = drag.r + (e.clientX - drag.x) * 0.006 / k.s; target = rot; hold = performance.now() + 2500; } });
  cv.addEventListener("pointerup", function () { drag = null; cv.style.cursor = "grab"; });

  k.fr.push(function (t, dt) {
    var now = performance.now();
    if (!drag && now > hold) { rv = rv * 0.86 + (target - rot) * 0.012; rot += rv; target += 0.0006; }
    if (!o.click && now > cycleAt) { cycleAt = now + 5200; activate((act + 1) % M.length); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 1440, 810);
    // sphere
    var g = ctx.createRadialGradient(GX - 90, GY - 110, 20, GX, GY, R);
    if (o.soft) { g.addColorStop(0, "rgba(77,69,255,0.78)"); g.addColorStop(0.5, "rgba(40,32,255,0.5)"); g.addColorStop(1, "rgba(124,58,237,0.16)"); } else { g.addColorStop(0, "rgba(77,69,255,0.95)"); g.addColorStop(0.55, "rgba(40,32,255,0.82)"); g.addColorStop(1, "rgba(124,58,237,0.8)"); }
    var HR = o.soft ? 1.3 : 1.5, halo = ctx.createRadialGradient(GX, GY, R * 0.8, GX, GY, R * HR);
    halo.addColorStop(0, o.soft ? "rgba(40,32,255,0.3)" : "rgba(40,32,255,0.45)"); halo.addColorStop(1, "rgba(40,32,255,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(GX, GY, R * HR, 0, 6.283); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(GX, GY, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = o.soft ? "rgba(201,199,255,0.2)" : "rgba(201,199,255,0.45)"; ctx.lineWidth = 1; ctx.stroke();
    // equator ring, back half then front half
    for (var half = 0; half < 2; half++) {
      ctx.beginPath(); var started = false;
      for (var a = 0; a <= 6.3; a += 0.05) {
        var x = Math.sin(a), z = Math.cos(a), y2 = -z * Math.sin(TILT), z2 = z * Math.cos(TILT);
        var front = z2 >= 0; if ((half === 1) !== front) { started = false; continue; }
        var sx = GX + x * R * 1.0, sy = GY - y2 * R;
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = half ? "rgba(201,199,255,0.4)" : "rgba(201,199,255,0.12)"; ctx.stroke();
    }
    // land dots
    for (var i = 0; i < D.length; i++) {
      var p = proj(D[i][0], D[i][1]); if (p[2] < 0.02) continue;
      var s = 1.1 + p[2] * 1.9; ctx.globalAlpha = 0.25 + p[2] * 0.75; ctx.fillStyle = "#e7e6ff";
      ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    // extra markets
    EXTRA.forEach(function (c, ix) { var p = proj(c[0] * Math.PI / 180, c[1] * Math.PI / 180); if (p[2] < 0.05) return; ctx.globalAlpha = p[2] * (0.5 + 0.3 * Math.sin(t * 2 + ix)); ctx.fillStyle = "#a5f3fc"; ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, 6.283); ctx.fill(); });
    ctx.globalAlpha = 1;
    // links and markers
    M.forEach(function (m, ix) {
      var Lk = link(m), on = ix === act, vis = Math.max(0, Math.min(1, Lk.z * 4));
      ctx.setLineDash([3, 5]); ctx.strokeStyle = "rgba(171,167,255," + ((on ? 0.65 : 0.2) * (0.3 + 0.7 * vis)) + ")";
      ctx.beginPath(); ctx.moveTo(Lk.a[0], Lk.a[1]); ctx.bezierCurveTo(Lk.c1[0], Lk.c1[1], Lk.c2[0], Lk.c2[1], Lk.b[0], Lk.b[1]); ctx.stroke(); ctx.setLineDash([]);
      if (vis > 0) {
        ctx.globalAlpha = vis; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(Lk.b[0], Lk.b[1], on ? 5 : 3.5, 0, 6.283); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(Lk.b[0], Lk.b[1], on ? 13 : 9, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (on) { m.lab.style.left = (Lk.b[0] + 22) + "px"; m.lab.style.top = (Lk.b[1] - 12) + "px"; }
      if (on && pk && pk.m === m) {
        var u = (now - pk.t0) / pk.d;
        if (u > 0 && u < 1) {
          var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          for (var tr = 6; tr >= 0; tr--) { var q = bez(Lk, Math.max(0, e - tr * 0.022)); ctx.globalAlpha = tr ? 0.6 - tr * 0.08 : 1; ctx.fillStyle = tr ? "#8f8bff" : "#ffffff"; ctx.beginPath(); ctx.arc(q[0], q[1], tr ? 2.6 - tr * 0.25 : 3.4, 0, 6.283); ctx.fill(); }
          ctx.globalAlpha = 1;
        } else if (u >= 1) { pk = null; rings.push({ x: m, t0: now }); k.show(m.lab); }
      }
    });
    rings = rings.filter(function (r) {
      var u = (now - r.t0) / 1600; if (u > 1) return false; var Lk = link(r.x);
      ctx.strokeStyle = "rgba(165,243,252," + (1 - u) * 0.8 + ")"; ctx.beginPath(); ctx.arc(Lk.b[0], Lk.b[1], 8 + u * 46, 0, 6.283); ctx.stroke(); return true;
    });
  });
  activate(0);
};

// Pipeline. Brief writes itself, the design assembles, then it launches.
SCENES.pipeline = function (k, o) {
  k.base = [0.78, 0.5];
  var S = o.steps || ["Brief", "Design", "Launch"];
  var CH = o.chips || ["Published", "Indexed", "Live"];
  var FI = o.finalIcon || "rocket";
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Hover a stage · click the last tile to run it again");

  var brief = k.el("div", "waio-sc_g waio-sc_stg is-brief", k.stage, '<span class="waio-sc_pen">' + icon("pencil", 30, 1.3) + "</span>", { left: 120, top: 230, width: 230, height: 330 });
  var pen = brief.querySelector(".waio-sc_pen");
  var BW = [150, 120, 90, 150, 120, 90];
  var bl = BW.map(function (w, i) { var b = k.el("div", "waio-sc_bar", brief, null, { left: 24, top: 96 + i * 30, width: 0 }); b.dataset.w = w; return b; });
  var des = k.el("div", "waio-sc_g waio-sc_stg is-des", k.stage, '<span class="waio-sc_pen2">' + icon("pen", 26, 1.3) + "</span>", { left: 524, top: 210, width: 320, height: 370 });
  var pen2 = des.querySelector(".waio-sc_pen2");
  var BL = [[24, 24, 272, 150, "box"], [24, 196, 170, 12, "ln"], [24, 220, 120, 8, "ln"], [24, 254, 130, 88, "box"], [166, 254, 130, 88, "box"]];
  var db = BL.map(function (b) { return k.el("div", "waio-sc_blk " + {"box":"is-box","ln":"waio-sc_ln"}[b[4]], des, null, { left: b[0], top: b[1], width: b[2], height: b[3] }); });
  var fin = k.el("div", "waio-sc_fin", k.stage, '<canvas></canvas><span class="waio-sc_rk">' + icon(FI, 112, 1) + "</span>", { left: 1010, top: 240, width: 310, height: 310 });
  var rk = fin.querySelector(".waio-sc_rk"), fcv = fin.querySelector("canvas"), fctx = fcv.getContext("2d");
  fcv.width = 620; fcv.height = 620;
  var chips = k.el("div", "waio-sc_chips", k.stage, "", { left: 1010, top: 584, width: 310 });
  var CC = CH.map(function (c, i) { return k.el("span", "waio-sc_tag waio-sc_mono" + (i === CH.length - 1 ? " is-ok" : ""), chips, (i === CH.length - 1 ? '<i class="waio_dot-live"></i>' : "") + c); });
  [[120, 230], [524, 210], [1010, 240]].forEach(function (p, i) {
    var w = [230, 320, 310][i];
    k.el("div", "waio-sc_lbl waio-sc_mono waio-sc_stl", k.stage, S[i], { left: p[0] + w / 2 - 120, top: 650, width: 240 });
  });
  var a1 = k.path("M362 395 H508", "waio-sc_dash"), a2 = k.path("M856 395 H994", "waio-sc_dash");
  k.show(a1); k.show(a2);
  [[508, 395], [994, 395]].forEach(function (p) { k.sv("path", { d: "M" + (p[0] - 7) + " " + (p[1] - 5) + " L" + p[0] + " " + p[1] + " L" + (p[0] - 7) + " " + (p[1] + 5), "class": "waio-sc_ln waio-sc_arrowh" }); });

  // exhaust particles in the final tile
  var parts = [], live = 0, burst = 0;
  k.fr.push(function (t, dt) {
    fctx.setTransform(2, 0, 0, 2, 0, 0); fctx.clearRect(0, 0, 310, 310);
    if (FI === "rocket") {
      var lift = live * (6 + Math.sin(t * 1.6) * 3);
      rk.style.transform = "translate(" + (-lift * 0.7) + "px," + (lift * 0.7 - lift) + "px)";
      var nx = 155 - 44 + (-lift * 0.7), ny = 155 + 44 + (lift * 0.7 - lift) * 1;
      var rate = live * 2 + burst * 14;
      for (var i = 0; i < rate; i++) parts.push({ x: nx + (Math.random() - 0.5) * 6, y: ny + (Math.random() - 0.5) * 6, vx: -1.2 - Math.random() * 1.6 - burst * 2, vy: 1.2 + Math.random() * 1.6 + burst * 2, l: 1, c: Math.random() < 0.5 ? "#a5f3fc" : Math.random() < 0.6 ? "#c9c7ff" : "#ffffff" });
    } else {
      var rate2 = live * 1.2 + burst * 10;
      for (var j = 0; j < rate2; j++) { var a = Math.random() * 6.283; parts.push({ x: 155 + Math.cos(a) * 60, y: 155 + Math.sin(a) * 60, vx: Math.cos(a) * (0.6 + burst * 2), vy: Math.sin(a) * (0.6 + burst * 2), l: 1, c: Math.random() < 0.5 ? "#a5f3fc" : "#ffffff" }); }
    }
    burst *= 0.9;
    fctx.globalCompositeOperation = "lighter";
    parts = parts.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy *= 0.985; p.l -= 0.018; if (p.l <= 0) return false; fctx.globalAlpha = p.l * 0.8; fctx.fillStyle = p.c; fctx.fillRect(p.x, p.y, 1.6, 1.6); return true; });
    fctx.globalAlpha = 1; fctx.globalCompositeOperation = "source-over";
  });
  fin.addEventListener("click", function () { if (fin.classList.contains("is-live")) burst = 1; else k.restart(run); });

  function reset() {
    bl.forEach(function (b) { b.style.width = "0px"; }); pen.style.transform = "translate(0,0)";
    db.forEach(function (d) { d.classList.remove("waio-sc_wire", "waio-sc_solid"); });
    fin.classList.remove("is-live"); live = 0; CC.forEach(function (c) { k.show(c, false); });
    [brief, des].forEach(function (e) { e.classList.remove("is-lit"); });
  }
  async function run() {
    reset(); await k.wait(800);
    brief.classList.add("is-lit");
    for (var i = 0; i < bl.length; i++) {
      var w = +bl[i].dataset.w; bl[i].style.width = w + "px";
      pen.style.transform = "translate(" + w + "px," + (44 + i * 30) + "px)";
      await k.wait(380);
    }
    pen.style.transform = "translate(0,0)"; brief.classList.remove("is-lit");
    await k.packet(a1, 900);
    des.classList.add("is-lit");
    for (var j = 0; j < db.length; j++) { db[j].classList.add("waio-sc_wire"); await k.wait(220); }
    for (var m = 0; m < db.length; m++) {
      db[m].classList.add("waio-sc_solid");
      var r = BL[m]; pen2.style.transform = "translate(" + (r[0] + r[2] - 250) + "px," + (r[1] + r[3] - 200) + "px)";
      await k.wait(420);
    }
    pen2.style.transform = "translate(0,0)"; des.classList.remove("is-lit");
    await k.packet(a2, 900);
    fin.classList.add("is-live");
    var t0 = performance.now(); await k.tween(1200, function (u) { live = u; });
    burst = 0.6;
    for (var c = 0; c < CC.length; c++) { k.show(CC[c]); await k.wait(650); }
    await k.wait(4200);
    CC.forEach(function (c) { k.show(c, false); });
    await k.tween(900, function (u) { live = 1 - u; });
    reset(); await k.wait(600);
    run();
  }
  run();
};

// Approval. An agent proposes a change on the site or CRM, a person approves it, it ships and logs.
SCENES.approval = function (k, o) {
  k.base = [0.3, 0.5];
  var C = o.changes || [
    { sys: "Webflow", where: "/pricing", field: "Meta title", from: "Pricing | Acme", to: "Pricing for B2B teams | Acme", why: "Matches how buyers phrase the question" },
    { sys: "HubSpot", where: "Deal · Northwind", field: "Stage", from: "Discovery", to: "Proposal sent", why: "Proposal email sent yesterday" },
    { sys: "Webflow", where: "/blog/webflow-seo", field: "FAQ schema", from: "None", to: "FAQPage, 5 questions", why: "Answer engines can quote it directly" },
    { sys: "HubSpot", where: "Contact · J. Rivera", field: "Lifecycle", from: "Lead", to: "MQL", why: "Booked a call from the pricing page" }
  ];
  var CS = 140, CX = 210, CY = 400;
  var core = k.core(CX - CS / 2, CY - CS / 2, CS, "<b>WAIO</b> · Agent");
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Approve the change yourself, or wait");
  if (o.demo) k.el("div", "waio-sc_g waio-sc_chip waio-sc_mono", k.stage, '<span class="waio_dot-live"></span><span>Demo</span><b>Agent run on a sample stack</b>', { left: 40, top: 36 });
  var card = k.el("div", "waio-sc_g waio-sc_prop waio-sc_appear", k.stage,
    '<div class="waio-sc_ph waio-sc_mono"><span class="waio-sc_sys"></span><span class="waio-sc_wh"></span></div><div class="waio-sc_rule"></div>' +
    '<div class="waio-sc_mono waio-sc_fl"></div><div class="waio-sc_diff"><div class="waio-sc_old"><i>−</i><span></span></div><div class="waio-sc_new"><i>+</i><span></span></div></div>' +
    '<div class="waio-sc_why"><span class="waio-sc_mono">Why</span><span class="waio-sc_wt"></span></div><div class="waio-sc_act"><div class="waio-sc_who"><span class="waio-sc_av"></span><span><b>Marketing lead</b></span></div><button class="waio_button waio-sc_ap" type="button">Approve</button></div>',
    { left: 430, top: 214, width: 500, height: 372 });
  var sys = card.querySelector(".waio-sc_sys"), wh = card.querySelector(".waio-sc_wh"), fl = card.querySelector(".waio-sc_fl"), od = card.querySelector(".waio-sc_old span"), nw = card.querySelector(".waio-sc_new span"), wt = card.querySelector(".waio-sc_wt"), ap = card.querySelector(".waio-sc_ap"), newRow = card.querySelector(".waio-sc_new");
  var log = k.el("div", "waio-sc_g waio-sc_logc", k.stage, '<div class="waio-sc_mono waio-sc_lh">Change log</div><div class="waio-sc_rule"></div><div class="waio-sc_items"></div>', { left: 1030, top: 170, width: 340, height: 470 });
  var items = log.querySelector(".waio-sc_items");
  var p1 = k.path("M" + (CX + CS / 2 + 8) + " " + CY + " H420", "waio-sc_dash"), p2 = k.path("M940 400 C 980 400, 990 300, 1020 300", "waio-sc_dash");
  k.show(p1); k.show(p2);
  var waiting = null;
  ap.addEventListener("click", function () { if (waiting) { var f = waiting; waiting = null; f(); } });

  [["HubSpot", "Owner", "Deal · Contoso"], ["Webflow", "Alt text", "/case-studies"]].forEach(function (p) { var it = k.el("div", "waio-sc_item is-on waio-sc_old", items, '<span class="waio-sc_mono">' + p[0] + '</span><b>' + p[1] + '</b><em>' + p[2] + '</em><i class="is-ok">' + icon("check", 14) + 'Approved</i>'); });
  var ci = 0, n = 0;
  async function run() {
    while (true) {
      var c = C[ci % C.length]; ci++;
      core.set("thinking");
      await k.wait(1100);
      sys.textContent = c.sys; wh.textContent = c.where; fl.textContent = c.field; od.textContent = c.from; nw.textContent = c.to; wt.textContent = c.why || "";
      newRow.classList.remove("is-on"); ap.classList.remove("is-done"); ap.textContent = "Approve";
      core.set("speaking");
      await k.packet(p1, 800);
      k.show(card); await k.wait(500); newRow.classList.add("is-on");
      core.set("listening");
      await new Promise(function (res) { var g = k.gen; waiting = function () { if (g === k.gen) res(); }; k.wait(2600).then(function () { if (waiting) { waiting = null; ap.classList.add("waio-sc_press"); setTimeout(function () { ap.classList.remove("waio-sc_press"); }, 220); res(); } }); });
      ap.classList.add("is-done"); ap.innerHTML = icon("check", 16) + "Approved";
      core.set("found"); core.kick();
      await k.packet(p2, 800, { color: "#22d3ee" });
      var it = k.el("div", "waio-sc_item", items, '<span class="waio-sc_mono">' + c.sys + '</span><b>' + c.field + '</b><em>' + c.where + '</em><i class="is-ok">' + icon("check", 14) + 'Approved</i>');
      items.insertBefore(it, items.firstChild); await k.wait(40); it.classList.add("is-on");
      n++; while (items.children.length > 4) items.removeChild(items.lastChild);
      await k.wait(900);
      k.show(card, false);
      core.set("idle");
      await k.wait(900);
    }
  }
  run();
};

// The three-stack. WAIO Foundations, Growth and Agents as layered planes; work flows up the stack.
SCENES.stack = function (k, o) {
  var L = [
    { name: "WAIO Agents", d: "AI-assisted and fully managed agents", tags: ["Site agents", "CRM agents", "Human approval"], href: "/waio/agents" },
    { name: "WAIO Growth", d: "The SEO and AEO growth program", tags: ["AEO", "Technical SEO", "CRO"], href: "/waio/growth" },
    { name: "WAIO Foundations", d: "Agentic web infrastructure", tags: ["AI strategy", "MCP-ready site", "Skill files"], href: "/waio/foundations" }
  ];
  var CX = o.cx || 560, Y = [180, 405, 630], fixed = typeof o.active === "number" ? o.active : -1;
  k.base = [CX / 1440, 0.5];
  if (o.hint !== false) k.el("div", "waio-sc_hint waio-sc_mono", k.stage, "Hover a layer");
  var beam = k.path("M" + CX + " " + Y[2] + " V" + Y[0], "waio-sc_beam");
  L.forEach(function (l, i) {
    l.pl = k.el("div", "waio_offers_plane", k.stage, '<i class="waio_offers_ring"></i>', { left: CX - 160, top: Y[i] - 160, width: 320, height: 320 });
    l.pl.style.zIndex = 3 - i;
    if (o.labels === false) { l.lead = k.path("M0 0", "waio-sc_lead"); l.lb = k.el("span", "waio-sc_slab", k.stage, '<span class="waio-sc_tg"></span>', { display: "none" }); l.tg = []; l.pl.addEventListener("mouseenter", function () { hov = i; paint(); }); l.pl.addEventListener("mouseleave", function () { hov = -1; paint(); }); l.pl.addEventListener("click", function () { if (k.api && k.api.pick) k.api.pick(i); }); return; }
    l.lead = k.path("M" + (CX + 236) + " " + Y[i] + " H" + (CX + 330), "waio-sc_lead");
    l.lb = k.el("a", "waio-sc_slab", k.stage, '<span class="waio-sc_mono waio_ask_number">0' + (3 - i) + "</span><b>" + l.name + "</b><em>" + l.d + '</em><span class="waio-sc_tg"></span>', { left: CX + 346, top: Y[i] - 40 });
    l.lb.href = l.href;
    var tg = l.lb.querySelector(".waio-sc_tg");
    l.tg = l.tags.map(function (t) { return k.el("span", "waio-sc_tag waio-sc_mono", tg, t); });
    function on() { hov = i; paint(); }
    l.pl.addEventListener("mouseenter", on); l.lb.addEventListener("mouseenter", on);
    l.pl.addEventListener("mouseleave", function () { hov = -1; paint(); }); l.lb.addEventListener("mouseleave", function () { hov = -1; paint(); });
  });
  var hov = -1, cyc = 2, shown = -1, tk = 0;
  function paint() {
    var a = hov >= 0 ? hov : fixed >= 0 ? fixed : cyc;
    L.forEach(function (l, i) { l.pl.classList.toggle("is-on", i === a); l.lb.classList.toggle("is-on", i === a); l.lead.classList.toggle("is-hot", i === a); });
    if (a !== shown) {
      shown = a; var tok = ++tk;
      L.forEach(function (l, i) { if (i !== a) l.tg.forEach(function (e) { k.show(e, false); }); });
      L[a].tg.forEach(function (e, t) { setTimeout(function () { if (tok === tk && k.alive) k.show(e); }, 350 + t * 420); });
    }
  }
  paint();
  k.api = { set: function (i) { fixed = i; paint(); } };
  async function run() {
    while (true) {
      // work flows up the stack, one layer at a time
      for (var i = 2; i >= 0; i--) {
        if (fixed < 0 && hov < 0) { cyc = i; paint(); }
        var l = L[i];
        l.pl.classList.remove("waio-sc_pulse"); void l.pl.offsetWidth; l.pl.classList.add("waio-sc_pulse");
        await k.wait(3400);
        if (i > 0) await k.packet(function (u) { return [CX, Y[i] + (Y[i - 1] - Y[i]) * u]; }, 900);
      }
      await k.wait(1200);
    }
  }
  run();
};

// Readable. One page next to what a machine reads from it. (v0.3.3: no Illustration chip, even block spacing,
// each machine row sits level with its block so the links run straight, and a quiet reading line that sweeps
// through each block instead of a glowing bar.)
SCENES.readable = function (k, o) {
  k.base = [0.5, 0.55];
  var TOP = 100, PH = 640, PX = 120, PW = 540, MX = 820, MW = 500;
  var page = k.el("div", "waio-sc_g waio-sc_rpage", k.stage, '<div class="waio-sc_rbar"><i></i><i></i><i></i><span class="waio-sc_mono">yourdomain.com</span></div>', { left: PX, top: TOP, width: PW, height: PH });
  var mach = k.el("div", "waio-sc_g waio-sc_rmach", k.stage, '<div class="waio-sc_mono waio-sc_rh">What a machine reads</div><div class="waio-sc_rule"></div>', { left: MX, top: TOP, width: MW, height: PH });
  var status = k.el("div", "waio-sc_tag waio-sc_mono waio-sc_rstat", mach, "Readable", { right: 24, top: 16 });
  // page blocks: [top, height, kind], 30px apart
  var B = [
    { t: 72, h: 64, k: "h", m: ["h1", "Page title, one per page"] },
    { t: 166, h: 70, k: "p", m: ["section", "Answer block a model can lift"] },
    { t: 266, h: 108, k: "img", m: ["JSON-LD", "Organization, Service, FAQPage"] },
    { t: 404, h: 120, k: "faq", m: ["FAQPage", "Questions with answers in the HTML"] },
    { t: 554, h: 46, k: "cta", m: ["MCP action", "book_call, readable by agents"] }
  ];
  B.forEach(function (b, i) {
    var inner = b.k === "h" ? '<i class="waio-sc_l" style="width:78%;height:22px"></i><i class="waio-sc_l" style="width:46%;height:10px;margin-top:12px"></i>' :
      b.k === "p" ? '<i class="waio-sc_l" style="width:92%"></i><i class="waio-sc_l" style="width:84%"></i><i class="waio-sc_l" style="width:66%"></i>' :
      b.k === "img" ? '<i class="waio-sc_im"></i>' :
      b.k === "faq" ? '<i class="waio-sc_q"></i><i class="waio-sc_q"></i><i class="waio-sc_q"></i>' : '<i class="waio-sc_btn"></i>';
    b.el = k.el("div", "waio-sc_rblk " + {"h":"is-h","p":"is-p","img":"is-img","faq":"is-faq","cta":"is-cta"}[b.k], page, inner, { left: 28, top: b.t, width: PW - 56, height: b.h });
    var mid = b.t + b.h / 2;
    b.row = k.el("div", "waio-sc_rrow", mach, '<span class="waio-sc_mono">' + b.m[0] + "</span><b>" + b.m[1] + "</b>", { top: mid - 34 });
    var y = TOP + mid;
    b.path = k.path("M" + (PX + PW + 2) + " " + y + " L " + (MX - 2) + " " + y, "waio-sc_dash");
    function hi(on) { b.el.classList.toggle("waio-sc_hov", on); b.row.classList.toggle("waio-sc_hov", on); }
    b.el.addEventListener("mouseenter", function () { hi(true); }); b.el.addEventListener("mouseleave", function () { hi(false); });
    b.row.addEventListener("mouseenter", function () { hi(true); }); b.row.addEventListener("mouseleave", function () { hi(false); });
  });
  var scan = k.el("div", "waio-sc_rscan", page, "");
  function to(y, ms, fn) { scan.style.transition = "top " + ms + "ms " + fn + ", opacity 400ms ease"; scan.style.top = y + "px"; }
  async function run() {
    while (true) {
      B.forEach(function (b) { b.el.classList.remove("is-on"); b.row.classList.remove("is-on"); k.show(b.path, false); });
      k.show(status, false); scan.style.transition = "none"; scan.style.top = B[0].t + "px"; scan.style.opacity = 0;
      await k.wait(900);
      for (var i = 0; i < B.length; i++) {
        var b = B[i];
        // glide to the top of the block, then read down through it
        scan.style.opacity = 1; to(b.t, 520, "cubic-bezier(.6,0,.2,1)");
        await k.wait(540);
        to(b.t + b.h, 760, "cubic-bezier(.4,0,.6,1)");
        await k.wait(780);
        b.el.classList.add("is-on"); k.show(b.path);
        await k.packet(b.path, 700);
        b.row.classList.add("is-on");
        await k.wait(360);
      }
      scan.style.opacity = 0;
      k.show(status);
      await k.wait(4200);
    }
  }
  run();
};

// Page wiring: scenes, tabs linked to the stack, FAQ accordion, the WAIO Score widget demo.
var WAIO_DPR = window.matchMedia && window.matchMedia("(max-width: 767px)").matches ? 1.5 : 2;
function safe(fn) { try { return fn() || { destroy: function () {} }; } catch (e) { if (window.console) console.warn("WAIO module skipped:", e); return { destroy: function () {} }; } }
function boot(root) {
  var ks = [], byId = {};
  root.querySelectorAll("[data-scene]").forEach(function (el) {
    var linked = el.id && root.querySelector('[data-stack="' + el.id + '"],[data-path="' + el.id + '"],[data-path2="' + el.id + '"]');
    if (linked || !window.IntersectionObserver) { var k = mountScene(el); ks.push(k); if (el.id) byId[el.id] = k; return; }
    var h = { k: null, destroy: function () { io.disconnect(); if (h.k && h.k.destroy) h.k.destroy(); } };
    var io = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; io.disconnect(); h.k = mountScene(el); }, { rootMargin: "100% 50%" });
    io.observe(el); ks.push(h);
  });
  // tabs (data-stack points at a stack scene to keep in sync)
  root.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = box.querySelectorAll(".waio-sc_tab"), pans = box.querySelectorAll(".waio-sc_panel"), sk = byId[box.getAttribute("data-stack")];
    function sel(i) {
      tabs.forEach(function (t, j) { t.classList.toggle("is-on", i === j); t.setAttribute("aria-selected", i === j ? "true" : "false"); });
      pans.forEach(function (p, j) { p.classList.toggle("is-on", i === j); });
      if (sk && sk.api) sk.api.set(+tabs[i].getAttribute("data-layer"));
    }
    tabs.forEach(function (t, i) { t.addEventListener("click", function () { sel(i); }); });
    sel(0);
  });
  // FAQ
  root.querySelectorAll(".waio-sc_faq").forEach(function (f) {
    f.querySelectorAll(".waio-sc_qa").forEach(function (q) { q.querySelector("button").addEventListener("click", function () { var on = !q.classList.contains("is-on"); q.classList.toggle("is-on", on); q.querySelector("button").setAttribute("aria-expanded", on ? "true" : "false"); }); });
    var more = f.parentNode.querySelector(".waio-sc_more");
    if (more) more.addEventListener("click", function () { f.querySelectorAll(".waio-sc_qa[hidden]").forEach(function (q) { q.hidden = false; }); more.remove(); });
  });

  // P9 path: hovering a card lights its layer in the stack
  root.querySelectorAll("[data-path]").forEach(function (box) {
    var sk = byId[box.getAttribute("data-path")], cur = +box.getAttribute("data-cur");
    box.querySelectorAll("[data-layer]").forEach(function (c) {
      c.addEventListener("mouseenter", function () { if (sk && sk.api) sk.api.set(+c.getAttribute("data-layer")); });
      c.addEventListener("mouseleave", function () { if (sk && sk.api) sk.api.set(cur); });
    });
  });
  // P9 path v2: the stack leads; each layer's detail opens from its button or its plane
  root.querySelectorAll("[data-path2]").forEach(function (box) {
    var sk = byId[box.getAttribute("data-path2")], items = box.querySelectorAll(".waio-sc_pl");
    function sel(l) {
      items.forEach(function (it) { var on = +it.getAttribute("data-layer") === l; it.classList.toggle("is-on", on); it.querySelector(".waio-sc_pb").setAttribute("aria-expanded", on ? "true" : "false"); });
      if (sk && sk.api) sk.api.set(l);
    }
    items.forEach(function (it) { it.querySelector(".waio-sc_pb").addEventListener("click", function () { sel(+it.getAttribute("data-layer")); }); });
    if (sk && sk.api) sk.api.pick = sel;
  });
  // P5 service index: one row open at a time, on hover, focus or tap
  root.querySelectorAll("[data-sv]").forEach(function (box) {
    var rows = box.querySelectorAll(".waio-sc_svr");
    var rg = box.hasAttribute("data-rg") ? box.closest("section").querySelectorAll(".waio-sc_rg") : [];
    function act(r) { rows.forEach(function (x, i) { x.classList.toggle("is-on", x === r); var b = x.querySelector("button"); if (b) b.setAttribute("aria-expanded", x === r ? "true" : "false"); if (rg[i]) rg[i].classList.toggle("is-on", x === r); }); }
    act(box.querySelector(".waio-sc_svr.is-on") || rows[0]);
    Array.prototype.forEach.call(rg, function (g, i) { g.addEventListener("mouseenter", function () { act(rows[i]); }); g.addEventListener("click", function () { act(rows[i]); }); });
    rows.forEach(function (r) { r.addEventListener("mouseenter", function () { act(r); }); r.addEventListener("focusin", function () { act(r); }); r.addEventListener("click", function () { act(r); }); });
  });
  // P6 steps: one open at a time; advances on its own until someone takes over
  root.querySelectorAll("[data-stp]").forEach(function (box) {
    var st = box.querySelectorAll(".waio-sc_st4"), cur = 0, tm = 0, user = false;
    function act(i) { cur = i; st.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.querySelector(".waio-sc_st4b").setAttribute("aria-expanded", k === i ? "true" : "false"); }); }
    function tick() { if (!user) act((cur + 1) % st.length); }
    function start() { box.classList.add("waio-sc_auto"); tm = setInterval(tick, 5200); }
    function stop() { user = true; box.classList.remove("waio-sc_auto"); clearInterval(tm); }
    st.forEach(function (s, i) { s.addEventListener("mouseenter", function () { stop(); act(i); }); s.addEventListener("focusin", function () { stop(); act(i); }); s.addEventListener("click", function () { stop(); act(i); }); });
    root.querySelectorAll('a[href^="#"]').forEach(function (l) { var id = l.getAttribute("href").slice(1); st.forEach(function (s, i) { if (id && s.id === id) l.addEventListener("click", function () { stop(); act(i); }); }); });
    if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) start();
    ks.push({ destroy: function () { clearInterval(tm); } });
  });
  // P2 AI visibility dashboard (sample data)
  root.querySelectorAll("[data-dash]").forEach(function (d) { ks.push(safe(function () { return initDash(d); })); });
  root.querySelectorAll("[data-slider]").forEach(function (s) { ks.push(safe(function () { return initSlider(s); })); });
  root.querySelectorAll("[data-fit2]").forEach(function (f) { ks.push(safe(function () { return initFit2(f); })); });
  root.querySelectorAll("[data-close]").forEach(function (c) { ks.push(safe(function () { return initClose(c, root); })); });
  root.querySelectorAll("[data-fit]").forEach(function (f) { ks.push(safe(function () { return initFit(f); })); safe(function () { return initFitSteps(f); }); });
  root.querySelectorAll(".waio_footer_mark").forEach(function (m) { ks.push(safe(function () { return initFtMark(m); })); });
  root.querySelectorAll("[data-ofs]").forEach(function (o) { ks.push(safe(function () { return initOfs(o); })); });
  root.querySelectorAll("[data-ask]").forEach(function (a) { ks.push(safe(function () { return initAsk(a, root); })); });
  root.querySelectorAll("[data-ask2]").forEach(function (a) { ks.push(safe(function () { return initAsk2(a); })); });
  root.querySelectorAll("[data-orb]").forEach(function (o) { ks.push(safe(function () { return initOrb(o); })); });
  // WAIO Score widget (front end only, sample data)
  var wg = root.querySelector(".waio-sc_wg");
  if (wg && wg.querySelector("#u")) {
    var st = wg.querySelectorAll(".waio-sc_st"), url = wg.querySelector("#u"), br = wg.querySelector("#br"), timers = [];
    function show(n) { st.forEach(function (s) { s.classList.toggle("is-on", s.getAttribute("data-st") === n); }); }
    url.addEventListener("input", function () { var m = url.value.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[./]/)[0]; if (m && !br.dataset.touched) br.value = m.charAt(0).toUpperCase() + m.slice(1); });
    br.addEventListener("input", function () { br.dataset.touched = "1"; });
    wg.querySelectorAll(".waio-sc_cat").forEach(function (c) { c.addEventListener("click", function () { wg.querySelectorAll(".waio-sc_cat").forEach(function (x) { x.classList.toggle("is-on", x === c); }); }); });
    wg.querySelector(".waio-sc_go").addEventListener("click", function (e) {
      e.preventDefault(); show("load");
      var eng = wg.querySelectorAll(".waio-sc_ld .waio-sc_eng span"), pr = wg.querySelector(".waio-sc_ld .waio-sc_pr i");
      eng.forEach(function (s) { s.classList.remove("is-on"); }); pr.style.transition = "none"; pr.style.width = "0"; void pr.offsetWidth; pr.style.transition = "width 2.2s linear"; pr.style.width = "100%";
      eng.forEach(function (s, i) { timers.push(setTimeout(function () { s.classList.add("is-on"); }, 500 + i * 600)); });
      timers.push(setTimeout(function () {
        show("res");
        wg.querySelectorAll(".waio-sc_bar2").forEach(function (b) { var w = b.getAttribute("data-w"); b.querySelector("i").style.setProperty("--w", "0%"); setTimeout(function () { b.querySelector("i").style.setProperty("--w", w); }, 60); });
      }, 2500));
    });
    wg.querySelector(".waio-sc_em").addEventListener("click", function (e) { e.preventDefault(); show("mail"); });
    wg.querySelectorAll(".waio-sc_again").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); show("form"); }); });
    show("form");
    ks.push({ destroy: function () { timers.forEach(clearTimeout); } });
  }
  return ks;
}

function initDash(d) {
  var R = {
    "30D": { pts: 30, k: [["AI citations", "214", "+18%"], ["Share of voice", "12%", "+3 pts"], ["AI assistant visits", "1,240", "+22%"], ["Leads started", "38", "+9%"]], g: [0.42, 0.18, 0.12] },
    "90D": { pts: 45, k: [["AI citations", "586", "+41%"], ["Share of voice", "14%", "+6 pts"], ["AI assistant visits", "3,410", "+57%"], ["Leads started", "104", "+24%"]], g: [0.5, 0.42, 0.3] },
    "12M": { pts: 52, k: [["AI citations", "2,180", "+164%"], ["Share of voice", "19%", "+11 pts"], ["AI assistant visits", "12,900", "+212%"], ["Leads started", "402", "+71%"]], g: [0.62, 0.86, 0.66] }
  };
  var W = 1180, H = 220, svg = d.querySelector(".waio-sc_dch svg"), paths = svg.querySelectorAll("path.waio-sc_sr"), areas = svg.querySelectorAll("path.waio-sc_ar");
  var kv = d.querySelectorAll(".waio-sc_dk"), tip = d.querySelector(".waio-sc_dtip"), xl = d.querySelector(".waio-sc_dx"), cur = null, from = null, raf = 0, seed = 7;
  function rnd(i, s) { var x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }
  function series(key) {
    var r = R[key], out = [];
    for (var s = 0; s < 3; s++) {
      var a = [];
      for (var i = 0; i < 60; i++) {
        var u = i / 59, base = [0.55, 0.32, 0.24][s], g = r.g[s];
        a.push(base + g * Math.pow(u, 1.3) * 0.5 + (rnd(i, s + key.length) - 0.5) * 0.06 + Math.sin(u * 9 + s) * 0.02);
      }
      out.push(a);
    }
    return out;
  }
  function dpath(a, area) {
    var p = "", n = a.length;
    for (var i = 0; i < n; i++) { var x = i / (n - 1) * W, y = H - Math.min(1, Math.max(0, a[i])) * H * 0.9; p += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    return area ? p + " L" + W + " " + H + " L0 " + H + " Z" : p;
  }
  var now = series("90D");
  function draw(a) { for (var s = 0; s < 3; s++) { paths[s].setAttribute("d", dpath(a[s])); areas[s].setAttribute("d", dpath(a[s], true)); } }
  function set(key) {
    if (key === cur) return; cur = key;
    d.querySelectorAll(".waio_offers_dot button").forEach(function (b) { var on = b.textContent === key; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    R[key].k.forEach(function (k, i) { kv[i].querySelector("span").textContent = k[0]; kv[i].querySelector("b").textContent = k[1]; kv[i].querySelector("em").textContent = k[2]; kv[i].classList.remove("waio_offers_inner"); void kv[i].offsetWidth; kv[i].classList.add("waio_offers_inner"); });
    xl.innerHTML = key === "12M" ? "<span>12 months ago</span><span>Today</span>" : key === "90D" ? "<span>90 days ago</span><span>Today</span>" : "<span>30 days ago</span><span>Today</span>";
    var to = series(key), st = performance.now(), fr = now.map(function (a) { return a.slice(); });
    cancelAnimationFrame(raf);
    (function step(t) { var u = Math.min(1, (t - st) / 900), e = 1 - Math.pow(1 - u, 3); now = fr.map(function (a, s) { return a.map(function (v, i) { return v + (to[s][i] - v) * e; }); }); draw(now); if (u < 1) raf = requestAnimationFrame(step); })(st);
  }
  d.querySelectorAll(".waio_offers_dot button").forEach(function (b) { b.addEventListener("click", function () { set(b.textContent); }); });
  var ch = d.querySelector(".waio-sc_dch"), line = d.querySelector(".waio-sc_dline");
  ch.addEventListener("mousemove", function (e) {
    var r = ch.getBoundingClientRect(), u = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = Math.round(u * 59);
    line.style.left = (u * 100) + "%"; line.style.opacity = 1; tip.style.opacity = 1;
    tip.style.left = Math.min(r.width - 210, Math.max(0, u * r.width + 14)) / r.width * 100 + "%";
    var lab = ["Search clicks", "AI citations", "AI assistant visits"];
    tip.innerHTML = '<span class="waio-sc_mono">Sample</span>' + lab.map(function (l, s) { return '<div><i class="waio-sc_c' + s + '"></i>' + l + "<b>" + Math.round(now[s][i] * 100) + "</b></div>"; }).join("");
  });
  ch.addEventListener("mouseleave", function () { line.style.opacity = 0; tip.style.opacity = 0; });
  draw(now); set("90D");
  return { destroy: function () { cancelAnimationFrame(raf); } };
}

function initFit(root) {
  var WHY = [
    ["No one can promise a ranking or a citation. We report what moves and what it adds to pipeline.", null, null],
    ['SEO on its own makes sense when your site already reads cleanly and rankings are the only gap. <a href="/webflow-agency/webflow-seo">See Webflow SEO</a>.', null, null],
    ["We build agents you keep. If you want a subscription, we're not it.", null, null]
  ];
  var a = [-1, -1, -1], noise = 0, calm = 1, raf = 0, alive = true, t0 = performance.now();
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var cv = root.querySelector("canvas"), opts = root.querySelectorAll(".waio_fit_option"), bars = root.querySelectorAll(".waio_fit_bar"), tags = root.querySelectorAll(".waio_fit_tag");
  var st = root.querySelector(".waio_fit_status"), ml = root.querySelector(".waio_fit_meter-label"), vd = root.querySelector(".waio_fit_verdict"), why = root.querySelector(".waio_fit_why"), cta = root.querySelector(".waio_fit_cta"), rs = root.querySelector(".waio_fit_reset");
  function bad(i) { return a[i] === 0; }
  function tally() { var n = 0, b = 0; for (var i = 0; i < 3; i++) { if (a[i] < 0) continue; n++; if (bad(i)) b++; } return { n: n, b: b }; }
  function paint() {
    var T = tally(), GOOD = "#c084fc", BAD = "#ff8a65";
    opts.forEach(function (o) { var q = +o.dataset.q, i = +o.dataset.o, on = a[q] === i; o.className = "waio_fit_option" + (on ? (i === 0 ? " is-bad" : " is-good") : ""); o.setAttribute("aria-checked", on ? "true" : "false"); });
    for (var i = 0; i < 3; i++) { bars[i].className = "waio_fit_bar" + (a[i] < 0 ? "" : bad(i) ? " waio_body" : " waio-sc_g"); tags[i].textContent = a[i] < 0 ? "Open" : bad(i) ? "Mismatch" : "Aligned"; tags[i].style.color = a[i] < 0 ? "" : bad(i) ? BAD : GOOD; }
    ml.textContent = (T.n - T.b) + " of 3 aligned" + (T.b ? " · " + T.b + (T.b > 1 ? " mismatches" : " mismatch") : "");
    var v, c, s, rs2 = [];
    if (T.n === 0) { v = "Answer three questions."; c = "#ffffff"; s = "Waiting"; rs2.push("Pick an answer. The signal reads your fit as you go."); }
    else if (T.b > 0) { v = T.b === 1 ? "One thing to talk through." : "Probably not a fit."; c = T.b === 1 ? "#fbbf24" : BAD; s = T.b === 1 ? "Partly aligned" : "Mismatch"; for (var k = 0; k < 3; k++) if (a[k] >= 0 && bad(k)) rs2.push(WHY[k][0]); }
    else if (T.n < 3) { v = "Looking good."; c = GOOD; s = "Aligned so far"; }
    else { v = "Good fit."; c = GOOD; s = "Aligned"; rs2.push("The first step maps how search engines and AI answers read your site, then we agree which WAIO offer comes first."); }
    vd.textContent = v; vd.style.color = c; st.textContent = s; st.style.color = T.n === 0 ? "" : c;
    why.innerHTML = ""; rs2.forEach(function (r) { var p = document.createElement("p"); p.className = "waio_fit_line"; p.innerHTML = r; why.appendChild(p); });
    cta.hidden = !(T.n === 3 && T.b <= 1); rs.hidden = T.n === 0;
  }
  opts.forEach(function (o) { o.addEventListener("click", function () { a[+o.dataset.q] = +o.dataset.o; paint(); }); });
  rs.addEventListener("click", function () { a = [-1, -1, -1]; paint(); });
  function draw(now) {
    if (!alive) return; raf = requestAnimationFrame(draw); if (cv.__waioOff) return;
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, WAIO_DPR);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    var t = reduced ? 1 : (now - t0) / 1000, T = tally();
    noise += ((T.b / 3) - noise) * 0.06; calm += ((T.n === 0 ? 1 : 0) - calm) * 0.05;
    var col = T.b > 0 ? "255,138,101" : (T.n > 0 ? "192,132,252" : "171,167,255");
    var glow = ctx.createLinearGradient(0, 0, 0, h);
    glow.addColorStop(0, "rgba(" + col + ",0)"); glow.addColorStop(0.65, "rgba(" + col + ",0.14)"); glow.addColorStop(1, "rgba(" + col + ",0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    var amp = 4 + (1 - calm) * 12;
    for (var k = 0; k < 3; k++) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 3) {
        var edge = Math.sin(Math.PI * x / w);
        var y = h * 0.62 + Math.sin(x * 0.022 + t * 2 + k * 0.8) * (amp - k * 3) * edge;
        y += (Math.sin(x * 0.37 + t * 23) * Math.sin(x * 0.11 - t * 17) + (Math.random() - 0.5) * 0.6) * 38 * noise * edge;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(" + (k === 1 && T.b === 0 ? "34,211,238" : col) + "," + (k === 0 ? 0.95 : 0.3) + ")"; ctx.lineWidth = k === 0 ? 1.5 : 1; ctx.stroke();
    }
  }
  paint(); raf = requestAnimationFrame(draw);
  if (window.IntersectionObserver) { var vio = new IntersectionObserver(function (es) { cv.__waioOff = !es[0].isIntersecting; }, { rootMargin: "120px" }); vio.observe(cv); }
  return { destroy: function () { alive = false; cancelAnimationFrame(raf); } };
}

// ---- Six disciplines slider (v0.2.3): Swiper for dragging and swiping; tabs and arrows keep the board's
// cross-fade. Swiper core is loaded only when the slider is near the screen (pinned version + SRI).
// Replaces the board's hand-rolled slider, whose drag could skip slides on real touch devices.
var WAIO_SWIPER_SRC = "https://cdn.jsdelivr.net/npm/swiper@14.5.0/swiper.min.js";
var WAIO_SWIPER_SRI = "sha384-PrSd8XvUqMBGC2MXY9V6beqlO04myp4FV/meVknh9oafEHCX+83junVVruqV+kZc";
var waioSwiperLoad = null;
function loadSwiper() {
  if (window.Swiper) return Promise.resolve(window.Swiper);
  if (!waioSwiperLoad) waioSwiperLoad = new Promise(function (ok, no) {
    var s = document.createElement("script");
    s.src = WAIO_SWIPER_SRC; s.integrity = WAIO_SWIPER_SRI; s.crossOrigin = "anonymous";
    s.onload = function () { window.Swiper ? ok(window.Swiper) : no(new Error("Swiper missing")); }; s.onerror = no;
    document.head.appendChild(s);
  });
  return waioSwiperLoad;
}

function initSlider(root) {
  var vp = root.querySelector(".waio_slider_viewport"), tr = root.querySelector(".waio_slider_track");
  var sl = [].slice.call(root.querySelectorAll(".waio_slide")), dots = [].slice.call(root.querySelectorAll(".waio_slider_tab")), btn = root.querySelectorAll(".waio_slider_arrow");
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var cur = 0, sw = null, alive = true, ft = 0, io = null, n = sl.length;

  // active state: slide classes, screen-reader and tab-order state, tabs, arrows
  function mark(i, smooth) {
    cur = i;
    sl.forEach(function (s, k) {
      s.classList.toggle("is-on", k === cur); s.setAttribute("aria-hidden", k === cur ? "false" : "true");
      s.querySelectorAll("a,button,input,select,textarea,[tabindex]").forEach(function (f) {
        if (k === cur) { if (f.hasAttribute("data-waio-tab")) { f.removeAttribute("tabindex"); f.removeAttribute("data-waio-tab"); } }
        else if (!f.hasAttribute("data-waio-tab")) { f.setAttribute("data-waio-tab", ""); f.setAttribute("tabindex", "-1"); }
      });
    });
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === cur); d.setAttribute("aria-current", k === cur ? "true" : "false"); });
    if (btn[0]) btn[0].disabled = cur === 0; if (btn[1]) btn[1].disabled = cur === n - 1;
    // on phones the tab row scrolls: keep the active tab centred so its neighbours show
    var tb = dots[cur] && dots[cur].parentNode;
    if (tb && tb.scrollWidth > tb.clientWidth + 1) {
      tb.scrollTo({ left: Math.max(0, dots[cur].offsetLeft - (tb.clientWidth - dots[cur].offsetWidth) / 2), behavior: smooth && !reduced ? "smooth" : "auto" });
    }
  }
  // fallback placement before (or without) Swiper: centre the active slide
  function place() { var s = sl[cur]; if (s) tr.style.transform = "translate3d(" + (vp.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)) + "px,0,0)"; }

  // tabs and arrows: the board's cross-fade (fade out, jump, fade in); drags and swipes slide
  function go(i) {
    i = Math.max(0, Math.min(n - 1, i)); if (i === cur) return;
    if (!sw) { mark(i, true); place(); return; }
    if (reduced) { sw.slideTo(i, 0); return; }
    clearTimeout(ft); tr.style.transition = "opacity 280ms ease"; tr.style.opacity = "0";
    ft = setTimeout(function () { sw.slideTo(i, 0); void tr.offsetWidth; tr.style.transition = "opacity 520ms ease"; tr.style.opacity = "1"; }, 280);
  }
  btn.forEach(function (b) { b.addEventListener("click", function () { go(cur + (+b.dataset.dir)); }); });
  dots.forEach(function (d, k) { d.addEventListener("click", function () { go(d.dataset.i != null ? +d.dataset.i : k); }); });
  vp.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });

  mark(0, false); place();

  function start() {
    loadSwiper().then(function (Swiper) {
      if (!alive) return;
      tr.style.transform = "";
      var small = window.matchMedia && window.matchMedia("(max-width: 767px)").matches;
      sw = new Swiper(vp, {
        wrapperClass: "waio_slider_track", slideClass: "waio_slide", slideActiveClass: "is-swiper-active",
        slidesPerView: "auto", centeredSlides: true, spaceBetween: small ? 16 : 24, initialSlide: cur,
        speed: reduced ? 0 : 700, grabCursor: true, slideToClickedSlide: true,
        threshold: 8, resistanceRatio: 0.55, longSwipesRatio: 0.12, touchAngle: 40,
        breakpoints: { 0: { spaceBetween: 16 }, 768: { spaceBetween: 24 } },
        on: { slideChange: function (s) { mark(s.activeIndex, true); } }
      });
      root.classList.add("is-swiper");
    }).catch(function () { /* Swiper unreachable: tabs and arrows still work through the fallback */ });
  }
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: "150% 0px" });
    io.observe(root);
  } else start();
  function onResize() { if (!sw) place(); }
  window.addEventListener("resize", onResize);

  return { destroy: function () { alive = false; clearTimeout(ft); if (io) io.disconnect(); window.removeEventListener("resize", onResize); if (sw) sw.destroy(true, true); } };
}

// ---- Fit check on phones (v0.3.19): one question at a time. A tap answers and moves on, a progress line shows
// where you are, Back returns to the last question, and the result replaces the questions. initFit keeps the
// scoring and the wording. The step bar only exists at 767px and below, so desktop markup is untouched.
function initFitSteps(root) {
  var con = root.querySelector(".waio_fit_console"), qs = root.querySelectorAll(".waio_fit_question");
  if (!con || qs.length < 2 || !window.matchMedia) return;
  var N = qs.length, at = 0, timer = 0, mq = window.matchMedia("(max-width: 767px)");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ml = root.querySelector(".waio_fit_meter-label"), vd = root.querySelector(".waio_fit_verdict"), rs = root.querySelector(".waio_fit_reset");
  var bar = document.createElement("div"); bar.className = "waio_fit_steps";
  bar.innerHTML = '<button type="button" class="waio_fit_back" aria-label="Previous question"><svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16"><path d="M19 12H5m0 0 7 7m-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg></button><span class="waio_fit_count"></span><span class="waio_fit_progress" aria-hidden="true"></span>';
  var back = bar.querySelector(".waio_fit_back"), count = bar.querySelector(".waio_fit_count"), line = bar.querySelector(".waio_fit_progress"), seg = [];
  for (var i = 0; i < N; i++) seg.push(line.appendChild(document.createElement("i")));
  function go(to, move) {
    clearTimeout(timer); at = Math.max(0, Math.min(N, to));
    qs.forEach(function (q, j) {
      q.classList.toggle("is-current", j === at);
      var on = q.querySelector('[aria-checked="true"]');
      seg[j].className = (on ? (on.classList.contains("is-bad") ? "is-bad" : "is-good") : "") + (j === at ? " is-now" : "");
    });
    con.classList.toggle("is-done", at === N);
    back.hidden = at === 0;
    count.textContent = at === N ? (ml ? ml.textContent : "Your result") : "Question " + (at + 1) + " of " + N;
    if (!move || !mq.matches) return;
    var f = at === N ? vd : qs[at].querySelector(".waio_fit_ask");
    if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
    var top = con.getBoundingClientRect().top;
    if (top < 72) window.scrollBy({ top: top - 88, behavior: calm ? "auto" : "smooth" });
  }
  root.querySelectorAll(".waio_fit_option").forEach(function (o) {
    o.addEventListener("click", function () {
      if (!mq.matches) { go(at, false); return; }
      var q = Array.prototype.indexOf.call(qs, o.closest(".waio_fit_question"));
      go(q, false); timer = setTimeout(function () { go(q + 1, true); }, calm ? 0 : 420);
    });
  });
  back.addEventListener("click", function () { go(at - 1, true); });
  if (rs) rs.addEventListener("click", function () { go(0, true); });
  function sync() {
    con.classList.toggle("is-steps", mq.matches);
    if (mq.matches) con.insertBefore(bar, con.firstChild); else if (bar.parentNode) bar.parentNode.removeChild(bar);
  }
  if (mq.addEventListener) mq.addEventListener("change", sync);
  go(0, false); sync();
}

// ---- Proof backdrop (v0.3.22): a field of thin lines in perspective, drifting slowly, with small light signals
// running along them. It starts under the heading, passes behind the cards and runs on into the next section, where
// a CSS mask dissolves it. No glows, no blur. The SVG in the page stays as the picture without the script.
function initProofField(root) {
  var box = root.querySelector(".waio_proof_backdrop"); if (!box) return null;
  var cv = document.createElement("canvas"), ctx = cv.getContext && cv.getContext("2d"); if (!ctx) return null;
  cv.className = "waio_proof_field"; box.appendChild(cv); box.classList.add("is-live");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, N = 0, STEP = 14, raf = 0, vis = false, last = 0, T = 0, sig = [], ink = null;
  function y(t, x, s) { // t: row depth 0 far .. 1 near, x in px
    var u = x / 1000 / (0.55 + 0.6 * t);
    return H * (0.05 + 0.93 * Math.pow(t, 1.55)) + (7 + 46 * t) * (Math.sin(u * 2.1 + s * 0.22 + t * 1.7) * 0.62 + Math.sin(u * 4.3 - s * 0.16 + t * 3.1) * 0.26 + Math.sin(u * 0.9 + s * 0.1) * 0.5);
  }
  function spawn(p, first) {
    p.t = (2 + Math.floor(Math.random() * (N - 4))) / (N - 1); p.v = (90 + 130 * Math.random()) * (0.6 + 0.7 * p.t);
    p.len = 90 + 170 * p.t; p.x = first ? Math.random() * W : -p.len * Math.random() * 3; p.cy = Math.random() < 0.5; return p;
  }
  function size() {
    var w = box.clientWidth, h = box.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = W < 768 ? 22 : 28; ink = ctx.createLinearGradient(0, 0, W, 0);
    ink.addColorStop(0, "rgba(92,84,255,.25)"); ink.addColorStop(0.3, "rgba(124,98,255,1)"); ink.addColorStop(0.62, "rgba(96,130,255,1)"); ink.addColorStop(1, "rgba(34,211,238,.35)");
    sig = []; for (var i = 0, n = W < 768 ? 5 : Math.round(Math.min(16, 6 + W / 260)); i < n; i++) sig.push(spawn({}, true));
    paint();
  }
  function paint() {
    var i, x, t, s = T; ctx.clearRect(0, 0, W, H); ctx.strokeStyle = ink; ctx.lineJoin = "round";
    for (i = 0; i < N; i++) {
      t = i / (N - 1); ctx.globalAlpha = 0.3 + 0.36 * t; ctx.lineWidth = 0.75 + 0.5 * t; ctx.beginPath();
      for (x = -STEP; x <= W + STEP; x += STEP) ctx.lineTo(x, y(t, x, s));
      ctx.stroke();
    }
    if (calm) { ctx.globalAlpha = 1; return; }
    ctx.lineCap = "round";
    for (i = 0; i < sig.length; i++) {
      var p = sig[i], c = p.cy ? "103,232,249" : "196,181,253", g = ctx.createLinearGradient(p.x - p.len, 0, p.x, 0);
      g.addColorStop(0, "rgba(" + c + ",0)"); g.addColorStop(1, "rgba(" + c + ",.95)");
      ctx.globalAlpha = 0.45 + 0.5 * p.t; ctx.strokeStyle = g; ctx.lineWidth = 1 + 0.6 * p.t; ctx.beginPath();
      for (x = p.x - p.len; x < p.x; x += 10) ctx.lineTo(x, y(p.t, x, s));
      ctx.lineTo(p.x, y(p.t, p.x, s)); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x, y(p.t, p.x, s), 1 + 0.7 * p.t, 0, 6.2832); ctx.fill();
    }
    ctx.lineCap = "butt"; ctx.globalAlpha = 1;
  }
  function frame(now) {
    raf = 0; if (!vis || calm) return; raf = requestAnimationFrame(frame);
    if (now - last < 31) return; // about 30 frames a second is enough for a slow drift
    var d = Math.min(0.1, (now - last) / 1000); last = now; T += d;
    for (var i = 0; i < sig.length; i++) { sig[i].x += sig[i].v * d; if (sig[i].x - sig[i].len > W) spawn(sig[i]); }
    paint();
  }
  function go(v) { vis = v; if (vis && !calm && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) { go(es[es.length - 1].isIntersecting); }, { rootMargin: "80px" }) : null;
  var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
  size(); if (io) io.observe(box); else go(true); if (ro) ro.observe(box); else window.addEventListener("resize", size);
  return { destroy: function () { vis = false; cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); else window.removeEventListener("resize", size); } };
}

function initFit2(root) {
  var on = [false, false, false], noise = 0, alive = true, raf = 0, t0 = performance.now();
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var cv = root.querySelector("canvas"), its = root.querySelectorAll(".waio-sc_w-it"), st = root.querySelector(".waio_fit_status"), vd = root.querySelector(".waio_fit_verdict");
  var ok = root.querySelector(".waio-sc_w-ok"), whys = root.querySelectorAll(".waio_fit_why p[data-i]"), cta = root.querySelector(".waio_fit_cta"), rs = root.querySelector(".waio_fit_reset");
  function count() { return on.filter(Boolean).length; }
  function paint() {
    var n = count();
    its.forEach(function (b, i) { b.classList.toggle("is-on", on[i]); b.setAttribute("aria-checked", on[i] ? "true" : "false"); });
    whys.forEach(function (p, i) { var was = p.hidden; p.hidden = !on[i]; if (was && on[i]) { p.classList.remove("waio_fit_line"); void p.offsetWidth; p.classList.add("waio_fit_line"); } });
    ok.hidden = n > 0; cta.hidden = n > 0; rs.hidden = n === 0;
    vd.textContent = n ? "Wrong buy, for now." : "Looks like a fit."; vd.style.color = n ? "#ff8a65" : "#c084fc";
    st.textContent = n ? n + " mismatch" + (n > 1 ? "es" : "") : "Clear"; st.style.color = n ? "#ff8a65" : "#c084fc";
  }
  its.forEach(function (b, i) { b.addEventListener("click", function () { on[i] = !on[i]; paint(); }); });
  rs.addEventListener("click", function () { on = [false, false, false]; paint(); });
  function draw(now) {
    if (!alive) return; raf = requestAnimationFrame(draw); if (cv.__waioOff) return;
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, WAIO_DPR);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    var t = reduced ? 1 : (now - t0) / 1000, n = count();
    noise += ((n / 3) - noise) * 0.06;
    var col = n ? "255,138,101" : "192,132,252";
    var glow = ctx.createLinearGradient(0, 0, 0, h);
    glow.addColorStop(0, "rgba(" + col + ",0)"); glow.addColorStop(0.65, "rgba(" + col + ",0.14)"); glow.addColorStop(1, "rgba(" + col + ",0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    for (var k = 0; k < 3; k++) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 3) {
        var edge = Math.sin(Math.PI * x / w);
        var y = h * 0.62 + Math.sin(x * 0.022 + t * 2 + k * 0.8) * (14 - k * 3) * edge;
        y += (Math.sin(x * 0.37 + t * 23) * Math.sin(x * 0.11 - t * 17) + (Math.random() - 0.5) * 0.6) * 38 * noise * edge;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(" + (k === 1 && !n ? "34,211,238" : col) + "," + (k === 0 ? 0.95 : 0.3) + ")"; ctx.lineWidth = k === 0 ? 1.5 : 1; ctx.stroke();
    }
  }
  paint(); raf = requestAnimationFrame(draw);
  if (window.IntersectionObserver) { var vio = new IntersectionObserver(function (es) { cv.__waioOff = !es[0].isIntersecting; }, { rootMargin: "120px" }); vio.observe(cv); }
  return { destroy: function () { alive = false; cancelAnimationFrame(raf); } };
}

// Closing CTA: the WAIO presence gathers into the mark when you come near, and answers the button.
function initClose(box, root) {
  var cv = box.querySelector("canvas"), mp = new MiniPresence(cv, 900), alive = true, raf = 0, last = performance.now(), near = false, hot = false, t0 = last, vis = true;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  mp.set(reduced ? "signature" : "idle");
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); io.observe(box); }
  function state() { return hot ? "speaking" : near ? "signature" : (((performance.now() - t0) / 1000) % 14 < 8 ? "idle" : "signature"); }
  box.addEventListener("pointerenter", function () { near = true; });
  box.addEventListener("pointerleave", function () { near = false; hot = false; mp.mx = 0; mp.my = 0; });
  box.addEventListener("pointermove", function (e) { var r = box.getBoundingClientRect(); mp.mx = ((e.clientX - r.left) / r.width - 0.5) * 0.8; mp.my = ((e.clientY - r.top) / r.height - 0.5) * 0.6; });
  box.querySelectorAll(".waio_button").forEach(function (b) { b.addEventListener("pointerenter", function () { hot = true; mp.kick = 1; }); b.addEventListener("pointerleave", function () { hot = false; }); });
  var f = box.querySelector("[data-clf]");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault(); mp.kick = 1;
    var u = root.querySelector("#u"), v = f.querySelector("input").value.trim();
    if (u) { if (v) { u.value = v; u.dispatchEvent(new Event("input")); } var w = root.querySelector(".waio-sc_wg"); if (w && w.scrollIntoView) w.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); }
  });
  function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000); last = now; if (!vis) return;
    if (!reduced) mp.set(state());
    mp.frame(now / 1000, dt, 1.25);
  }
  raf = requestAnimationFrame(loop);
  return { destroy: function () { alive = false; cancelAnimationFrame(raf); if (io) io.disconnect(); } };
}


// ---- v99: three-layer stack. Glowing planes on the left; on the right the three offers as stacked cards, the active one open. ----
function initOfs(sec) {
  var planes = [].slice.call(sec.querySelectorAll(".waio_offers_plane")), cards = [].slice.call(sec.querySelectorAll(".waio_offers_item")), col = sec.querySelector(".waio_offers_stack"), lead = sec.querySelector(".waio_offers_leader");
  var Y = [150, 310, 470], HEAD = 28, STEP = 68, hov = -1, fixed = -1, cyc = 2, tm = 0, vis = true;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function paint() {
    var a = hov >= 0 ? hov : fixed >= 0 ? fixed : cyc;
    planes.forEach(function (p, i) { p.classList.toggle("is-on", i === a); });
    cards.forEach(function (c, i) { c.classList.toggle("is-on", i === a); c.querySelector(".waio_offers_toggle").setAttribute("aria-expanded", i === a ? "true" : "false"); });
    // the card column slides so the open card's header meets its plane, and the leader stays one straight line
    col.style.transform = ""; links(a); follow();
  }
  var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), paths = [], dots = [], flow = document.createElementNS(NS, "path"), act = -1, fr = 0, until = 0;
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
  function pulse(i) { var p = planes[i]; p.classList.remove("waio-sc_pulse"); void p.offsetWidth; p.classList.add("waio-sc_pulse"); }
  planes.forEach(function (p, i) {
    p.addEventListener("mouseenter", function () { hov = i; paint(); });
    p.addEventListener("mouseleave", function () { hov = -1; paint(); });
    p.addEventListener("click", function () { fixed = i; paint(); pulse(i); });
  });
  cards.forEach(function (c, i) { c.querySelector(".waio_offers_toggle").addEventListener("click", function () { fixed = i; hov = -1; paint(); pulse(i); }); });
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); io.observe(sec); }
  var st0 = sec.getAttribute("data-start");
  if (st0 !== null && st0 !== "") fixed = +st0;
  paint();
  // work flows up the stack, one layer at a time, until someone picks a layer
  if (!reduced) tm = setInterval(function () { if (!vis || fixed >= 0 || hov >= 0) return; cyc = (cyc + 2) % 3; paint(); pulse(cyc); }, 5000);
  return { destroy: function () { clearInterval(tm); if (io) io.disconnect(); if (ro) ro.disconnect(); window.removeEventListener("resize", follow); cancelAnimationFrame(fr); svg.remove(); } };
}

// ---- v99: Ask WAIO. Questions on the left, the selected answer plays in the panel. Answers are read from the HTML. ----
function initAsk(sec, root) {
  var btns = [].slice.call(sec.querySelectorAll(".waio-sc_askb")), box = sec.querySelector(".waio-sc_askm"), form = sec.querySelector(".waio-sc_askf"), timers = [], typer = 0, started = false;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var WAVE = '<svg width="16" height="10" viewBox="0 0 22 12" fill="none" aria-hidden="true"><path d="M1 6c2.5-4 5-4 7 0s4.5 4 7 0 4.5-4 6 0" stroke="#c9c5ff" stroke-width="1.8"/></svg>';
  var QA = btns.map(function (b) { var a = b.nextElementSibling; return { q: b.querySelector("span").textContent, a: a.textContent.trim(), pend: !!a.querySelector(".waio-sc_pend") }; });
  function stop() { timers.forEach(clearTimeout); timers = []; clearInterval(typer); }
  function play(q, a, pend, link) {
    stop(); box.innerHTML = "";
    var u = document.createElement("p"); u.className = "waio-sc_u waio-sc_askin"; u.textContent = q; box.appendChild(u);
    function answer() {
      var d = box.querySelector(".waio-sc_askdots"); if (d) d.remove();
      var r = document.createElement("div"); r.className = "waio-sc_r waio-sc_askin"; r.innerHTML = '<span class="waio-sc_av">' + WAVE + '</span><p class="waio-sc_tx' + (pend ? " waio-sc_pend" : "") + '"></p>';
      box.appendChild(r); var tx = r.querySelector(".waio-sc_tx"), n = 0;
      function done() { tx.textContent = a; if (link) { var l = document.createElement("div"); l.className = "waio-sc_rel waio-sc_askin"; l.innerHTML = '<span>Next</span><a href="#">' + link + '</a>'; r.appendChild(l); } }
      if (reduced) { done(); return; }
      typer = setInterval(function () { n += 2; if (n >= a.length) { clearInterval(typer); done(); } else { tx.textContent = a.slice(0, n); var c = document.createElement("span"); c.className = "waio-sc_askcar"; tx.appendChild(c); } }, 22);
    }
    if (reduced) { answer(); return; }
    var dots = document.createElement("div"); dots.className = "waio-sc_askdots"; dots.innerHTML = "<b></b><b></b><b></b>"; box.appendChild(dots);
    timers.push(setTimeout(answer, 800));
  }
  function ask(i) { btns.forEach(function (b, j) { b.classList.toggle("is-on", i === j); }); play(QA[i].q, QA[i].a, QA[i].pend, i === 5 ? "Get your WAIO Score" : i === 2 ? "Book a Call" : ""); }
  btns.forEach(function (b, i) { b.addEventListener("click", function () { started = true; ask(i); }); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var inp = form.querySelector("input"), v = inp.value.trim(); if (!v) return; started = true;
    var words = v.toLowerCase().match(/[a-z]{4,}/g) || [], best = -1, bs = 0;
    QA.forEach(function (x, i) { var s = 0, hay = (x.q + " " + x.a).toLowerCase(); words.forEach(function (wd) { if (hay.indexOf(wd) >= 0) s++; }); if (s > bs) { bs = s; best = i; } });
    inp.value = "";
    if (best >= 0) { btns.forEach(function (b, j) { b.classList.toggle("is-on", best === j); }); play(v, QA[best].a, QA[best].pend, ""); }
    else { btns.forEach(function (b) { b.classList.remove("is-on"); }); play(v, "That one needs a person. Send it to the team that runs WAIO.", false, "Contact Us"); }
  });
  var io = null;
  if (window.IntersectionObserver && !reduced) { io = new IntersectionObserver(function (e) { if (e[0].isIntersecting && !started) { started = true; ask(0); } }, { threshold: 0.35 }); io.observe(sec); } else ask(0);
  return { destroy: function () { stop(); if (io) io.disconnect(); } };
}

// ---- v99: closing CTA. Contour rings around one orb button; the orb follows the cursor when it is near. ----
function initOrb(sec) {
  var cv = sec.querySelector("canvas"), orb = sec.querySelector(".waio_cta_orb"), zone = sec.querySelector(".waio_cta_zone");
  var PAL = ["#2820ff", "#7c3aed", "#22d3ee", "#8f8bff"], CY = 440, ZONE = 112;
  var m = { x: -9999, y: -9999 }, hot = false, pos = { x: 0, y: 0 }, heat = 0, shocks = [], motes = [], drift = 0, alive = true, raf = 0, vis = true, t0 = performance.now(), last = t0;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function setHot(v) { if (v !== hot) { hot = v; orb.classList.toggle("is-hot", v); } }
  sec.addEventListener("pointermove", function (e) {
    var r = sec.getBoundingClientRect(), s = r.width ? sec.offsetWidth / r.width : 1;
    m.x = (e.clientX - r.left) * s; m.y = (e.clientY - r.top) * s;
    setHot(Math.hypot(m.x - sec.offsetWidth / 2, m.y - CY) < ZONE);
  });
  sec.addEventListener("pointerleave", function () { setHot(false); });
  orb.addEventListener("focus", function () { setHot(true); m.x = sec.offsetWidth / 2; m.y = CY; });
  orb.addEventListener("blur", function () { setHot(false); });
  orb.addEventListener("click", function () { shocks.push({ r: 0, a: 1 }); });
  zone.addEventListener("click", function () { orb.click(); });
  function draw(now) {
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, WAIO_DPR);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var t = reduced ? 5 : (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    var cx = w / 2, tx = hot ? m.x - cx : 0, ty = hot ? m.y - CY : 0, k = hot ? 0.22 : 0.1;
    pos.x += (tx - pos.x) * k; pos.y += (ty - pos.y) * k;
    orb.style.transform = "translate(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px)";
    heat += ((hot ? 1 : 0) - heat) * 0.07;
    var H = heat, ox = cx + pos.x, oy = CY + pos.y;
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#05050f"; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    function blob(x, y, r, c, a) { var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    blob(cx - w * 0.24 + Math.sin(t * 0.2) * 40, CY + 60, w * 0.34, PAL[0], 0.2 + H * 0.06);
    blob(cx + w * 0.24 + Math.cos(t * 0.17) * 40, CY - 30, w * 0.28, PAL[1], 0.13 + H * 0.06);
    blob(ox, oy, 240, PAL[3], 0.06 + H * 0.16);
    for (var s = shocks.length - 1; s >= 0; s--) { shocks[s].r += dt * 900; shocks[s].a *= Math.pow(0.12, dt); if (shocks[s].a < 0.02) shocks.splice(s, 1); }
    var grad = ctx.createLinearGradient(cx - w * 0.5, 0, cx + w * 0.5, 0);
    grad.addColorStop(0, PAL[0]); grad.addColorStop(0.4, PAL[1]); grad.addColorStop(0.7, PAL[2]); grad.addColorStop(1, PAL[3]);
    ctx.strokeStyle = grad; ctx.lineWidth = 1;
    var RINGS = 20, step = 36 - H * 6, inner = 84, aspect = 1.7;
    if (!reduced) drift = (drift + dt * (12 + H * 30)) % step;
    for (var i = 0; i < RINGS; i++) {
      var R = inner + i * step + drift, fade = Math.min(1, (R - inner) / 50) * Math.max(0, 1 - (R - inner) / (RINGS * step));
      if (fade <= 0.01) continue;
      ctx.beginPath();
      for (var q = 0; q <= 160; q++) {
        var th = q / 160 * Math.PI * 2, wob = Math.sin(th * 3 + t * 0.6 + i * 0.4) * 6 + Math.sin(th * 7 - t * 0.9 + i * 0.7) * 3;
        for (var z = 0; z < shocks.length; z++) wob += Math.exp(-Math.pow(R - shocks[z].r, 2) / 900) * 22 * shocks[z].a;
        var x = cx + Math.cos(th) * (R + wob) * aspect, y = CY + Math.sin(th) * (R + wob), dx = ox - x, dy = oy - y, pull = Math.exp(-(dx * dx + dy * dy) / 26000) * (0.18 + H * 0.32);
        x += dx * pull; y += dy * pull;
        if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = (0.34 + H * 0.22) * fade; ctx.stroke();
    }
    if (!reduced && H > 0.2 && motes.length < 60 && Math.random() < 0.6) { var a0 = Math.random() * Math.PI * 2, r0 = 160 + Math.random() * 160; motes.push({ x: ox + Math.cos(a0) * r0 * 1.4, y: oy + Math.sin(a0) * r0, v: 0 }); }
    ctx.fillStyle = "#ffffff";
    for (var p = motes.length - 1; p >= 0; p--) {
      var mo = motes[p], mx = ox - mo.x, my = oy - mo.y, md = Math.sqrt(mx * mx + my * my) || 1;
      mo.v += dt * 520; mo.x += mx / md * mo.v * dt; mo.y += my / md * mo.v * dt;
      if (md < 40) { motes.splice(p, 1); continue; }
      ctx.globalAlpha = Math.max(0, Math.min(1, md / 120) * Math.min(1, (320 - md) / 60) * H);
      ctx.beginPath(); ctx.arc(mo.x, mo.y, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    var top = ctx.createLinearGradient(0, 0, 0, h);
    top.addColorStop(0, "rgba(5,5,15,1)"); top.addColorStop(0.34, "rgba(5,5,15,0.7)"); top.addColorStop(0.55, "rgba(5,5,15,0)"); top.addColorStop(0.86, "rgba(4,4,12,0.35)"); top.addColorStop(1, "rgba(3,3,9,1)");
    ctx.fillStyle = top; ctx.fillRect(0, 0, w, h);
  }
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); io.observe(sec); }
  function loop(now) { if (!alive) return; raf = requestAnimationFrame(loop); if (vis) draw(now); }
  raf = requestAnimationFrame(loop);
  return { destroy: function () { alive = false; cancelAnimationFrame(raf); if (io) io.disconnect(); } };
}


// ---- v103: footer wordmark. Draws itself in as it scrolls into view, drifts up with the scroll, and lights up under the cursor. ----
function initFtMark(box) {
  var svg = box.querySelector("svg"), paths = [].slice.call(svg.querySelectorAll("path")), NS = "http://www.w3.org/2000/svg", shown = false, io = null;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!paths.length) return { destroy: function () {} };
  // a soft light that follows the cursor along the outline
  var rg = document.createElementNS(NS, "radialGradient"); rg.id = "fth"; rg.setAttribute("gradientUnits", "userSpaceOnUse"); rg.setAttribute("cx", "660"); rg.setAttribute("cy", "150"); rg.setAttribute("r", "300");
  rg.innerHTML = '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"></stop><stop offset="0.45" stop-color="#c9c5ff" stop-opacity="0.5"></stop><stop offset="1" stop-color="#8f8bff" stop-opacity="0"></stop>';
  svg.querySelector("defs").appendChild(rg);
  var glow = document.createElementNS(NS, "g"); glow.setAttribute("class", "waio-sc_fthl");
  var twins = paths.map(function (p) { var c = p.cloneNode(false); c.setAttribute("fill", "none"); c.setAttribute("stroke", "url(#fth)"); c.setAttribute("stroke-width", "1.8"); glow.appendChild(c); return c; });
  svg.appendChild(glow);
  var mids = paths.map(function (p) { var b = p.getBBox(); return b.x + b.width / 2; });
  function lift(x) { paths.forEach(function (p, i) { var k = x == null ? 0 : Math.max(0, 1 - Math.abs(x - mids[i]) / 460), t = "translateY(" + (-12 * k).toFixed(1) + "px)"; p.style.transform = t; twins[i].style.transform = t; }); }
  function move(e) { var r = svg.getBoundingClientRect(); if (!r.width) return; var x = (e.clientX - r.left) / r.width * 1320, y = (e.clientY - r.top) / r.height * 307; rg.setAttribute("cx", x.toFixed(0)); rg.setAttribute("cy", y.toFixed(0)); box.classList.add("is-hot"); if (!reduced) lift(x); }
  function leave() { box.classList.remove("is-hot"); lift(null); }
  box.addEventListener("pointermove", move); box.addEventListener("pointerleave", leave);
  function reveal() {
    if (shown) return; shown = true; box.classList.add("waio_offers_inner");
    paths.forEach(function (p, i) {
      p.style.transition = "stroke-dashoffset 1900ms cubic-bezier(.3,0,.1,1) " + (i * 170) + "ms, fill-opacity 1200ms ease " + (900 + i * 170) + "ms, transform 600ms cubic-bezier(.22,1,.36,1)";
      p.style.strokeDashoffset = "0"; p.style.fillOpacity = "1";
    });
    setTimeout(function () { paths.forEach(function (p) { p.style.strokeDasharray = "none"; p.style.transition = "transform 600ms cubic-bezier(.22,1,.36,1)"; }); }, 3400);
  }
  if (reduced || !window.IntersectionObserver) { box.classList.add("waio_offers_inner"); return { destroy: function () { box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); } }; }
  var sc = (svg.clientWidth || 940) / 1320;
  paths.forEach(function (p) { var L = Math.ceil(p.getTotalLength() * sc) + 4; p.style.strokeDasharray = L + " " + L; p.style.strokeDashoffset = L; p.style.fillOpacity = "0"; });
  var th = []; for (var q = 0; q <= 20; q++) th.push(q / 20);
  io = new IntersectionObserver(function (es) {
    var r = es[0].intersectionRatio;
    box.style.transform = "translateY(" + ((1 - r) * 34).toFixed(1) + "px) scale(" + (0.78 + r * 0.22).toFixed(3) + ")";
    if (r > 0.4) reveal();
  }, { threshold: th });
  io.observe(box);
  return { destroy: function () { io.disconnect(); box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); } };
}

// ---- v104: Ask WAIO with the presence. The particle agent listens, thinks and answers; questions and answers are read from the HTML. ----
function initAsk2(sec) {
  var cv = sec.querySelector(".is-presence canvas"), box = sec.querySelector(".waio_ask_messages"), form = sec.querySelector(".waio_ask_form"), inp = form && form.querySelector("input"), btn = form && form.querySelector("button"), st = sec.querySelector(".waio_ask_status");
  var qs = [].slice.call(sec.querySelectorAll(".waio_ask_question")), busy = false, timers = [], typer = 0, alive = true, raf = 0, vis = true, t0 = performance.now(), last = t0;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var STATUS = { idle: "Ready", listening: "Listening", reading: "Reading your site", thinking: "Thinking", found: "Found a gap", speaking: "Answering", signature: "Done" };
  var DOT = { idle: "#34d399", listening: "#22d3ee", reading: "#22d3ee", thinking: "#8f8bff", found: "#fbbf24", speaking: "#22d3ee", signature: "#34d399" };
  var WAVE = '<svg width="14" height="8" viewBox="0 0 22 12" fill="none" aria-hidden="true"><path d="M1 6c2.5-4 5-4 7 0s4.5 4 7 0 4.5-4 6 0" stroke="#22d3ee" stroke-width="1.8"/></svg>';
  var ARR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-7-7m7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var QA = qs.map(function (b) { return { el: b, q: b.lastElementChild.textContent, a: b.nextElementSibling.textContent.trim(), html: (b.nextElementSibling.querySelector("p") || b.nextElementSibling).innerHTML.trim(), flow: (b.getAttribute("data-flow") || "thinking").split(","), cta: b.getAttribute("data-cta") || "", href: b.getAttribute("data-cta-href") || "/waio/book-a-call" }; });
  var mp = new MiniPresence(cv, 1400); mp.smooth = true;
  function mode(id) { mp.set(id); st.lastElementChild.textContent = STATUS[id] || "Ready"; st.style.setProperty("--d", DOT[id] || "#34d399"); cv.setAttribute("aria-label", "The WAIO agent, " + (STATUS[id] || "Ready").toLowerCase()); }
  function push(cls, html) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html; box.appendChild(d); box.scrollTop = box.scrollHeight; return d; }
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function after(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function setBusy(v) { busy = v; qs.forEach(function (q) { q.setAttribute("aria-disabled", v ? "true" : "false"); }); if (btn) { btn.disabled = v; btn.textContent = v ? "Thinking" : "Ask"; } }
  function match(q) { var words = q.toLowerCase().match(/[a-z]{4,}/g) || [], best = null, score = 0; QA.forEach(function (x) { var n = 0, hay = (x.q + " " + x.a).toLowerCase(); words.forEach(function (w) { if (hay.indexOf(w) > -1) n++; }); if (n > score) { score = n; best = x; } }); return best; }
  function ask(text, preset) {
    if (busy) return; var item = preset || match(text);
    push("waio-sc_me", esc(text)); if (item) item.el.classList.add("waio-sc_used"); if (inp) inp.value = ""; setBusy(true);
    var answer = item ? item.a : "That one is best answered by a person. Book a short call and the team will walk you through it.", cta = item ? item.cta : "Book a Call", href = item ? item.href : "/waio/book-a-call", at = 250;
    if (reduced) { mode("idle"); push("waio-sc_ai", '<span class="waio-sc_dot">' + WAVE + '</span><span class="waio-sc_tx"><span>' + (item ? item.html : esc(answer)) + "</span>" + (cta ? '<a href="' + href + '">' + cta + " " + ARR + "</a>" : "") + "</span>"); setBusy(false); return; }
    (item ? item.flow : ["thinking"]).forEach(function (s) {
      after(at, function () { mode(s); if (s === "reading") push("waio-sc_stp", "Reading the page"); if (s === "found") push("waio-sc_stp", "Found a gap"); });
      at += s === "thinking" ? 1100 : 1500;
    });
    after(at, function () {
      mode("speaking");
      var m = push("waio-sc_ai", '<span class="waio-sc_dot">' + WAVE + '</span><span class="waio-sc_tx"><span></span></span>'), tx = m.querySelector(".waio-sc_tx span"), i = 0;
      typer = setInterval(function () {
        i += 3; tx.textContent = answer.slice(0, i); box.scrollTop = box.scrollHeight;
        if (i >= answer.length) {
          clearInterval(typer); if (item) tx.innerHTML = item.html;
          if (cta) { var a = document.createElement("a"); a.href = href; a.innerHTML = cta + " " + ARR; m.querySelector(".waio-sc_tx").appendChild(a); box.scrollTop = box.scrollHeight; }
          after(450, function () { mode("idle"); setBusy(false); }); after(3200, function () { if (!busy) mode(inp && inp.value ? "listening" : "idle"); });
        }
      }, 20);
    });
  }
  QA.forEach(function (x) { x.el.addEventListener("click", function () { ask(x.q, x); }); });
  if (inp) {
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) ask(v); });
  inp.addEventListener("input", function () { if (!busy) mode(inp.value ? "listening" : "idle"); });
  inp.addEventListener("focus", function () { if (!busy) mode("listening"); });
  inp.addEventListener("blur", function () { if (!busy && !inp.value) mode("idle"); });
  }
  function mv(e) { var r = cv.getBoundingClientRect(); mp.mx = (e.clientX - r.left) / r.width * 2 - 1; mp.my = (e.clientY - r.top) / r.height * 2 - 1; }
  cv.addEventListener("mousemove", mv);
  push("waio-sc_ai", '<span class="waio-sc_dot">' + WAVE + '</span><span class="waio-sc_tx"><span>Pick a question below and I’ll answer it.</span></span>');
  mode("idle");
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }); io.observe(sec); }
  function loop(now) { if (!alive) return; raf = requestAnimationFrame(loop); var dt = Math.min(0.05, (now - last) / 1000); last = now; if (!vis) return; mp.frame(reduced ? 2 : (now - t0) / 1000, dt, 0.9); }
  raf = requestAnimationFrame(loop);
  return { destroy: function () { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); clearInterval(typer); cv.removeEventListener("mousemove", mv); if (io) io.disconnect(); } };
}


/* WAIO motion (GSAP). One easing and duration scale for the whole set.
   Uses the GSAP that Webflow already ships sitewide (3.15.0); loads ScrollTrigger
   from Webflow's own CDN at the same version when it is missing. */
var WAIO_MOTION = (function () {
  var GSAP_BASE = "https://cdn.prod.website-files.com/gsap/3.15.0/";
  var EASE = "power4.out";            // closest built-in to the board's cubic-bezier(.22,1,.36,1)
  var DUR = { s: 0.45, m: 0.7, l: 0.9 };
  var ICON = {
    pause: "M9.5 15V9M14.5 15V9M22 12C22 17.5228 17.5228 22 12 22C6.4771 22 2 17.5228 2 12C2 6.4771 6.4771 2 12 2C17.5228 2 22 6.4771 22 12Z",
    play: "M22 12C22 17.5228 17.5228 22 12 22C6.4771 22 2 17.5228 2 12C2 6.4771 6.4771 2 12 2C17.5228 2 22 6.4771 22 12ZM10.7326 15.7076L15.4532 12.6729C15.8016 12.449 15.9758 12.337 16.0359 12.1946C16.0885 12.0702 16.0885 11.9298 16.0359 11.8054C15.9758 11.663 15.8016 11.551 15.4532 11.3271L10.7326 8.2924C10.3311 8.0343 10.1304 7.9052 9.9644 7.9171C9.8197 7.9274 9.6867 8.0001 9.5997 8.1162C9.5 8.2494 9.5 8.4881 9.5 8.9653V15.0347C9.5 15.512 9.5 15.7506 9.5997 15.8838C9.6867 15.9999 9.8197 16.0726 9.9644 16.0829C10.1304 16.0948 10.3311 15.9657 10.7326 15.7076Z"
  };
  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function phone() { return !!(window.matchMedia && window.matchMedia("(max-width: 767px)").matches); }
  // Safari (any device) can crash on an animated blur, so it gets the same motion without it (v0.3.18)
  function noBlur() { return phone() || (/^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(navigator.userAgent)); }
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function ready() {
    var p = window.gsap ? Promise.resolve() : load(GSAP_BASE + "gsap.min.js");
    return p.then(function () { return window.ScrollTrigger ? null : load(GSAP_BASE + "ScrollTrigger.min.js"); })
      .then(function () { window.gsap.registerPlugin(window.ScrollTrigger); return window.gsap; });
  }

  // Nav: the WAIO sub nav becomes the pill past 140px; the Veza nav hides on the way down
  // and drops back in on the way up. Never hidden while a megamenu or the drawer is open.
  function nav(root, gsap) {
    var html = document.documentElement, site = document.querySelector(".site-nav");
    function menuOpen() { return !!(site && (site.querySelector('[aria-expanded="true"]') || site.contains(document.activeElement))); }
    var st = window.ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: function (self) {
        var y = self.scroll(), pill = y > 140, down = pill && self.direction === 1 && !menuOpen();
        root.classList.toggle("is-nav-pill", pill);
        root.classList.toggle("is-nav-down", down);
        html.classList.toggle("is-waio-nav-hidden", down);
      }
    });
    return { destroy: function () { st.kill(); html.classList.remove("is-waio-nav-hidden"); } };
  }

  // Scroll reveal. Headings rise out of a soft blur (opacity 0, blur 14px, 28px down);
  // eyebrows, body copy and buttons follow with a lighter version; the large blocks
  // (slider, proof, offers, steps, fit check, Ask) ease into view.
  // Hero copy is excluded: it is the LCP and must paint at once.
  var HEAD = [".waio_section .waio_heading-h2", ".waio_section .waio_heading-display", ".waio_cta_head"];
  var COPY = [".waio_section .waio_eyebrow", ".waio_section .waio_body", ".waio_section .waio_button"];
  var BLOCK = [".waio_slider_viewport", ".waio_slider_tabs", ".waio_proof_card", ".waio_offers", ".waio_runs_visual",
    ".waio_step", ".waio_fit_console", ".waio_ask_grid"];
  var REVEAL = HEAD.concat(COPY, BLOCK).join(",");
  var FROM = {
    head:  { autoAlpha: 0, y: 28, filter: "blur(14px)", transition: "none" },
    copy:  { autoAlpha: 0, y: 18, filter: "blur(4px)", transition: "none" },
    block: { autoAlpha: 0, y: 48, transition: "none" }
  };
  var TO = {
    head:  { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.25, ease: "power3.out" },
    copy:  { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out" },
    block: { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }
  };
  function kind(el) {
    if (el.matches(BLOCK.join(","))) return "block";
    return el.matches(HEAD.join(",")) ? "head" : "copy";
  }
  function reveal(root, gsap) {
    // phones: content is always visible, never held back for a scroll animation (v0.3.18)
    if (reduced() || phone()) return { destroy: function () {} };
    var els = [].slice.call(root.querySelectorAll(REVEAL)).filter(function (el) {
      if (el.closest(".waio_hero")) return false;
      // copy inside an animated block or a board scene keeps the board's own motion
      return kind(el) === "block" || !el.closest(".waio_slide, .waio_offers, .waio_fit_console, .waio_ask_grid, .waio_scene, .waio_step, .waio_proof_card");
    });
    if (!els.length) return { destroy: function () {} };
    if (noBlur()) [FROM, TO].forEach(function (S) { Object.keys(S).forEach(function (k) { delete S[k].filter; }); });
    els.forEach(function (el) { var k = kind(el); el.setAttribute("data-waio-reveal", k); gsap.set(el, FROM[k]); });
    var batch = window.ScrollTrigger.batch(els, {
      start: "top 88%", once: true,
      onEnter: function (b) {
        b.forEach(function (el, i) {
          var k = el.getAttribute("data-waio-reveal") || "copy";
          gsap.to(el, Object.assign({}, TO[k], { delay: i * 0.09, overwrite: true, clearProps: "transform,filter,transition" }));
        });
      }
    });
    // anything already above the fold on load (deep links, refresh mid-page)
    window.ScrollTrigger.refresh();
    return { destroy: function () { batch.forEach(function (t) { t.kill(); }); gsap.set(els, { clearProps: "all" }); } };
  }

  // Mobile hero (v0.2.1): phones skip the three.js scene (its script is not even loaded, see the hub footer
  // loader) and get a light wave instead: lines in the brand gradient, drawn once, moved by CSS on the
  // compositor. No interaction; still with reduced motion. Tells the copy intro when it has started.
  var LITE_MQ = "(max-width: 767px)";
  function liteHero(root) {
    var hero = root.querySelector(".waio_hero[data-bc]");
    if (!hero || !window.matchMedia || !window.matchMedia(LITE_MQ).matches) return { destroy: function () {} };
    hero.classList.add("is-lite");
    // two seamless strips, each two screens wide, drawn once; CSS slides them in opposite directions
    // (compositor only, no per-frame JavaScript)
    var box = document.createElement("div"); box.className = "waio_hero_wave"; box.setAttribute("aria-hidden", "true");
    var layers = [
      { rows: 14, z0: 0, z1: 0.55, f: [2, 5], cls: "is-back" },
      { rows: 14, z0: 0.45, z1: 1, f: [3, 4], cls: "is-front" }
    ].map(function (L) { var c = document.createElement("canvas"); c.className = "waio_hero_wave-layer " + L.cls; box.appendChild(c); L.cv = c; return L; });
    hero.insertBefore(box, hero.firstChild);
    var lastW = 0;
    function paint() {
      var W = box.clientWidth, H = box.clientHeight; if (!W || !H || W === lastW) return; lastW = W;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), TAU = Math.PI * 2;
      layers.forEach(function (L) {
        var c = L.cv, ctx = c.getContext("2d"); c.width = Math.round(W * 2 * dpr); c.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W * 2, H);
        var g = ctx.createLinearGradient(0, 0, W * 2, 0);
        ["#7c3aed", "#4d45ff", "#22d3ee", "#4d45ff", "#7c3aed"].forEach(function (col, i) { g.addColorStop(i / 4, col); });
        ctx.strokeStyle = g; ctx.lineWidth = 1;
        var cy = H * 0.52, band = H * 0.36;
        for (var i = 0; i < L.rows; i++) {
          var z = L.z0 + (L.z1 - L.z0) * i / (L.rows - 1), y0 = cy + (Math.pow(z, 1.7) - 0.35) * band, amp = 3 + 16 * z;
          ctx.globalAlpha = 0.06 + 0.55 * Math.sin(z * Math.PI * 0.92);
          ctx.beginPath();
          for (var x = 0; x <= W * 2; x += 4) {
            var u = x / W; // periodic over one screen width, so the strip loops without a seam
            var y = y0 + amp * Math.sin(TAU * L.f[0] * u / 2 + i * 0.32) + amp * 0.55 * Math.sin(TAU * L.f[1] * u / 2 - i * 0.18) - (0.5 - 0.5 * Math.cos(TAU * u)) * 10 * z;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      });
    }
    paint();
    var ro = window.ResizeObserver ? new ResizeObserver(paint) : null; if (ro) ro.observe(box);
    // same signal the three.js scene sends, so the copy intro keeps its order (wave, mark, copy)
    window.WAIO = window.WAIO || {}; window.WAIO.heroAt = performance.now(); window.WAIO.heroPoster = false;
    window.dispatchEvent(new CustomEvent("waio:hero", { detail: { poster: false } }));
    return { destroy: function () { if (ro) ro.disconnect(); box.remove(); hero.classList.remove("is-lite"); } };
  }

  // Hero intro: the copy (eyebrow, headline, text, tiles) and the logo strip blur-fade up after the wave
  // and the mark: 0.5s after the 3D scene starts, at once on the poster, and never later than 1.2s
  // after navigation. html.waio-intro (set in the page head) keeps them hidden until this takes over.
  function heroIntro(root, gsap) {
    var html = document.documentElement, hero = root.querySelector(".waio_hero");
    var els = hero ? [].slice.call(hero.querySelectorAll(".waio_hero_content > *")) : [];
    var lg = root.querySelector(".waio_logos");
    if (lg && lg.getBoundingClientRect().top < window.innerHeight) els.push(lg);
    if (!els.length || reduced()) { html.classList.remove("waio-intro"); return { destroy: function () {} }; }
    gsap.set(els, { autoAlpha: 0, y: 24, filter: noBlur() ? "none" : "blur(12px)" });
    html.classList.remove("waio-intro");
    var done = false, cap = 0;
    function run(delay) {
      if (done) return; done = true; clearTimeout(cap);
      gsap.to(els, { autoAlpha: 1, y: 0, filter: noBlur() ? "none" : "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.1, delay: Math.max(0, delay), clearProps: "transform,filter" });
    }
    // 0.5s after the scene starts, but never past 1.2s after navigation (the headline is the LCP element)
    function at(heroAt, poster) { return poster ? 0.1 : (Math.min(heroAt + 500, Math.max(1200, performance.now())) - performance.now()) / 1000; }
    function onHero(e) { run(at((window.WAIO || {}).heroAt || performance.now(), e.detail && e.detail.poster)); }
    var W = window.WAIO || {};
    if (!root.querySelector("[data-bc]")) run(0.15);
    else if (W.heroAt != null) run(at(W.heroAt, W.heroPoster));
    else window.addEventListener("waio:hero", onHero, { once: true });
    cap = setTimeout(function () { run(0); }, Math.max(0, 1200 - performance.now()));
    return { destroy: function () { clearTimeout(cap); window.removeEventListener("waio:hero", onHero); } };
  }

  // Book a Call intro (v0.3.14): the hub hero blur-fade on the Book a Call hero. The headline colours in
  // from lavender to white as it sharpens, then the call list rows and the advisor row fade up one by one;
  // the form panel eases in beside them. Hidden before paint by html.waio-intro (page head script).
  function bookIntro(root, gsap) {
    var html = document.documentElement, hero = root.querySelector(".waio-bk_hero");
    if (!hero) return { destroy: function () {} };
    var top = [].slice.call(hero.querySelectorAll(".waio-bk_proof, .waio-bk_title, .waio-bk_lead, .waio-bk_label"));
    var rows = [].slice.call(hero.querySelectorAll(".waio-bk_item, .waio-bk_advisor"));
    var side = hero.querySelector(".waio-bk_side"), title = hero.querySelector(".waio-bk_title");
    if (reduced()) { html.classList.remove("waio-intro"); return { destroy: function () {} }; }
    var blur = top.concat(rows);
    gsap.set(blur, { autoAlpha: 0, y: 24, filter: noBlur() ? "none" : "blur(12px)" });
    if (side) gsap.set(side, { autoAlpha: 0, y: 24 });
    if (title) gsap.set(title, { color: "#8f8bff" });
    html.classList.remove("waio-intro");
    var tl = gsap.timeline({ delay: 0.15 });
    tl.to(top, { autoAlpha: 1, y: 0, filter: noBlur() ? "none" : "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.1, clearProps: "transform,filter" }, 0);
    if (title) tl.to(title, { color: "#ffffff", duration: 1.4, ease: "power2.out", clearProps: "color" }, 0.1);
    if (side) tl.to(side, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", clearProps: "transform" }, 0.25);
    tl.to(rows, { autoAlpha: 1, y: 0, filter: noBlur() ? "none" : "blur(0px)", duration: 0.7, ease: "power3.out", stagger: 0.12, clearProps: "transform,filter" }, 0.5);
    return { destroy: function () { tl.kill(); gsap.set(blur.concat(side ? [side] : []), { clearProps: "all" }); } };
  }

  // Logo marquee: one set plus copies (aria-hidden), looped with GSAP at about 34px/s,
  // paused on hover and focus, with a visible pause/play button (WCAG 2.2.2).
  function marquee(root, gsap) {
    var kills = [];
    root.querySelectorAll(".waio_logos_marquee").forEach(function (x) {
      if (reduced() || x.querySelector(".waio_logos_track")) return;
      var t = document.createElement("div"), kids = [].slice.call(x.children); t.className = "waio_logos_track";
      kids.forEach(function (k) { t.appendChild(k); });
      x.appendChild(t);
      var setW = t.scrollWidth; if (!setW) return;
      var n = 1; while (t.scrollWidth < x.clientWidth + setW && n < 8) { kids.forEach(function (k) { var c = k.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.removeAttribute("role"); c.removeAttribute("aria-label"); t.appendChild(c); }); n++; }
      t.style.animation = "none";
      var tw = gsap.to(t, { x: -setW, duration: setW / 34, ease: "none", repeat: -1 });
      var user = false;
      // stop the loop while the strip is off screen (Lighthouse: less main-thread work)
      var st = window.ScrollTrigger.create({ trigger: x, start: "top bottom", end: "bottom top", onToggle: function (self) { if (self.isActive && !user) tw.play(); else tw.pause(); } });
      x.addEventListener("mouseenter", function () { tw.pause(); });
      x.addEventListener("mouseleave", function () { if (!user) tw.play(); });
      var wrap = document.createElement("div"), b = document.createElement("button");
      wrap.className = "waio_motion-toggle"; b.type = "button"; b.className = "waio_motion-button";
      function draw(p) { b.setAttribute("aria-label", p ? "Play logos" : "Pause logos"); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + (p ? ICON.play : ICON.pause) + '"/></svg>'; }
      b.addEventListener("click", function () { user = !user; user ? tw.pause() : tw.play(); draw(user); });
      draw(false); wrap.appendChild(b); x.after(wrap);
      kills.push(function () { tw.kill(); st.kill(); wrap.remove(); });
    });
    return { destroy: function () { kills.forEach(function (k) { k(); }); } };
  }

  // Sub nav is one shared component: mark the current page from the URL, not in the markup.
  function current(root) {
    var here = location.pathname.replace(/\/$/, "") || "/", links = root.querySelectorAll(".waio_subnav_link");
    function path(a) { return a.pathname.replace(/\/$/, "") || "/"; }
    // pages built beside the live one (/waio/foundations-new) mark the tab of the page they will replace
    if (![].some.call(links, function (a) { return path(a) === here; })) here = here.replace(/-new$/, "");
    links.forEach(function (a) {
      var on = path(a) === here;
      a.classList.toggle("is-current", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    // phones: the tabs scroll sideways, so bring the current one into view (v0.3.17)
    var act = root.querySelector(".waio_subnav_link.is-current"), row = act && act.closest("nav");
    if (row && row.scrollWidth > row.clientWidth) {
      var ar = act.getBoundingClientRect(), rr = row.getBoundingClientRect();
      row.scrollLeft += ar.left - rr.left - (rr.width - ar.width) / 2;
    }
  }

  function init(root) {
    var ks = [], hero = null;
    current(root);
    // in-page links: Webflow's own scroll ignores the sticky navs, so land on the section heading below them (v0.3.17)
    root.querySelectorAll('.waio_main a[href^="#"]').forEach(function (l) {
      var id = l.getAttribute("href").slice(1), t = id && document.getElementById(id); if (!t) return;
      l.addEventListener("click", function (e) {
        e.preventDefault(); e.stopImmediatePropagation();
        var sec = t.closest(".waio_section"), h = (sec && sec.querySelector("h2")) || t;
        window.scrollTo({ top: h.getBoundingClientRect().top + window.pageYOffset - 176, behavior: reduced() ? "auto" : "smooth" });
      }, true);
    });
    // how it runs: on phones the steps are a swipe row; make it a labelled, keyboard-scrollable region
    if (window.matchMedia && window.matchMedia(LITE_MQ).matches) root.querySelectorAll(".waio_steps, .waio-sc_stp[data-stp]").forEach(function (st) {
      st.setAttribute("role", "region"); st.setAttribute("aria-label", "How it runs, four steps"); st.setAttribute("tabindex", "0");
    });
    // the hero intro only needs GSAP (already on the page from Webflow), so it starts at once instead of
    // waiting for ScrollTrigger: the headline is the LCP element
    ks.push(liteHero(root));
    if (window.gsap) { hero = heroIntro(root, window.gsap); ks.push(hero, bookIntro(root, window.gsap)); }
    return ready().then(function (gsap) {
      if (!hero) ks.push(heroIntro(root, gsap), bookIntro(root, gsap));
      ks.push(nav(root, gsap), marquee(root, gsap), reveal(root, gsap));
      return ks;
    }).catch(function () {
      // GSAP unreachable: show everything, keep the page usable.
      document.documentElement.classList.remove("waio-intro");
      root.querySelectorAll("[data-waio-reveal]").forEach(function (el) { el.style.opacity = 1; });
      return ks;
    });
  }
  return { init: init, EASE: EASE, DUR: DUR };
})();

function start() {
  document.documentElement.classList.add("waio-js");
  document.querySelectorAll(".waio_page").forEach(function (root) {
    if (root.__waio) return;
    var ks = []; try { ks = boot(root); } catch (e) { if (window.console) console.warn("WAIO start:", e); } var pf = safe(function () { return initProofField(root); }); if (pf) ks.push(pf); root.__waio = ks;
    WAIO_MOTION.init(root).then(function (m) { m.forEach(function (k) { ks.push(k); }); });
  });
}
window.WAIO = window.WAIO || {}; window.WAIO.version = "0.3.22"; window.WAIO.start = start;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
