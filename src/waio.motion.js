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
  // (slider, proof, offers, steps, fit check, Ask, footer columns) ease into view.
  // Hero copy is excluded: it is the LCP and must paint at once.
  var HEAD = [".waio_section .waio_heading-h2", ".waio_section .waio_heading-display", ".waio_cta_head"];
  var COPY = [".waio_section .waio_eyebrow", ".waio_section .waio_body", ".waio_section .waio_button", ".waio_footer_top"];
  var BLOCK = [".waio_slider_viewport", ".waio_slider_tabs", ".waio_proof_card", ".waio_offers", ".waio_runs_visual",
    ".waio_step", ".waio_fit_console", ".waio_ask_grid", ".waio_footer_cols"];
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
