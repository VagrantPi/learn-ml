// 共用元件：檢索結果的 recall@k 與 precision@k
// 用法：<div class="widget rank-metrics" data-rel="1,0,0,1,0,0,0,1,0,0" data-total="4"
//         data-titles="標題1|標題2|..."></div>
//       <script src="../assets/rank-metrics.js"></script>
// data-rel：搜尋結果前 10 名，每一名是否相關（1/0）；data-total：整個資料庫裡相關的段落總數
// （可以比前 10 名裡的多，代表有相關段落排在 10 名之外）。拖動 k，看兩個指標怎麼變。
(function () {
  function mount(el) {
    var rel = el.dataset.rel.split(",").map(Number), total = +el.dataset.total || rel.reduce(function (a, b) { return a + b; }, 0);
    var titles = (el.dataset.titles || "").split("|"), k = +el.dataset.k || 3, id = "rm-" + Math.round(Math.random() * 1e6);
    el.innerHTML =
      '<ol class="rm-list" style="margin:0;padding-left:1.6rem;font-size:.9rem"></ol>' +
      '<div class="controls"><label for="' + id + '">取前 k 名送給 LLM：k = <strong class="rm-k"></strong></label>' +
      '<input id="' + id + '" type="range" min="1" max="' + rel.length + '" step="1" value="' + k + '"></div>' +
      '<div class="bars"><span>recall@k</span><div class="bar-track"><div class="bar-fill rm-r-bar" style="background:var(--good)"></div></div><span class="num rm-r"></span>' +
      '<span>precision@k</span><div class="bar-track"><div class="bar-fill rm-p-bar" style="background:var(--curve)"></div></div><span class="num rm-p"></span></div>' +
      '<p class="rm-msg" style="font-size:.9rem;color:var(--muted);margin:.6rem 0 0"></p>';
    var input = el.querySelector("input");
    function update() {
      var hits = 0; for (var i = 0; i < k; i++) hits += rel[i];
      el.querySelector(".rm-list").innerHTML = rel.map(function (r, i) {
        var inK = i < k;
        return '<li style="padding:.15rem .4rem;border-radius:4px;margin:.1rem 0;' + (inK ? "background:var(--accent-soft);" : "opacity:.5;") + '">' +
          '<span style="color:' + (r ? "var(--good)" : "var(--muted)") + ';font-weight:650">' + (r ? "相關" : "無關") + '</span>　' + (titles[i] || "段落 " + (i + 1)) + '</li>';
      }).join("");
      var rc = hits / total, pr = hits / k;
      el.querySelector(".rm-k").textContent = k;
      el.querySelector(".rm-r").textContent = rc.toFixed(2); el.querySelector(".rm-r-bar").style.width = rc * 100 + "%";
      el.querySelector(".rm-p").textContent = pr.toFixed(2); el.querySelector(".rm-p-bar").style.width = pr * 100 + "%";
      var all = rel.reduce(function (a, b) { return a + b; }, 0);
      el.querySelector(".rm-msg").textContent = "資料庫裡共有 " + total + " 段相關，前 " + k + " 名撈到 " + hits + " 段。" +
        (k === rel.length && all < total ? "即使取到 " + rel.length + " 名，還有 " + (total - all) + " 段相關的排在更後面，recall 到不了 1。" : "");
    }
    input.addEventListener("input", function () { k = +input.value; update(); });
    update();
  }
  document.querySelectorAll(".rank-metrics").forEach(mount);
})();
