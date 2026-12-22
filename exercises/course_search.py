"""共用：把 ML-For-Beginners 繁中教材切成段落，建一個本機的向量搜尋引擎。

Lesson 0008、0009 都用這個模組。
向量化用 TF-IDF（字元 2-gram），不需要 API key。它是「比對字面」的向量，
跟 OpenAI 等 embedding 模型「比對意思」的向量不同，但搜尋流程完全一樣：
    文件 → 向量 → 問題 → 向量 → 餘弦相似度 → 取前 k 名
"""
import re
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

ROOT = Path.home() / "WS/ai/ML-For-Beginners/translations/zh-TW"


def load_chunks(min_len=200):
    """每個 README 依「## 」標題切段，回傳 [(章節, 標題, 內文), ...]"""
    chunks = []
    for f in sorted(ROOT.glob("[1-9]-*/*/README.md")):
        text = f.read_text(encoding="utf-8")
        title = next((l[2:].strip() for l in text.splitlines() if l.startswith("# ")), f.parent.name)
        for part in re.split(r"\n(?=## )", text):
            head = part.strip().splitlines()[0]
            head = head[3:].strip() if head.startswith("## ") else title
            if head.startswith("["):  # 「## [課前測驗](...)」這種標題，改用整課的標題
                head = title
            body = re.sub(r"\[?!\[[^\]]*\]\([^)]*\)\]?(\([^)]*\))?", "", part)  # 去掉圖片
            if len(body) >= min_len:
                chunks.append((str(f.parent.relative_to(ROOT)), head, body))
    return chunks


class Search:
    def __init__(self):
        self.chunks = load_chunks()
        # 中文沒有空格分詞，用「每兩個字」當一個詞
        self.vec = TfidfVectorizer(analyzer="char", ngram_range=(2, 2))
        self.matrix = self.vec.fit_transform(c[2] for c in self.chunks)  # 每段一列，每列長度已正規化為 1

    def embed(self, text):
        return self.vec.transform([text])

    def search(self, query, k=5):
        """回傳 [(分數, 段落編號), ...]。向量長度都是 1，所以內積就是餘弦相似度。"""
        scores = (self.matrix @ self.embed(query).T).toarray().ravel()
        top = np.argsort(scores)[::-1][:k]
        return [(float(scores[i]), int(i)) for i in top]

    def show(self, i, width=48):
        chapter, head, body = self.chunks[i]
        text = body.split("\n", 1)[-1]
        text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)    # [文字](網址) → 文字
        text = re.sub(r"https?://\S+|<[^>]*>?|[#>*`|]", " ", text)   # 去掉網址、HTML、markdown 符號
        snippet = re.sub(r"\s+", " ", text).strip()[:width]
        return f"{chapter} › {head[:28]}\n          {snippet}…"
