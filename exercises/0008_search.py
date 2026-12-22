"""Lesson 0008：在 ML-For-Beginners 繁中教材上做向量搜尋（RAG 的「R」）。

執行：.venv/bin/python exercises/0008_search.py
"""
from course_search import Search

QUERY = "混淆矩陣怎麼看"   # 任務 2、3 換成別的問題
K = 5

s = Search()
print(f"索引了 {len(s.chunks)} 個段落；每個段落是一個 {s.matrix.shape[1]:,} 維的向量\n")

q = s.embed(QUERY)
print(f"問題「{QUERY}」→ 向量裡只有 {q.nnz} 維不是 0："
      f"{', '.join(s.vec.get_feature_names_out()[q.indices])}\n")

print(f"最相似的 {K} 段（分數 = 餘弦相似度）：")
for rank, (score, i) in enumerate(s.search(QUERY, K), 1):
    print(f"{rank}. {score:.3f}  {s.show(i)}")
