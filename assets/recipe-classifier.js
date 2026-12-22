// 共用元件：在瀏覽器裡跑 Lesson 0006 訓練好的料理分類模型
// 用法：<div class="widget recipe-classifier" data-start="soy_sauce,sake,fish,rice"></div>
//       <script src="../assets/cuisine-model.js"></script>
//       <script src="../assets/recipe-classifier.js"></script>
// 模型就是一張係數表（每種料理 × 每種食材一個數字）加上每種料理一個截距。
// 預測 = 把選到的食材係數加起來 + 截距，再用 softmax 換成機率。畫面同時列出每個食材的貢獻。
(function () {
  var ZH = {
    garlic: "大蒜", soy_sauce: "醬油", cayenne: "辣椒粉", ginger: "薑", scallion: "蔥", vegetable_oil: "植物油",
    rice: "米", onion: "洋蔥", sesame_oil: "麻油", black_pepper: "黑胡椒", vinegar: "醋", cumin: "孜然",
    fish: "魚", egg: "蛋", coriander: "芫荽籽", pepper: "胡椒", soybean: "黃豆", turmeric: "薑黃", chicken: "雞肉",
    wheat: "麵粉", cilantro: "香菜", vegetable: "蔬菜", carrot: "紅蘿蔔", beef: "牛肉", shrimp: "蝦", bell_pepper: "甜椒",
    tomato: "番茄", sake: "清酒", starch: "太白粉", roasted_sesame_seed: "熟芝麻", fenugreek: "葫蘆巴", coconut: "椰子",
    butter: "奶油", cucumber: "小黃瓜", pork: "豬肉", shiitake: "香菇", chicken_broth: "雞高湯", radish: "白蘿蔔",
    wine: "葡萄酒", lime_juice: "萊姆汁", yogurt: "優格", mushroom: "蘑菇", sesame_seed: "芝麻", olive_oil: "橄欖油",
    lemon_juice: "檸檬汁", cinnamon: "肉桂", cane_molasses: "糖蜜", bean: "豆子", fish_sauce: "魚露", lemongrass: "香茅",
    basil: "羅勒", peanut: "花生", mint: "薄荷", chili: "辣椒", seaweed: "海苔", milk: "牛奶", lime: "萊姆",
    peanut_oil: "花生油", tamarind: "羅望子", mustard_seed: "芥末籽", cardamom: "小荳蔻", clove: "丁香", sugar: "糖",
    kelp: "昆布", oyster: "蠔", tofu: "豆腐", potato: "馬鈴薯", lettuce: "生菜", honey: "蜂蜜", green_tea: "綠茶"
  };
  var CUISINE_ZH = { chinese: "中式", indian: "印度", japanese: "日式", korean: "韓式", thai: "泰式" };
  function label(f) { return ZH[f] ? ZH[f] + " " + f : f; }

  function mount(el) {
    var M = window.CUISINE_MODEL; if (!M) { el.textContent = "找不到 cuisine-model.js"; return; }
    var K = M.classes.length, index = {}; M.features.forEach(function (f, i) { index[f] = i; });
    var chosen = (el.dataset.start || "").split(",").filter(function (f) { return f in index; });
    var popular = M.features.map(function (f, i) { return [f, M.counts[i]]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 30).map(function (p) { return p[0]; });
    var listId = "rc-list-" + Math.round(Math.random() * 1e6);

    el.innerHTML =
      '<div style="font-size:.85rem;color:var(--muted);margin-bottom:.4rem">常見食材（點一下加入或移除）：</div>' +
      '<div class="rc-pop" style="display:flex;flex-wrap:wrap;gap:.35rem"></div>' +
      '<div class="controls"><input class="rc-search" list="' + listId + '" placeholder="搜尋其他食材（英文）" style="flex:1 1 12rem;min-width:0;font:inherit;font-size:.9rem;padding:.35rem .6rem;border:1px solid var(--rule);border-radius:6px;background:var(--bg);color:var(--text)">' +
      '<button type="button" class="rc-add">加入</button><button type="button" class="rc-clear">全部清除</button></div>' +
      '<datalist id="' + listId + '">' + M.features.map(function (f) { return '<option value="' + f + '">' + (ZH[f] || "") + '</option>'; }).join("") + '</datalist>' +
      '<p style="font-size:.9rem;margin:.8rem 0 .2rem"><strong>你的食譜：</strong><span class="rc-chosen"></span></p>' +
      '<div class="bars rc-bars"></div>' +
      '<p class="rc-why" style="font-size:.9rem;color:var(--muted);margin:.8rem 0 0"></p>';

    var chip = function (txt, on) {
      return 'font:inherit;font-size:.8rem;padding:.2rem .55rem;border-radius:999px;cursor:pointer;border:1px solid ' +
        (on ? "var(--accent)" : "var(--rule)") + ";background:" + (on ? "var(--accent-soft)" : "var(--bg)") + ";color:var(--text)";
    };
    function toggle(f) { var i = chosen.indexOf(f); if (i >= 0) chosen.splice(i, 1); else chosen.push(f); update(); }

    function update() {
      var pop = el.querySelector(".rc-pop"); pop.innerHTML = "";
      popular.forEach(function (f) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = ZH[f] || f;
        b.title = f; b.style.cssText = chip(f, chosen.indexOf(f) >= 0);
        b.addEventListener("click", function () { toggle(f); }); pop.appendChild(b);
      });
      var ch = el.querySelector(".rc-chosen"); ch.innerHTML = "";
      if (!chosen.length) ch.textContent = "（還沒選，下面的機率只來自截距）";
      chosen.forEach(function (f) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = label(f) + " ×";
        b.style.cssText = chip(f, true) + ";margin:0 .3rem .3rem 0"; b.addEventListener("click", function () { toggle(f); }); ch.appendChild(b);
      });
      // 線性分數 → softmax
      var z = M.intercept.slice();
      chosen.forEach(function (f) { for (var k = 0; k < K; k++) z[k] += M.coef[k][index[f]]; });
      var mx = Math.max.apply(null, z), e = z.map(function (v) { return Math.exp(v - mx); }), s = e.reduce(function (a, b) { return a + b; }, 0);
      var p = e.map(function (v) { return v / s; }), top = p.indexOf(Math.max.apply(null, p));
      el.querySelector(".rc-bars").innerHTML = M.classes.map(function (c, k) {
        return '<span>' + (CUISINE_ZH[c] || c) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (p[k] * 100).toFixed(1) +
          '%;background:' + (k === top ? "var(--curve)" : "var(--accent)") + ';opacity:' + (k === top ? 1 : .55) + '"></div></div><span class="num">' + (p[k] * 100).toFixed(0) + '%</span>';
      }).join("");
      // 解釋：對最高的那一類，每個食材貢獻多少
      var why = el.querySelector(".rc-why");
      if (!chosen.length) { why.textContent = ""; return; }
      var contrib = chosen.map(function (f) { return [f, M.coef[top][index[f]]]; }).sort(function (a, b) { return b[1] - a[1]; });
      why.innerHTML = "為什麼是<strong>" + CUISINE_ZH[M.classes[top]] + "</strong>？每個食材對這一類的係數：" + contrib.map(function (c) {
        return '<span style="white-space:nowrap;color:' + (c[1] >= 0 ? "var(--good)" : "var(--bad)") + '">' + (ZH[c[0]] || c[0]) + " " + (c[1] >= 0 ? "+" : "") + c[1].toFixed(2) + "</span>";
      }).join("、") + "（正數推向這一類，負數往外推）";
    }
    var input = el.querySelector(".rc-search");
    function addFromInput() { var f = input.value.trim().toLowerCase().replace(/\s+/g, "_"); if (f in index && chosen.indexOf(f) < 0) { chosen.push(f); input.value = ""; update(); } }
    el.querySelector(".rc-add").addEventListener("click", addFromInput);
    input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") addFromInput(); });
    el.querySelector(".rc-clear").addEventListener("click", function () { chosen = []; update(); });
    update();
  }
  document.querySelectorAll(".recipe-classifier").forEach(mount);
})();
