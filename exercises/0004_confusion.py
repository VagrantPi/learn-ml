"""Lesson 0004：用混淆矩陣、精確率、召回率重新檢查南瓜分類器。

執行：.venv/bin/python exercises/0004_confusion.py
"""
from pathlib import Path

import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score
from sklearn.model_selection import train_test_split

DATA = Path.home() / "WS/ai/ML-For-Beginners/2-Regression/data/US-pumpkins.csv"
ALL = ["City Name", "Package", "Variety", "Origin", "Item Size"]
FEATURES = ALL       # 任務 3 改成 ["City Name"]
THRESHOLD = 0.5      # 任務 2 試試 0.2

df = pd.read_csv(DATA)
df = df[ALL + ["Color"]].dropna()
df = df[df["Color"].isin(["ORANGE", "WHITE"])]
X = pd.get_dummies(df[FEATURES])
y = (df["Color"] == "WHITE").astype(int)  # 白南瓜 = 正類

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42)
model = LogisticRegression(max_iter=1000).fit(X_train, y_train)
proba = model.predict_proba(X_test)[:, 1]
pred = (proba >= THRESHOLD).astype(int)

# Scikit-learn 的混淆矩陣：列是實際、欄是預測，順序是 [0, 1]
tn, fp, fn, tp = confusion_matrix(y_test, pred, labels=[0, 1]).ravel()
print(f"特徵：{FEATURES}　門檻：{THRESHOLD}\n")
print("               預測：橘   預測：白")
print(f"  實際：橘   {tn:7d}   {fp:7d}   ← FP：橘的被誤判成白")
print(f"  實際：白   {fn:7d}   {tp:7d}   ← FN：白的被漏掉")
print()
print(f"準確率 accuracy  = (TP+TN)/全部 = {(tp + tn) / len(y_test):.3f}")
print(f"精確率 precision = TP/(TP+FP)   = {precision_score(y_test, pred, zero_division=0):.3f}")
print(f"召回率 recall    = TP/(TP+FN)   = {recall_score(y_test, pred):.3f}")

print("\n不同門檻的取捨：")
print("  門檻  精確率  召回率  FP  FN")
for t in [0.1, 0.2, 0.3, 0.5, 0.7, 0.9]:
    p = (proba >= t).astype(int)
    _, f_p, f_n, _ = confusion_matrix(y_test, p, labels=[0, 1]).ravel()
    print(f"  {t:.1f}   {precision_score(y_test, p, zero_division=0):6.3f}  "
          f"{recall_score(y_test, p):6.3f}  {f_p:2d}  {f_n:2d}")
