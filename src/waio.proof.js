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
