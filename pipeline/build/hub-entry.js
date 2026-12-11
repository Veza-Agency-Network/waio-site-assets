import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Fog, Group, Line, LineBasicMaterial, LineLoop, LineSegments, LinearFilter, Mesh, Path, PerspectiveCamera, Plane, PlaneGeometry, Points, PointsMaterial, Raycaster, Scene, ShaderMaterial, Shape, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer } from "three";
var THREE_NS = { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Fog, Group, Line, LineBasicMaterial, LineLoop, LineSegments, LinearFilter, Mesh, Path, PerspectiveCamera, Plane, PlaneGeometry, Points, PointsMaterial, Raycaster, Scene, ShaderMaterial, Shape, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer };
var conn = navigator.connection || {};
var WAIO_LOWPOWER = !!(conn.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2));
var WAIO_LITE = WAIO_LOWPOWER || window.matchMedia("(max-width: 767px)").matches;
var WAIO_DPR = WAIO_LITE ? 1.25 : 2;
// ---- v100: hub hero. The 3D broadcast scene from the concepts page (needs three.js, loaded in <head>). ----
var initBc = (function () {

var WAIO_PATHS = [
"M10.0923 2.74107H75.6437L202.694 239.131L249.848 151.359L169.918 2.74107H235.469L282.589 90.4225L329.744 2.74107H395.295L315.4 151.359L362.519 239.131L489.569 2.74107H555.121L393.004 304.259H332.035L282.589 212.326L233.179 304.259H172.209L10.0923 2.74107Z",
"M453.83 304.259H513.83L542.908 250.75C561.369 240.134 574.754 235.887 585.832 235.887C614.909 235.887 626.448 263.914 659.678 263.914C677.679 263.914 701.68 255.847 738.142 231.215L778.296 304.259H838.296L673.987 2.74107H618.14L453.83 304.259ZM645.832 64.3188L734.449 223.996C721.064 231.215 709.988 233.763 700.294 233.763C670.294 233.763 654.602 206.16 620.909 206.16C603.831 206.16 582.138 213.379 552.139 234.188L645.832 64.3188Z",
"M872.177 2.74107H933.5V304.259H872.177V2.74107Z",
"M967.413 153.5C967.413 113.516 985.795 75.1705 1018.52 46.8973C1051.24 18.6246 1095.63 2.74107 1141.91 2.74107C1188.19 2.74107 1232.58 18.6246 1265.3 46.8973C1298.03 75.1705 1316.41 113.516 1316.41 153.5C1316.41 193.484 1298.03 231.83 1265.3 260.103C1232.58 288.376 1188.19 304.259 1141.91 304.259C1095.63 304.259 1051.24 288.376 1018.52 260.103C985.795 231.83 967.413 193.484 967.413 153.5ZM1026.95 153.5C1026.95 167.532 1029.92 181.425 1035.7 194.389C1041.48 207.352 1049.94 219.132 1060.62 229.054C1071.29 238.975 1083.97 246.846 1097.91 252.215C1111.87 257.585 1126.81 260.348 1141.91 260.348C1157.01 260.348 1171.96 257.585 1185.91 252.215C1199.85 246.846 1212.53 238.975 1223.2 229.054C1233.88 219.132 1242.35 207.352 1248.13 194.389C1253.9 181.425 1256.88 167.532 1256.88 153.5C1256.88 139.468 1253.9 125.574 1248.13 112.611C1242.35 99.6475 1233.88 87.8685 1223.2 77.9465C1212.53 68.0248 1199.85 60.1545 1185.91 54.7848C1171.96 49.4151 1157.01 46.6515 1141.91 46.6515C1126.81 46.6515 1111.87 49.4151 1097.91 54.7848C1083.97 60.1545 1071.29 68.0248 1060.62 77.9465C1049.94 87.8685 1041.48 99.6475 1035.7 112.611C1029.92 125.574 1026.95 139.468 1026.95 153.5Z"
];
var STOPS = ["#4d45ff", "#7c3aed", "#22d3ee", "#8f8bff"];

// SVG path (M L H V C Z, absolute) to THREE shapes, centred, y up.
function waioShapes(T) {
  return WAIO_PATHS.map(function (d) {
    var t = d.match(/[MLHVCZ]|-?\d*\.?\d+/g), i = 0, subs = [], cur = null, x = 0, y = 0, cmd = null;
    function n() { return parseFloat(t[i++]); }
    function X(v) { return v - 660; } function Y(v) { return 153.5 - v; }
    while (i < t.length) {
      if (/[A-Z]/.test(t[i])) cmd = t[i++];
      if (cmd === "M") { x = n(); y = n(); cur = new T.Path(); cur.moveTo(X(x), Y(y)); subs.push(cur); cmd = "L"; }
      else if (cmd === "L") { x = n(); y = n(); cur.lineTo(X(x), Y(y)); }
      else if (cmd === "H") { x = n(); cur.lineTo(X(x), Y(y)); }
      else if (cmd === "V") { y = n(); cur.lineTo(X(x), Y(y)); }
      else if (cmd === "C") { var a = n(), b = n(), c = n(), e = n(); x = n(); y = n(); cur.bezierCurveTo(X(a), Y(b), X(c), Y(e), X(x), Y(y)); }
      else if (cmd === "Z") { cur.closePath(); cmd = null; }
      else i++;
    }
    var s = new T.Shape(); s.curves = subs[0].curves; s.holes = subs.slice(1);
    return s;
  });
}
function gradAt(T, u) {
  u = Math.max(0, Math.min(0.999, u)) * (STOPS.length - 1);
  var k = Math.floor(u);
  return new T.Color(STOPS[k]).lerp(new T.Color(STOPS[k + 1]), u - k);
}

var MODE = "sonar";
var SETS = {
  classic: { tags: ["JSON-LD", "FAQPage", "llms.txt", "robots.txt · allow", "Organization", "cited · Perplexity", "cited · ChatGPT", "sitemap.xml", "answer-ready H2", "entity · resolved", "cited · Gemini", "HowTo"],
             cols: ["#22d3ee", "#8f8bff", "#22d3ee", "#34d399", "#8f8bff", "#22d3ee", "#22d3ee", "#8f8bff", "#8f8bff", "#34d399", "#22d3ee", "#8f8bff"] },
  graph: { tags: ["Organization", "WAIO", "Service", "FAQPage", "Article", "Person · author", "sameAs", "Webflow", "HowTo", "BreadcrumbList", "entity · resolved", "Review"],
           cols: ["#8f8bff", "#22d3ee", "#8f8bff", "#22d3ee", "#8f8bff", "#22d3ee", "#34d399", "#8f8bff", "#22d3ee", "#8f8bff", "#34d399", "#22d3ee"] },
  ascent: { tags: ["crawlable", "parsed", "structured", "understood", "trusted", "cited", "recommended"],
            cols: ["#4d45ff", "#6a3df0", "#7c3aed", "#8f8bff", "#5fb6f5", "#22d3ee", "#34d399"] },
  sonar: { tags: ["ChatGPT · reading", "Perplexity · citing", "Gemini · indexing", "Copilot · answering", "AI Overviews · quoting", "Claude · reading"],
           cols: ["#22d3ee", "#8f8bff", "#22d3ee", "#8f8bff", "#34d399", "#22d3ee"] }
};

function outlines(T, shapes) {
  var loops = [];
  shapes.forEach(function (s) { loops.push(s.getPoints(48)); s.holes.forEach(function (hh) { loops.push(hh.getPoints(48)); }); });
  return loops;
}
function loopGeo(T, pts, white) {
  var arr = new Float32Array(pts.length * 3), col = new Float32Array(pts.length * 3);
  for (var i = 0; i < pts.length; i++) {
    arr[i * 3] = pts[i].x; arr[i * 3 + 1] = pts[i].y;
    var c = white ? new T.Color(1, 1, 1) : gradAt(T, (pts[i].x + 660) / 1320);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  var g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(arr, 3));
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  return g;
}
function dotTexture(T) {
  var c = document.createElement("canvas"); c.width = c.height = 64;
  var x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
function tagTexture(T, text, col) {
  var c = document.createElement("canvas"), x = c.getContext("2d");
  var font = "400 29px \"Neue Montreal\", Geist, Inter, \"Helvetica Neue\", Arial, sans-serif";
  x.font = font;
  var w = Math.ceil(x.measureText(text).width) + 66, h = 56;
  c.width = w; c.height = h;
  x.font = font; x.textBaseline = "middle";
  x.fillStyle = "rgba(12,11,28,0.8)"; x.strokeStyle = "rgba(255,255,255,0.22)"; x.lineWidth = 1.5;
  x.beginPath(); if (x.roundRect) x.roundRect(1, 1, w - 2, h - 2, (h - 2) / 2); else x.rect(1, 1, w - 2, h - 2); x.fill(); x.stroke();
  x.fillStyle = col; x.beginPath(); x.arc(24, h / 2, 5, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#ffffff"; x.fillText(text, 40, h / 2 + 1);
  var tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter;
  return { tex: tex, aspect: w / h };
}
function smooth(a, b, v) { var k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }

class BcHero {
  mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  setCanvas = (el) => { this.canvas = el; };
  setHero = (el) => { this.hero = el; };
  onMove = (e) => {
    if (!this.hero) return;
    var r = this.hero.getBoundingClientRect();
    this.mouse.tx = (e.clientX - r.left) / r.width * 2 - 1;
    this.mouse.ty = (e.clientY - r.top) / r.height * 2 - 1;
    this.hover = true;
  };
  onLeave = () => { this.mouse.tx = 0; this.mouse.ty = 0; this.hover = false; };
  onEnter = () => { this.hover = true; };
  // clicking the floor drops a beacon where the cursor is
  onDown = (e) => {
    if (e.target && e.target.closest && e.target.closest("a,button")) return;
    if (this.cursorK > 0.3 && this.cur) { this.spawn(this.cur.x, this.cur.z, this.lastT, true); this.clickPulse = 1; }
  };

  // the floor height, plus the growth ramp in Ascent
  floorY(x, z, t) {
    var near = Math.min(1, Math.max(0, (z + 1700) / 3400)), dx = x / 1400;
    var y = this.FLOOR - 30 + Math.sin(x * 0.002 + z * 0.003 + t * 0.5) * (18 + near * 30) + Math.sin(x * 0.006 - t * 0.8) * 6 + dx * dx * 40;
    if (this.cursorK > 0.01) {
      var cdx = x - this.cur.x, cdz = z - this.cur.z, cd2 = cdx * cdx + cdz * cdz;
      y += this.cursorK * (60 + this.clickPulse * 80) * Math.exp(-cd2 / 70000);
    }
    // the scan is a swell travelling across the floor, with a soft wake behind it
    if (this.sweeping) {
      var sw = MODE === "sonar" ? Math.hypot(x, z - this.MZ) - this.scanR : x - this.scanX, env = smooth(1900, 600, z) * 0.6 + 0.4;
      y += (78 * Math.exp(-(sw * sw) / 110000) + (sw < 0 ? Math.sin(sw * 0.011) * 16 * Math.exp(sw / 700) : 0)) * env * this.swellK;
    }
    if (MODE === "ascent" && this.riseK > 0) {
      var behind = smooth(0, 700, this.scanX - x), prog = Math.max(0, Math.min(1, (x + 2600) / 5200));
      y += this.riseK * behind * Math.pow(prog, 1.6) * 140 * smooth(1700, -200, z);
    }
    return y;
  }
  // how strongly the scan lights a point on the floor
  scanLight(x, z) {
    var cl = 0;
    if (this.cursorK > 0.01) {
      var cdx = x - this.cur.x, cdz = z - this.cur.z, cd = Math.sqrt(cdx * cdx + cdz * cdz), rr = 200 + this.clickPulse * 0 + (1 - this.clickPulse) * 0;
      var ring = 170 + (1 - this.clickPulse) * 0 + this.ringR;
      cl = this.cursorK * (Math.exp(-(cd * cd) / 30000) * 1.3 + Math.exp(-((cd - ring) * (cd - ring)) / 900) * 0.7 * (this.clickPulse > 0.02 ? this.clickPulse : 0.5));
    }
    if (!this.sweeping) return cl;
    if (MODE === "sonar") {
      // glow rides the crest of the ring, no wall of light
      var d = Math.hypot(x, z - this.MZ) - this.scanR, g = Math.exp(-(d * d) / 50000);
      return cl + (g * 0.75 + (d < 0 ? Math.exp(d / 800) * 0.12 : 0)) * this.swellK;
    }
    // glow sits on the crest of the swell, not a wall of light
    var dd = (x - this.scanX) / 230;
    return cl + (Math.exp(-dd * dd) * 0.75 + (x < this.scanX ? Math.exp((x - this.scanX) / 800) * 0.12 : 0)) * this.swellK;
  }

  componentDidMount() {
    var T = THREE_NS;
    if (!T || !this.canvas) return;
    try { this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: !WAIO_LITE, powerPreference: "high-performance" }); } catch (e) { this.hero.classList.add("is-poster"); return; }
    this.renderer.setClearColor(0x05050f, 1);
    this.renderer.localClippingEnabled = true;
    this.reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var scene = this.scene = new T.Scene(), self = this;
    scene.fog = new T.Fog(0x05050f, 2200, 5200);
    this.camera = new T.PerspectiveCamera(40, 1, 1, 9000);
    this.T = T; this.swellK = 0; this.cursorK = 0; this.clickPulse = 0; this.ringR = 0; this.cur = { x: 0, z: -800 }; this.hover = false;
    this.ray = new T.Raycaster(); this.ndc = new T.Vector2(); this.hit = new T.Vector3(); this.riseK = 0; this.scanX = 9999; this.scanR = 0; this.sweeping = false;
    var set = SETS[MODE];

    // the mark on the horizon, mirrored in the floor
    var S = this.S = 2.1, FLOOR = this.FLOOR = 75, MZ = this.MZ = -1600;
    var loops = outlines(T, waioShapes(T));
    this.mark = new T.Group();
    var add = function (mat, white, mirror, z) {
      loops.forEach(function (pts) {
        var l = new T.LineLoop(loopGeo(T, pts, white), mat);
        if (mirror) { l.scale.y = -1; l.position.y = -307 - 24 / S; }
        l.position.z = z || 0; self.mark.add(l);
      });
    };
    var lm = function (o) { return new T.LineBasicMaterial(Object.assign({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }, o || {})); };
    this.markMat = lm(); this.glowMat = lm(); this.mirrorMat = lm({ opacity: 0.16 });
    this.clipA = new T.Plane(new T.Vector3(1, 0, 0), 0); this.clipB = new T.Plane(new T.Vector3(-1, 0, 0), 0);
    this.scanMarkMat = lm({ clippingPlanes: [this.clipA, this.clipB] });
    add(this.markMat); add(this.glowMat, false, false, -14); add(this.glowMat, false, false, -28);
    add(this.mirrorMat, false, true);
    if (MODE !== "sonar") { add(this.scanMarkMat, true); add(this.scanMarkMat, true, false, -14); }
    this.mark.scale.setScalar(S);
    this.mark.position.set(0, FLOOR + 153.5 * S, MZ);
    scene.add(this.mark);

    // the floor: travelling rows plus fixed long lines, so it reads as a mesh
    this.rows = []; this.pts = 160; this.span = 6400; this.gap = 70; this.nRows = 56;
    this.base = new Float32Array(this.pts * 3);
    for (var p = 0; p < this.pts; p++) { var c = gradAt(T, p / (this.pts - 1)); this.base[p * 3] = c.r; this.base[p * 3 + 1] = c.g; this.base[p * 3 + 2] = c.b; }
    var mkLine = function (n) {
      var g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3));
      var l = new T.Line(g, lm()); scene.add(l); return l;
    };
    for (var r = 0; r < this.nRows; r++) this.rows.push(mkLine(this.pts));
    this.longs = []; this.nLong = 33; this.longPts = 48;
    for (var q = 0; q < this.nLong; q++) this.longs.push(mkLine(this.longPts));

    // the scan: a curtain (linear) or an expanding cylinder (sonar)
    var curtainMat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      uniforms: { uA: { value: 1 }, uFar: { value: MODE === "sonar" ? 0 : 1 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec2 vUv; uniform float uA; uniform float uFar; void main(){ float up = pow(1.0 - vUv.y, 3.0); float far = mix(1.0, smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.7, vUv.x), uFar); gl_FragColor = vec4(vec3(0.13,0.83,0.93) * up * far * 0.15 * uA, 1.0); }"
    });
    this.curtainMat = curtainMat;
    if (MODE === "sonar") { this.curtain = new T.Mesh(new T.CylinderGeometry(1, 1, 700, 128, 1, true), curtainMat); }
    else { this.curtain = new T.Mesh(new T.PlaneGeometry(5200, 1100), curtainMat); this.curtain.rotation.y = Math.PI / 2; }
    scene.add(this.curtain);

    // beacons
    var dot = this.dot = dotTexture(T);
    this.tags = set.tags.map(function (s, i) { return tagTexture(T, s, set.cols[i]); });
    this.beacons = [];
    var nB = MODE === "ascent" ? 7 : MODE === "classic" ? 8 : 10;
    for (var b = 0; b < nB; b++) {
      var grp = new T.Group();
      var lg = new T.BufferGeometry();
      lg.setAttribute("position", new T.BufferAttribute(new Float32Array(6), 3));
      lg.setAttribute("color", new T.BufferAttribute(new Float32Array([0.05, 0.3, 0.4, 1, 1, 1]), 3));
      var stem = new T.Line(lg, lm());
      var ringPts = []; for (var k = 0; k < 64; k++) { var a = k / 64 * Math.PI * 2; ringPts.push(new T.Vector3(Math.cos(a), 0, Math.sin(a))); }
      var ring = new T.LineLoop(new T.BufferGeometry().setFromPoints(ringPts), new T.LineBasicMaterial({ color: 0x22d3ee, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
      var node = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
      var label = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, sizeAttenuation: false }));
      label.center.set(0, 0.5);
      var packet = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xa5f3fc, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
      grp.add(stem, ring, node, label, packet); grp.visible = false;
      this.beacons.push({ grp: grp, stem: stem, ring: ring, node: node, label: label, packet: packet, alive: false, top: new T.Vector3() });
      scene.add(grp);
    }

    // Graph: links between entities. Ascent: the growth line through the beacon tops.
    if (MODE === "graph") {
      var eg = new T.BufferGeometry();
      eg.setAttribute("position", new T.BufferAttribute(new Float32Array(40 * 2 * 3), 3));
      eg.setAttribute("color", new T.BufferAttribute(new Float32Array(40 * 2 * 3), 3));
      this.edges = new T.LineSegments(eg, lm()); scene.add(this.edges);
      this.edgePk = [];
      for (var ep = 0; ep < 40; ep++) { var sp = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xc4b5fd, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.visible = false; this.edgePk.push(sp); scene.add(sp); }
    }
    if (MODE === "ascent") {
      this.curveN = 120;
      var cg = new T.BufferGeometry();
      cg.setAttribute("position", new T.BufferAttribute(new Float32Array(this.curveN * 3), 3));
      cg.setAttribute("color", new T.BufferAttribute(new Float32Array(this.curveN * 3), 3));
      this.curve = new T.Line(cg, lm()); scene.add(this.curve);
      this.curveHead = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
      scene.add(this.curveHead);
    }

    // dust
    this.nDust = 0; // dust particles removed
    var dg = new T.BufferGeometry();
    dg.setAttribute("position", new T.BufferAttribute(new Float32Array(this.nDust * 3), 3));
    dg.setAttribute("color", new T.BufferAttribute(new Float32Array(this.nDust * 3), 3));
    this.dust = new T.Points(dg, new T.PointsMaterial({ size: 26, map: dot, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    this.dustLife = new Float32Array(this.nDust); this.dustV = new Float32Array(this.nDust); this.dustCol = new Float32Array(this.nDust * 3);
    scene.add(this.dust);

    this.pulse = 0; this.lastSpawn = 0; this.tagIx = 0; this.lastT = 0; this.cycleN = -1;
    this.t0 = performance.now();
    var loop = function (now) { if (self.vis !== false) self.frame(now); if (!self.reduced) self.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); if (this.renderer) this.renderer.dispose(); }

  spawn(x, z, t, byUser) {
    var free = null;
    for (var i = 0; i < this.beacons.length; i++) if (!this.beacons[i].alive) { free = this.beacons[i]; break; }
    if (!free) return;
    var set = SETS[MODE], ix = this.tagIx++ % this.tags.length, tag = this.tags[ix];
    free.alive = true; free.born = t; free.x = x; free.z = z; free.order = this.tagIx;
    free.h = MODE === "ascent" ? 130 + Math.max(0, Math.min(1, (x + 1400) / 2800)) * 230 : 150 + Math.random() * 200;
    free.grp.visible = true; free.sent = false;
    if (byUser) free.h = 220 + Math.random() * 120;
    free.label.material.map = tag.tex; free.label.material.needsUpdate = true; free.aspect = tag.aspect;
    free.ring.material.color.set(set.cols[ix]);
  }

  frame(now) {
    var T = this.T, c = this.canvas, R = this.renderer, cam = this.camera;
    var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (this.size !== w + "x" + h) { this.size = w + "x" + h; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, WAIO_DPR)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    var p = this.props || {}, tilt = p.tilt == null ? 1 : p.tilt, glow = p.glow == null ? 1 : p.glow, speed = p.speed == null ? 1 : p.speed, showTags = p.showTags !== false && cam.aspect >= 1;
    var t = this.reduced ? 4.6 : (now - this.t0) / 1000, dt = Math.min(0.05, t - this.lastT); this.lastT = t;
    var intro = this.reduced ? 1 : Math.min(1, t / 2.8), e = 1 - Math.pow(1 - intro, 3);
    var wv = this.reduced ? 1 : Math.min(1, t / 0.7); wv = 1 - Math.pow(1 - wv, 3);
    var lg = this.reduced ? 1 : Math.min(1, Math.max(0, (t - 0.2) / 0.7)); lg = lg * lg * (3 - 2 * lg);
    var m = this.mouse; m.x += (m.tx - m.x) * 0.04; m.y += (m.ty - m.y) * 0.04;
    var narrow = cam.aspect < 1;

    var back = Math.max(0, 1.6 / Math.max(cam.aspect, 0.45) - 1) * 2600;
    this.scene.fog.near = 2200 + back; this.scene.fog.far = 5200 + back;
    if (cam.far !== 9000 + back) { cam.far = 9000 + back; cam.updateProjectionMatrix(); }
    var push = MODE === "sonar" ? Math.sin(t * 0.12) * 160 : 0;
    cam.position.set(m.x * 160 * tilt + Math.sin(t * 0.21) * 30, 420 - m.y * 60 * tilt + Math.sin(t * 0.33) * 10 + (MODE === "ascent" ? this.riseK * 40 : 0), 1800 + back + 2200 * (1 - e) - push);
    cam.lookAt(m.x * 60 * tilt, -300 - back * 0.26, -1200);

    // where the cursor meets the floor
    this.ndc.set(m.x, -m.y); this.ray.setFromCamera(this.ndc, cam);
    this.floorPlane = this.floorPlane || new T.Plane(new T.Vector3(0, 1, 0), -this.FLOOR);
    var got = this.ray.ray.intersectPlane(this.floorPlane, this.hit);
    var okHit = got && this.hit.z < 1200 && this.hit.z > -1700 && Math.abs(this.hit.x) < 3000;
    if (okHit) { this.cur.x += (this.hit.x - this.cur.x) * 0.25; this.cur.z += (this.hit.z - this.cur.z) * 0.25; }
    this.cursorK += (((this.hover && okHit && !narrow) ? 1 : 0) - this.cursorK) * 0.06;
    this.clickPulse *= Math.pow(0.25, dt); this.ringR = (1 - this.clickPulse) * 420;
    if (this.clickPulse < 0.02) this.ringR = 0;

    // the scan cycle
    var cycle = MODE === "sonar" ? 6 : 7.6, tc = t - 1.2, n = Math.floor(tc / cycle), ph = (tc - n * cycle) / cycle;
    if (n !== this.cycleN && tc > 0) { this.cycleN = n; if (MODE === "ascent") this.tagIx = 0; if (MODE === "sonar") this.pulse = 1; }
    this.sweeping = tc > 0 && ph < 0.8;
    this.swellK = this.sweeping ? smooth(0, 0.12, ph) * (1 - smooth(0.66, 0.8, ph)) : 0;
    var sp = ph / 0.8;
    this.scanX = this.sweeping ? -3000 + sp * 6000 : 9999;
    this.scanR = this.sweeping ? 60 + Math.pow(sp, 0.85) * 4600 : 0;
    if (MODE === "ascent") this.riseK += ((this.sweeping || ph < 0.95 ? 1 : 0) * (tc > 0 ? 1 : 0) - this.riseK) * (this.sweeping ? 0.03 : 0.08);
    if (MODE === "sonar") {
      this.curtain.visible = false;
    } else {
      this.curtain.visible = false;
    }
    this.clipA.constant = -(this.scanX - 70); this.clipB.constant = this.scanX + 70;

    // floor rows
    var travel = t * 120 * speed;
    for (var k = 0; k < this.rows.length; k++) {
      var L = this.rows[k], arr = L.geometry.attributes.position.array, col = L.geometry.attributes.color.array;
      var z = -1700 + ((k * this.gap + travel) % (this.nRows * this.gap));
      var near = Math.min(1, Math.max(0, (z + 1700) / 3400));
      for (var q = 0; q < this.pts; q++) {
        var x = -this.span / 2 + q / (this.pts - 1) * this.span;
        arr[q * 3] = x; arr[q * 3 + 1] = this.floorY(x, z, t); arr[q * 3 + 2] = z;
        var lift = this.scanLight(x, z);
        col[q * 3] = this.base[q * 3] + lift * 0.55; col[q * 3 + 1] = this.base[q * 3 + 1] + lift * 0.8; col[q * 3 + 2] = this.base[q * 3 + 2] + lift * 0.9;
      }
      L.geometry.attributes.position.needsUpdate = true; L.geometry.attributes.color.needsUpdate = true;
      L.material.opacity = (0.1 + 0.5 * Math.sin(near * Math.PI * 0.9)) * glow * (narrow ? 0.55 : 1) * wv;
    }
    for (var lq = 0; lq < this.longs.length; lq++) {
      var LL = this.longs[lq], la = LL.geometry.attributes.position.array, lc = LL.geometry.attributes.color.array;
      var lx = -2400 + lq / (this.nLong - 1) * 4800, bc = gradAt(T, lq / (this.nLong - 1));
      for (var j = 0; j < this.longPts; j++) {
        var lz = -1700 + j / (this.longPts - 1) * 3300;
        la[j * 3] = lx; la[j * 3 + 1] = this.floorY(lx, lz, t) + 1; la[j * 3 + 2] = lz;
        var li = this.scanLight(lx, lz) * 0.6, f = Math.sin(j / (this.longPts - 1) * Math.PI);
        lc[j * 3] = (bc.r + li) * f; lc[j * 3 + 1] = (bc.g + li) * f; lc[j * 3 + 2] = (bc.b + li) * f;
      }
      LL.geometry.attributes.position.needsUpdate = true; LL.geometry.attributes.color.needsUpdate = true;
      LL.material.opacity = 0.14 * glow * (narrow ? 0.5 : 1) * wv;
    }

    // spawn beacons along the scan
    var gapT = MODE === "ascent" ? 0.68 : MODE === "classic" ? 0.6 : 0.42, lim = 1250 * Math.min(1, cam.aspect / 1.6);
    if (this.sweeping && t - this.lastSpawn > gapT) {
      if (MODE === "sonar") {
        var ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, bx = Math.sin(ang + Math.PI / 2) * 0 + Math.cos(ang) * this.scanR, bz = this.MZ - Math.sin(ang) * this.scanR;
        bx = Math.cos(ang + Math.PI) * this.scanR * (Math.random() < 0.5 ? 1 : -1) * 0.9;
        bz = this.MZ + Math.sqrt(Math.max(0, this.scanR * this.scanR - bx * bx));
        if (Math.abs(bx) < lim && bz < -250 && this.scanR > 300) { this.lastSpawn = t; this.spawn(bx, bz, t); }
      } else if (Math.abs(this.scanX) < lim) {
        this.lastSpawn = t;
        this.spawn(this.scanX + (Math.random() - 0.5) * 60, MODE === "ascent" ? -1250 + Math.random() * 300 : -1500 + Math.random() * 750, t);
      }
    }

    var markBottom = this.FLOOR + 153.5 * this.S * 0.55, life = MODE === "ascent" ? 5.2 : 3.6, live = [];
    for (var b = 0; b < this.beacons.length; b++) {
      var B = this.beacons[b]; if (!B.alive) continue;
      var age = t - B.born; B.z += 18 * speed * dt;
      var rise = Math.min(1, age / 0.8), er = 1 - Math.pow(1 - rise, 3);
      var fade = age < life ? 1 : Math.max(0, 1 - (age - life) / 0.9);
      if (MODE === "ascent" && !this.sweeping && ph > 0.9) fade = Math.min(fade, Math.max(0, 1 - (ph - 0.9) / 0.08));
      if (fade <= 0) { B.alive = false; B.grp.visible = false; continue; }
      var y0 = this.floorY(B.x, B.z, t), y1 = y0 + B.h * er;
      var sa = B.stem.geometry.attributes.position.array;
      sa[0] = B.x; sa[1] = y0; sa[2] = B.z; sa[3] = B.x; sa[4] = y1; sa[5] = B.z;
      B.stem.geometry.attributes.position.needsUpdate = true;
      B.stem.material.opacity = 0.9 * fade * glow;
      var rr = 20 + Math.min(1, age / 1.2) * 150;
      B.ring.position.set(B.x, y0 + 2, B.z); B.ring.scale.set(rr, 1, rr);
      B.ring.material.opacity = Math.max(0, 1 - age / 1.2) * 0.8 * glow;
      B.node.position.set(B.x, y1, B.z); B.node.scale.setScalar(26 + Math.sin(age * 6) * 3);
      B.node.material.opacity = fade;
      B.top.set(B.x, y1, B.z); B.fade = fade * er;
      var lh = 0.0175 * (900 / Math.max(500, h));
      B.label.position.set(B.x + 26, y1, B.z); B.label.scale.set(lh * B.aspect, lh, 1);
      B.label.material.opacity = Math.max(0, Math.min(1, (age - 0.6) / 0.4)) * fade * (showTags ? 1 : 0);
      var pa = (age - 1.2) / 1.1;
      if (pa > 0 && pa < 1) {
        var tx = Math.max(-640 * this.S, Math.min(640 * this.S, B.x * 0.9)), ty = markBottom, tz = this.MZ;
        var u = pa * pa * (3 - 2 * pa), iu = 1 - u, cx = (B.x + tx) / 2, cy = Math.max(y1, ty) + 260, cz = (B.z + tz) / 2;
        B.packet.position.set(iu * iu * B.x + 2 * iu * u * cx + u * u * tx, iu * iu * y1 + 2 * iu * u * cy + u * u * ty, iu * iu * B.z + 2 * iu * u * cz + u * u * tz);
        B.packet.scale.setScalar(22); B.packet.material.opacity = Math.sin(pa * Math.PI) * 0.9 + 0.1;
      } else { B.packet.material.opacity = 0; if (pa >= 1 && !B.sent) { B.sent = true; this.pulse = Math.min(1, this.pulse + 0.4); } }
      live.push(B);
    }
    live.sort(function (a, b2) { return a.order - b2.order; });

    // Graph: each entity links to the two before it, with light running along the links
    if (MODE === "graph") {
      var ea = this.edges.geometry.attributes.position.array, ec = this.edges.geometry.attributes.color.array, ne = 0;
      for (var i = 0; i < live.length; i++) for (var jj = Math.max(0, i - 2); jj < i; jj++) {
        if (ne >= 40) break;
        var A = live[i], Bn = live[jj], o = ne * 6, al = Math.min(A.fade, Bn.fade) * 0.8;
        ea[o] = A.top.x; ea[o + 1] = A.top.y; ea[o + 2] = A.top.z; ea[o + 3] = Bn.top.x; ea[o + 4] = Bn.top.y; ea[o + 5] = Bn.top.z;
        ec[o] = 0.55 * al; ec[o + 1] = 0.55 * al; ec[o + 2] = 1 * al; ec[o + 3] = 0.13 * al; ec[o + 4] = 0.83 * al; ec[o + 5] = 0.93 * al;
        var pk = this.edgePk[ne], uu = ((t * 0.6 + ne * 0.37) % 1);
        pk.visible = true; pk.position.set(A.top.x + (Bn.top.x - A.top.x) * uu, A.top.y + (Bn.top.y - A.top.y) * uu, A.top.z + (Bn.top.z - A.top.z) * uu);
        pk.scale.setScalar(18); pk.material.opacity = al;
        ne++;
      }
      for (var z2 = ne; z2 < 40; z2++) { var o2 = z2 * 6; for (var s2 = 0; s2 < 6; s2++) { ea[o2 + s2] = 0; ec[o2 + s2] = 0; } this.edgePk[z2].visible = false; }
      this.edges.geometry.attributes.position.needsUpdate = true; this.edges.geometry.attributes.color.needsUpdate = true;
      this.edges.material.opacity = glow;
    }

    // Ascent: a smooth growth line threads the beacon tops, left to right
    if (MODE === "ascent") {
      var ca = this.curve.geometry.attributes.position.array, cc2 = this.curve.geometry.attributes.color.array, N = this.curveN;
      if (live.length >= 2) {
        var P = live.map(function (bb) { return bb.top; });
        for (var ci = 0; ci < N; ci++) {
          var uu2 = ci / (N - 1) * (P.length - 1), seg = Math.min(P.length - 2, Math.floor(uu2)), fr = uu2 - seg;
          var p0 = P[Math.max(0, seg - 1)], p1 = P[seg], p2 = P[seg + 1], p3 = P[Math.min(P.length - 1, seg + 2)];
          var f2 = fr * fr, f3 = f2 * fr;
          var cr = function (a0, a1, a2, a3) { return 0.5 * (2 * a1 + (-a0 + a2) * fr + (2 * a0 - 5 * a1 + 4 * a2 - a3) * f2 + (-a0 + 3 * a1 - 3 * a2 + a3) * f3); };
          ca[ci * 3] = cr(p0.x, p1.x, p2.x, p3.x); ca[ci * 3 + 1] = cr(p0.y, p1.y, p2.y, p3.y) + 40; ca[ci * 3 + 2] = cr(p0.z, p1.z, p2.z, p3.z);
          var gc = gradAt(T, ci / (N - 1)), fa = Math.min(1, live[Math.min(live.length - 1, Math.round(uu2))].fade);
          cc2[ci * 3] = (gc.r + 0.2) * fa; cc2[ci * 3 + 1] = (gc.g + 0.2) * fa; cc2[ci * 3 + 2] = (gc.b + 0.2) * fa;
        }
        this.curve.visible = true;
        this.curveHead.visible = true; this.curveHead.position.set(ca[(N - 1) * 3], ca[(N - 1) * 3 + 1], ca[(N - 1) * 3 + 2]);
        this.curveHead.scale.setScalar(40 + Math.sin(t * 5) * 6); this.curveHead.material.opacity = live[live.length - 1].fade;
      } else { this.curve.visible = false; this.curveHead.visible = false; }
      this.curve.geometry.attributes.position.needsUpdate = true; this.curve.geometry.attributes.color.needsUpdate = true;
      this.curve.material.opacity = glow;
    }

    // dust
    var dp = this.dust.geometry.attributes.position.array, dc = this.dust.geometry.attributes.color.array;
    for (var d = 0; d < this.nDust; d++) {
      if (this.dustLife[d] <= 0) {
        if (this.sweeping && Math.random() < 0.08) {
          var zx, zz;
          if (MODE === "sonar") { var a3 = Math.random() * Math.PI; zx = Math.cos(a3) * this.scanR; zz = this.MZ + Math.sin(a3) * this.scanR; }
          else { zx = this.scanX - Math.random() * 260; zz = -1500 + Math.random() * 1700; }
          dp[d * 3] = zx; dp[d * 3 + 1] = this.floorY(zx, zz, t); dp[d * 3 + 2] = zz;
          this.dustLife[d] = 1; this.dustV[d] = 30 + Math.random() * 70;
          var dcc = gradAt(T, Math.random()); this.dustCol[d * 3] = dcc.r; this.dustCol[d * 3 + 1] = dcc.g; this.dustCol[d * 3 + 2] = dcc.b;
        } else { dc[d * 3] = dc[d * 3 + 1] = dc[d * 3 + 2] = 0; continue; }
      }
      this.dustLife[d] -= dt / 2.6;
      dp[d * 3 + 1] += this.dustV[d] * dt; dp[d * 3 + 2] += 120 * speed * dt;
      var lf = Math.max(0, this.dustLife[d]), a2 = Math.sin(lf * Math.PI) * 0.9;
      dc[d * 3] = this.dustCol[d * 3] * a2 + a2 * 0.3; dc[d * 3 + 1] = this.dustCol[d * 3 + 1] * a2 + a2 * 0.3; dc[d * 3 + 2] = this.dustCol[d * 3 + 2] * a2 + a2 * 0.3;
    }
    this.dust.geometry.attributes.position.needsUpdate = true; this.dust.geometry.attributes.color.needsUpdate = true;

    this.pulse *= Math.pow(MODE === "sonar" ? 0.2 : 0.35, dt);
    var PU = this.pulse;
    this.markMat.opacity = Math.min(1, (0.88 + PU * 0.12) * glow * lg);
    this.glowMat.opacity = Math.min(1, (0.3 + PU * 0.6) * glow * lg);
    this.mirrorMat.opacity = (0.14 + PU * 0.14) * lg;
    this.scanMarkMat.opacity = this.sweeping ? 0.4 * this.swellK : 0;
    R.render(this.scene, cam);
  }

  renderVals() {
    return { setCanvas: this.setCanvas, setHero: this.setHero, onMove: this.onMove, onLeave: this.onLeave, onEnter: this.onEnter, onDown: this.onDown };
  }
}

  return function (sec) {
    var h = new BcHero(); h.canvas = sec.querySelector("canvas"); h.hero = sec; h.props = {};
    sec.addEventListener("mousemove", h.onMove); sec.addEventListener("mouseleave", h.onLeave); sec.addEventListener("mouseenter", h.onEnter); sec.addEventListener("mousedown", h.onDown);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { h.vis = e[0].isIntersecting; }); io.observe(sec); }
    h.componentDidMount();
    return { destroy: function () { h.componentWillUnmount(); if (io) io.disconnect(); } };
  };
})();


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
