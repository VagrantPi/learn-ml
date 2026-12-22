"""Lesson 0010：標註資料要多少，傳統模型才夠用？

執行：.venv/bin/python exercises/0010_labels.py
任務：只看一段教材的文字，判斷它屬於 ML-For-Beginners 的哪一章（9 類）。
做法：TF-IDF 向量當特徵 + 邏輯迴歸（「向量 + 傳統分類器」的混合做法）。
"""
import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score, learning_curve
from sklearn.pipeline import make_pipeline

from course_search import load_chunks

PART = "A"  # 任務 2 改成 "B"

chunks = load_chunks()
texts = [c[2] for c in chunks]
labels = np.array([c[0].split("/")[0] for c in chunks])  # 例如 "2-Regression"
# pipeline：向量化也在交叉驗證的每一折裡重新 fit，避免資料外洩（Lesson 0006）
model = make_pipeline(TfidfVectorizer(analyzer="char", ngram_range=(2, 2)), LogisticRegression(max_iter=2000))
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

if PART == "A":
    print(f"{len(texts)} 段教材，{len(set(labels))} 章\n")
    base = cross_val_score(DummyClassifier(), texts, labels, cv=cv).mean()
    print(f"猜最多的那一章：準確率 {base:.3f}\n")
    print("標註了幾段來訓練   交叉驗證準確率")
    sizes, _, scores = learning_curve(model, texts, labels, cv=cv, shuffle=True, random_state=42,
                                      train_sizes=[18, 30, 60, 100, 159])
    for n, s in zip(sizes, scores):
        print(f"  {n:4d} 段          {s.mean():.3f} ± {s.std():.3f}")

elif PART == "B":
    # 錯誤分析：看模型錯在哪些段落（ML-For-Beginners 9.2〈錯誤分析〉教的就是這件事）
    pred = cross_val_predict(model, texts, labels, cv=cv)
    wrong = [(c, p) for c, p, y in zip(chunks, pred, labels) if p != y]
    print(f"答錯 {len(wrong)} 段。答錯最多的小標題：")
    heads = {}
    for c, _ in wrong:
        heads[c[1]] = heads.get(c[1], 0) + 1
    for h, n in sorted(heads.items(), key=lambda x: -x[1])[:5]:
        print(f"  {n:2d} 次  {h}")
    print("\n幾個例子（實際 → 預測）：")
    for c, p in wrong[:6]:
        print(f"  {c[0]} › {c[1][:20]}  →  {p}")
