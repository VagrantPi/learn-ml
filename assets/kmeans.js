// 共用元件：K-Means 一步一步跑
// 用法：<div class="widget kmeans" data-seed="4" data-blobs="4" data-k="3"></div>
//       <script src="../assets/kmeans.js"></script>
// 平面上有幾團點（資料本身沒有標籤）。學習者選 k，按「下一步」交替執行：
//   ① 分配：每個點歸給最近的中心  ② 更新：每個中心移到自己那群點的平均位置
// 背景顏色是「離哪個中心最近」的區域（Voronoi 圖）。慣性（inertia）＝每個點到自己中心距離平方的總和。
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
  var COLORS = ["--train", "--test", "--good", "--curve", "--accent", "--bad"];

  function mount(el) {
    var seed = +el.dataset.seed || 4, nb = +el.dataset.blobs || 4, k = +el.dataset.k || 3, r = rng(seed), pts = [];
    var centers0 = [[2.5, 7.2], [7.4, 7.6], [3.2, 2.6], [7.6, 3.0], [5.2, 5.0]];
    for (var b = 0; b < nb; b++) for (var i = 0; i < 22; i++)
      pts.push({ x: Math.max(0.2, Math.min(9.8, centers0[b][0] + 0.85 * gauss(r))), y: Math.max(0.2, Math.min(9.8, centers0[b][1] + 0.85 * gauss(r))), c: -1 });
    var cents = [], phase = "assign", iter = 0, done = false, initR = rng(seed * 7 + 1);

    el.innerHTML =
      '<canvas width="640" height="420" aria-label="K-Means 分群圖"></canvas>' +
      '<div class="controls"><label for="km-k-' + seed + '">群數 k：<strong class="km-kv"></strong></label>' +
      '<input id="km-k-' + seed + '" class="km-k" type="range" min="1" max="6" step="1" value="' + k + '"></div>' +
      '<div class="controls"><button type="button" class="km-step"></button><button type="button" class="km-run">跑到收斂</button><button type="button" class="km-init">重新隨機放中心</button></div>' +
      '<div class="bars"><span>慣性</span><div class="bar-track"><div class="bar-fill km-bar" style="background:var(--curve)"></div></div><span class="num km-in"></span></div>' +
      '<p class="km-msg" style="font-size:.9rem;color:var(--muted);margin:.6rem 0 0"></p>';
    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");

    function init() {
      cents = []; for (var j = 0; j < k; j++) { var p = pts[Math.floor(initR() * pts.length)]; cents.push([p.x + 0.01 * j, p.y]); }
      pts.forEach(function (p) { p.c = -1; }); phase = "assign"; iter = 0; done = false;
    }
    function nearest(x, y) { var best = 0, bd = Infinity; cents.forEach(function (c, j) { var d = (c[0] - x) * (c[0] - x) + (c[1] - y) * (c[1] - y); if (d < bd) { bd = d; best = j; } }); return best; }
    function inertia() { var s = 0; pts.forEach(function (p) { if (p.c < 0) return; var c = cents[p.c]; s += (c[0] - p.x) * (c[0] - p.x) + (c[1] - p.y) * (c[1] - p.y); }); return s; }
    function step() {
      if (done) return;
      if (phase === "assign") {
        var changed = 0; pts.forEach(function (p) { var c = nearest(p.x, p.y); if (c !== p.c) changed++; p.c = c; });
        if (changed === 0 && iter > 0) done = true;
        phase = "update";
      } else {
        cents = cents.map(function (c, j) {
          var sx = 0, sy = 0, n = 0; pts.forEach(function (p) { if (p.c === j) { sx += p.x; sy += p.y; n++; } });
          return n ? [sx / n, sy / n] : c;
        });
        phase = "assign"; iter++;
      }
    }
    function draw() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 640, h = Math.round(w * 0.62);
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      function X(x) { return x / 10 * w; } function Y(y) { return h - y / 10 * h; }
      // Voronoi 背景：低解析度格子，每格塗上最近中心的顏色
      var cell = 10; ctx.globalAlpha = 0.1;
      for (var gx = 0; gx < w; gx += cell) for (var gy = 0; gy < h; gy += cell) {
        ctx.fillStyle = css(el, COLORS[nearest((gx + cell / 2) / w * 10, (h - gy - cell / 2) / h * 10)]); ctx.fillRect(gx, gy, cell, cell);
      }
      ctx.globalAlpha = 1;
      pts.forEach(function (p) {
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = p.c < 0 ? css(el, "--muted") : css(el, COLORS[p.c]); ctx.fill();
      });
      cents.forEach(function (c, j) {
        var x = X(c[0]), y = Y(c[1]);
        ctx.lineWidth = 4; ctx.strokeStyle = css(el, "--bg");
        ctx.beginPath(); ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 9, y + 9); ctx.moveTo(x + 9, y - 9); ctx.lineTo(x - 9, y + 9); ctx.stroke();
        ctx.lineWidth = 2.5; ctx.strokeStyle = css(el, COLORS[j]); ctx.stroke();
      });
    }
    function ui() {
      el.querySelector(".km-kv").textContent = k;
      var stepBtn = el.querySelector(".km-step");
      stepBtn.textContent = done ? "已收斂" : phase === "assign" ? "下一步：① 每個點找最近的中心" : "下一步：② 中心移到群的平均位置";
      stepBtn.disabled = done;
      var I = inertia(), started = pts.some(function (p) { return p.c >= 0; });
      el.querySelector(".km-in").textContent = started ? I.toFixed(0) : "—";
      el.querySelector(".km-bar").style.width = started ? Math.min(100, I / 900 * 100) + "%" : "0%";
      el.querySelector(".km-msg").textContent = done
        ? "收斂了：再分配一次，沒有任何點換群。共 " + iter + " 輪。試試「重新隨機放中心」，結果每次都一樣嗎？"
        : !started ? "× 是隨機放的 " + k + " 個中心，點還沒有分群（灰色）。按「下一步」開始。"
        : "第 " + (iter + 1) + " 輪。背景色塊是每個中心「管轄」的範圍。";
    }
    function update() { draw(); ui(); }
    el.querySelector(".km-step").addEventListener("click", function () { step(); update(); });
    el.querySelector(".km-run").addEventListener("click", function () { var g = 0; while (!done && g++ < 200) step(); update(); });
    el.querySelector(".km-init").addEventListener("click", function () { init(); update(); });
    el.querySelector(".km-k").addEventListener("input", function (e) { k = +e.target.value; init(); update(); });
    window.addEventListener("resize", draw);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    init(); update();
  }
  document.querySelectorAll(".kmeans").forEach(mount);
})();
