// 共用元件：手動擬合直線
// 用法：<div class="widget line-fit" data-seed="3" data-n="24"></div>
//       <script src="../assets/line-fit.js"></script>
// 學習者自己拖「斜率」「截距」滑桿，畫面即時顯示每個點的誤差（垂直線段）、MSE 與 R²。
// 「顯示平均值基準線」畫出永遠猜平均的水平線（R² = 0 的參考），「讓模型自己算」畫出最小平方法的最佳直線。
// 之後教 MSE、R²、殘差、梯度下降時可重用。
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

  function mount(el) {
    var n = +el.dataset.n || 24, seed = +el.dataset.seed || 3;
    // 資料：x 在 0~10，真實關係 y = 1.6x + 2 再加雜訊
    var r = rng(seed), pts = [];
    for (var i = 0; i < n; i++) { var x = 0.3 + r() * 9.4; pts.push([x, 1.6 * x + 2 + 2.2 * gauss(r)]); }
    var mx = 0, my = 0; pts.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= n; my /= n;
    var sxy = 0, sxx = 0; pts.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); });
    var bestA = sxy / sxx, bestB = my - bestA * mx;
    var sst = 0; pts.forEach(function (p) { sst += (p[1] - my) * (p[1] - my); });
    function mse(a, b) { var s = 0; pts.forEach(function (p) { var e = p[1] - (a * p[0] + b); s += e * e; }); return s / n; }
    function r2(a, b) { return 1 - mse(a, b) * n / sst; }

    var a = 0.4, b = 9, showMean = false, showBest = false;
    el.innerHTML =
      '<canvas width="640" height="340" aria-label="直線擬合圖"></canvas>' +
      '<div class="legend"><span><span class="dot" style="background:var(--train)"></span>資料點</span>' +
      '<span><span style="display:inline-block;width:1.2rem;height:3px;border-radius:2px;background:var(--curve);vertical-align:middle;margin-right:.3rem"></span>你的直線</span>' +
      '<span><span style="display:inline-block;width:1.2rem;height:0;border-top:2px dashed var(--bad);vertical-align:middle;margin-right:.3rem"></span>誤差</span>' +
      '<span class="lf-mean-legend" hidden><span style="display:inline-block;width:1.2rem;height:0;border-top:2px dotted var(--muted);vertical-align:middle;margin-right:.3rem"></span>永遠猜平均</span>' +
      '<span class="lf-best-legend" hidden><span style="display:inline-block;width:1.2rem;height:2px;background:var(--good);vertical-align:middle;margin-right:.3rem"></span>模型算出的最佳直線</span></div>' +
      '<div class="controls"><label for="lf-a-' + seed + '">斜率 a：<strong class="lf-a"></strong></label>' +
      '<input id="lf-a-' + seed + '" class="lf-sa" type="range" min="-1" max="3" step="0.05" value="' + a + '"></div>' +
      '<div class="controls"><label for="lf-b-' + seed + '">截距 b：<strong class="lf-b"></strong></label>' +
      '<input id="lf-b-' + seed + '" class="lf-sb" type="range" min="-6" max="16" step="0.1" value="' + b + '"></div>' +
      '<div class="controls"><button type="button" class="lf-mean">顯示平均值基準線</button>' +
      '<button type="button" class="lf-best">讓模型自己算</button></div>' +
      '<div class="bars"><span>MSE</span><div class="bar-track"><div class="bar-fill lf-mse-bar" style="background:var(--curve)"></div></div><span class="num lf-mse"></span>' +
      '<span>R²</span><div class="bar-track"><div class="bar-fill lf-r2-bar" style="background:var(--good)"></div></div><span class="num lf-r2"></span>' +
      '<span class="lf-best-row" hidden>最佳 R²</span><div class="bar-track lf-best-row" hidden><div class="bar-fill lf-best-bar" style="background:var(--good);opacity:.55"></div></div><span class="num lf-best-num lf-best-row" hidden></span></div>' +
      '<p class="lf-msg" style="font-size:.9rem;color:var(--muted);margin:.6rem 0 0"></p>';

    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    var sa = el.querySelector(".lf-sa"), sb = el.querySelector(".lf-sb");

    function draw() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 640, h = Math.round(w * 0.53);
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var pad = 28, xmax = 10, ymin = -2, ymax = 24;
      function X(x) { return pad + x / xmax * (w - pad - 10); }
      function Y(y) { return 10 + (ymax - y) / (ymax - ymin) * (h - pad - 10); }
      ctx.clearRect(0, 0, w, h);
      // 座標軸與刻度
      ctx.strokeStyle = css(el, "--rule"); ctx.fillStyle = css(el, "--muted"); ctx.lineWidth = 1;
      ctx.font = "11px " + css(el, "--sans");
      ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - 10, Y(0)); ctx.moveTo(pad, Y(ymin)); ctx.lineTo(pad, Y(ymax)); ctx.stroke();
      for (var t = 0; t <= 10; t += 2) ctx.fillText(t, X(t) - 3, Y(ymin) + 14 > h - 2 ? h - 4 : Y(ymin) + 14);
      for (var u = 0; u <= 20; u += 10) ctx.fillText(u, 4, Y(u) + 4);
      function line(A, B, color, width, dash) {
        ctx.save(); ctx.beginPath(); ctx.rect(pad, 0, w - pad, h); ctx.clip();
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
        ctx.beginPath(); ctx.moveTo(X(0), Y(B)); ctx.lineTo(X(xmax), Y(A * xmax + B)); ctx.stroke(); ctx.restore();
      }
      if (showMean) line(0, my, css(el, "--muted"), 2, [2, 4]);
      if (showBest) line(bestA, bestB, css(el, "--good"), 2);
      // 誤差線段
      ctx.strokeStyle = css(el, "--bad"); ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      pts.forEach(function (p) { ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(p[0]), Y(a * p[0] + b)); ctx.stroke(); });
      ctx.setLineDash([]);
      line(a, b, css(el, "--curve"), 3);
      ctx.fillStyle = css(el, "--train");
      pts.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4.5, 0, 2 * Math.PI); ctx.fill(); });
    }
    function stats() {
      var m = mse(a, b), q = r2(a, b), best = r2(bestA, bestB);
      el.querySelector(".lf-a").textContent = a.toFixed(2);
      el.querySelector(".lf-b").textContent = b.toFixed(1);
      el.querySelector(".lf-mse").textContent = m.toFixed(1);
      el.querySelector(".lf-mse-bar").style.width = Math.min(100, m / 60 * 100) + "%";
      el.querySelector(".lf-r2").textContent = q.toFixed(2);
      el.querySelector(".lf-r2-bar").style.width = Math.max(0, q) * 100 + "%";
      el.querySelector(".lf-best-num").textContent = best.toFixed(2);
      el.querySelector(".lf-best-bar").style.width = best * 100 + "%";
      var msg = q < 0 ? "R² 是負的：你的直線比「永遠猜平均」還差。"
        : q > best - 0.01 ? "幾乎跟最佳解一樣好！"
        : "繼續調，試著讓紅色虛線整體變短。";
      el.querySelector(".lf-msg").textContent = msg;
    }
    function update() { draw(); stats(); }
    sa.addEventListener("input", function () { a = +sa.value; update(); });
    sb.addEventListener("input", function () { b = +sb.value; update(); });
    el.querySelector(".lf-mean").addEventListener("click", function () {
      showMean = !showMean; el.querySelector(".lf-mean-legend").hidden = !showMean; update();
    });
    el.querySelector(".lf-best").addEventListener("click", function () {
      showBest = true; el.querySelector(".lf-best-legend").hidden = false;
      el.querySelectorAll(".lf-best-row").forEach(function (x) { x.hidden = false; }); update();
    });
    window.addEventListener("resize", draw);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    update();
  }
  document.querySelectorAll(".line-fit").forEach(mount);
})();
