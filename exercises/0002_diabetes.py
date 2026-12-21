"""Lesson 0002 練習：你的第一個線性迴歸模型

執行方式（在 ml-learning 資料夾裡）：
    .venv/bin/python exercises/0002_diabetes.py

資料：Scikit-learn 內建的糖尿病資料集，442 位病人、10 個特徵。
目標 y：一年後的病情惡化程度（一個數字，越大越嚴重）。
來源：https://scikit-learn.org/stable/datasets/toy_dataset.html#diabetes-dataset
"""

import matplotlib.pyplot as plt
from sklearn import datasets
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

plt.rcParams["font.family"] = ["Heiti TC", "Arial Unicode MS", "sans-serif"]  # 讓圖上的中文正常顯示（macOS）

# 10 個特徵的欄位名稱（都已經被縮放過，所以數值很小、看起來怪怪的，這是正常的）
FEATURES = ["age", "sex", "bmi", "bp", "s1", "s2", "s3", "s4", "s5", "s6"]

# ---- 任務 2：把這裡改成別的欄位名稱，比較 R² ----
FEATURE = "bmi"

X_all, y = datasets.load_diabetes(return_X_y=True)
col = FEATURES.index(FEATURE)
X = X_all[:, [col]]  # 只取一個特徵，保持 2D 形狀 (442, 1)

# 保留 1/3 當測試集，random_state 固定讓每次切法一樣，方便跟老師對答案
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42)

model = LinearRegression().fit(X_train, y_train)

# 模型學到的就是這兩個數字：y = 斜率 × x + 截距
print(f"特徵：{FEATURE}")
print(f"斜率 coef_      = {model.coef_[0]:.1f}")
print(f"截距 intercept_ = {model.intercept_:.1f}")
print()

for name, Xs, ys in [("訓練集", X_train, y_train), ("測試集", X_test, y_test)]:
    pred = model.predict(Xs)
    print(f"{name}  MSE = {mean_squared_error(ys, pred):8.1f}   R² = {r2_score(ys, pred):.3f}")

# 畫圖：測試資料的點 + 模型的直線
order = X_test[:, 0].argsort()
plt.scatter(X_test, y_test, s=14, color="#2f5fd0", label="測試資料")
plt.plot(X_test[order], model.predict(X_test)[order], color="#c0287a", linewidth=3, label="模型")
plt.xlabel(f"{FEATURE}（已縮放）")
plt.ylabel("一年後病情惡化程度")
plt.legend()
plt.savefig(f"exercises/0002_{FEATURE}.png", dpi=120, bbox_inches="tight")
print(f"\n圖存到 exercises/0002_{FEATURE}.png")
