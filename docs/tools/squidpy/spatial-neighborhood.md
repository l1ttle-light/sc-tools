# 空间邻域与图分析

Squidpy 的基本工作流是：读取空间 AnnData，确认坐标字段，构建空间图，然后计算邻域富集或空间自相关。

## 读取空间数据

```python
import scanpy as sc
import squidpy as sq

adata = sq.datasets.visium_hne_adata_crop()
```

这里使用小鼠脑组织切片的子区域，基因符号区分大小写，`cluster` 是已提供的点位注释。参见 [P5 的实测对照](/practice/spatial)。

真实项目中，10x Visium 数据通常可以通过 Scanpy/Squidpy 读入，并把空间坐标存入 `adata.obsm["spatial"]`。

## 构建空间邻接图

```python
sq.gr.spatial_neighbors(
    adata,
    coord_type="grid",
)
```

`coord_type` 要和平台匹配。Visium 点位接近网格结构；更接近单细胞坐标的平台可能用通用坐标。构图策略会影响后续富集分析和空间统计。

## 邻域富集

```python
sq.gr.nhood_enrichment(adata, cluster_key="cluster")
sq.pl.nhood_enrichment(adata, cluster_key="cluster")
```

这个结果回答的是：某些细胞群配对是否比随机置换更常相邻。它不是直接证明配体-受体通讯，但能提供空间邻近证据。

## 空间自相关

```python
sq.gr.spatial_autocorr(
    adata,
    mode="moran",
    genes=["Mbp", "Snap25", "Gad1"],
)
```

Moran's I 可用于判断基因表达是否有空间聚集模式。实践中应结合组织切片、点位/细胞类型组成和测序深度检查。

<div class="doc-callout warning">
  <strong>空间分辨率决定解释边界</strong>
  <p>Visium 点位往往包含多个细胞，不能简单把一个点位等同于一个细胞。单细胞分辨率平台也会有捕获效率、分割和坐标误差。</p>
</div>

## 常见输出

<div class="check-grid">
  <article>
    <strong>空间邻接矩阵</strong>
    <span>通常保存在 obsp/uns 中，用于后续邻域和空间统计。</span>
  </article>
  <article>
    <strong>邻域富集</strong>
    <span>细胞群配对的空间相邻富集结果。</span>
  </article>
  <article>
    <strong>空间变异基因</strong>
    <span>具有空间自相关的基因或通路。</span>
  </article>
  <article>
    <strong>空间图</strong>
    <span>把细胞群、基因表达和组织学图像放回组织坐标。</span>
  </article>
</div>

## 先读邻接矩阵，再读富集图

```python
import numpy as np

w = adata.obsp["spatial_connectivities"].tocsr(copy=True)
w.setdiag(0)
w.eliminate_zeros()
degree = np.diff(w.indptr)
print(np.unique(degree, return_counts=True))
print("isolated:", (degree == 0).sum(), "asymmetric entries:", (w != w.T).nnz)
i = int(np.argmax(degree))
print(adata.obs_names[i], adata.obs_names[w[i:i+1].indices])
```

对六边形网格的一圈邻域，组织边缘和缺损附近的点位常少于六个邻居。把低度数点画回切片：若沿边缘分布，可能是几何边界；若在组织中间形成一条缝，应排查裁剪和坐标。若两个独立切片的原点都在左上角，混在一起按坐标寻邻还会引入跨切片的假边。

### 同一个基因，为什么 Moran 指数不能直接对照？

二值邻接下，一个有六个邻居的点贡献六条单位权边；按行归一化后每条边权重约 1/6，一个只有两位邻居的点则每条占 1/2。比较 [Squidpy 的 transformation 参数](https://squidpy.scverse.org/en/stable/api/squidpy.gr.spatial_autocorr.html) 和 [P5 的构图方案](/practice/spatial) 时，应逐项对齐点位、表达层、边、权重和置换方法。只对齐基因名远远不够。

## 自检问题

::: details 1. `adata.obsm["spatial"]` 里的坐标代表点位还是单细胞？
由平台和分割决定，传统 Visium 通常是点位，成像分割数据可为细胞中心。
:::

::: details 2. 空间图的邻居定义是否适合你的平台？
网格用阵列拓扑，自由坐标检查单位、密度与半径；不同切片分开建图。
:::

::: details 3. 邻域富集能否单独证明细胞间通讯？
不能。邻近可能来自共享组织区域，尚缺分子和功能证据。
:::

::: details 4. 空间自相关高的基因是否可能由组织区域组成驱动？
可以。某类细胞区域性富集可使其标志呈现空间相关。
:::
