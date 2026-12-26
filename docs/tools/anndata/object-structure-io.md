# 对象结构与读写

AnnData 将表达矩阵 `X`、细胞注释表 `obs`、基因注释表 `var` 和分析结果组织在同一对象中。细胞和基因索引决定各数据层的对应关系。

## 细胞筛选与基因计数汇总

用[三细胞例子](../scanpy/setup-anndata)中的 `toy`。先把 `toy.obs["group"] = ["A", "A", "B"]` 这三个标签写进去，再回答“第一组的基因 C 总共检出了多少计数”。

```python
import anndata as ad
import numpy as np

toy = ad.AnnData(np.array([[10,20,70], [20,40,140], [50,30,20]]))
toy.obs_names = ["c1","c2","c3"]
toy.var_names = ["A","B","C"]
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

## 最小读写示例

这段从独立的 10x 基因表达目录开始。先在项目根目录下准备 `data/raw/pbmc3k/filtered_feature_bc_matrix/`，确认里面有 `matrix.mtx.gz`、`features.tsv.gz` 和 `barcodes.tsv.gz`。如果是旧版未压缩的三件套，改用实际包含 `genes.tsv` 的目录。[实战 P1](/practice/raw-matrix-to-report) 默认直接读取公开的 PBMC3k 对象，不生成这个文件夹。

```python
import scanpy as sc

adata = sc.read_10x_mtx("data/raw/pbmc3k/filtered_feature_bc_matrix")
adata.var_names_make_unique()

adata.layers["counts"] = adata.X.copy()
adata.obs["sample_id"] = "sample_01"

from pathlib import Path
Path("data/processed").mkdir(parents=True, exist_ok=True)
adata.write_h5ad("data/processed/sample_01_raw_counts.h5ad")
adata = sc.read_h5ad("data/processed/sample_01_raw_counts.h5ad")
```

## 切片与复制

下面使用[实战 P1](/practice/raw-matrix-to-report) 已计算质控指标与高变基因的对象，不能直接接在上方的读取步骤之后。

```python
import os
from pathlib import Path
import scanpy as sc

root = Path(os.getenv("SC_OUTPUT", "."))
adata = sc.read_h5ad(root / "data/processed/processed_scanpy.h5ad")
filtered = adata[adata.obs["pct_counts_mt"] < 10, adata.var["highly_variable"]].copy()
```

AnnData 支持类似 pandas/numpy 的切片。实践中推荐在过滤后显式 `.copy()`，避免 view/copy 语义导致后续赋值出现警告或难以追踪。

## raw 与 layers 的适用范围

<div class="doc-callout warning">
  <strong>raw 的保存范围与 layers 的维度约束</strong>
  <p><code>adata.raw</code> 保存赋值时的表达矩阵和变量注释，不保证其中存放的是原始计数。<code>layers</code> 可保存多个与当前 <code>X</code> 维度一致的矩阵，应分别标明各矩阵的处理步骤。</p>
</div>

## AnnData 与 Seurat 的转换

Python 与 R 生态互转常用 `.h5ad`、`.h5seurat`、`.h5` 或 loom 等格式。真实项目中要特别检查：

1. 细胞条形码是否一致。
2. 基因符号和基因 ID 是否丢失。
3. 原始计数是否仍然存在。
4. 细胞群/细胞类型元数据是否保留。
5. UMAP/PCA 坐标是否被正确映射。

## 基因切片对 raw 数据的影响

假设三个基因列依次为 A、B、C。设置 `raw` 后，仅保留 A 和 C 两列。按细胞筛选时，`X`、`layers` 和 `raw` 的行同步变化；按基因筛选时，`X` 与 `layers` 的列同步变化，`raw` 仍保留原有基因。以下示例比较三者的维度。参见 [AnnData 的 raw 约定](https://anndata.scverse.org/en/stable/generated/anndata.AnnData.raw.html)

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

## 知识要点

::: details 1. obs 和 var 的索引方向
分别是细胞和基因，均与主矩阵相应轴对齐。
:::

::: details 2. 计数模型对输入数据的要求
模型的计数分布是为未经过对数转换的观测设计的。
:::

::: details 3. obsm 中的坐标与 uns 中的统计结果
前者通常为细胞坐标数组，后者是含排名和统计量的结构化结果。
:::

::: details 4. 切片复制的适用场景
准备独立修改切片时显式复制，避免误解视图与原对象的关系。
:::
