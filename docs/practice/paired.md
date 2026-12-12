# P2 · 八名供体的配对差异表达

**问题：**在同一位供体内，干扰素 β 条件与对照的 CD14 阳性单核细胞是否呈现一致的表达变化？

使用 [Kang 等人的研究](https://www.nature.com/articles/nbt.4042) 在 Bioconductor 发布的 [EH2259](https://bioconductor.org/packages/release/bioc/vignettes/muscat/inst/doc/analysis.html)。这是一项基于公开注释的二次分析，不重新判别供体或重做原论文的全部预处理。

## 设计与检验

```bash
Rscript --vanilla scripts/07_kang.R
```

从 29,065 个条目中选用有供体和细胞注释的单细胞条目。限定 CD14 阳性单核细胞，按供体和条件求和。16 份汇总样本每份含 126 至 779 个细胞。设计式 `~ donor + condition`，对照为基线。edgeR 过滤低表达基因、计算归一化因子、估计离散度并执行准似然检验。共检验 5,125 个基因。

![八位供体在两种条件下的配对表达，每条线是一位供体](/cases/paired.png)

纵轴为每百万计数的对数值，线连接同一人。图中三项按免疫应答与群体命名两种用途选取，表中另列最接近 0.05 上方的边界例和一个未通过的髓系相关基因。

| 基因 | log₂ 变化倍数 | BH 校正值 | 解释 |
|---|---:|---:|---|
| ISG15 | +7.67 | 6.61 × 10⁻¹¹ | 8 对均升高 |
| MX1 | +5.91 | 5.11 × 10⁻¹¹ | 8 对均升高 |
| CD14 | −2.48 | 1.54 × 10⁻¹⁰ | 8 对均降低，命名标志也会变化 |
| ITSN2 | +0.32 | 0.0500097 | 未达 0.05，不能先四舍五入再筛选 |
| FCGR3A | −0.24 | 0.112 | 未获得充分证据，并非证明没有变化 |

[逐位去掉供体后重算这五个基因](./sensitivity) · [理解干扰素信号和标志变化](/biology/interferon)

## 读出效应量，不把它当作每人的倍数

P2 输出的 `logFC` 是模型在对数尺度的条件对比。换回倍数时用 `2^logFC`。例如 CD14 的 −2.476 对应约 0.180 倍，即在模型尺度上相对对照低约 82%。这既不是少了 82% 的单核细胞，也不是八个人各自都恰好下降 82%。

ISG15 的 +7.667 对应约 203 倍。这个数会受对照基线很低的影响，不能只按倍数决定哪个基因最重要。先看八条配对线的绝对起点、方向和离散程度，再看校正值与[逐位剔除结果](./sensitivity)。

### 从汇总表回查方向

```r
library(edgeR)
y <- readRDS("results/kang/pseudobulk.rds")
m <- read.csv("results/kang/samples.csv", row.names = 1)
stopifnot(identical(colnames(y), rownames(m)))
y <- y[rownames(read.csv("results/kang/cd14_de.csv", row.names = 1)), ]
z <- cpm(calcNormFactors(DGEList(y)), log = TRUE)
pair <- function(g) {
  v <- tapply(z[g, ], list(m$donor, m$condition), mean)
  d <- v[, "stim"] - v[, "ctrl"]
  c(higher = sum(d > 0), lower = sum(d < 0), tied = sum(d == 0))
}
sapply(c("ISG15", "MX1", "CD14"), pair)
```

本次输出中，`ISG15` 和 `MX1` 各有 8 对升高、0 对降低，`CD14` 有 0 对升高、8 对降低，均无并列。这里直接比较每位供体两列的数值，与[去掉一位供体后重新拟合](./sensitivity)是两种不同的核查。

配对图使用的是带先验计数的对数每百万计数，便于展示低表达值；模型检验使用的是计数、偏移和离散度。两套量回答相近但不相同的问题，所以逐人的图上差值取平均不必等于回归系数。

## 可以怎样表述

在本组供体与既有注释下，CD14 阳性单核细胞显示一致的干扰素应答转录变化。不能把 CD14 表达下降解释为该类细胞绝对数量减少；也不能从这一批样本推断所有人群。若用 CD14 表达重新筛选处理组，还可能引入条件相关的选择偏差。

结果目录 `results/kang/` 包含样本计数表、汇总矩阵、完整检验表、配对图和版本记录。实测 R 4.4.2、edgeR 4.4.2。

::: details 查看完整 R 脚本
<<< ../../scripts/07_kang.R
:::

[运行环境](./) · [配对模型](/statistics/design) · [原论文与复算范围](/papers/kang)
