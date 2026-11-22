// 共用測驗元件
// 用法：<div class="quiz" data-quiz="quiz1"></div>
//       <script>window.QUIZZES = { quiz1: [{ q: "題目", opts: ["A","B","C","D"], answer: 2, why: "解釋" }] }</script>
//       <script src="../assets/quiz.js"></script>
// 每題只能作答一次（逼自己先想清楚），作答後立刻顯示對錯與解釋。
(function () {
  function render(root, items) {
    var answered = 0, correct = 0;
    var score = document.createElement("p");
    score.className = "score";
    function updateScore() {
      score.textContent = answered < items.length
        ? "已作答 " + answered + " / " + items.length
        : "完成：答對 " + correct + " / " + items.length + (correct === items.length ? "，全對！" : "。答錯的題目，解釋看完後隔天再回來做一次。");
    }
    items.forEach(function (item, i) {
      var box = document.createElement("div");
      box.className = "q";
      var stem = document.createElement("p");
      stem.className = "stem";
      stem.textContent = (i + 1) + ". " + item.q;
      box.appendChild(stem);
      var opts = document.createElement("div");
      opts.className = "opts";
      var buttons = item.opts.map(function (text, j) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "opt";
        b.textContent = String.fromCharCode(65 + j) + ". " + text;
        b.addEventListener("click", function () {
          buttons.forEach(function (x) { x.disabled = true; });
          buttons[item.answer].classList.add("right");
          if (j !== item.answer) b.classList.add("wrong"); else correct++;
          answered++;
          box.classList.add("done");
          updateScore();
        });
        opts.appendChild(b);
        return b;
      });
      box.appendChild(opts);
      var why = document.createElement("p");
      why.className = "why";
      why.textContent = item.why;
      box.appendChild(why);
      root.appendChild(box);
    });
    updateScore();
    root.appendChild(score);
  }
  document.querySelectorAll(".quiz[data-quiz]").forEach(function (el) {
    var items = (window.QUIZZES || {})[el.dataset.quiz];
    if (items) render(el, items);
  });
})();
