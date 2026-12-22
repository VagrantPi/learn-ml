// 共用元件：分類門檻（threshold）實驗台
// 用法：<div class="widget threshold" data-seed="5" data-pos="30" data-neg="30"
//         data-pos-label="垃圾信" data-neg-label="正常信" data-x-label="可疑字詞分數"
//         data-cm="false" data-start="0.5"></div>
//       <script src="../assets/threshold.js"></script>
// 一維資料、兩個類別。模型是邏輯迴歸（用牛頓法在頁面上直接訓練），畫出 S 形機率曲線。
// 學習者拖「門檻」滑桿：機率 ≥ 門檻就判為正類。畫面顯示每個點判對或判錯、準確率。
// data-cm="true" 時再顯示混淆矩陣、精確率、召回率（Lesson 0004 起使用）。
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
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // 1 維邏輯迴歸：p = sig(w·x + c)，牛頓法求解（加一點點 L2 避免完全可分時發散）
  function fit(pts) {
    var w = 0, c = 0;
    for (var it = 0; it < 50; it++) {
      var gw = 0.01 * w, gc = 0, hww = 0.01, hwc = 0, hcc = 1e-6;
      pts.forEach(function (p) {
        var q = sig(w * p.x + c), e = q - p.y, s = q * (1 - q);
        gw += e * p.x; gc += e; hww += s * p.x * p.x; hwc += s * p.x; hcc += s;
      });
      var det = hww * hcc - hwc * hwc; if (Math.abs(det) < 1e-12) break;
      w -= (hcc * gw - hwc * gc) / det; c -= (hww * gc - hwc * gw) / det;
    }
    return { w: w, c: c };
  }

  function mount(el) {
    var ds = el.dataset, seed = +ds.seed || 5, nPos = +ds.pos || 30, nNeg = +ds.neg || 30;
    var posLabel = ds.posLabel || "正類", negLabel = ds.negLabel || "負類", xLabel = ds.xLabel || "特徵 x";
    var showCm = ds.cm === "true", t = +ds.start || 0.5;
    var r = rng(seed), pts = [];
    for (var i = 0; i < nNeg; i++) pts.push({ x: clamp(3.6 + 1.35 * gauss(r), 0.2, 9.8), y: 0, j: r() });
    for (var k = 0; k < nPos; k++) pts.push({ x: clamp(6.2 + 1.35 * gauss(r), 0.2, 9.8), y: 1, j: r() });
    var m = fit(pts);
    pts.forEach(function (p) { p.p = sig(m.w * p.x + m.c); });

    var id = "th-" + seed + "-" + Math.round(r() * 1e6);
    var swatch = function (color, ring) {
      return '<span class="dot" style="' + (ring ? "background:transparent;border:2px solid " + color : "background:" + color) + '"></span>';
    };
    el.innerHTML =
      '<canvas width="640" height="340" aria-label="分類門檻圖"></canvas>' +
      '<div class="legend"><span>' + swatch("var(--test)") + posLabel + '（實際）</span>' +
      '<span>' + swatch("var(--train)") + negLabel + '（實際）</span>' +
      '<span><span style="display:inline-block;width:1.2rem;height:3px;border-radius:2px;background:var(--curve);vertical-align:middle;margin-right:.3rem"></span>模型給的機率</span>' +
      '<span>' + swatch("var(--bad)", true) + '判錯的點</span></div>' +
      '<div class="controls"><label for="' + id + '">門檻：機率 ≥ <strong class="th-t"></strong> 就判為「' + posLabel + '」</label>' +
      '<input id="' + id + '" class="th-s" type="range" min="0.02" max="0.98" step="0.01" value="' + t + '"></div>' +
      (showCm ?
        '<div class="th-cm" style="display:grid;grid-template-columns:auto 1fr 1fr;gap:.3rem;font-size:.85rem;margin-top:.9rem;max-width:26rem">' +
        '<span></span><span style="color:var(--muted);text-align:center">預測：' + posLabel + '</span><span style="color:var(--muted);text-align:center">預測：' + negLabel + '</span>' +
        '<span style="color:var(--muted);align-self:center">實際：' + posLabel + '</span>' +
        '<div class="th-cell" style="background:var(--good-soft);border:1px solid var(--good)"><b class="th-tp"></b><small>真陽性 TP</small></div>' +
        '<div class="th-cell" style="background:var(--bad-soft);border:1px solid var(--bad)"><b class="th-fn"></b><small>偽陰性 FN（漏抓）</small></div>' +
        '<span style="color:var(--muted);align-self:center">實際：' + negLabel + '</span>' +
        '<div class="th-cell" style="background:var(--bad-soft);border:1px solid var(--bad)"><b class="th-fp"></b><small>偽陽性 FP（誤報）</small></div>' +
        '<div class="th-cell" style="background:var(--good-soft);border:1px solid var(--good)"><b class="th-tn"></b><small>真陰性 TN</small></div></div>' : '') +
      '<div class="bars"><span>準確率</span><div class="bar-track"><div class="bar-fill th-acc-bar" style="background:var(--accent)"></div></div><span class="num th-acc"></span>' +
      (showCm ?
        '<span>精確率</span><div class="bar-track"><div class="bar-fill th-p-bar" style="background:var(--curve)"></div></div><span class="num th-p"></span>' +
        '<span>召回率</span><div class="bar-track"><div class="bar-fill th-r-bar" style="background:var(--good)"></div></div><span class="num th-r"></span>' : '') +
      '</div><p class="th-msg" style="font-size:.9rem;color:var(--muted);margin:.6rem 0 0"></p>';
    el.querySelectorAll(".th-cell").forEach(function (c) {
      c.style.cssText += ";border-radius:8px;padding:.45rem .6rem;display:flex;flex-direction:column;align-items:center;font-family:var(--mono)";
      c.querySelector("b").style.fontSize = "1.25rem";
      c.querySelector("small").style.cssText = "font-family:var(--sans);color:var(--muted);font-size:.75rem;text-align:center";
    });

    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d"), s = el.querySelector(".th-s");

    function draw() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 640, h = Math.round(w * 0.55);
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var padL = 34, padB = 30, top = 12;
      function X(x) { return padL + x / 10 * (w - padL - 10); }
      function Y(p) { return top + (1 - p) * (h - padB - top); }
      ctx.font = "11px " + css(el, "--sans"); ctx.fillStyle = css(el, "--muted"); ctx.strokeStyle = css(el, "--rule"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(w - 10, Y(0)); ctx.moveTo(padL, Y(0)); ctx.lineTo(padL, Y(1)); ctx.stroke();
      [0, 0.5, 1].forEach(function (p) { ctx.fillText(p, 6, Y(p) + 4); });
      for (var x = 0; x <= 10; x += 2) ctx.fillText(x, X(x) - 3, h - padB + 14);
      ctx.fillText(xLabel + " →", w - 10 - ctx.measureText(xLabel + " →").width, h - 4);
      // 判為正類的區域（淡色底）
      var cut = (Math.log(t / (1 - t)) - m.c) / m.w; // sig(w x + c) = t 的位置
      ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = css(el, "--test");
      var cx = clamp(X(cut), padL, w - 10);
      if (m.w > 0) ctx.fillRect(cx, top, w - 10 - cx, h - padB - top); else ctx.fillRect(padL, top, cx - padL, h - padB - top);
      ctx.restore();
      // 門檻線（水平）與決策邊界（垂直）
      ctx.strokeStyle = css(el, "--muted"); ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(padL, Y(t)); ctx.lineTo(w - 10, Y(t)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, h - padB); ctx.stroke(); ctx.setLineDash([]);
      // S 形曲線
      ctx.strokeStyle = css(el, "--curve"); ctx.lineWidth = 3; ctx.beginPath();
      for (var px = 0; px <= 200; px++) { var xx = px / 20, yy = Y(sig(m.w * xx + m.c)); if (px) ctx.lineTo(X(xx), yy); else ctx.moveTo(X(xx), yy); }
      ctx.stroke();
      // 資料點：實際類別決定上下（1 在上、0 在下），微抖動避免重疊
      pts.forEach(function (p) {
        var py = p.y ? Y(1) + 4 + p.j * 14 : Y(0) - 4 - p.j * 14, px = X(p.x);
        var wrong = (p.p >= t ? 1 : 0) !== p.y;
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 2 * Math.PI); ctx.fillStyle = css(el, p.y ? "--test" : "--train"); ctx.fill();
        if (wrong) { ctx.beginPath(); ctx.arc(px, py, 7.5, 0, 2 * Math.PI); ctx.strokeStyle = css(el, "--bad"); ctx.lineWidth = 2; ctx.stroke(); }
      });
    }
    function stats() {
      var tp = 0, fp = 0, fn = 0, tn = 0;
      pts.forEach(function (p) { var pr = p.p >= t ? 1 : 0; if (pr && p.y) tp++; else if (pr) fp++; else if (p.y) fn++; else tn++; });
      var n = pts.length, acc = (tp + tn) / n, prec = tp + fp ? tp / (tp + fp) : NaN, rec = tp / (tp + fn);
      el.querySelector(".th-t").textContent = t.toFixed(2);
      el.querySelector(".th-acc").textContent = acc.toFixed(2);
      el.querySelector(".th-acc-bar").style.width = acc * 100 + "%";
      var msg = "判錯 " + (fp + fn) + " 個點（" + n + " 個中）。";
      if (showCm) {
        el.querySelector(".th-tp").textContent = tp; el.querySelector(".th-fp").textContent = fp;
        el.querySelector(".th-fn").textContent = fn; el.querySelector(".th-tn").textContent = tn;
        el.querySelector(".th-p").textContent = isNaN(prec) ? "—" : prec.toFixed(2);
        el.querySelector(".th-p-bar").style.width = (isNaN(prec) ? 0 : prec * 100) + "%";
        el.querySelector(".th-r").textContent = rec.toFixed(2);
        el.querySelector(".th-r-bar").style.width = rec * 100 + "%";
        msg += tp + fp === 0 ? "模型一個「" + posLabel + "」都沒判，精確率無法計算。"
          : fn === 0 ? "一個都沒漏掉，但誤報了 " + fp + " 個。"
          : fp === 0 ? "沒有誤報，但漏掉了 " + fn + " 個。"
          : "漏掉 " + fn + " 個、誤報 " + fp + " 個。";
      }
      el.querySelector(".th-msg").textContent = msg;
    }
    function update() { draw(); stats(); }
    s.addEventListener("input", function () { t = +s.value; update(); });
    window.addEventListener("resize", draw);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    update();
  }
  document.querySelectorAll(".threshold").forEach(mount);
})();
