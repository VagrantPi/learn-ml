"""Lesson 0005：一次切分靠不住，改用交叉驗證。

執行：.venv/bin/python exercises/0005_cv.py
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.model_selection import KFold, StratifiedKFold, cross_val_score, train_test_split

PART = "A"  # 任務 2 改成 "B"，挑戰改成 "C"

data = load_diabetes()
X_all, y = data.data, data.target
names = list(data.feature_names)


def single_split_r2(feature, seed):
    X = X_all[:, [names.index(feature)]]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.33, random_state=seed)
    return LinearRegression().fit(X_tr, y_tr).score(X_te, y_te)


if PART == "A":
    # Lesson 0002 用 random_state=42 時，s5 贏 bmi。換 20 種切法再比一次。
    print("random_state   bmi     s5    誰贏")
    wins = 0
    for seed in range(20):
        b, s = single_split_r2("bmi", seed), single_split_r2("s5", seed)
        wins += s > b
        print(f"{seed:12d}  {b:.3f}  {s:.3f}   {'s5' if s > b else 'bmi'}")
    print(f"\n20 種切法裡，s5 贏了 {wins} 次")

elif PART == "B":
    # 5 折交叉驗證：每一筆資料都輪到當一次測試集
    cv = KFold(n_splits=5, shuffle=True, random_state=42)
    print("特徵    5 折各自的 R²                         平均    標準差")
    for f in names:
        scores = cross_val_score(LinearRegression(), X_all[:, [names.index(f)]], y, cv=cv)
        print(f"{f:5s}  {np.array2string(scores, precision=3):38s}  {scores.mean():.3f}  {scores.std():.3f}")
    scores = cross_val_score(LinearRegression(), X_all, y, cv=cv)
    print(f"全部   {np.array2string(scores, precision=3):38s}  {scores.mean():.3f}  {scores.std():.3f}")

elif PART == "C":
    # 分類也能交叉驗證，而且可以指定要算哪個指標
    DATA = Path.home() / "WS/ai/ML-For-Beginners/2-Regression/data/US-pumpkins.csv"
    cols = ["City Name", "Package", "Variety", "Origin", "Item Size"]
    df = pd.read_csv(DATA)[cols + ["Color"]].dropna()
    df = df[df["Color"].isin(["ORANGE", "WHITE"])]
    Xp, yp = pd.get_dummies(df[cols]), (df["Color"] == "WHITE").astype(int)
    # 分層：每一折裡白南瓜的比例都跟整體差不多
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    for metric in ["accuracy", "precision", "recall"]:
        scores = cross_val_score(LogisticRegression(max_iter=1000), Xp, yp, cv=cv, scoring=metric)
        print(f"{metric:9s}  {np.array2string(scores, precision=3)}  平均 {scores.mean():.3f}")
