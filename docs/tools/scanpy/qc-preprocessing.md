# 质控与预处理

从[上一节读入的对象](./setup-anndata)开始。先确认 `adata.X` 是未取对数的计数，列名是人类基因符号。若是稳定编号，`MT-` 前缀不能识别线粒体基因；需先核对基因注释。只要这一列全为假，后面每个细胞的线粒体占比都可能显示为零。

## 计算 QC 指标

```python
adata.var["mt"] = adata.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(
    adata,
    qc_vars=["mt"],
    percent_top=None,
    log1p=False,
    inplace=True,
)
```

第一行产生与基因列同长的真假标签。函数按行计算总数和非零个数，再只取标签为真的列求和。`percent_top=None` 关闭高表达基因占比统计，`log1p=False` 表示这里不额外生成对数指标，`inplace=True` 把结果写回对象。以下只核对第一行，不需要把整张矩阵转成稠密表。

```python
import numpy as np

mt = adata.var["mt"].to_numpy()
assert mt.any(), "没有匹配到线粒体基因，请先检查基因名"
row = adata.X[0:1, :]
total = float(row.sum())
if total > 0:
    observed = [total, (row > 0).sum(), 100 * row[:, mt].sum() / total]
    keys = ["total_counts", "n_genes_by_counts", "pct_counts_mt"]
    np.testing.assert_allclose(observed, adata.obs[keys].iloc[0], rtol=1e-5)
    print(adata.obs[keys].iloc[0])
```

对照[五列手算](../../methods/qc)。下面前三项由本节得到，最后一项要等双细胞模型运行后才有，不能在这一步直接读取。

<div class="flow-strip">
  <span>n_genes_by_counts</span>
  <span>total_counts</span>
  <span>pct_counts_mt</span>
  <span>doublet_score</span>
</div>

<div class="doc-callout important">
  <strong>阈值应该从分布出发</strong>
  <p>官方教程会给出教学阈值，但真实项目中更稳的做法是按样本、组织和实验批次分别画小提琴图和散点图，再结合背景知识设定过滤逻辑。</p>
</div>

## 过滤低质量细胞和低表达基因

先看逻辑再切片。`min_genes=200` 保留恰好 200 个基因的细胞；`< 2500` 不保留恰好 2500 的细胞；`< 5` 不保留恰好 5% 的细胞。两个条件用 `&` 连接，必须同时满足。`min_cells=3` 换了方向，删的是在不足三个细胞里检出的**基因**。

```python
sc.pp.filter_cells(adata, min_genes=200)
sc.pp.filter_genes(adata, min_cells=3)

adata = adata[
    (adata.obs.n_genes_by_counts < 2500)
    & (adata.obs.pct_counts_mt < 5)
].copy()
```

`min_genes` 太低容易保留空液滴或破碎细胞；`max_genes` 太低可能误删真实的大细胞或高 RNA 含量细胞；线粒体比例高常提示细胞状态或质量问题，但在某些组织和处理条件下也可能有生物学含义。

## 双细胞检测

Scanpy 官方教程示例中会使用 Scrublet 思路进行双细胞检测。实践上建议把双细胞分数作为证据之一，而不是唯一判决。

```python
sc.pp.scrublet(adata)  # 可选的独立教学示例，P1 使用 scDblFinder
```

<div class="doc-callout warning">
  <strong>不要把双细胞和低质量细胞混成一类</strong>
  <p>双细胞常表现为两个细胞类型的标志基因同时偏高；低质量细胞则常伴随低基因数、高线粒体比例或异常总计数。两者排查逻辑不同。</p>
</div>

## 归一化、log 转换和高变基因

先看[归一化的完整手算](../../methods/normalization)和[高变基因分箱](../../methods/features)。下面是同一个对象经历的四个阶段：

| 执行后 | `X` 存什么 | 哪一项可以检查 |
| --- | --- | --- |
| `copy` | 当前保留列的原始计数 | 计数副本与主矩阵数值相同 |
| `normalize_total` | 统一总数的相对表达 | 非空行加到 10000 |
| `log1p` | 对数归一化值 | 零仍为零，行和不必相等 |
| `highly_variable_genes` | 仍是上一行的值 | `var` 新增选择标记，没有自动截列 |

```python
adata.layers["counts"] = adata.X.copy()

sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(
    adata,
    min_mean=0.0125,
    max_mean=3,
    min_disp=0.5,
)
```

官方基础流程使用总计数归一化加 `log1p`，再选择高变基因。它适合入门和许多常规探索，但大队列、强批次、多样本整合时，可能要考虑更系统的归一化和整合策略。

## Scale 与回归

```python
adata.raw = adata.copy()
sc.pp.regress_out(adata, ["total_counts", "pct_counts_mt"])
sc.pp.scale(adata, max_value=10)
```

这里先备份对数归一化矩阵，供[标志基因排序](./clustering-annotation)使用。回归掉总计数或线粒体比例在教程中常见，但不应无脑使用。因为这些技术指标有时和真实细胞状态相关，过度回归可能擦掉生物信号。

## 同一个 5% 为什么不是同一个问题？

教学例：一个条形码有 100 个计数，其中 5 个来自线粒体；另一个有 10,000 个计数，其中 500 个来自线粒体。两者都是 5%，但少捕获 1 个线粒体分子、其他分子不变时，前者变成 4/99，后者是 499/9,999。按上面的严格小于号，两个原始条形码都会被排除。先标记再统计边界附近各样本的损失，比直接覆盖对象更容易发现异常。

### 高变基因到底读哪一层？

上文的默认 `seurat` 路线使用对数归一化值。以下是**替代对照**，放在回归、缩放之前执行，不覆盖默认选择。`seurat_v3` 读取原始计数，需要额外安装 `scikit-misc`。[参数与输入要求](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.pp.highly_variable_genes.html)

```python
first = set(adata.var_names[adata.var["highly_variable"]])
alt = sc.pp.highly_variable_genes(
    adata, layer="counts", flavor="seurat_v3",
    n_top_genes=len(first), inplace=False,
)
second = set(alt.index[alt["highly_variable"]])
print(len(first & second), len(first | second), sorted(first - second)[:8])
```

先让两套名单长度相近，再比较交集。若只在一套出现的基因主要来自某个样本，下一步查样本内均值和检出率，再决定是否分批选基因。两套名单不同并不能说明其中一套错了。

## 自检问题

::: details 1. 为什么 QC 阈值最好按样本分别检查？
不同样本的测序深度、组织和制备质量不同；整体门槛可能选择性删除某个样本。
:::

::: details 2. `normalize_total` 和 `log1p` 分别解决什么问题？
前者调整每个细胞的总计数尺度，后者计算 log(1+x) 以压缩动态范围。
:::

::: details 3. 高变基因选择影响后续哪些步骤？
影响参与降维的特征，从而影响邻居、聚类与布局。
:::

::: details 4. 为什么线粒体比例不能简单等同于“坏细胞比例”？
线粒体比例受组织代谢需求及胞质 RNA 保留量共同影响。
:::
