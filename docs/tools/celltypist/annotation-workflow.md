# 自动注释流程

这一页给出 CellTypist 接入 Scanpy/AnnData 项目的常规流程。核心思路是：准备一个表达矩阵，选择合适参考模型，运行细胞级预测，再把预测结果写回 `adata.obs`。

## 安装与模型查看

```bash
pip install celltypist
```

```python
import celltypist

celltypist.models.download_models()
celltypist.models.models_description()
```

模型选择要和物种、组织、平台和研究问题匹配。不要用一个过宽泛或不相关的模型直接下最终结论。

## 输入 AnnData

```python
import scanpy as sc
import celltypist

import os
from pathlib import Path

root = Path(os.getenv("SC_OUTPUT", "."))
adata = sc.read_h5ad(root / "data/processed/processed_scanpy.h5ad")
```

P1 最终对象的 `X` 已按每个细胞 10,000 计数归一化并取 `log1p`，与此处输入一致。若 `adata.X` 已按基因标准化或仅保留高变基因，注释时应改用保留全部基因的对数归一化矩阵。

<div class="doc-callout warning">
  <strong>输入矩阵要检查清楚</strong>
  <p>如果 <code>adata.X</code> 已经标准化到均值 0 方差 1，或只剩高变基因，自动注释会更容易偏。保留全基因的对数归一化矩阵更稳。</p>
</div>

## 运行预测

```python
pred = celltypist.annotate(
    adata,
    model="Immune_All_Low.pkl",
    majority_voting=True,
)

annotated = pred.to_adata()
```

常见输出包括预测标签、置信度分数和多数投票标签。多数投票会结合邻域/聚类信息平滑细胞级预测，通常更适合展示。

## 写回现有对象

先做一个错位实验：若原表的细胞顺序为 c1、c2，预测表为 c2、c1，两张表都是两行，按行号拼接会交换标签。这里用细胞名称对齐，再检查没有缺失。

```python
result = pred.predicted_labels
assert adata.obs_names.is_unique and result.index.is_unique
assert result.index.is_unique and adata.obs_names.is_unique
assert set(result.index) == set(adata.obs_names)
result = result.reindex(adata.obs_names)
assert not result[["predicted_labels", "majority_voting"]].isna().any().any()
adata.obs["celltypist_label"] = result["predicted_labels"]
adata.obs["celltypist_majority"] = result["majority_voting"]
```

### 预测结果的索引对齐

原对象顺序为 c1、c2，预测结果却先给 c2 的 B 细胞标签，再给 c1 的 T 细胞标签。按位置复制会把两行贴反。下面用模拟标签复核上一步的重排，不需要下载模型：

```python
import pandas as pd
labels = pd.Series(["B", "T"], index=["c2", "c1"])
print(labels.reindex(["c1", "c2"]).tolist())  # ['T', 'B']
print(labels.reindex(["c1", "c3"]).isna().tolist())  # [False, True]
```

第二行 c3 没有预测，所以先检查名称唯一、集合一致，再按目标顺序排列，最后检查缺失。即使两个表的行数相同，这三个条件也不一定满足。

## 标志基因验证

```python
sc.pl.umap(adata, color=["leiden", "celltypist_majority"])
sc.tl.rank_genes_groups(adata, "leiden", method="wilcoxon")
```

<div class="check-grid">
  <article>
    <strong>一致细胞群</strong>
    <span>一个细胞群的 CellTypist 标签、标志基因和组织背景一致，可以作为强证据。</span>
  </article>
  <article>
    <strong>混合细胞群</strong>
    <span>一个细胞群内有多个强标签，要检查分辨率、双细胞、批次和细胞状态。</span>
  </article>
  <article>
    <strong>低置信度细胞</strong>
    <span>低分数不一定是错，可能是参考模型没有覆盖该状态或组织。</span>
  </article>
  <article>
    <strong>罕见细胞</strong>
    <span>罕见细胞更需要标志基因和文献支持，不能只靠自动注释。</span>
  </article>
</div>

## 多数投票前后的标签一致性

[多数投票](https://celltypist.readthedocs.io/en/latest/celltypist.annotate.html)把同一细分群内的逐细胞预测汇总，再赋回细胞。它不是第二个独立分类器。保留两列，按原预测标签统计改判的方向和比例。

```python
import pandas as pd

labels = pred.predicted_labels.reindex(adata.obs_names)
a, b = labels["predicted_labels"], labels["majority_voting"]
assert a.notna().all() and b.notna().all()
changed = a.astype(str) != b.astype(str)
print(pd.crosstab(a, b))
print(changed.groupby(a, observed=True).agg(["sum", "size", "mean"]))
print(pd.crosstab(adata.obs["leiden"], changed))
```

举例：1,000 个细胞里只改了 20 个，整体一致率有 98%。但若这 20 个刚好是某种稀有细胞的全部候选，该类就从投票结果里消失了。优先回看改判最集中的细分群，检查同一细胞内是否有成套的谱系标志，比较不同样本能否重复。没有外部真值时，把 98% 写成“一致率”，不要写成“准确率”。

## 知识要点

::: details 1. 参考模型的物种与组织适用性
核对模型说明的物种、参考组织与类型粒度；参考中缺失的状态不能凭高分确认。
:::

::: details 2. 输入矩阵的尺度与特征覆盖
检查生成步骤和数据层；应使用全基因、按每细胞一万计数归一化后取对数的输入。
:::

::: details 3. 多数投票与原始预测的差异
原始标签是逐细胞预测，多数投票借助细分群平滑标签，可能掩盖稀有状态。
:::

::: details 4. 人工复核的优先对象
低置信度、跨谱系混合、单一供体特有或与标志证据冲突的群优先复核。
:::
