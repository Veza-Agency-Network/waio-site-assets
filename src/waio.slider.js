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

