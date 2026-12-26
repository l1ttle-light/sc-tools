# P1 · PBMC3k 质控、聚类与细胞注释

本例使用公开 PBMC3k 外周血单个核细胞数据，依次完成质量控制、图聚类和候选细胞类型注释。八个聚类是指定参数下的分群结果，不代表八种已验证的细胞类型。该数据不适用于多供体比较。

[脚本与运行环境](./) · [Scanpy 教学数据](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.datasets.pbmc3k.html)

## 输入数据类型

先看 `config/parameters.yaml`。默认输入是已识别细胞的计数，不含全部空液滴。步骤 01 写出 `data/interim/01_raw_counts.h5ad`，可用 `sc.read_h5ad` 打开。输出根目录由 `SC_OUTPUT` 指定，未设置时从项目根目录运行。流程固定为对数变换、Seurat 风格高变基因和 Leiden 聚类；近邻用的主成分数不能超过实际计算的个数。

| 来源 | 程序如何处理 |
|---|---|
| 默认 PBMC3k | 已识别细胞的原始计数，不再判别液滴 |
| 10x 过滤矩阵 | 样本表路径以 `filtered_feature_bc_matrix` 结尾，从细胞质控开始 |
| 10x 未过滤矩阵 | 路径以 `raw_feature_bc_matrix` 结尾，逐通道运行 EmptyDrops，记录所有条形码的判别结果 |

切换 10x 输入时设置 `dataset.source: tenx_mtx`。每行对应一个独立捕获通道，`sample_id` 在模板中须唯一，另保留真实供体映射。仅限相同物种、参考注释和带 MT- 前缀的人类基因符号。原始液滴分支的背景上限 100、FDR 0.01 是教学起点，不能泛化。本次实测为默认 PBMC3k，未使用未过滤液滴。Python 3.10、Scanpy 1.11.2、AnnData 0.11.4、scDblFinder 1.20.2。参见[液滴与细胞](../methods/qc)。

::: details 样本表与参数（直接来自配置文件）
<<< ../../config/samples.tsv

<<< ../../config/parameters.yaml
:::

## 运行与目录

```bash
bash scripts/run_pbmc_pipeline.sh
```

| 步骤 | 关键产物 |
|---|---|
| 00、01 · 输入和版本 | `logs/environment_versions.json`、`data/interim/01_raw_counts.h5ad` |
| 02 · 质控 | `01_qc_flagged.h5ad`、`02_qc_filtered.h5ad`、`results/tables/qc/cell_audit.tsv` |
| 03、04 · 归一化和建图 | `03_normalized_hvg.h5ad`、`04_clustered.h5ad` |
| 05 · 标志基因和候选类型 | `data/processed/processed_scanpy.h5ad`、`results/tables/markers/markers_leiden.tsv` |
| 06 · 汇总 | `results/reports/qc_report.html`、`results/reports/run_summary.json` |

报告引用相邻的 `results/figures/` 目录，转移时需保留整个 `results/`。最终对象的 `X` 是过滤后全基因的对数归一化矩阵，`layers["counts"]` 为相同维度的计数。回归和缩放仅用于主成分输入。

## 质控标准与过滤结果

![质控前后对比，虚线为教学阈值](/cases/qc_violin.png)

输入 2,700 个细胞、32,738 个基因。中位检测基因数 817，线粒体比例中位数 2.03%。沿用 PBMC 教学阈值做基线：低于 200 个基因的有 0 个，达到 2,500 个基因的有 5 个，线粒体比例不低于 5% 的有 57 个。过滤后 2,638 个细胞、13,656 个基因，其中 1,826 个高变基因。

scDblFinder 另标记 129 个疑似双细胞，保留以便复核，并非确认的双细胞。血红蛋白转录本占比只作背景提示；没有空液滴参考，未进行环境 RNA 去污染。这些标记也意味着当前结果只能作探索。

## CD3D 计数的归一化与对数变换 {#trace-entry}

为了能不看结果就确定一行，取本次公开 PBMC3k **过滤后的第一行**，并检查前面讨论过的 T 细胞标志 `CD3D`。这是本站保存的三个中间文件中的实测记录，不是上一课的三细胞模拟表。读者换过输入、顺序或过滤参数后，第一行未必相同。

| 停在哪一步 | 看到什么 | 为什么 |
| --- | --- | --- |
| 02 过滤后 | 这一行合计 2419，CD3D 为 4 | 此时主矩阵仍是保留基因的计数 |
| 03 归一化 | 4 ÷ 2419 × 10000 ≈ 16.53576 | 按前一行记录的总数换算，这个中间值由计数手算得到 |
| 03 取对数 | ln(1 + 16.53576) ≈ 2.864242 | 这是文件里主矩阵的值；计数层仍是 4 |
| 03 选择基因 | CD3D 的高变标记为假 | 没有进入 1826 列的缩放副本，仍在原来的 13656 列中 |
| 04 构图后 | 同一格仍为 2.864242，计数仍为 4 | 新坐标写到另一处，未覆盖表达 |

### 三个中间文件的结果核对

```python
from pathlib import Path
import os
import anndata as ad
import numpy as np

d = Path(os.getenv("SC_OUTPUT", ".")) / "data/interim"
a = ad.read_h5ad(d / "02_qc_filtered.h5ad")
cell, gene = a.obs_names[0], "CD3D"
total = float(a[cell, :].X.sum())
count = float(a[cell, gene].X.sum())
assert total > 0
expected = np.log1p(10000 * count / total)
print(total, count, expected)
for file in ["03_normalized_hvg.h5ad", "04_clustered.h5ad"]:
    b = ad.read_h5ad(d / file)
    np.testing.assert_allclose(b[cell, gene].X.sum(), expected, rtol=1e-5)
    assert b[cell, gene].layers["counts"].sum() == count
    print(file, b.var.loc[gene, "highly_variable"], list(b.obsm))
```

第一行的身份只在 02 读一次，之后按名字取值，不能假定保存和读取后行号永远不变。代码按本例 `target_sum=10000` 且开启 `log1p` 编写。如果第一项断言失败，先查[缩放分母](../methods/normalization#eq-scale)和配置，再查用的是否是同一批保留基因。

::: details 步骤 03 的对数变换与步骤 04 的特征副本
本行取过对数的 13656 格相加约 1605.82。10000 是取对数**之前**的行和。脚本 04 通过 `pop("scaled_hvg")` 取出缩放副本后计算主成分，因此 04 保存了 50 维主成分和 2 维显示坐标，不再存这份缩放副本。
:::

## 聚类与候选标签

![PBMC3k 的 Leiden 聚类结果](/cases/umap_leiden.png)

对照同一群体的多种标志，而不是挑一个基因定名。表中为本次运行的 Wilcoxon 标准化统计量，表示相对其余细胞的排序差异，不是细胞类型概率。为展示明确与模糊案例，分别选取 B 细胞候选群及两个共享 NKG7 的群。

| 群 | 基因与统计量 | 判断 |
|---|---|---|
| 2 | CD79A 27.88，CD74 28.84 | 结合 B 谱系组合，候选 B 细胞 |
| 3 | NKG7 22.33，CD3D 14.93 | T 谱系证据与细胞毒性信号共存 |
| 5 | NKG7 20.44，GNLY 19.86 | 规则未给出唯一结论，保留待复核 |

![按细胞群查看多种标志的检出比例与平均表达](/cases/marker_check.png)

脚本在每群前 30 个正向候选中匹配预设组合，只有一个谱系达到至少两个匹配时才命名。第 0 和第 5 群保留 `Review`。规则仅用于本例，其他输入默认全部待复核。结果列为 `cell_type_guess`，与人工确认的注释列区分，后者为 `cell_type`。

## 同一细胞中的标志联合检出 {#joint-detection}

标志表中的 `score` 比较群与群，不能给出同一个条形码里出现几个标志。要验证“第 3 群和第 5 群都富集 NKG7，所以都属于同一种细胞”这一说法，先回到过滤后的计数层。下面从最终对象读取五个基因，仅对这五列转为稠密矩阵。

<script setup>
import DetectionPlot from '../.vitepress/theme/DetectionPlot.vue'
</script>

<DetectionPlot />

先选“单基因”：第 5 群 158 个细胞全部检出 NKG7，第 3 群是 290/317。换成“严格”，两群的相对顺序反过来。第 5 群从宽松的 70 个降至严格的 14 个，其中 51 个是检出 NKG7 和 CD3E、未检出 CD3D，另 5 个只满足相反的组合。这些细胞未必属于同一种生物学情况，需回查其他 T 细胞标志与每个条形码的测序深度。

::: details 基于 P1 最终对象的图示数值复算

```python
import os
from pathlib import Path
import anndata as ad
import pandas as pd

root = Path(os.getenv("SC_OUTPUT", "."))
a = ad.read_h5ad(root / "data/processed/processed_scanpy.h5ad")
genes = ["NKG7", "GNLY", "CD3D", "CD3E", "KLRD1"]
m = a[:, genes].layers["counts"]
x = pd.DataFrame(m.toarray() if hasattr(m, "toarray") else m,
                 columns=genes, index=a.obs_names).gt(0)
x["宽松"] = x.NKG7 & (x.CD3D | x.CD3E)
x["严格"] = x.NKG7 & x.CD3D & x.CD3E
x["颗粒组合"] = x.NKG7 & x.GNLY
x["总数"] = 1
tables = {}
for key, part in [("all", x), ("filtered", x[a.obs.doublet_call != "doublet"])]:
    table = part.groupby(a.obs.leiden, observed=True).sum()
    tables[key] = table[["总数", "NKG7", "宽松", "严格", "颗粒组合"]].rename(
        columns={"总数": "total", "宽松": "either", "严格": "both", "颗粒组合": "pair"}
    ).to_dict(orient="index")
    print(table)
```

:::

| 本次结果 | 第 3 群 | 第 5 群 |
|---|---:|---:|
| 总数 | 317 | 158 |
| 宽松 / 严格 | 277 / 195 | 70 / 14 |
| 颗粒组合 | 86 | 151 |
| 暂去双细胞标记后，宽松 / 剩余总数 | 249 / 286 | 63 / 148 |

复算时若编号不同，先用群大小和多个标志对齐，再比较结果。`KLRD1` 在两群各检出 47 和 88 个，绝对数要配合分母阅读。第 5 群的颗粒组合很突出，但仍有 T 相关信号，保留 `Review` 是提醒读者继续检查，不是模型发现了一种叫作 Review 的细胞。

::: details 联合检出分析的计数层选择
这里的“检出”指至少观察到一个分子。中心化后的零是相对于均值的位置，正值不再代表该基因是否被检出。对数归一化若没有插补、加背景或中心化，一般保留零的位置，但计数层能把判据写得最明确。
:::

[注释判据的比较](/methods/annotation) · [主成分数与近邻稳定性](/algorithms/pca-knn#neighbor-overlap)

## 源码核对

::: details 细胞识别与双细胞标记
<<< ../../scripts/droplets.R
:::

::: details 质控、过滤和图表
<<< ../../scripts/02_qc_filter.py
:::

::: details 标志排序与候选规则
<<< ../../scripts/05_markers_annotation.py
:::

[回到细胞图谱](/biology/common-cell-types) · [为什么用样本而非细胞来比较](./paired)
