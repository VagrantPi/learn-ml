"""Lesson 0007：把食譜當成向量，量距離、做分群。

執行：.venv/bin/python exercises/0007_kmeans.py
這次「不給」模型料理標籤，看 K-Means 自己能分出什麼。
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

DATA = Path.home() / "WS/ai/ML-For-Beginners/4-Classification/data/cuisines.csv"
PART = "A"   # 任務 2 改成 "B"，任務 3 改成 "C"
K = 5
MY_RECIPE = ["soy_sauce", "sake", "fish", "rice"]

df = pd.read_csv(DATA).drop(columns=["Unnamed: 0"])
cuisine = df.pop("cuisine")          # 把標籤拿掉，只留在旁邊對答案用
X = df.values                        # 每道菜 = 一個 383 維、只有 0 和 1 的向量
names = df.columns

if PART == "A":
    km = KMeans(n_clusters=K, n_init=10, random_state=42).fit(X)
    print(f"K={K}，每一群最具代表性的食材（中心向量裡最大的幾維）：")
    for c in range(K):
        top = names[np.argsort(km.cluster_centers_[c])[::-1][:6]]
        print(f"  群 {c}：{', '.join(top)}")
    print("\n分出來的群 vs 真正的料理（模型訓練時沒看過這一欄）：")
    print(pd.crosstab(km.labels_, cuisine, rownames=["群"], colnames=["料理"]).to_string())

elif PART == "B":
    print(" k   慣性(inertia)  輪廓係數(silhouette)")
    for k in range(2, 9):
        km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
        print(f"{k:2d}   {km.inertia_:12.0f}   {silhouette_score(X, km.labels_):.3f}")

elif PART == "C":
    me = np.isin(names, MY_RECIPE).astype(int)
    # 0/1 向量的歐氏距離平方 = 兩道菜「不一樣的食材」有幾種
    dist = np.sqrt(((X - me) ** 2).sum(axis=1))
    print(f"你的食譜：{MY_RECIPE}\n最接近的 5 道菜：")
    for i in np.argsort(dist)[:5]:
        print(f"  距離 {dist[i]:.2f}（差 {round(dist[i] ** 2)} 種食材）  {cuisine[i]:9s} {', '.join(names[X[i] == 1])}")
