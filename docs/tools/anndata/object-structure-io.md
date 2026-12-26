# 对象结构与读写

AnnData 可以理解为一个“矩阵 + 两张表 + 若干结果仓库”。如果把单细胞项目看成数据库，AnnData 就是最常用的数据表结构。

## 从一个问题决定打开哪一层

用[三细胞例子](../scanpy/setup-anndata)中的 `toy`。先把 `toy.obs["group"] = ["A", "A", "B"]` 这三个标签写进去，再回答“第一组的基因 C 总共检出了多少计数”。

```python
toy.obs["group"] = ["A", "A", "B"]
which = toy.obs["group"] == "A"
print(which.tolist())                # [True, True, False]
part = toy[which, ["C"]].copy()
print(part.shape, part.X.sum())      # (2, 1) 210
print(part.obs_names.tolist())       # ['c1', 'c2']
```

第一步查的是细胞属性。第二步用三个真假值在行轴保留两个细胞；逗号后面的列表只留基因 C。第三步才把 70 和 140 相加。这里字母 A 既可以是一个组名，也可以是一个基因名，两个名字并不会自动关联。

把 `which` 取反会剩 c3。相同的 C 列只剩 20。两个子集再相加等于原列 230，用这个守恒关系检查有没有漏行或重复取行。

## 核心字段

<div class="check-grid">
  <article>
    <strong>X</strong>
    <span>主表达矩阵。常见形状是细胞 × 基因。注意它可能是原始计数、归一化值、对数转换值或标准化值。</span>
  </article>
  <article>
    <strong>obs</strong>
    <span>细胞元数据。sample_id、batch、percent_mito、leiden 和 cell_type 都常放在这里。</span>
  </article>
  <article>
    <strong>var</strong>
    <span>基因元数据。gene_ids、highly_variable、mean、dispersion 和 mt 标记常放在这里。</span>
  </article>
  <article>
    <strong>layers</strong>
    <span>同一批细胞 × 基因的备用矩阵。适合保存计数矩阵、归一化矩阵或插补矩阵。</span>
  </article>
  <article>
    <strong>obsm</strong>
    <span>细胞级多维结果。PCA、UMAP、t-SNE 和空间坐标通常在这里。</span>
  </article>
  <article>
    <strong>obsp</strong>
    <span>细胞之间的成对关系，行列同时对齐细胞。例如 Scanpy 的距离矩阵和加权邻接矩阵。</span>
  </article>
  <article>
    <strong>varm</strong>
    <span>按基因对齐的多维结果，例如保留在完整特征轴上的主成分载荷。</span>
  </article>
  <article>
    <strong>uns</strong>
    <span>非结构化结果。邻居图的参数与键名、标志基因排序和绘图颜色经常在这里。</span>
  </article>
</div>

## 最小读写代码

```python
import scanpy as sc

adata = sc.read_10x_mtx("data/raw/sample_01/filtered_feature_bc_matrix")
adata.var_names_make_unique()

adata.layers["counts"] = adata.X.copy()
adata.obs["sample_id"] = "sample_01"

adata.write_h5ad("data/processed/sample_01_raw_counts.h5ad")
adata = sc.read_h5ad("data/processed/sample_01_raw_counts.h5ad")
```

## 切片与复制

下面使用[实战 P1](/practice/raw-matrix-to-report) 已计算质控指标与高变基因的对象，不能直接接在上方的读取步骤之后。

```python
adata = sc.read_h5ad("data/processed/processed_scanpy.h5ad")
filtered = adata[adata.obs["pct_counts_mt"] < 10, adata.var["highly_variable"]].copy()
```

AnnData 支持类似 pandas/numpy 的切片。实践中推荐在过滤后显式 `.copy()`，避免 view/copy 语义导致后续赋值出现警告或难以追踪。

## raw 和 layers 怎么选

<div class="doc-callout warning">
  <strong>raw 不是万能保险箱</strong>
  <p><code>adata.raw</code> 适合保存一个用于绘图或标志基因展示的快照，但不如 <code>layers</code> 灵活。需要长期追踪计数矩阵、归一化矩阵和标准化矩阵时，优先用 layers 并写清楚命名规则。</p>
</div>

## 和 Seurat 互转

Python 与 R 生态互转常用 `.h5ad`、`.h5seurat`、`.h5` 或 loom 等格式。真实项目中要特别检查：

1. 细胞条形码是否一致。
2. 基因符号和基因 ID 是否丢失。
3. 原始计数是否仍然存在。
4. 细胞群/细胞类型元数据是否保留。
5. UMAP/PCA 坐标是否被正确映射。

## 切片实验：为什么删了基因还能画出来？

假设三列依次是 A、B、C，先备份再只保留 A、C。行切片会同步筛选细胞，列切片对 `layers` 和 `raw` 的作用却不一样。先猜下面三个形状，再执行这段独立示例。[AnnData 的 raw 约定](https://anndata.scverse.org/en/stable/generated/anndata.AnnData.raw.html)

```python
import anndata as ad
import numpy as np

toy = ad.AnnData(np.array([[3, 0, 2], [1, 5, 0]], dtype=float))
toy.var_names = ["A", "B", "C"]
toy.layers["counts"] = toy.X.copy()
toy.X = np.log1p(toy.X)
toy.raw = toy.copy()
sub = toy[[1], ["A", "C"]].copy()
print(sub.shape, sub.layers["counts"].shape, sub.raw.shape)
print(sub.raw[:, "B"].X)
```

结果是 `(1, 2), (1, 2), (1, 3)`。B 在第二个细胞的原计数是 5，快照里却是 `log(6) ≈ 1.792`。这次只为展示切片而取对数，没有做文库归一化。由此可见，**能找到 B 和能找回 B 的原始计数是两件事**。若后续要按样本汇总全基因计数，要在截列前保留完整对象；把子集的 `counts` 改个名字并不能补回 B。

## 自检问题

::: details 1. `adata.obs` 和 `adata.var` 分别对应矩阵的哪个维度？
分别是细胞和基因，均与主矩阵相应轴对齐。
:::

::: details 2. 为什么 scvi-tools 这类模型通常需要原始计数？
模型的计数分布是为未经过对数转换的观测设计的。
:::

::: details 3. `obsm["X_umap"]` 和 `uns["rank_genes_groups"]` 分别是什么类型的结果？
前者通常为细胞坐标数组，后者是含排名和统计量的结构化结果。
:::

::: details 4. 什么时候该用 `.copy()`？
准备独立修改切片时显式复制，避免误解视图与原对象的关系。
:::
