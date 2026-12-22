// 共用元件：一次切分 vs 交叉驗證，分數會晃多少？
// 用法：<div class="widget split-variance" data-seed="3" data-n="60" data-k="5"></div>
//       <script src="../assets/split-variance.js"></script>
// 同一份資料（一條有雜訊的直線），每按一次就重新洗牌：
//   上排：保留 1/3 當測試集，算一次測試 R²
//   下排：k 折交叉驗證，算 k 個 R² 的平均
// 點越多，越看得出上排散得比下排開。下方的格子圖顯示最近一次洗牌的切法。
(function () {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }
  function css(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }

  // 簡單線性迴歸：用 train 擬合，回傳在 test 上的 R²（跟 sklearn 一樣用 test 自己的平均當基準）
  function r2(pts, train, test) {
    var mx = 0, my = 0; train.forEach(function (i) { mx += pts[i][0]; my += pts[i][1]; }); mx /= train.length; my /= train.length;
    var sxy = 0, sxx = 0; train.forEach(function (i) { sxy += (pts[i][0] - mx) * (pts[i][1] - my); sxx += (pts[i][0] - mx) * (pts[i][0] - mx); });
    var a = sxy / sxx, b = my - a * mx, ty = 0; test.forEach(function (i) { ty += pts[i][1]; }); ty /= test.length;
    var sse = 0, sst = 0; test.forEach(function (i) { var e = pts[i][1] - (a * pts[i][0] + b); sse += e * e; sst += (pts[i][1] - ty) * (pts[i][1] - ty); });
    return 1 - sse / sst;
  }
  function sd(a) { var m = a.reduce(function (s, v) { return s + v; }, 0) / a.length; return Math.sqrt(a.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / a.length); }

  function mount(el) {
    var n = +el.dataset.n || 60, k = +el.dataset.k || 5, r = rng(+el.dataset.seed || 3), pts = [];
    for (var i = 0; i < n; i++) { var x = r() * 10; pts.push([x, x + 2.5 * gauss(r)]); }
    var hold = [], cv = [], order = null;

    el.innerHTML =
      '<canvas width="640" height="190" aria-label="分數分布圖"></canvas>' +
      '<div class="legend"><span><span class="dot" style="background:var(--test)"></span>單次切分的測試 R²</span>' +
      '<span><span class="dot" style="background:var(--good)"></span>' + k + ' 折交叉驗證的平均 R²</span></div>' +
      '<div class="controls"><button type="button" class="sv-1">洗牌切 1 次</button><button type="button" class="sv-20">洗牌切 20 次</button><button type="button" class="sv-reset">清除</button></div>' +
      '<p class="sv-msg" style="font-size:.9rem;color:var(--muted);margin:.6rem 0 0"></p>' +
      '<div class="sv-grid" style="margin-top:.8rem;font-size:.8rem;color:var(--muted)"></div>';
    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");

    function shuffle() { var o = pts.map(function (_, i) { return i; }); for (var i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
    function once() {
      order = shuffle();
      var cut = Math.round(n * 2 / 3);
      hold.push(r2(pts, order.slice(0, cut), order.slice(cut)));
      var size = n / k, s = 0;
      for (var f = 0; f < k; f++) {
        var lo = Math.round(f * size), hi = Math.round((f + 1) * size);
        s += r2(pts, order.slice(0, lo).concat(order.slice(hi)), order.slice(lo, hi));
      }
      cv.push(s / k);
    }
    function grid() {
      if (!order) { el.querySelector(".sv-grid").innerHTML = ""; return; }
      var pos = []; order.forEach(function (idx, p) { pos[idx] = p; });
      var cut = Math.round(n * 2 / 3), size = n / k;
      function row(label, isTest) {
        var cells = "";
        for (var i = 0; i < n; i++) cells += '<span style="flex:1;height:.7rem;border-radius:2px;background:' + (isTest(pos[i]) ? "var(--test)" : "var(--train)") + ';opacity:' + (isTest(pos[i]) ? 1 : .35) + '"></span>';
        return '<div style="display:flex;align-items:center;gap:.5rem;margin:.2rem 0"><span style="width:5.5rem;flex:none">' + label + '</span><div style="display:flex;gap:1px;flex:1;min-width:0">' + cells + '</div></div>';
      }
      var html = '最近一次的切法（每格是一筆資料，橘色＝當測試集）：' + row("單次切分", function (p) { return p >= cut; });
      for (var f = 0; f < k; f++) (function (f) {
        var lo = Math.round(f * size), hi = Math.round((f + 1) * size);
        html += row("第 " + (f + 1) + " 折", function (p) { return p >= lo && p < hi; });
      })(f);
      el.querySelector(".sv-grid").innerHTML = html;
    }
    function draw() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 640, h = Math.max(150, Math.round(w * 0.3));
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var lo = -0.2, hi = 0.9, padL = 12, padR = 12;
      function X(v) { return padL + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (w - padL - padR); }
      ctx.font = "11px " + css(el, "--sans"); ctx.fillStyle = css(el, "--muted"); ctx.strokeStyle = css(el, "--rule"); ctx.lineWidth = 1;
      var rows = [[h * 0.3, hold, "--test", "單次切分"], [h * 0.68, cv, "--good", k + " 折平均"]];
      rows.forEach(function (rw) { ctx.beginPath(); ctx.moveTo(padL, rw[0]); ctx.lineTo(w - padR, rw[0]); ctx.stroke(); ctx.fillText(rw[3], padL, rw[0] - 18); });
      for (var t = 0; t <= 0.8; t += 0.2) { var xx = X(t); ctx.fillText(t.toFixed(1), xx - 8, h - 6); ctx.beginPath(); ctx.moveTo(xx, h - 18); ctx.lineTo(xx, h - 22); ctx.stroke(); }
      ctx.fillText("R² →", w - padR - 28, h - 6);
      rows.forEach(function (rw) {
        var arr = rw[1]; if (!arr.length) return;
        var mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr);
        ctx.save(); ctx.strokeStyle = css(el, rw[2]); ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(X(mn), rw[0]); ctx.lineTo(X(mx), rw[0]); ctx.stroke(); ctx.restore();
        arr.forEach(function (v, i) {
          ctx.beginPath(); ctx.arc(X(v), rw[0] + ((i * 7) % 5 - 2) * 2.2, i === arr.length - 1 ? 6 : 4, 0, 2 * Math.PI);
          ctx.fillStyle = css(el, rw[2]); ctx.globalAlpha = i === arr.length - 1 ? 1 : 0.75; ctx.fill(); ctx.globalAlpha = 1;
        });
      });
    }
    function msg() {
      var m = el.querySelector(".sv-msg");
      if (!hold.length) { m.textContent = "按「洗牌切 1 次」開始。資料完全相同，每次只改變哪些資料被分去當測試集。"; return; }
      var f = function (a) { return Math.min.apply(null, a).toFixed(2) + " ～ " + Math.max.apply(null, a).toFixed(2) + "（標準差 " + sd(a).toFixed(3) + "）"; };
      m.textContent = "已洗牌 " + hold.length + " 次。單次切分：" + f(hold) + "；" + k + " 折平均：" + f(cv) + "。";
    }
    function update() { draw(); grid(); msg(); }
    el.querySelector(".sv-1").addEventListener("click", function () { once(); update(); });
    el.querySelector(".sv-20").addEventListener("click", function () { for (var i = 0; i < 20; i++) once(); update(); });
    el.querySelector(".sv-reset").addEventListener("click", function () { hold = []; cv = []; order = null; update(); });
    window.addEventListener("resize", draw);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    update();
  }
  document.querySelectorAll(".split-variance").forEach(mount);
})();
