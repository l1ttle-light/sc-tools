# 主成分分析与近邻图

主成分分析（PCA）在相互正交的单位方向上依次最大化投影方差。本例计算二维样本的第一主成分，并用主成分得分构建近邻图。先修知识：[向量投影](../statistics/geometry)、[样本方差](../statistics/variation)。

<script setup>
import Projection from '../.vitepress/theme/Projection.vue'
import GraphLesson from '../.vitepress/theme/GraphLesson.vue'
</script>

## 线性降维与近邻搜索

PCA 把许多相关基因压成少量互相正交的方向。近邻图则把坐标转成“谁和谁接近”的关系。第一步丢失低方差方向，第二步还丢失部分远距离关系。

| 文件内字段 | 形状（示例） | 内容 |
|---|---|---|
| `adata.layers["counts"]` | 2,638 × 13,656 | P1 过滤后保留的原始计数 |
| `adata.obsm["X_pca"]` | 2,638 × 50 | 由 1,826 个高变基因计算的细胞坐标 |
| `adata.obsp["distances"]` | 2,638 × 2,638 | 稀疏存储的近邻距离 |
| `adata.obsp["connectivities"]` | 2,638 × 2,638 | 邻接权重，非表达量 |

## 1. 不同投影方向的方差

将三个模拟点 (1,2)、(2,4)、(3,6) 分别减去均值向量 (2,4)。在水平轴上的投影为 −1、0、1，样本方差为 (1+0+1)/2 = 1；在竖直轴上的投影为 −2、0、2，样本方差为 (4+0+4)/2 = 4。

<Projection />

沿垂直于样本所在直线的方向投影，三个投影值均为 0，样本方差为 0。沿直线方向投影，相邻投影值的间距为 √5，样本方差为 5。

### 协方差矩阵的计算

把图上的横轴、纵轴分别当作基因甲、乙。刚才按列减去均值 (2, 4)，得到三行 (−1, −2)、(0, 0)、(1, 2)。中心化没有改变点之间的差向量。

样本协方差为 `S = XᵀX / (3 − 1)`。把各列的平方和及交叉乘积除以 2：

| | 基因甲 | 基因乙 |
|---|---:|---:|
| 基因甲 | (1+0+1)/2 = 1 | (2+0+2)/2 = 2 |
| 基因乙 | (2+0+2)/2 = 2 | (4+0+4)/2 = 4 |

## 2. 最大方差方向的求解

把方向暂时写成 v=(a,b)。三个点逐行与它做点积，得到 −a−2b、0、a+2b。沿任意方向，三个读数的均值仍然为 0。把平方和除以 2，读数的样本方差就是：

```math spread
\frac{(-a-2b)^2+(a+2b)^2}{2}=(a+2b)^2
```

若 a、b 同时加倍，投影方向不变，但投影方差变为原来的四倍。为消除向量长度的影响，约束 a²+b² = 1。证明最大方差为 5，只需证明任意单位方向的投影方差都不超过 5，且存在取等号的方向。将 5 写为 5(a²+b²)，展开并合并同类项：

```math pcmax
\begin{aligned}&5(a^2+b^2)-(a+2b)^2\\&=5a^2+5b^2-a^2-4ab-4b^2\\&=4a^2-4ab+b^2\\&=(2a-b)^2\end{aligned}
```

平方不可能小于零，故投影方差最多是 5。恰好达到 5 的条件是 2a=b。代回 a²+b²=1 得 5a²=1。取正方向，a=1/√5，b=2/√5。若同时取负，只是把读数整体反号。

## 3. 主成分与特征向量的关系

对刚才的协方差矩阵 S 乘方向列 (1,2)，第一项为 1×1+2×2=5，第二项为 2×1+4×2=10。结果仍沿原来的方向，仅长度变成 5 倍。这就是“特征向量”和“特征值 5”的含义。

```math eigen
S\begin{pmatrix}1\\2\end{pmatrix}=\begin{pmatrix}5\\10\end{pmatrix}=5\begin{pmatrix}1\\2\end{pmatrix}
```

换成与它垂直的 (−2,1)，两项都是 0。两个方向的方差分别是 5 和 0，故第一轴解释 5/(5+0)=100%。这来自两个特征恰好成比例，不是所有数据都能一维还原。

把例子推广到很多列。令 X 是减过列均值的矩阵，向量 v 是单位方向。所有投影是 Xv，平方和为 (Xv)ᵀ(Xv)。把括号拆开，除以 n−1，中间恰好出现样本协方差矩阵 S=XᵀX/(n−1)。

```math rayleigh
\operatorname{Var}(Xv)=v^\top S v
```

实对称矩阵 S 有一组互相垂直的单位特征向量。沿这些方向把 v 拆成若干分量 cᵢ。方向之间点积为 0，展开[式 (4)](#eq-rayleigh)后交叉项都消失，只剩下各方向方差乘以分量平方：

```math weighted
v^\top Sv=\sum_i c_i^2\lambda_i,\qquad\sum_i c_i^2=1
```

右侧是加权平均，不会大于最大的特征值。把全部权重放在该方向就能取到上界。第二个方向要求与第一轴垂直，不能再用它，于是在剩余方向里找最大值。若最大特征值相同，最优轴可以不唯一。实际计算可用[奇异值分解](../statistics/geometry#eq-svd)避开直接构造巨大的 S。

## 4. 数据预处理对主成分方向的影响

原两列的标准差是 1 和 2。若先把两列分别除以标准差，中心化的三行变成 (−1,−1)、(0,0)、(1,1)，现在方向是 (1,1)/√2。变的是特征单位。实际解释时把方向里的基因权重称为载荷，把每个细胞沿此方向的坐标称为得分。载荷要对回用于计算的那批基因。

### P1 中的主成分分析结果

步骤 03 在高变基因副本上回归、缩放，再把结果暂存到 `obsm["scaled_hvg"]`。步骤 04 取出这个数组计算坐标，只把得分写入 `obsm["X_pca"]`。因此不能假设最终文件一定含有 `varm["PCs"]` 载荷。若要解释每一轴，需回到步骤 03 的同一输入，保留特征顺序并保存分解对象。切勿用全部基因的顺序解释 1,826 行载荷。

[主成分统计原理综述](https://doi.org/10.1098/rsta.2015.0202) · [Scanpy 主成分接口](https://scanpy.readthedocs.io/en/stable/generated/scanpy.pp.pca.html)

## 5. 近邻排序与图构建

为了让每条边都能核对，改用六个模拟点。只看起点 C=(98,110)。目标 A=(31,62)，横向差 67，纵向差 48。平方相加得到 4489+2304=6793，开方约为 82.4。到 B=(78,25) 的距离为 √(400+7225)≈87.3。到 D=(224,101) 则是 √(126²+9²)≈126.3。

<GraphLesson />

从 C 出发，k=2 只选 A、B，改成 3 时 D 也进来。再把起点换到 A，保持 k=1：A 最近的是 B，而 C 最近的是 A。这说明“C 把 A 当邻居”不保证“A 也把 C 当邻居”。

把每个细胞依次当起点，先得到有方向的名单；若保留距离，C 到 A 的单元格存约 82.4。若只存排名前 k 个，没入选的格子在稀疏表中可能显示 0，那不是说两点距离为 0。下节的[图权重](./umap-leiden)会把这些局部关系合并。

实际建图通常为每个点搜索邻居，再依据局部距离尺度生成边权并合并双向关系。近邻数越大，越可能跨过小群之间的间隙。P1 计算 50 个主成分，但建图只用前 40 个。

```python
# 输入为 P1 的 processed_scanpy.h5ad
import scanpy as sc
import os
from pathlib import Path

root = Path(os.getenv("SC_OUTPUT", "."))
a = sc.read_h5ad(root / "data/processed/processed_scanpy.h5ad")
sc.pp.neighbors(a, use_rep="X_pca", n_pcs=40, n_neighbors=10,
                key_added="review", random_state=0)
print(a.obsp["review_connectivities"].shape)
```

按 [P1 记录](../practice/raw-matrix-to-report) 的 2,638 个保留细胞，此处应打印 `(2638, 2638)`。每个起点占一行，所有候选终点占对应的列，所以两个维度都等于细胞数，不是 40 或 10。独立命名图以保留原结果。比较两个邻居数时固定表示、距离和随机种子，观察稀有群及其标志是否稳定。

[Scanpy 近邻图接口](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.pp.neighbors.html) · [下一步：UMAP 与 Leiden](./umap-leiden)

## 主成分数量对近邻集合的影响 {#neighbor-overlap}

用 P1 保存的同一组主成分坐标，分别截取前 20 和 40 维。每行按欧氏距离取 10 个非自身邻居。这里单独做精确近邻审计，**没有直接使用** Scanpy 对称化后的加权图，所以不应拿它的每行非零数作分母。

两份近邻名单的 Jaccard 相似度是交集大小除以并集大小。若两边各有 10 人，共同的只有 3 人，得分是 3/17，约为 0.176。它衡量的是局部成员稳定性，不是分类准确率。

```python
import numpy as np
import pandas as pd
from sklearn.neighbors import NearestNeighbors

# a 为上一节读入的 P1 最终对象；不传查询矩阵以排除自身
def nearest(d, k):
    model = NearestNeighbors(n_neighbors=k, metric="euclidean")
    return model.fit(a.obsm["X_pca"][:, :d]).kneighbors(return_distance=False)

left, right = nearest(20, 10), nearest(40, 10)
j = np.array([len(set(i) & set(k)) / len(set(i) | set(k))
              for i, k in zip(left, right)])
labels = a.obs["leiden"].to_numpy()
print(np.quantile(j, [0.1, 0.5, 0.9]))
print(pd.Series(j).groupby(labels).mean())
for k in [5, 10, 30]:
    same = (labels[nearest(40, k)] == labels[:, None]).mean(axis=1)
    print(k, pd.Series(same).groupby(labels).mean())
```

本次复算的 2,638 个细胞中，重合率的第 10、50、90 百分位分别为 0.053、0.176、0.333。中位数对应 10 个邻居中仅 3 个相同。再固定 40 维，比较不同 k 下的同群邻居比例：

| 原始群 | 平均重合率 | k = 5 | k = 10 | k = 30 |
|---|---:|---:|---:|---:|
| 0，大群对照 | 0.122 | 98.0% | 97.8% | 97.3% |
| 3，细胞毒性信号 | 0.185 | 73.3% | 68.5% | 59.3% |
| 5，标签待复核 | 0.268 | 88.9% | 85.4% | 75.1% |
| 7，只有 13 个细胞 | 0.972 | 95.4% | 89.2% | 36.9% |

选择第 0 群和第 7 群是为了比较最大群和最小群，另两群与[注释案例](/methods/annotation)一致。第 0 群换了一批邻居，邻居却多半仍是原来那一类。第 7 群恰好相反：名单非常稳定，但 k = 30 时，每个细胞最多只有 12 名同群邻居，理论上限只有 40%。36.9% 不能直接解释为这个群“不可靠”。

原标签也来自这批表达数据，不能把同群比例当成独立验证。更强的检查需要不同供体或独立参考。
