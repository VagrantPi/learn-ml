// 共用元件：多項式擬合模擬器
// 用法：<div class="widget fit-sim" data-train="12" data-test="40" data-max-degree="11" data-start="1" data-show-test="false"></div>
//       <script src="../assets/fit-sim.js"></script>
// 資料來自「真實規則」y = sin(2πx) 再加上雜訊。藍點是訓練資料（模型看得到），橘點是測試資料（模型沒看過）。
// 拖動滑桿改變多項式次數（模型複雜度），比較訓練誤差與測試誤差。
// 之後的課（偏差/變異、正規化）可以重用這個元件。
(function () {
  function rng(seed) { // mulberry32
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }
  function truth(x) { return Math.sin(2 * Math.PI * x); }
  function makeData(n, r, noise) {
    var pts = [];
    for (var i = 0; i < n; i++) { var x = r(); pts.push([x, truth(x) + noise * gauss(r)]); }
    return pts;
  }
  // Chebyshev 基底（條件數比 x^k 好得多），x ∈ [0,1] 先映射到 t ∈ [-1,1]
  function basis(x, deg) {
    var t = 2 * x - 1, row = [1];
    if (deg >= 1) row.push(t);
    for (var k = 2; k <= deg; k++) row.push(2 * t * row[k - 1] - row[k - 2]);
    return row;
  }
  // Householder QR 最小平方法：解 min ||A c - y||
  function lstsq(A, y) {
    var m = A.length, n = A[0].length, R = A.map(function (r) { return r.slice(); }), b = y.slice();
    for (var k = 0; k < n; k++) {
      var norm = 0;
      for (var i = k; i < m; i++) norm += R[i][k] * R[i][k];
      norm = Math.sqrt(norm);
      if (norm < 1e-14) continue;
      var alpha = R[k][k] > 0 ? -norm : norm, v = [];
      for (i = k; i < m; i++) v.push(R[i][k]);
      v[0] -= alpha;
      var vv = 0; v.forEach(function (a) { vv += a * a; });
      if (vv < 1e-30) continue;
      for (var j = k; j < n; j++) {
        var s = 0; for (i = k; i < m; i++) s += v[i - k] * R[i][j];
        s = 2 * s / vv; for (i = k; i < m; i++) R[i][j] -= s * v[i - k];
      }
      var sb = 0; for (i = k; i < m; i++) sb += v[i - k] * b[i];
      sb = 2 * sb / vv; for (i = k; i < m; i++) b[i] -= sb * v[i - k];
    }
    var c = new Array(n).fill(0);
    for (var r = n - 1; r >= 0; r--) {
      var acc = b[r]; for (var q = r + 1; q < n; q++) acc -= R[r][q] * c[q];
      c[r] = Math.abs(R[r][r]) < 1e-12 ? 0 : acc / R[r][r];
    }
    return c;
  }
  function predict(c, x) { var row = basis(x, c.length - 1), s = 0; for (var i = 0; i < c.length; i++) s += c[i] * row[i]; return s; }
  function mse(c, pts) { var s = 0; pts.forEach(function (p) { var e = predict(c, p[0]) - p[1]; s += e * e; }); return s / pts.length; }
  function css(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }

  function mount(el) {
    var nTrain = +el.dataset.train || 12, nTest = +el.dataset.test || 40;
    var maxDeg = Math.min(+el.dataset.maxDegree || 11, nTrain - 1);
    var deg = +el.dataset.start || 1, showTest = el.dataset.showTest === "true";
    var seed = +el.dataset.seed || 7, noise = 0.25, train, test, coef;

    el.innerHTML =
      '<canvas width="640" height="360" aria-label="多項式擬合圖"></canvas>' +
      '<div class="legend"><span><span class="dot" style="background:var(--train)"></span>訓練資料（模型看得到）</span>' +
      '<span class="test-legend"><span class="dot" style="background:var(--test)"></span>測試資料（模型沒看過）</span>' +
      '<span><span style="display:inline-block;width:1.2rem;height:3px;border-radius:2px;background:var(--curve);vertical-align:middle;margin-right:.3rem"></span>模型學到的曲線</span></div>' +
      '<div class="controls"><label for="deg">模型複雜度（多項式次數）：<strong class="deg-val"></strong></label>' +
      '<input type="range" min="0" max="' + maxDeg + '" step="1" value="' + deg + '">' +
      '<label><input type="checkbox" class="show-test"' + (showTest ? " checked" : "") + '> 顯示測試資料</label>' +
      '<button type="button" class="resample">重新抽一批資料</button></div>' +
      '<div class="bars"><span>訓練誤差</span><div class="bar-track"><div class="bar-fill train-bar" style="background:var(--train)"></div></div><span class="num train-num"></span>' +
      '<span class="test-row">測試誤差</span><div class="bar-track test-row"><div class="bar-fill test-bar" style="background:var(--test)"></div></div><span class="num test-num test-row"></span></div>';

    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    var slider = el.querySelector("input[type=range]"), chk = el.querySelector(".show-test");

    function regen() {
      var r = rng(seed);
      train = makeData(nTrain, r, noise);
      test = makeData(nTest, r, noise);
    }
    function fit() { coef = lstsq(train.map(function (p) { return basis(p[0], deg); }), train.map(function (p) { return p[1]; })); }

    function draw() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 640, h = Math.round(w * 0.56);
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var pad = 12, ymin = -2, ymax = 2;
      function X(x) { return pad + x * (w - 2 * pad); }
      function Y(y) { return pad + (ymax - y) / (ymax - ymin) * (h - 2 * pad); }
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = css(el, "--rule"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad, Y(0)); ctx.stroke();
      function dots(pts, color, r) {
        ctx.fillStyle = color;
        pts.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), r, 0, 2 * Math.PI); ctx.fill(); });
      }
      if (showTest) dots(test, css(el, "--test"), 3.5);
      dots(train, css(el, "--train"), 5);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
      ctx.strokeStyle = css(el, "--curve"); ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath();
      for (var i = 0; i <= 300; i++) {
        var x = i / 300, y = Math.max(ymin - 1, Math.min(ymax + 1, predict(coef, x)));
        if (i === 0) ctx.moveTo(X(x), Y(y)); else ctx.lineTo(X(x), Y(y));
      }
      ctx.stroke(); ctx.restore();
    }
    function bars() {
      var tr = mse(coef, train), te = mse(coef, test), scale = 0.6;
      el.querySelector(".train-bar").style.width = Math.min(100, tr / scale * 100) + "%";
      el.querySelector(".test-bar").style.width = Math.min(100, te / scale * 100) + "%";
      el.querySelector(".train-num").textContent = tr.toFixed(3);
      el.querySelector(".test-num").textContent = te > 99 ? ">99" : te.toFixed(3);
      el.querySelectorAll(".test-row, .test-legend").forEach(function (n) { n.style.visibility = showTest ? "visible" : "hidden"; });
      el.querySelector(".deg-val").textContent = deg;
    }
    function update() { fit(); draw(); bars(); }

    slider.addEventListener("input", function () { deg = +slider.value; update(); });
    chk.addEventListener("change", function () { showTest = chk.checked; draw(); bars(); });
    el.querySelector(".resample").addEventListener("click", function () { seed = Math.floor(Math.random() * 1e9); regen(); update(); });
    window.addEventListener("resize", draw);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    regen(); update();
  }
  document.querySelectorAll(".fit-sim").forEach(mount);
})();
