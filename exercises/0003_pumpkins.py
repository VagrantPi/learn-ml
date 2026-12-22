"""Lesson 0003：用邏輯迴歸判斷南瓜是不是白色的。

執行：.venv/bin/python exercises/0003_pumpkins.py
資料：ML-For-Beginners 第 2 章的美國南瓜價格資料（只留 ORANGE / WHITE 兩種顏色）
"""
from pathlib import Path

import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

DATA = Path.home() / "WS/ai/ML-For-Beginners/2-Regression/data/US-pumpkins.csv"
FEATURES = ["City Name", "Package", "Variety", "Origin", "Item Size"]
THRESHOLD = 0.5  # 任務 3 會改這裡

df = pd.read_csv(DATA)
df = df[FEATURES + ["Color"]].dropna()
df = df[df["Color"].isin(["ORANGE", "WHITE"])]

# 特徵都是文字（城市、品種…），用 one-hot 編碼轉成 0/1 欄位
X = pd.get_dummies(df[FEATURES])
y = (df["Color"] == "WHITE").astype(int)  # 白南瓜 = 1（正類）、橘南瓜 = 0
print(f"資料筆數 {len(df)}，one-hot 之後特徵數 {X.shape[1]}，白南瓜比例 {y.mean():.1%}")

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42)

model = LogisticRegression(max_iter=1000).fit(X_train, y_train)

# 基準線：永遠猜「最多的那一類」（橘色）的懶惰模型
baseline = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)

print(f"\n懶惰模型（永遠猜橘色）測試準確率：{baseline.score(X_test, y_test):.3f}")
print(f"邏輯迴歸 訓練準確率：{model.score(X_train, y_train):.3f}")
print(f"邏輯迴歸 測試準確率：{model.score(X_test, y_test):.3f}")

# 模型其實輸出的是「是白南瓜的機率」
proba = model.predict_proba(X_test)[:, 1]
print("\n前 8 筆測試資料：")
print("  機率(白)  實際")
for p, actual in zip(proba[:8], y_test.values[:8]):
    print(f"  {p:7.3f}   {'白' if actual else '橘'}")

# 用自己的門檻把機率轉成類別
pred = (proba >= THRESHOLD).astype(int)
acc = (pred == y_test.values).mean()
print(f"\n門檻 {THRESHOLD}：判成白南瓜 {pred.sum()} 顆（實際白南瓜 {y_test.sum()} 顆），準確率 {acc:.3f}")
