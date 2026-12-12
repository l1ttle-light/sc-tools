# 主成分分析与近邻图

## 两个不同的压缩步骤

PCA 把许多相关基因压成少量互相正交的方向。近邻图则把坐标转成“谁和谁接近”的关系。第一步丢失低方差方向，第二步还丢失部分远距离关系。

| 文件内字段 | 形状（示例） | 内容 |
|---|---|---|
| `adata.layers["counts"]` | 2,638 × 13,656 | P1 过滤后保留的原始计数 |
| `adata.obsm["X_pca"]` | 2,638 × 50 | 由 1,826 个高变基因计算的细胞坐标 |
| `adata.obsp["distances"]` | 2,638 × 2,638 | 稀疏存储的近邻距离 |
| `adata.obsp["connectivities"]` | 2,638 × 2,638 | 邻接权重，非表达量 |

## 第一步：最大化投影方差

把中心化表达矩阵记为 X，寻找单位向量 v，让 `‖Xv‖²` 最大。若不限制长度，简单放大向量就能提高目标。后续方向还要与前面选出的方向正交。使用[奇异值分解](/statistics/geometry)可以直接求解，不必在基因空间显式构造巨大协方差矩阵。

载荷是基因对方向的贡献，得分是细胞沿方向的坐标。方向整体翻转符号不改变距离。主成分如果被线粒体、细胞周期或单个样本主导，应先判断它代表技术差异还是研究对象。

## 第二步：找近邻

示意坐标 A(0,0)、B(1,0)、C(0,2)、D(9,9)。按欧氏距离排除自身后，A 的两个最近邻是 B 和 C。D 即使远离其他点，也会被分配近邻，因此“图上有边”不是相互作用的证明。

实际建图通常为每个点搜索邻居，再依据局部距离尺度生成边权并合并双向关系。近邻数越大，越可能跨过小群之间的间隙。P1 计算 50 个主成分，但建图只用前 40 个。

```python
# 输入为 P1 的 processed_scanpy.h5ad
import scanpy as sc
a = sc.read_h5ad("data/processed/processed_scanpy.h5ad")
sc.pp.neighbors(a, use_rep="X_pca", n_pcs=40, n_neighbors=10,
                key_added="review", random_state=0)
print(a.obsp["review_connectivities"].shape)
```

独立命名图以保留原结果。比较两个邻居数时固定表示、距离和随机种子，观察稀有群及其标志是否稳定。

[Scanpy 近邻图接口](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.pp.neighbors.html) · [下一步：UMAP 与 Leiden](./umap-leiden)
