# UMAP 与 Leiden：同一张图的两个去向

<div class="flow-strip"><span>表达特征</span><span>主成分坐标</span><span>加权近邻图</span><span>二维布局或群标签</span></div>

## UMAP：优化低维位置

原空间中距离相同的两对点，在稠密区和稀疏区未必同样接近。UMAP 利用每个点的局部距离尺度，把近邻关系表示为带权边。布局阶段使用低维距离计算另一组相似度，优化目标是让两种关系尽量一致。强连接产生吸引，负采样近似计算排斥。

`n_neighbors` 影响建图的观察尺度，`min_dist` 影响布局的紧凑程度。固定图，只改变后者，点群可变得更紧，但不代表出现新细胞类型。二维岛屿之间的方向、面积和远距离通常不适合作定量解释。

## Leiden：优化图的分区

Leiden 从图和初始分区出发，在局部移动节点以改善目标函数，再细化社区、聚合为更小的图，重复优化 <a id="cite-1-1" href="#ref-1">[1]</a>。以模块度为例，比较群内实际边权与给定节点度数下的期望边权。分辨率参数改变偏好的社区尺度；编号没有生物学先后顺序。

## 复核练习

沿用[上一页](./pca-knn)的对象和 `review` 图，分别改变布局和分区。第一段不修改聚类，第二段不需要重新计算 UMAP。

```python
for d in (0.1, 0.8):
    sc.tl.umap(a, neighbors_key="review", min_dist=d, random_state=0)
    a.obsm[f"X_umap_{d}"] = a.obsm["X_umap"].copy()
for r in (0.4, 1.0):
    sc.tl.leiden(a, neighbors_key="review", resolution=r,
                 key_added=f"group_{r}", random_state=0)
import pandas as pd
print(pd.crosstab(a.obs["group_0.4"], a.obs["group_1.0"]))
```

交叉表可显示粗群如何被细分。不能假定高分辨率分区必然严格嵌套。若新增小群只来自一位供体，检查样本特异性与技术因素，再检查是否有一致的标志组合。

## 参考文献

<span id="ref-1">[1]</span> Traag 等，[Leiden 原论文](https://www.nature.com/articles/s41598-019-41695-z)。 [↩](#cite-1-1)

<span id="ref-2">[2]</span> [UMAP 参数与图形示例](https://umap-learn.readthedocs.io/en/latest/parameters.html) · [P1 真实结果](/practice/raw-matrix-to-report)。
