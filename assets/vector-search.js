// 共用元件：向量搜尋，餘弦相似度 vs 歐氏距離
// 用法：<div class="widget vector-search"></div>
//       <script src="../assets/vector-search.js"></script>
// 平面上 9 份客服文件的向量（方向＝主題，長度＝隨文件長短、用詞多寡而變）。
// 點擊或拖曳畫面，放置「問題」向量。右側同時列出兩種排名的前 3 名。
// 「正規化成長度 1」把所有向量縮放到單位圓上，這時兩種排名會一致。
(function () {
  var DOCS = [
    ["退款要幾天才會到帳", 5, 0.95], ["怎麼申請退費", 17, 0.42], ["退貨退款流程完整說明", 29, 0.78],
    ["忘記密碼怎麼辦", 40, 0.48], ["帳號被鎖住了", 50, 0.88], ["兩步驟驗證怎麼設定", 60, 0.66],
    ["訂單什麼時候出貨", 70, 0.9], ["運費怎麼算", 79, 0.4], ["可以寄到海外嗎", 88, 0.62]
  ];
  function css(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }
  function vec(deg, len) { var a = deg * Math.PI / 180; return [len * Math.cos(a), len * Math.sin(a)]; }

  function mount(el) {
    var docs = DOCS.map(function (d) { return { t: d[0], v: vec(d[1], d[2]) }; });
    var q = vec(16, 0.38), norm = false;
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-start">' +
      '<canvas style="flex:1 1 18rem;min-width:0;max-width:26rem;touch-action:none;cursor:crosshair" aria-label="向量搜尋圖"></canvas>' +
      '<div style="flex:1 1 12rem;min-width:0;font-size:.88rem">' +
      '<div style="font-weight:650;color:var(--curve)">餘弦相似度 前 3 名</div><ol class="vs-cos" style="margin:.3rem 0 .9rem;padding-left:1.4rem"></ol>' +
      '<div style="font-weight:650;color:var(--test)">歐氏距離 前 3 名（最近）</div><ol class="vs-euc" style="margin:.3rem 0 .5rem;padding-left:1.4rem"></ol>' +
      '<p class="vs-msg" style="color:var(--muted);margin:.4rem 0 0"></p></div></div>' +
      '<div class="legend"><span><span style="display:inline-block;width:1.2rem;height:3px;background:var(--accent);vertical-align:middle;margin-right:.3rem"></span>問題向量（點擊或拖曳來移動）</span>' +
      '<span><span class="dot" style="background:transparent;border:2px solid var(--curve)"></span>餘弦前 3</span>' +
      '<span><span class="dot" style="background:transparent;border:2px solid var(--test);border-radius:2px"></span>歐氏前 3</span></div>' +
      '<div class="controls"><label style="display:flex;gap:.4rem;align-items:center"><input type="checkbox" class="vs-norm">把所有向量正規化成長度 1</label></div>';
    var canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    var S = 1.12, pad = 22;

    function eff(v) { if (!norm) return v; var l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }
    function cos(a, b) { return (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1])); }
    function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

    function geom() { var w = canvas.clientWidth || 360; return { w: w, h: w, X: function (x) { return pad + x / S * (w - pad - 6); }, Y: function (y) { return w - pad - y / S * (w - pad - 6); } }; }
    function draw(cosTop, eucTop) {
      var g = geom(), dpr = window.devicePixelRatio || 1;
      canvas.width = g.w * dpr; canvas.height = g.h * dpr; canvas.style.height = g.h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, g.w, g.h);
      ctx.strokeStyle = css(el, "--rule"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(g.X(0), g.Y(0)); ctx.lineTo(g.X(S), g.Y(0)); ctx.moveTo(g.X(0), g.Y(0)); ctx.lineTo(g.X(0), g.Y(S)); ctx.stroke();
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(g.X(0), g.Y(0), g.X(1) - g.X(0), -Math.PI / 2, 0); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "11px " + css(el, "--sans"); ctx.fillStyle = css(el, "--muted"); ctx.fillText("長度 1", g.X(0.72), g.Y(0.72) - 4);
      var Q = eff(q);
      docs.forEach(function (d, i) {
        var v = eff(d.v), x = g.X(v[0]), y = g.Y(v[1]);
        ctx.strokeStyle = css(el, "--muted"); ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(g.X(0), g.Y(0)); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 2 * Math.PI); ctx.fillStyle = css(el, "--text"); ctx.fill();
        if (cosTop.indexOf(i) >= 0) { ctx.beginPath(); ctx.arc(x, y, 9, 0, 2 * Math.PI); ctx.strokeStyle = css(el, "--curve"); ctx.lineWidth = 2.5; ctx.stroke(); }
        if (eucTop.indexOf(i) >= 0) { ctx.strokeStyle = css(el, "--test"); ctx.lineWidth = 2; ctx.strokeRect(x - 12, y - 12, 24, 24); }
        ctx.fillStyle = css(el, "--muted"); ctx.fillText(String(i + 1), x + 8, y - 8);
      });
      ctx.strokeStyle = css(el, "--accent"); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(g.X(0), g.Y(0)); ctx.lineTo(g.X(Q[0]), g.Y(Q[1])); ctx.stroke();
      ctx.beginPath(); ctx.arc(g.X(Q[0]), g.Y(Q[1]), 6, 0, 2 * Math.PI); ctx.fillStyle = css(el, "--accent"); ctx.fill();
      ctx.fillText("問題", g.X(Q[0]) + 8, g.Y(Q[1]) + 14);
    }
    function update() {
      var Q = eff(q), rows = docs.map(function (d, i) { var v = eff(d.v); return { i: i, c: cos(Q, v), e: dist(Q, v) }; });
      var byCos = rows.slice().sort(function (a, b) { return b.c - a.c; }).slice(0, 3);
      var byEuc = rows.slice().sort(function (a, b) { return a.e - b.e; }).slice(0, 3);
      var li = function (r, val) { return '<li><span style="color:var(--muted)">#' + (r.i + 1) + '</span> ' + docs[r.i].t + ' <span style="font-family:var(--mono);color:var(--muted)">' + val + '</span></li>'; };
      el.querySelector(".vs-cos").innerHTML = byCos.map(function (r) { return li(r, r.c.toFixed(2)); }).join("");
      el.querySelector(".vs-euc").innerHTML = byEuc.map(function (r) { return li(r, r.e.toFixed(2)); }).join("");
      var same = byCos.map(function (r) { return r.i; }).join() === byEuc.map(function (r) { return r.i; }).join();
      el.querySelector(".vs-msg").textContent = same ? "兩種排名一樣。" : "兩種排名不一樣！看看歐氏距離選中的，主題對嗎？";
      draw(byCos.map(function (r) { return r.i; }), byEuc.map(function (r) { return r.i; }));
    }
    function setFrom(ev) {
      var rect = canvas.getBoundingClientRect(), g = geom();
      var x = (ev.clientX - rect.left - pad) / (g.w - pad - 6) * S, y = (g.w - pad - (ev.clientY - rect.top)) / (g.w - pad - 6) * S;
      q = [Math.max(0.03, Math.min(S, x)), Math.max(0.03, Math.min(S, y))]; update();
    }
    var dragging = false;
    canvas.addEventListener("pointerdown", function (ev) { dragging = true; canvas.setPointerCapture(ev.pointerId); setFrom(ev); });
    canvas.addEventListener("pointermove", function (ev) { if (dragging) setFrom(ev); });
    canvas.addEventListener("pointerup", function () { dragging = false; });
    el.querySelector(".vs-norm").addEventListener("change", function (ev) { norm = ev.target.checked; update(); });
    window.addEventListener("resize", update);
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", update);
    update();
  }
  document.querySelectorAll(".vector-search").forEach(mount);
})();
