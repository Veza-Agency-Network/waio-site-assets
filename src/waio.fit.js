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
