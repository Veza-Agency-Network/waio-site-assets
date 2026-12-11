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

