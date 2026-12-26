# 降维、聚类与注释

Scanpy 的聚类流程可以理解成：先用 PCA 压缩主要变化，再在 PCA 空间构建邻居图，随后用 UMAP 展示局部结构，并用 Leiden 在图上找社区。

## PCA

```python
sc.tl.pca(adata, svd_solver="arpack")
sc.pl.pca_variance_ratio(adata, log=True)
```

先读 `adata.obsm["X_pca"].shape`。第一维仍是细胞，第二维变成主成分。取 `adata.obsm["X_pca"][0, :2]` 得到第一枚细胞的前两个投影坐标；它们不再对应前两个基因。回到[三点投影实验](/algorithms/pca-knn)看这两个数怎样产生。

`n_pcs` 太小可能丢掉细胞类型差异，太大可能引入噪声。

## 邻居图、UMAP 和 Leiden

```python
sc.pp.neighbors(adata, n_neighbors=10, n_pcs=40)
sc.tl.umap(adata)
sc.tl.leiden(adata, resolution=1.0)

sc.pl.umap(adata, color=["leiden"])
```

暂停看一次对象。`neighbors` 写下细胞间距离和连接，`umap` 为每一行新增两个显示坐标，`leiden` 为每一行新增一个分组标签。最后一行把分组标签当颜色画在已有坐标上，没有再计算一次聚类。

```python
n = adata.n_obs
assert adata.obsp["connectivities"].shape == (n, n)
assert adata.obsm["X_umap"].shape == (n, 2)
assert len(adata.obs["leiden"]) == n
print(adata.obs["leiden"].value_counts())
```

如果想看“不同聚类画在同一张图上”，只改分辨率并给结果不同的列名，不重新生成坐标。若想看“不同图上的同一批标签”，只改布局参数。参见[同图的两个去向](/algorithms/umap-leiden)。

<div class="check-grid">
  <article>
    <strong>n_neighbors</strong>
    <span>控制局部结构尺度。小值更强调细碎局部差异，大值更平滑。</span>
  </article>
  <article>
    <strong>n_pcs</strong>
    <span>决定邻居图使用多少 PCA 维度。需要结合方差解释和结果稳定性判断。</span>
  </article>
  <article>
    <strong>resolution</strong>
    <span>控制 Leiden 聚类颗粒度。它不是生物学真相，只是图社区划分参数。</span>
  </article>
  <article>
    <strong>random_state</strong>
    <span>UMAP 和部分算法受随机性影响。报告中应固定随机种子。</span>
  </article>
</div>

## 标志基因

本节接续[预处理](./qc-preprocessing)，`raw` 保存的是对数归一化快照。P1 脚本的最终对象则直接使用对数归一化的 `X`，不设置 `use_raw=True`。[函数说明](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.tl.rank_genes_groups.html)

```python
sc.tl.rank_genes_groups(adata, "leiden", method="wilcoxon", use_raw=True)
sc.pl.rank_genes_groups(adata, n_genes=25, sharey=False)
```

标志基因是注释细胞类型的证据，而不是直接答案。更可靠的注释通常来自多种证据：经典标志基因、差异基因、样本来源、已知组织结构、参考图谱和自动注释工具。

## 命名细胞类型

以下编号是语法示例，不是 P1 的注释结果。仅在人工复核后使用对应的映射表。

```python
cluster_to_cell_type = {
    "0": "CD4 T cells",
    "1": "CD14 monocytes",
    "2": "B cells",
}

adata.obs["cell_type"] = adata.obs["leiden"].map(cluster_to_cell_type)
sc.pl.umap(adata, color=["cell_type"])
```

<div class="doc-callout example">
  <strong>注释时要保留不确定性</strong>
  <p>如果一个细胞群同时表达多个谱系标志基因，先标成不确定或混合，比强行命名更诚实。后续可以回查双细胞、批次、细胞周期或亚群分辨率。</p>
</div>

## 群号变了，细胞真的分开了吗？

固定邻居图和随机种子，仅改变分辨率。先看每个旧群的去向，再看新群来自哪里。不要按编号直接匹配第 3 群和第 3 群。

```python
import pandas as pd

for res, key in [(0.5, "low"), (1.0, "high")]:
    sc.tl.leiden(adata, resolution=res, random_state=42, key_added=key)
tab = pd.crosstab(adata.obs["low"], adata.obs["high"])
print(tab)
print(tab.div(tab.sum(axis=1), axis=0).round(2))
print(tab.div(tab.sum(axis=0), axis=1).round(2))
```

假设旧群 A 的 100 个细胞有 90 个进入新群 X，按行是 90%；若 X 有 300 个细胞，按列 A 只占 30%。这说明 A 大多仍在一起，但 X 并不是 A 的简单改名。对于这种情况，回到全基因表达比较 X 内不同来源的细胞，并检查它们是否集中在同一文库。再读[邻居集合是否稳定](/algorithms/pca-knn#neighbor-overlap)，那里改变的是构图输入。

## 自检问题

::: details 1. PCA、邻居图、UMAP、Leiden 之间是什么关系？
PCA 提供坐标，邻居图保存局部关系，UMAP 与 Leiden 分别产生布局和分区。
:::

::: details 2. 为什么 UMAP 上看起来分开的点群不一定等于真实细胞类型？
二维布局会失真，批次和参数也可能形成分离。
:::

::: details 3. `resolution` 变大后细胞群变多，应该如何判断是否合理？
比较不同种子、分辨率、供体覆盖与标志组合，检查新群是否稳定。
:::

::: details 4. 标志基因注释为什么需要结合组织背景？
同一基因可在不同谱系或组织状态中表达，需结合正反证据。
:::
