"""產生 assets/cuisine-model.js：把 Lesson 0006 選定的模型（平衡權重邏輯迴歸）的係數輸出給網頁互動元件用。

執行：.venv/bin/python exercises/export_cuisine_model.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

DATA = Path.home() / "WS/ai/ML-For-Beginners/4-Classification/data/cuisines.csv"
df = pd.read_csv(DATA).drop(columns=["Unnamed: 0"])
X, y = df.drop(columns=["cuisine"]), df["cuisine"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)
model = LogisticRegression(max_iter=2000, class_weight="balanced").fit(X_train, y_train)

used = X_train.columns[X_train.sum() > 0]  # 訓練資料裡從沒出現的食材，係數一定是 0，不輸出
idx = [list(X.columns).index(c) for c in used]
out = {
    "classes": list(model.classes_),
    "features": list(used),
    "counts": [int(X_train[c].sum()) for c in used],
    "coef": [[round(float(v), 3) for v in row[idx]] for row in model.coef_],
    "intercept": [round(float(v), 3) for v in model.intercept_],
}
# 自我檢查：softmax(coef·x + b) 應該等於 predict_proba
x = X_test.iloc[:50]
z = x[used].values @ np.array(out["coef"]).T + np.array(out["intercept"])
p = np.exp(z - z.max(axis=1, keepdims=True)); p /= p.sum(axis=1, keepdims=True)
assert np.abs(p - model.predict_proba(x)).max() < 0.01
dest = Path(__file__).resolve().parent.parent / "assets/cuisine-model.js"
dest.write_text("// 由 exercises/export_cuisine_model.py 產生，請勿手改\nwindow.CUISINE_MODEL = "
                + json.dumps(out, separators=(",", ":")) + ";\n")
print(f"寫入 {dest}（{len(used)} 種食材 × {len(out['classes'])} 類）")
