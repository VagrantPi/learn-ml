"""Lesson 0009：用一組標好答案的問題，評估 Lesson 0008 的檢索。

執行：.venv/bin/python exercises/0009_eval.py
"""
from sklearn.feature_extraction.text import TfidfVectorizer

from course_search import Search

PART = "A"  # 任務 2 改成 "B"，任務 3 改成 "C"
K = 5

# ── 評估集：問題 → 真正相關的段落（章節, 小標題）。人工讀過教材標的 ──
DEV = [  # 開發集：調整檢索時可以反覆看
    ("混淆矩陣怎麼看", [("2-Regression/4-Logistic", "通過混淆矩陣更好地理解模型")]),
    ("什麼是過度擬合", [("1-Introduction/4-techniques-of-ML", "建立模型")]),
    ("K-Means 要分幾群怎麼決定", [("5-Clustering/2-K-Means", "介紹"), ("5-Clustering/2-K-Means", "Silhouette 評分")]),
    ("輪廓係數代表什麼", [("5-Clustering/2-K-Means", "Silhouette 評分")]),
    ("資料不平衡怎麼處理", [("4-Classification/1-Introduction", "練習 - 清理並平衡數據"), ("4-Classification/1-Introduction", "平衡數據集")]),
    ("邏輯迴歸和線性迴歸差在哪", [("2-Regression/4-Logistic", "關於邏輯回歸")]),
    ("怎麼把訓練好的模型存成檔案", [("3-Web-App/1-Web-App", "練習 - 將模型進行“pickle”處理")]),
    ("隨機森林是什麼", [("4-Classification/3-Classifiers-2", "集成分類器")]),
    ("AI 寒冬發生在什麼時候", [("1-Introduction/2-history-of-ML", "1974年 - 1980年：「人工智慧寒冬」")]),
    ("情感分析怎麼做", [("6-NLP/3-Translation-Sentiment", "情感分析"), ("6-NLP/3-Translation-Sentiment", "練習 - 情感句子")]),
    ("ROC 曲線怎麼看", [("2-Regression/4-Logistic", "視覺化此模型的 ROC 曲線")]),
    ("怎麼找出模型在哪些資料上錯最多", [("9-Real-World/2-Debugging-ML-Models", "錯誤分析")]),
]
HOLDOUT = [  # 保留集：調整完才看一次
    ("K 最近鄰分類器怎麼運作", [("4-Classification/3-Classifiers-2", "K 最近鄰分類器")]),
    ("機器學習和深度學習有什麼不同", [("1-Introduction/1-intro-to-ML", "AI、ML、深度學習")]),
    ("時間序列的季節性是什麼", [("7-TimeSeries/1-Introduction", "時間序列數據的特徵需考慮")]),
    ("貝爾曼方程式在做什麼", [("8-Reinforcement/1-QLearning", "Q 學習的核心：貝爾曼方程式")]),
    ("機器學習的公平性問題", [("1-Introduction/3-fairness", "公平性")]),
    ("怎麼安裝 Scikit-learn", [("2-Regression/1-Tools", "安裝與設定"), ("2-Regression/1-Tools", "使用 Scikit-learn 順利啟動")]),
    ("南瓜價格和日期有相關嗎", [("2-Regression/3-Linear", "相關性"), ("2-Regression/3-Linear", "尋找相關性")]),
    ("多項式迴歸什麼時候用", [("2-Regression/3-Linear", "多項式迴歸")]),
]

# 任務 2：看了開發集的失敗案例之後，加的「同義詞表」
SYNONYMS = {"輪廓係數": "Silhouette 評分", "迴歸": "回歸", "分幾群": "群集數量", "存成檔案": "pickle 處理", "不平衡": "平衡數據"}


def rewrite(q):
    for a, b in SYNONYMS.items():
        q = q.replace(a, b)
    return q


s = Search()
key = [(c[0], c[1]) for c in s.chunks]


def evaluate(evalset, search, k=K, verbose=False):
    recalls, precisions = [], []
    for query, relevant in evalset:
        rel = {key.index(r) for r in relevant}  # 標註對應到段落編號
        got = [i for _, i in search(query, k)]
        hits = len(rel & set(got))
        recalls.append(hits / len(rel))          # 相關的段落，撈回了幾成
        precisions.append(hits / k)              # 撈回的 k 段，幾成相關
        if verbose:
            ranks = [got.index(i) + 1 for i in rel if i in got]
            print(f"  {'✓' if hits == len(rel) else '△' if hits else '✗'} {query:18s} 相關 {len(rel)} 段，"
                  f"撈到 {hits} 段" + (f"（第 {', '.join(map(str, sorted(ranks)))} 名）" if ranks else ""))
    n = len(evalset)
    return sum(recalls) / n, sum(precisions) / n


def char_ngram(lo, hi):
    """換一種向量化方式，重建索引"""
    vec = TfidfVectorizer(analyzer="char", ngram_range=(lo, hi))
    m = vec.fit_transform(c[2] for c in s.chunks)
    def search(q, k):
        scores = (m @ vec.transform([q]).T).toarray().ravel()
        return [(scores[i], i) for i in scores.argsort()[::-1][:k]]
    return search


baseline = s.search
synonyms = lambda q, k: s.search(rewrite(q), k)
configs = {"字元 2-gram（0008 的版本）": baseline,
           "字元 1～2-gram": char_ngram(1, 2),
           "字元 2-gram + 同義詞表": synonyms}

if PART == "A":
    print(f"開發集逐題結果（k = {K}）：")
    r, p = evaluate(DEV, baseline, verbose=True)
    print(f"\nrecall@{K} = {r:.3f}　precision@{K} = {p:.3f}")

elif PART == "B":
    print(f"開發集，比較三種設定（k = {K}）：")
    for name, fn in configs.items():
        r, p = evaluate(DEV, fn)
        print(f"  {name:24s} recall@{K} {r:.3f}   precision@{K} {p:.3f}")
    print("\n不同 k（字元 2-gram）：")
    for k in [1, 3, 5, 10]:
        r, p = evaluate(DEV, baseline, k)
        print(f"  k = {k:2d}   recall {r:.3f}   precision {p:.3f}")

elif PART == "C":
    print("保留集：之前從沒看過的 8 題")
    for name, fn in configs.items():
        r, p = evaluate(HOLDOUT, fn)
        print(f"  {name:24s} recall@{K} {r:.3f}   precision@{K} {p:.3f}")
    print("\n同義詞表在保留集逐題：")
    evaluate(HOLDOUT, synonyms, verbose=True)
