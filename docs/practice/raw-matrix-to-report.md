# P1 · 从计数矩阵到质控报告

**问题：**一张分成八个群的图，是否说明血液中刚好有八种细胞？本例用公开 PBMC3k 外周血单个核细胞，分别追踪质控、图聚类和候选注释。它不是多供体比较实验。

[脚本与运行环境](./) · [Scanpy 教学数据](https://scanpy.scverse.org/en/1.11.x/generated/scanpy.datasets.pbmc3k.html)

## 三种输入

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

## 质控决定

![质控前后对比，虚线为教学阈值](/cases/qc_violin.png)

输入 2,700 个细胞、32,738 个基因。中位检测基因数 817，线粒体比例中位数 2.03%。沿用 PBMC 教学阈值做基线：低于 200 个基因的有 0 个，达到 2,500 个基因的有 5 个，线粒体比例不低于 5% 的有 57 个。过滤后 2,638 个细胞、13,656 个基因，其中 1,826 个高变基因。

scDblFinder 另标记 129 个疑似双细胞，保留以便复核，并非确认的双细胞。血红蛋白转录本占比只作背景提示；没有空液滴参考，未进行环境 RNA 去污染。这些标记也意味着当前结果只能作探索。

## 聚类与候选标签

![PBMC3k 的 Leiden 聚类结果](/cases/umap_leiden.png)

对照同一群体的多种标志，而不是挑一个基因定名。表中为本次运行的 Wilcoxon 标准化统计量，表示相对其余细胞的排序差异，不是细胞类型概率。为展示明确与模糊案例，分别选取 B 细胞候选群及两个共享 NKG7 的群。

| 群 | 基因与统计量 | 判断 |
|---|---|---|
| 2 | CD79A 27.88，CD74 28.84 | 结合 B 谱系组合，候选 B 细胞 |
| 3 | NKG7 22.33，CD3D 14.93 | T 谱系证据与细胞毒性信号共存 |
| 5 | NKG7 20.44，GNLY 19.86 | 规则未给出唯一结论，保留待复核 |

![按细胞群查看多种标志的检出比例与平均表达](/cases/marker_check.png)

脚本在每群前 30 个正向候选中匹配预设组合，只有一个谱系达到至少两个匹配时才命名。第 0 和第 5 群保留 `Review`。规则仅用于本例，其他输入默认全部待复核。结果列为 `cell_type_guess`，不会冒充人工确认的 `cell_type`。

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
