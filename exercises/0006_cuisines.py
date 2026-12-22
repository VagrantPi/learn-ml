"""Lesson 0006：端到端專案，用食材猜料理。

執行：.venv/bin/python exercises/0006_cuisines.py
資料：ML-For-Beginners 第 4 章的亞洲料理食譜（每道菜 = 一列，每種食材 = 一欄 0/1）

流程就是 Lesson 0001 速查表的那 7 步，這次全部自己走一遍。
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split

DATA = Path.home() / "WS/ai/ML-For-Beginners/4-Classification/data/cuisines.csv"
MY_RECIPE = ["soy_sauce", "sake", "fish", "rice"]  # 任務 3 換成你自己的食譜

# ── 1. 看資料 ─────────────────────────────────────────────
df = pd.read_csv(DATA).drop(columns=["Unnamed: 0"])
X, y = df.drop(columns=["cuisine"]), df["cuisine"]
print(f"[1] {len(df)} 道菜、{X.shape[1]} 種食材，每道菜平均用 {X.sum(axis=1).mean():.1f} 種")
print("    各料理筆數：", y.value_counts().to_dict())

# ── 2. 先切出測試集，放到最後才碰 ─────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y)
print(f"[2] 訓練 {len(X_train)} 筆、測試 {len(X_test)} 筆（stratify：兩邊各料理比例相同）")

# ── 3. 候選模型，只在訓練資料上用交叉驗證比較 ──────────────
candidates = {
    "猜最多的那一類": DummyClassifier(strategy="most_frequent"),
    "邏輯迴歸": LogisticRegression(max_iter=2000),
    "邏輯迴歸（平衡權重）": LogisticRegression(max_iter=2000, class_weight="balanced"),
    "隨機森林": RandomForestClassifier(n_estimators=200, random_state=42),
}
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
print("[3] 5 折交叉驗證（只用訓練資料）")
print("    模型                  準確率          macro 召回率")
for name, model in candidates.items():
    s = cross_validate(model, X_train, y_train, cv=cv, scoring=["accuracy", "recall_macro"])
    acc, rec = s["test_accuracy"], s["test_recall_macro"]
    print(f"    {name:12s}\t{acc.mean():.3f} ± {acc.std():.3f}   {rec.mean():.3f} ± {rec.std():.3f}")

# ── 4. 選定模型，用全部訓練資料重新訓練 ────────────────────
CHOSEN = "邏輯迴歸（平衡權重）"  # 任務 2 想想為什麼選它
model = candidates[CHOSEN].fit(X_train, y_train)

# ── 5. 最後一步：測試集只看這一次 ──────────────────────────
pred = model.predict(X_test)
print(f"\n[5] 選定「{CHOSEN}」，測試集結果：")
print(classification_report(y_test, pred, digits=3))
labels = list(model.classes_)
cm = pd.DataFrame(confusion_matrix(y_test, pred, labels=labels),
                  index=[f"實際 {c}" for c in labels], columns=labels)
print("混淆矩陣（列＝實際，欄＝預測）：")
print(cm.to_string())

# ── 6. 用模型預測新資料 ───────────────────────────────────
unknown = [i for i in MY_RECIPE if i not in X.columns]
if unknown:
    print(f"\n[6] 這些食材不在資料裡，會被忽略：{unknown}")
recipe = pd.DataFrame([np.isin(X.columns, MY_RECIPE).astype(int)], columns=X.columns)
proba = model.predict_proba(recipe)[0]
print(f"\n[6] 你的食譜 {MY_RECIPE}：")
for i in np.argsort(proba)[::-1][:3]:
    print(f"    {labels[i]:9s} {proba[i]:.1%}")
