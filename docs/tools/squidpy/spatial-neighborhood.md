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

## 有向邻接计数与比例的分母

假设切片上有三个点 A、B、C，只连 A 和 B、B 和 C，不计自身。写成矩阵时第一行是 (0,1,0)，第二行是 (1,0,1)，第三行是 (0,1,0)。行和为 1、2、1。数非零格子会得到四个，因为每条无向边存了两次。

给 A、C 标上甲类，B 标上乙类。从甲类出发有两个相邻位置都指向乙，比例为 2/2。若把 C 改成乙类，从甲出发仍是 1/1；从乙出发却只有 B 指向 A，一个位置，分母是 B 的两条和 C 的一条，比例为 1/3。

上面算的是有向位置占比。下面的函数比较观察到的邻接计数与重排标签后的背景，返回的标准化富集值不是这个百分比。换统计量之前，先回答“谁是起点，什么算一条边”。

把刚才的邻接表写成数组，只改变标签，不重新建图：

```python
import numpy as np

w = np.array([[0,1,0], [1,0,1], [0,1,0]])
for tags in (["甲","乙","甲"], ["甲","乙","乙"]):
    mask = np.array(tags) == "乙"
    totals = w[mask].sum()
    toward_a = w[mask][:, ~mask].sum()
    print(int(toward_a), int(totals))
# 2 2
# 1 3
```

第一次选中 B 这一行，指向甲的 A、C 两列都是 1。第二次选中 B、C 两行，只保留甲的 A 列时只剩 B 到 A 那个 1。分母来自入选行的全部邻接位置，并不是入选行数。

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

## 邻接矩阵与富集图的对应关系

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

### Moran 指数的可比条件

二值邻接下，一个有六个邻居的点贡献六条单位权边；按行归一化后每条边权重约 1/6，一个只有两位邻居的点则每条占 1/2。比较 [Squidpy 的 transformation 参数](https://squidpy.scverse.org/en/stable/api/squidpy.gr.spatial_autocorr.html) 和 [P5 的构图方案](/practice/spatial) 时，应逐项对齐点位、表达层、边、权重和置换方法。只对齐基因名远远不够。

## 知识要点

::: details 1. 空间坐标与观测单位
由平台和分割决定，传统 Visium 通常是点位，成像分割数据可为细胞中心。
:::

::: details 2. 测量平台与邻域定义
网格用阵列拓扑，自由坐标检查单位、密度与半径；不同切片分开建图。
:::

::: details 3. 邻域富集的证据范围
邻近可能来自共享组织区域，尚缺分子和功能证据。
:::

::: details 4. 组织区域组成与空间自相关
某类细胞区域性富集可使其标志呈现空间相关。
:::
