# 機器學習基礎 Resources

## Knowledge

- [Microsoft: ML-For-Beginners（本機 `~/WS/ai/ML-For-Beginners`）](https://github.com/microsoft/ML-For-Beginners)
  12 週、26 堂課的 Scikit-learn 入門課程，有繁中翻譯（`translations/zh-TW/`）。Use for: 每堂課的主線教材與練習資料集。
- [Scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html)
  官方文件，每個演算法與評估工具的權威說明。Use for: API 用法、演算法行為的最終依據。
- [Scikit-learn: Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html)
  開頭就說明「用同一份資料訓練又測試」為什麼是錯的。Use for: 訓練/測試切分、交叉驗證、過度擬合。
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)
  Google 的免費速成課，圖解多、數學少。Use for: 過度擬合、分類評估指標（[accuracy / precision / recall](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)）、[embeddings](https://developers.google.com/machine-learning/crash-course/embeddings)。
- [StatQuest with Josh Starmer（YouTube）](https://www.youtube.com/@statquest)
  用圖像把統計與機器學習概念講到很直覺，適合「數學忘光」的起點。Use for: 任何需要重建數學直覺的主題。
- [OpenAI: Embeddings guide](https://platform.openai.com/docs/guides/embeddings)
  官方 embedding 說明。Use for: 把傳統機器學習的向量、相似度概念接到 LLM 應用。
- 本機 `~/WS/ai/openai-cookbook`
  Use for: embedding、分群、RAG 評估的實作 notebook。

- [Introduction to Information Retrieval, Ch. 8](https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-in-information-retrieval-1.html) — Stanford 免費線上教科書，檢索評估（precision/recall 用在排序結果）的源頭。0009 主要教材
- [Google · Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) — 實務經驗法則，第一條「沒有 ML 也能上線」。0010 引用
- [Google · ML Problem Framing](https://developers.google.com/machine-learning/problem-framing) — 先定義問題與成功指標，再選方法
- [OpenAI · Evals guide](https://platform.openai.com/docs/guides/evals) — 建評估資料集、模型評分
- [Lost in the Middle（arXiv 2307.03172）](https://arxiv.org/abs/2307.03172) — LLM 對長 context 中段資訊利用較差，說明 RAG 的 k 不是越大越好

## Wisdom (Communities)

- [r/learnmachinelearning](https://www.reddit.com/r/learnmachinelearning/)
  以初學者為主的大型社群。Use for: 卡關提問、學習路線建議。
- [Kaggle Discussions](https://www.kaggle.com/discussions)
  實戰導向，可以看別人怎麼處理真實資料。Use for: 完成課程後拿真實資料集練手、看高分解法。
- [scikit-learn GitHub Discussions](https://github.com/scikit-learn/scikit-learn/discussions)
  Use for: Scikit-learn 用法上的具體問題。

## Gaps

- 「LLM vs 傳統機器學習怎麼選」仍沒有單一權威來源。0010 是用 Rules of ML、Problem Framing、openai-cookbook 的混合做法範例，加上本課程的評估觀念拼出來的判斷框架；找到更好的一手資料再補
- 還缺繁體中文的社群（台灣的機器學習社群），之後補找
