# CNV 推断流程

inferCNV 通常在 R 中运行，需要三个核心输入：原始计数矩阵、细胞注释文件和基因排序文件。最关键的设计选择是参考细胞群，即哪些细胞被当作相对正常的基线。

## 输入文件

<div class="check-grid">
  <article>
    <strong>计数矩阵</strong>
    <span>基因 × 细胞的原始计数或接近原始计数的表达矩阵。</span>
  </article>
  <article>
    <strong>细胞注释</strong>
    <span>每个细胞条形码对应一个分组，例如 Tumor_Epithelial、T_cells、Myeloid、Fibroblast。</span>
  </article>
  <article>
    <strong>基因排序文件</strong>
    <span>记录每个基因的染色体、起点和终点，用于按染色体位置排序和平滑。</span>
  </article>
  <article>
    <strong>参考细胞群</strong>
    <span>通常选择免疫、基质、正常上皮等相对正常细胞作为背景。</span>
  </article>
</div>

## 1. AnnData 计数与注释导出

P1 的外周血对象只演示数据格式，不是肿瘤样本。请改用人工复核过的肿瘤数据，确认含完整基因计数和 `cell_type`。不要把 `cell_type_guess` 直接更名作为真值。以下稠密表导出只适合小数据；从项目根目录运行。

```python
from pathlib import Path
import pandas as pd
import scanpy as sc

adata = sc.read_h5ad("data/processed/tumor_reviewed.h5ad")
assert "cell_type" in adata.obs and not adata.obs["cell_type"].isna().any()
Path("results/infercnv").mkdir(parents=True, exist_ok=True)
counts = adata.layers["counts"].T

pd.DataFrame(
    counts.toarray() if hasattr(counts, "toarray") else counts,
    index=adata.var_names,
    columns=adata.obs_names,
).to_csv("results/infercnv/counts_matrix.tsv", sep="\t")

adata.obs[["cell_type"]].to_csv(
    "results/infercnv/cell_annotations.tsv",
    sep="\t",
    header=False,
)
```

基因位置文件需与计数矩阵使用相同的物种、基因组版本和基因注释体系。常见来源包括 GTF/GFF 注释、biomaRt 或官方参考文件。

## 参考细胞群选择

<div class="doc-callout warning">
  <strong>参考细胞群选错，CNV 图会整体偏</strong>
  <p>inferCNV 是相对比较。若参考细胞群里混入恶性细胞，或目标组织没有真正正常对照，推断结果会偏弱或产生假信号。</p>
</div>

## 2. 计数、注释与基因位置的索引核对

先导出上面的文件并准备基因排序表，再运行本节检查，最后创建 R 对象。以下沿用小数据示例；排序表为无表头的基因、染色体、起点、终点四列。

```r
root <- "results/infercnv"
x <- read.delim(file.path(root, "counts_matrix.tsv"), row.names = 1,
                check.names = FALSE)
a <- read.delim(file.path(root, "cell_annotations.tsv"), header = FALSE)
g <- read.delim(file.path(root, "gene_order.tsv"), header = FALSE)
stopifnot(ncol(a) == 2, ncol(g) == 4, !anyDuplicated(a[[1]]),
          !anyDuplicated(colnames(x)), !anyDuplicated(g[[1]]),
          setequal(colnames(x), a[[1]]), all(g[[3]] <= g[[4]]))
print(table(a[[2]]))
print(head(setdiff(rownames(x), g[[1]])))
print(table(g[[2]], g[[1]] %in% rownames(x)))
```

用三列模拟计数检查为什么 `setequal` 还不够。假设计数列名是 c1、c2、c3，注释表顺序却是 c2、c3、c1。两边名称集合相同，顺序不同。先取得每个计数列名在注释表中的位置，再对注释行重排：

```r
cols <- c("c1","c2","c3")
ann <- data.frame(id = c("c2","c3","c1"), label = c("B","C","A"))
i <- match(cols, ann$id)
print(i)                    # 3 1 2
print(ann$label[i])         # "A" "B" "C"
stopifnot(identical(cols, ann$id[i]))
```

如果某个名字缺失，`match` 返回 `NA`；若重复则只给出第一个位置。这就是前面先做唯一性和集合检查的原因。

总重叠率高也可能有局部盲区。最后一张表按染色体显示哪些排序表条目在计数里缺失。若某条染色体覆盖极少，在图上记作“信息不足”，不能按“没有改变”解读。基因符号与稳定编号混用时，先核对注释版本和一对多映射，不应简单删去重复符号。

### 参考群的敏感性检查

轮流将一类参考群当作待测对象，用其余参考群估计背景。若正常谱系间也出现与目标群相似的长段偏移，优先考虑谱系特异表达或背景选择的影响。保留每次使用的细胞清单与独立输出目录，避免复用上次运行的中间文件。

## 3. 基因位置排序与相对表达偏移

将下面的两次函数调用分开看。创建对象时，计数矩阵的列名与分组表第一列相配，基因名与位置表第一列相配。缺失位置的基因无法按染色体排列。只有对齐之后，“相邻几行”才开始有基因组距离的含义。

假设在同一条染色体上按位置排好五个基因，相对参考的中心化表达偏移为 (0.1, 0.4, 0.7, 0.4, 0.1)。用三个基因的等权窗口举例，中间三处分别变成 0.4、0.5、0.4。一个孤立尖峰会影响周围位置，故相邻的颜色不再是三份独立证据。这只是平滑的教学演算，并非下方软件的实际默认窗口或状态模型。

运行时 `ref_group_names` 告诉程序用哪些群作相对参照；`denoise` 涉及去噪，`HMM` 则增加根据连续位置推断隐藏状态的步骤。先确认参照和覆盖可信，再考虑离散状态解释。

```r
library(infercnv)

infercnv_obj <- CreateInfercnvObject(
  raw_counts_matrix = "results/infercnv/counts_matrix.tsv",
  annotations_file = "results/infercnv/cell_annotations.tsv",
  delim = "\t",
  gene_order_file = "results/infercnv/gene_order.tsv",
  ref_group_names = c("T_cells", "Myeloid", "Fibroblast")
)

infercnv_obj <- infercnv::run(
  infercnv_obj,
  cutoff = 0.1,
  out_dir = "results/infercnv",
  cluster_by_groups = TRUE,
  denoise = TRUE,
  HMM = TRUE
)
```

## 结果解释

1. 看染色体臂级别的一致增益/缺失，而不是单个基因。
2. 看同一细胞群内是否有一致模式。
3. 看肿瘤样细胞是否和参考细胞明显分开。
4. 与标志基因、样本来源、病理信息和 DNA 层证据互相验证。
5. 不要把 inferCNV 当作精确断点或小片段 CNV 检测。

## 知识要点

::: details 1. 参考群的可靠性
核对参考细胞身份、样本来源以及潜在异常，尝试更换参考做敏感性分析。
:::

::: details 2. 计数矩阵与基因覆盖度
应保留广泛基因覆盖的原始计数，不能只用高变基因或标准化残差。
:::

::: details 3. 基因位置与标识符匹配
同时检查物种、基因组版本、编号体系及重叠比例。
:::

::: details 4. CNV 模式的一致性与质量偏差
比较同类细胞中的连续区段和样本分布，并排查测序深度与低质量效应。
:::
