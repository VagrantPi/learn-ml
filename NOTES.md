# Notes

## 使用者偏好
- 全程使用繁體中文；專有名詞第一次出現時附英文（例如「過度擬合（overfitting）」），方便對照英文文件
- Python 熟，程式碼範例可以直接用 Python / Scikit-learn，不必解釋語法
- 數學忘光：先給直覺和互動圖，公式只在必要時出現，且要逐項解釋符號
- 每週 5 小時以上，可以一週上好幾堂課
- 已經在用 LLM API，舉例時盡量連結到 LLM / RAG 的實際情境
- 引用連結優先指向繁體中文版（ML-For-Beginners 用 `translations/zh-TW/` 路徑），英文原版只當次要連結

## 環境
- 課程 repo：`~/WS/ai/ML-For-Beginners`（sparse clone，只有 en 與 zh-* 翻譯）
- 另有 `~/WS/ai/openai-cookbook`，教 embedding / RAG 時可以拿裡面的 notebook 當實作素材

## 工作筆記
- 0001 選「訓練 vs 測試、過度擬合」當第一堂：它是 mission 裡「看懂評估數字」和「判斷 RAG 評估可不可信」的地基
- 共用元件：`assets/course.css`（樣式）、`assets/quiz.js`（測驗）、`assets/fit-sim.js`（多項式擬合模擬器，之後教偏差/變異、正規化時可重用）
- 0002 線性迴歸：開頭放上一堂的間隔複習題（使用者隔約一個月才上第二堂，沒回報第一堂測驗分數）。練習用本機 `.venv`（Python 3.14、scikit-learn 1.10），程式在 `exercises/`，用 `random_state=42` 讓答案可對照
- 共用元件新增 `assets/line-fit.js`（手動調斜率/截距、顯示誤差、MSE、R²、平均基準線、最佳解）
- 術語表做成 `reference/glossary.html`（0010 建立，涵蓋 0001–0010 全部術語）。之後新課程沿用其中譯名，新術語要補進去
- ML-For-Beginners 每課有課前/課後各 3 題（`quiz-app/src/assets/translations/en.json`，id 依課程順序，1.4 = id 7/8），沒有中文版。品質偏淺、干擾選項常是湊數的，所以每堂課改寫對應的那兩組：翻成繁中、干擾選項換成合理的、選項長度一致，並註明改編出處

## 課程規劃（2026-12-22 定；使用者要求逐堂完成、每堂 commit）
對應 mission 四項成功標準：①LLM vs ML 判斷 ②評估數字 ③embedding/向量/分群 ④Scikit-learn 端到端
- 0003 邏輯迴歸：從機率到分類（ML4B 2.4，quiz 15/16）→ ②④，新元件 `assets/threshold.js`
- 0004 混淆矩陣、精確率、召回率（ML4B 2.4 後半，quiz 改編 16 + 自編）→ ②，重用 threshold.js 加混淆矩陣
- 0005 交叉驗證：一次切分靠不住（sklearn CV 文件）→ ②，回收 0002 s5/bmi 排名浮動的伏筆
- 0006 端到端專案：料理分類（ML4B 4.1–4.3，quiz 19/20、21/22）→ ④
- 0007 向量與距離：K-Means 分群（ML4B 5.1–5.2，quiz 27/28、29/30）→ ③，新元件 `assets/kmeans.js`
- 0008 Embedding 與向量搜尋（openai-cookbook；本機用 TF-IDF 當替身，不需 API key）→ ③，新元件 `assets/vector-search.js`
- 0009 評估檢索：recall@k、precision@k，以及評估集也會過度擬合 → ②③
- 0010 LLM 還是傳統 ML？＋總複習＋術語表 `reference/glossary.html` → ①
每堂開頭放間隔複習（混合前幾堂），練習程式放 `exercises/`，資料直接讀 `~/WS/ai/ML-For-Beginners`。
- 0003–0010 已依規劃完成（2026-12-22，一次做完）。使用者還沒回報任何一堂的測驗分數，所以 learning-records 只有 0001；拿到回饋後再寫記錄、決定補強或開新方向
- 新共用元件：`threshold.js`（門檻／混淆矩陣）、`split-variance.js`（單次切分 vs 交叉驗證）、`recipe-classifier.js` + `cuisine-model.js`（瀏覽器跑料理分類模型，`exercises/export_cuisine_model.py` 產生）、`kmeans.js`、`vector-search.js`（餘弦 vs 歐氏）、`rank-metrics.js`（recall@k/precision@k）
- `exercises/course_search.py`：繁中教材 TF-IDF 搜尋，0008–0010 共用。0009 評估集 20 題（開發 12、保留 8）寫在 `0009_eval.py`
- 0010 任務 3 請使用者自己拿 LLM 分類 20 段教材，回報準確率可跟 0.588 比較
