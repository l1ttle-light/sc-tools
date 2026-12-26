# P2 · 八名供体的配对差异表达分析

本例按供体配对，比较干扰素 β 处理与对照条件下 CD14 阳性单核细胞的基因表达，并评估各供体内变化方向的一致性。

使用 [Kang 等人的研究](https://www.nature.com/articles/nbt.4042) 在 Bioconductor 发布的 [EH2259](https://bioconductor.org/packages/release/bioc/vignettes/muscat/inst/doc/analysis.html)。这是一项基于公开注释的二次分析，不重新判别供体或重做原论文的全部预处理。

## 设计与检验

```bash
Rscript --vanilla scripts/07_kang.R
```

### 四个细胞的分组计数汇总

假设同一位供体、同一种细胞有两个对照和两个处理细胞。一个基因的计数依次为 1、2、4、6。对照列填 1+2=3，处理列填 4+6=10。这里只做求和，不先取对数。现在新表只有一对列，仍然只代表一位供体，暂时不能从 10/3 就判断总体效应。

### 公开数据的筛选与建模

1. 从原始 29,065 个条目中，保留 `multiplets` 标为单细胞且供体、细胞类别非空的条目。先写出各类型数量表，再限定 CD14 阳性单核细胞。这样可回查某一群少是从哪一步开始的。
2. `interaction(a$ind, a$stim)` 把供体和条件连成分组键。只按供体分会把两种条件混在一起；只按条件分会丢失配对。按组合分得到 16 列，每列包含 126 至 779 个细胞。
3. `Matrix::rowSums` 对每种组合的原始细胞列求和。每一行仍是一个基因。此时 `samples.csv` 每行对应 `pseudobulk.rds` 的一列，二者顺序必须一致。
4. `~ donor + condition` 为每个人留一个基线，再用同一个条件系数描述整体方向。8 人、16 列，满秩时有 1 个截距、7 个供体对比、1 个条件对比，设计矩阵剩余自由度为 16−9=7。见[设计矩阵手算](../statistics/design)。
5. edgeR 对低表达基因过滤后重新计算有效文库大小，估计离散度并检验 `conditionstim` 系数。最后对全部 5,125 个通过表达过滤的基因一起校正，才选出下表的例子。不能只对选出的五项重新校正。

### 配对图中的变化方向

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

## 模型效应量与个体变化的区别

P2 输出的 `logFC` 是模型在对数尺度的条件对比。换回倍数时用 `2^logFC`。例如 CD14 的 −2.476 对应约 0.180 倍，即在模型尺度上相对对照低约 82%。这既不是少了 82% 的单核细胞，也不是八个人各自都恰好下降 82%。

ISG15 的 +7.667 对应约 203 倍。这个数会受对照基线很低的影响，不能只按倍数决定哪个基因最重要。先看八条配对线的绝对起点、方向和离散程度，再看校正值与[逐位剔除结果](./sensitivity)。

### 汇总计数的方向验证

```r
library(edgeR)
y <- readRDS(file.path(Sys.getenv("SC_OUTPUT", "."), "results/kang/pseudobulk.rds"))
m <- read.csv(file.path(Sys.getenv("SC_OUTPUT", "."), "results/kang/samples.csv"), row.names = 1)
stopifnot(identical(colnames(y), rownames(m)))
y <- y[rownames(read.csv(file.path(Sys.getenv("SC_OUTPUT", "."), "results/kang/cd14_de.csv"), row.names = 1)), ]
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

## 结果报告示例

在本组供体与既有注释下，CD14 阳性单核细胞显示一致的干扰素应答转录变化。不能把 CD14 表达下降解释为该类细胞绝对数量减少；也不能从这一批样本推断所有人群。若用 CD14 表达重新筛选处理组，还可能引入条件相关的选择偏差。

结果目录 `results/kang/` 包含样本计数表、汇总矩阵、完整检验表、配对图和版本记录。实测 R 4.4.2、edgeR 4.4.2。

::: details 查看完整 R 脚本
<<< ../../scripts/07_kang.R
:::

[运行环境](./) · [配对模型](/statistics/design) · [原论文与复算范围](/papers/kang)
