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
- GLOSSARY.md 還沒建立：等使用者能正確使用術語後再加入
- ML-For-Beginners 每課有課前/課後各 3 題（`quiz-app/src/assets/translations/en.json`，id 依課程順序，1.4 = id 7/8），沒有中文版。品質偏淺、干擾選項常是湊數的，所以每堂課改寫對應的那兩組：翻成繁中、干擾選項換成合理的、選項長度一致，並註明改編出處
