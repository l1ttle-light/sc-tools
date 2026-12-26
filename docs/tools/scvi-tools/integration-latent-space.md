# 整合与潜空间

这一页给出 scvi-tools 最常见的一条路径：从 AnnData 中读取原始计数和批次信息，训练 SCVI 模型，导出潜在表示，再回到 Scanpy 做邻居图、UMAP 和聚类。

## 数据准备

```python
import scanpy as sc
import scvi

import os
from pathlib import Path

root = Path(os.getenv("SC_OUTPUT", "."))
adata = sc.read_h5ad(root / "data/interim/02_qc_filtered.h5ad")
import numpy as np
from scipy import sparse

if "counts" not in adata.layers:
    raise ValueError("缺少 counts，请回查质控前后对象")
x = adata.layers["counts"]
v = x.data if sparse.issparse(x) else np.asarray(x)
if not (np.isfinite(v).all() and (v >= 0).all() and (v == np.floor(v)).all()):
    raise ValueError("本例需要非负整数 UMI 计数")
```

scvi-tools 通常希望输入原始计数，而不是已经对数归一化或标准化的矩阵。因此建议在 Scanpy QC 阶段就把计数矩阵存入 `adata.layers["counts"]`。

上述检查只排除明显的错误，不能证明矩阵来源正确。把对数值四舍五入也可能通过检查。应回查生成脚本，确认列是基因、行是细胞，中间未做缩放或截取负值。

## 注册 AnnData

以下是多批次教学分支，需要有真实的 `batch` 和 `sample_id`。P1 只有一个样本，不能展示批次校正；想先验证模型能否训练，可单独注册 `scvi.model.SCVI.setup_anndata(adata, layer="counts")`，作图时删去不存在的分组列。多供体对照见 [P3](/practice/integration)。

```python
import pandas as pd

print(pd.crosstab(adata.obs["sample_id"], adata.obs["batch"]))
scvi.model.SCVI.setup_anndata(
    adata,
    layer="counts",
    batch_key="batch",
)
```

`setup_anndata()` 不是训练模型，而是告诉 scvi-tools：表达矩阵在哪里，批次字段在哪里，哪些 obs 字段是协变量。这里写错，后面的模型解释都会偏。

## 训练模型并导出潜空间

```python
scvi.settings.seed = 42
model = scvi.model.SCVI(adata, n_latent=30)
model.train(max_epochs=100)

adata.obsm["X_scVI"] = model.get_latent_representation()
```

### 计数矩阵与潜在表示的维度

设对象一共有 n 个细胞、g 个基因。注册前后的计数层都是 n×g。`n_latent=30` 只改变模型对每个细胞输出多少个数，并不删除基因。`model.train` 让模型根据观测调整参数；`get_latent_representation` 才提取表示。下面核对同一行的两种用途：

```python
print(adata.layers["counts"].shape)
print(adata.obsm["X_scVI"].shape)
print(adata.obsm["X_scVI"][0, :3])
assert adata.obsm["X_scVI"].shape == (adata.n_obs, 30)
```

用 P1 页面记录的筛选结果，前两行形状应为 `(2638, 13656)` 和 `(2638, 30)`。第一维不变，因为没有再筛选细胞。第二维从全基因集合换成了创建模型时指定的 30 个坐标；若前者是 1,826，先排查是否误读了只保留高变基因的副本。

最后打印的三个值是坐标，不是前三个基因表达，也不宜跨独立训练逐维比较。要研究这些坐标怎样受批次条件影响，先看[两基因解码实验](/algorithms/scvi/)。

## Scanpy 近邻图、降维与聚类

```python
sc.pp.neighbors(adata, use_rep="X_scVI")
sc.tl.umap(adata)
sc.tl.leiden(adata, key_added="leiden_scvi")
sc.pl.umap(adata, color=["batch", "sample_id", "leiden_scvi"])
```

<div class="doc-callout important">
  <strong>整合不是把差异都抹平</strong>
  <p>好的整合应该减少技术批次驱动的分离，同时保留真实生物条件、细胞类型和细胞状态差异。整合后必须检查批次混合和标志基因保留情况。</p>
</div>

## 常见误差与诊断

<div class="check-grid">
  <article>
    <strong>输入矩阵不对</strong>
    <span>把对数归一化矩阵当计数输入，会破坏模型假设。优先使用计数层。</span>
  </article>
  <article>
    <strong>batch_key 过粗或过细</strong>
    <span>batch_key 指定需要建模的批次变量。将目标生物学条件设为批次可能削弱真实条件效应。</span>
  </article>
  <article>
    <strong>只看 UMAP</strong>
    <span>整合质量需根据批次混合、标志基因表达、样本组成与细胞状态保留情况综合判断。</span>
  </article>
  <article>
    <strong>缺少随机种子和版本</strong>
    <span>深度模型受版本、GPU 和随机性影响更明显，报告要记录 scvi-tools、PyTorch 和 CUDA 版本。</span>
  </article>
</div>

## 设计矩阵与效应可辨识性

看两个假想设计。每格是独立供体数，暂不考虑配对。若 A 批全是对照、B 批全是处理，就没有任何批次内的条件对比。即使模型能训练，互换“批次效应”和“处理效应”的解释也可能同样吻合观察。

| 设计 | A 批：对照 / 处理 | B 批：对照 / 处理 | 可以核查什么 |
| --- | --- | --- | --- |
| 完全混杂 | 4 / 0 | 0 / 4 | 只能描述两组联合差异 |
| 交叉设计 | 2 / 2 | 2 / 2 | 各批内条件方向是否相符，各条件内批次是否减弱 |

`batch_key` 指定需要建模的批次。若每个样本唯一对应一个批次，额外注册样本编号可能重复编码相同信息。选择协变量前，需检查其与研究条件的关联，避免将目标生物学差异作为批次效应校正。详见 [SCVI 数据注册和输出接口](https://docs.scvi-tools.org/en/stable/api/reference/scvi.model.SCVI.html)。

### 检查导出的坐标

```python
z = adata.obsm["X_scVI"]
assert z.shape == (adata.n_obs, 30) and np.isfinite(z).all()
print(pd.crosstab(adata.obs["leiden_scvi"], adata.obs["batch"]))
```

这里的 30 列没有一列对应某个基因。若一个小群只来自 B 批，先检查 A 批是否本来就缺少该类细胞，再查原始标志和质控。若需要比较处理前后的表达，回到分供体的计数，不要把潜在维度当表达量。

## 知识要点

::: details 1. scVI 的计数模型与原始计数
计数似然描述观测分子数，标准化后的负值或对数值不满足同一假设。
:::

::: details 2. batch_key 与 categorical_covariate_keys 的区别
前者指定主要批次类别，后者注册额外分类协变量；都应先检查与条件的混杂。
:::

::: details 3. 整合后的标志基因复核
批次混合良好也可能伴随过度校正，需复核细胞身份和生物差异。
:::

::: details 4. X_scVI 与 X_pca 在近邻图中的作用
两者都是构图用坐标，前者为模型潜在表示，后者来自线性投影。
:::
