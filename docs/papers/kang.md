# Kang：从多供体数据读出细胞应答

**论文**：[Multiplexed droplet single-cell RNA-sequencing using natural genetic variation](https://www.nature.com/articles/nbt.4042)，Nature Biotechnology，2018。

## 先区分论文的两个层次

第一层是身份识别：混合来源的细胞如何借助天然遗传变异与供体对应？同一液滴若包含多个供体的遗传信号，可能并非单个细胞。第二层是生物学应用：一旦知道细胞来自谁，就可以比较同一供体在不同条件下的转录应答。

分析表达应答时要把身份识别的输出当作输入，而不是重新凭表达聚类猜测供体。供体信息决定了什么算一次独立重复。

## 公开数据如何对应

| 字段 | 含义 | 本站的选择 |
|---|---|---|
| `ind` | 供体 | 保留供体配对 |
| `stim` | 条件 | 对照为基线 |
| `multiplets` | 已发布的多重捕获判别 | 只保留 singlet |
| `cell` | 原有细胞类别 | 对单核细胞汇总 |

公开记录见 [GSE96583](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96583)，本次使用 [Bioconductor 整理版](https://bioconductor.org/packages/release/bioc/vignettes/muscat/inst/doc/analysis.html)。复算的是细胞类型内的配对差异，没有重新做遗传身份拆分，也不能据此验证原算法的准确率。

## 回到图中

[P2 的配对图](/practice/paired)中，两项应答基因与 CD14 变化方向不同。这提示一个常见陷阱：用可能受条件影响的标志重新划群，再比较组间表达，可能改变纳入的细胞。复核时应把不同注释规则下的结果并列。

[后续阅读：同一批数据的整合对照](/practice/integration)

[八次逐供体重算](/practice/sensitivity) · [干扰素信号与应答](/biology/interferon)
