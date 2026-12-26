# 环境与 AnnData

Scanpy 使用 AnnData 存储单细胞表达数据及分析结果。读取数据后需核对矩阵维度、行列索引及各层的计数单位。

## 安装

官方推荐使用独立环境安装。项目分析中建议固定环境文件，至少记录 Python、Scanpy、AnnData、NumPy、SciPy、pandas、matplotlib 的版本。

```bash
conda create -n scverse python=3.11
conda activate scverse
pip install "scanpy[leiden]==1.11.2" scikit-image
```

## AnnData 模拟对象的构建

还没有数据目录也可以先运行这段。`import … as …` 给模块起短名，`np.array` 把三行数字组织成二维矩阵。这里有意把对象叫 `toy`，避免与下面的真实对象混用。

```python
import anndata as ad
import numpy as np

toy = ad.AnnData(np.array([[10, 20, 70], [20, 40, 140], [50, 30, 20]]))
toy.obs_names = ["c1", "c2", "c3"]
toy.var_names = ["A", "B", "C"]
toy.obs["total"] = toy.X.sum(axis=1)
print(toy["c2", "B"].X[0, 0])     # 40
print(toy.obs.loc["c2", "total"])  # 200
```

第一句输出先按名称截取一行一列，得到 1×1 的小对象，再用 `[0, 0]` 取唯一的数字。第二句输出从细胞表中取乙的总计数。若把 `total` 误放进 `var`，由于此处恰好三行三列，程序未必报错，但标签已经配错。接下来的质控阈值是给真实数据的，不要用来过滤这张三列表。

## 读取 10x 数据

这段从独立的 10x 基因表达目录开始。先在项目根目录下准备 `data/raw/pbmc3k/filtered_feature_bc_matrix/`，确认里面有 `matrix.mtx.gz`、`features.tsv.gz` 和 `barcodes.tsv.gz`。如果是旧版未压缩的三件套，改用实际包含 `genes.tsv` 的目录。[实战 P1](/practice/raw-matrix-to-report) 默认直接读取公开的 PBMC3k 对象，不生成这个文件夹。

```python
import scanpy as sc

adata = sc.read_10x_mtx(
    "data/raw/pbmc3k/filtered_feature_bc_matrix",
    var_names="gene_symbols",
    cache=True,
)
adata.var_names_make_unique()
```

`var_names_make_unique()` 很常见，因为不同基因 ID 可能映射到相同基因符号。真实项目里更建议同时保留基因 ID 和基因符号，避免后续标志基因对不上。

### P1 原始计数对象的读取

这是上面 `read_10x_mtx` 的替代入口，二选一。这里读步骤 01 的对象，因为下一页从头算质控。若直接读最终对象再做一次归一化，输入将不再是整数计数。

```python
import os
from pathlib import Path
import scanpy as sc

root = Path(os.getenv("SC_OUTPUT", "."))
adata = sc.read_h5ad(root / "data/interim/01_raw_counts.h5ad")
print(adata.shape)
print(adata.obs["sample_id"].unique().tolist())
```

P1 默认的 PBMC3k 数据对应 `(2700, 32738)` 与 `['pbmc3k']`。2,638 行对应步骤 02 的过滤结果。教程与 P1 的过滤和双细胞识别实现不同，复核实测结果时应按 [P1 文件顺序](../../practice/raw-matrix-to-report) 比较。

## AnnData 主要字段

<div class="flow-strip">
  <span>X：表达矩阵</span>
  <span>obs：细胞元数据</span>
  <span>var：基因元数据</span>
  <span>layers：备用矩阵</span>
  <span>obsm：低维坐标</span>
  <span>varm：基因层面的矩阵</span>
  <span>uns：非结构化结果</span>
  <span>raw：常用原始快照</span>
</div>

## 数据层与计数单位

<div class="check-grid">
  <article>
    <strong>adata.X 会被多次改写</strong>
    <span>归一化、对数转换、标准化往往直接作用在 X 上。重要中间结果最好存入 layers 或 raw。</span>
  </article>
  <article>
    <strong>obs 是细胞表</strong>
    <span>样本编号、批次、聚类、细胞类型、QC 指标都应该能在 obs 里找到。</span>
  </article>
  <article>
    <strong>var 是基因表</strong>
    <span>线粒体基因标记、高变基因标记、均值和离散度会写入 var。</span>
  </article>
  <article>
    <strong>uns 保存分析结果</strong>
    <span>PCA 方差、标志基因排名、绘图颜色等经常出现在 uns。</span>
  </article>
</div>

## 矩阵维度与总计数核对

在一个 10x 目录中，矩阵文件通常按基因 × 条形码存放，Scanpy 对象则是细胞 × 基因。不要仅凭“较大的那一维”猜方向：大队列里细胞数完全可能多于基因数。先对一行、一列和总数：

```python
import numpy as np

assert adata.obs_names.is_unique and adata.var_names.is_unique
print(adata.shape, adata.obs_names[:3], adata.var_names[:3])
print(adata.var.head(3))
print(adata.X[0, :].sum(), adata.X[:, 0].sum())
assert np.isclose(adata.X.sum(axis=0).sum(), adata.X.sum(axis=1).sum())
```

最后一行只检查内部求和一致性，转置后也会通过。更有用的外部核对是：条形码文件行数是否等于 `n_obs`；若只读基因表达，特征文件要先排除抗体标签再与 `n_vars` 比。合并样本时相同条形码可重复出现，应以“文库编号 + 原条形码”作索引，并把两部分保留成单独的列。

## 知识要点

::: details 1. 基因索引的唯一性
重复的基因符号会造成索引歧义，唯一化后仍应保留原始基因编号。
:::

::: details 2. obs 与 var 对应的维度
obs 按细胞排列，var 按基因排列。
:::

::: details 3. 原始计数层的保存时机
归一化前保留，便于计数模型、样本汇总和后续复核。
:::

::: details 4. 软件版本与结果复现
版本可能改变参数默认值、对象结构或计算后端。
:::
