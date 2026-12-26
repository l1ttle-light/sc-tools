# Harmony

Harmony 是一个用于整合单细胞数据的无监督算法。它不直接修改基因表达矩阵，而是在 PCA 等低维表示上学习批次/协变量校正，让细胞在低维空间中更多按生物状态聚集，而不是按实验批次、供体、测序平台或组织来源分开 <a id="cite-1-1" href="#ref-1">[1]</a>。

先修：[主成分坐标的计算](../pca-knn) · [批次与条件混杂](/statistics/design)。以下把论文目标与[官方 R 包源码](https://github.com/immunogenomics/harmony/blob/master/src/harmony.cpp)区分开。网页手算只演示局部步骤，P3 使用的是另一份 Python 实现。

## 1. 算法基本信息

| 项目 | 内容 |
|---|---|
| 算法名称 | Harmony |
| 论文标题 | Fast, sensitive and accurate integration of single-cell data with Harmony |
| 发表信息 | *Nature Methods*, 2019 |
| DOI | `10.1038/s41592-019-0619-0` |
| GitHub 仓库 | `https://github.com/immunogenomics/harmony` |
| 任务类型 | 批次整合 / 多数据集整合 / 协变量校正 |
| 适用数据 | scRNA-seq 低维表示；论文也展示了跨模态整合场景 |
| 主要输出 | 校正后的低维表示，通常保存为 `harmony`、`X_harmony` 或 `reducedDim(..., "HARMONY")` |

## 2. 算法作用

Harmony 以 PCA 坐标和细胞元数据为输入，估计并校正低维表示中的批次效应。评估时需固定近邻数及其他建图参数，分别使用校正前后的坐标建图，比较同一细胞类型内的跨批次邻居比例，并检查不同类型是否被误合并。若时间变化是研究目标，不应直接将时间定义为需要消除的批次。

它不输出校正后的计数，也不应该把 Harmony 低维表示当作新的表达矩阵去做基因层面的差异表达。论文讨论里明确建议：差异表达这类问题应使用能显式处理批次的统计模型，例如包含批次/协变量的线性模型或混合效应模型 <a id="cite-1-2" href="#ref-1">[1]</a>。

<div class="doc-callout important">
  <strong>输出的适用范围</strong>
  <p>校正后的低维坐标可用于联合聚类和可视化。Harmony 不插补表达量，也不生成校正后的基因计数。</p>
</div>

## 3. 输入与输出

### 输入文件

| 输入 | 格式 | 形状/字段 | 必需 | 说明 |
|---|---|---|---|---|
| 表达矩阵 | `.h5ad`, `.rds`, `.mtx`, `.loom`, `.csv`, `.tsv` | 细胞 x 基因 | 上游需要 | Harmony 通常不直接从原始计数开始，而是先归一化、找高变基因、PCA。 |
| PCA/细胞低维表示 | matrix, `adata.obsm["X_pca"]`, Seurat `pca`, SCE `PCA` | 细胞 x PC | 是 | 论文记作 `Z`，实现内部转成 `d x N`。 |
| 细胞元数据 | `.csv`, `.tsv`, `adata.obs`, Seurat `meta.data`, SCE `colData` | 细胞 x 协变量 | 是 | 必须包含要校正的分类变量，例如 `batch`, `donor`, `platform`, `chemistry`。 |
| 协变量列表 | string/list | 列名 | 是 | R 接口为 `group.by.vars` 或 `vars_use`。 |

### 输出文件

| 输出 | 格式 | 形状/字段 | 用途 |
|---|---|---|---|
| 校正后的低维表示 | matrix, `adata.obsm["X_harmony"]`, Seurat reduction, SCE reducedDim | 细胞 x PC | 下游邻居图/UMAP/聚类 |
| 收敛轨迹 | 对象中的图或数据 | 目标函数值 | 检查优化是否稳定。 |
| 软聚类分配 | `return_object=TRUE` 时的 R6 对象字段 `R` | 细胞群 x 细胞 | 解释每个细胞属于多个细胞群的权重。 |
| 共现统计量 | R6 对象字段 `O`, `E` | 细胞群 x 批次 | 理解多样性惩罚中的观测/期望批次组成。 |

## 4. 算法流程图

![Harmony algorithm flow](/algorithms/harmony-flow.svg)

**算法步骤**

1. 从主成分坐标和批次标签出发，先保留一份原坐标。
2. 比较每个细胞与各中心的距离，再看该批次在各簇中是否过多，更新软归属权重。
3. 在各簇内用权重拟合批次偏移。保留截距，只把各簇预测的批次部分按归属权重合并。
4. 从原坐标减去估计偏移，再用新坐标更新分群。收敛后输出校正坐标，不改写原始计数。

## 5. 模型结构详解

Harmony 不是 VAE、Transformer 或 GNN，而是一个迭代优化算法。论文里的 Algorithm 1 可以概括为：

```text
function harmonize(Z, Phi)
    Z_corr <- Z
    repeat
        R <- maximum_diversity_clustering(Z_corr, Phi)
        Z_corr <- mixture_model_linear_correction(Z, R, Phi)
    until convergence
    return Z_corr
```

### 5.1 数据结构

| 符号 | 代码中对应 | 形状 | 含义 |
|---|---|---|---|
| `Z` | `Z_orig` | `d x N` | 原始 PCA/细胞低维表示。 |
| `Z_hat`, `Z_corr` | `Z_corr` | `d x N` | 当前校正后的低维表示。 |
| `Phi` | `Phi` | `B x N` | 批次/协变量的独热设计矩阵。 |
| `R` | `R` | `K x N` | 软聚类分配，每个细胞可同时属于多个细胞群。 |
| `Y` | `Y` | `d x K` | 细胞群中心。 |
| `O` | `O` | `K x B` | 观测到的细胞群-批次共现。 |
| `E` | `E` | `K x B` | 独立假设下期望的共现。 |
| `theta` | `theta` | 每个协变量水平 | 控制批次多样性惩罚强度。 |
| `sigma` | `sigma` | 每个细胞群 | 控制软 k-means 的软硬程度。 |
| `lambda` | `lambda` | 每个协变量水平 | 岭惩罚，越大越保守，越不容易过度校正。 |

### 5.2 批次多样性约束下的软聚类

模拟数据含四个细胞、两个批次和两个簇。第 1、2 个细胞来自 A 批，第 3、4 个来自 B 批。每个细胞的批次唯一，但对不同簇的归属权重可同时非零。以下矩阵以列表示细胞。

```math phi
\Phi=\begin{pmatrix}1&1&0&0\\0&0&1&1\end{pmatrix}
```

```math r
R=\begin{pmatrix}0.9&0.8&0.2&0.1\\0.1&0.2&0.8&0.9\end{pmatrix}
```

**细胞的软归属权重**：第 1 个细胞来自 A 批，对两个簇的权重分别为 0.9 和 0.1，权重之和为 1。该细胞按相应权重参与两个局部模型的拟合。

**簇内批次权重**： 簇一的总权重为 2，其中 A 贡献 0.9+0.8=1.7，B 贡献 0.2+0.1=0.3。把所有簇都算完就是 O。若批次与归属独立，A、B 各占总体的一半，期望各贡献 2×0.5=1，由此得到 E。

```math observed
O=R\Phi^\top=\begin{pmatrix}1.7&0.3\\0.3&1.7\end{pmatrix},\quad E=\begin{pmatrix}1&1\\1&1\end{pmatrix}
```

**单位向量的平方欧氏距离**：将向量 z 和聚类中心 y 分别除以各自的长度。归一化后，两个向量与自身的点积均为 1。展开距离平方得：

```math dist
d=\|z-y\|^2=2(1-y^\top z)
```

每个中心获得一个与 exp(−d/σ) 成比例的初始权重，再归一到总和 1。σ 越小，相同距离差对应的权重比越悬殊。如果两个距离一样，且 σ 相同，初始权重都为 0.5。

**接下来读实现。** [C++ 的 update_R](https://github.com/immunogenomics/harmony/blob/master/src/harmony.cpp#L248-L308) 先移除当前待更新小块的贡献，再利用剩余对象的 O、E。以下是该实现的单个批次因子，不把它当作各版本通用的论文公式。

```math factor
f_{kb}=\left(\frac{2E_{kb}+1}{O_{kb}+E_{kb}+1}\right)^{\theta_b}
```

取另一个更易手算的更新截面：两个簇对 A 批的期望权重均为 2，实际分别为 3、1。θ=1 时，第一个修正因子为 5/6，第二个为 5/4。一个 A 批测试点若原本等距离，两项先乘 0.5，再除以它们的总和。第一项为 (5/6)/(5/6+5/4)=0.4，第二项为 0.6。它仍保留一部分簇一的权重。更新后将这一块的新贡献加回去。

θ=0 时两个因子都为 1，回到距离决定的归属。它关掉的是这里的多样性偏好，不是后面所有批次校正。

### 5.3 混合专家岭回归校正

聚类后，Harmony 在每个细胞群内估计批次效应。这里可以理解为“每个细胞群是一个专家”，每个专家都学习一组批次/协变量的线性校正项；细胞最终的校正值是多个专家按 `R` 加权后的结果。

论文强调校正步骤使用原始 `Z` 估计校正，而不是持续在已经校正过的 `Z_corr` 上叠加回归。这样可以减少过度校正风险。代码中 `moe_correct_ridge_cpp()` 一开始就执行：

```text
Z_corr = Z_orig
```

**先解一个只有一个方向的局部模型。** 假设同一簇中 A 批坐标是 4、6，B 批为 2、4，权重都为 1。总体中心为 4。两批分别偏离中心 +1 和 −1。若直接扣除批次均值相对总体的差异，两批都会变成 (3,5)。但用很少的细胞估计出的差异也许不可靠。

引入一个非负惩罚 λ，让过大的偏移更昂贵。由于两批大小相同、均值对称且截距不惩罚，这个例子拟合截距仍为 4。对 A 的两个点，减中心后的残差目标分别是 0 和 2。让 b 表示要扣掉的共同偏移：

```math ridge
J(b)=(0-b)^2+(2-b)^2+\lambda b^2
```

展开得 (2+λ)b²−4b+4。对 b 求导后是 2(2+λ)b−4。令它为零，得到 b=2/(2+λ)。λ=1 时从 +1 收缩为 +2/3。B 则为 −2/3，仍然保留一部分批次差异。

**再把它推广到全部坐标。** Dₖ 为对角线上放第 k 个簇的细胞权重的矩阵。H 是给批次矩阵加上一行常数 1 的设计矩阵。Λ 为对角惩罚矩阵，截距位置是 0。加权平方误差的导数为零时，先得到第一行，再解出系数：

```math solve
\begin{aligned}A_k&=HD_kH^\top+\Lambda\\A_k W_k&=HD_kZ^\top\end{aligned}
```

对二批次、四细胞、一个坐标的例子，H 为 3×4，Aₖ 为 3×3，右侧为 3×1，Wₖ 的三行依次给出截距、A 偏移和 B 偏移。这里假定两个批次都有支持，惩罚固定。实现还会检查各批次在簇内的支持情况。

其中 `Phi*` 是带截距的设计矩阵。实现里会保留截距，不从低维表示中移除全局细胞群中心，只移除批次/协变量相关项：

```text
Y.col(k) = W.row(0).t()
W.row(0).zeros()
Z_corr -= W.t() * Phi_Rk
```

这里 `Phi*` 就是上式 H。把[权重修正](#eq-factor)和[岭回归](#eq-ridge)连起来，固定一个 A 批测试点。簇一用刚才算出的偏移，簇二假设没有偏移。默认 θ=1、λ=1 时，扣除量是 0.4×2/3，原坐标 4 变为 3.7333。

<script setup>
import LatentSteps from '../../.vitepress/theme/LatentSteps.vue'
</script>

<LatentSteps harmony />

### 5.4 收敛判断

Harmony 有两层收敛：聚类内部用 k-means 目标函数的窗口变化判断；外层整合用校正前后的目标函数变化判断。R 层 `harmonize()` 每轮调用：

```text
harmonyObj$cluster_cpp()
harmonyObj$moe_correct_ridge_cpp()
harmonyObj$check_convergence(1)
```

默认 `max_iter=10`，`early_stop=TRUE`。如果 `plot_convergence=TRUE`，R 包会根据 `objective_kmeans` 画出收敛曲线。

### 5.5 单轮迭代：软分配与坐标校正

下面只拿一个坐标方向做教学演算，不是论文数据。设 A、B 两批各占全体细胞一半。某个软簇的总权重为 100，A 占 80、B 占 20。若批次与归属独立，期望各占 50。比较实际权重与期望权重时，A 已过度代表，B 则不足。对于距离相近的候选簇，多样性项会降低更多 A 细胞集中进来的倾向。它不是硬性规定每个簇都必须各有 50 个细胞。

再看校正。一个 A 批细胞的原坐标为 4.0，对两个簇的软归属为 0.75、0.25。假设在这两个簇中已经拟合出的 A 批偏移分别是 1.2 和 −0.4。截距不扣，合并的批次偏移就是：

```text
0.75 × 1.2 + 0.25 × (-0.4) = 0.8
校正坐标 = 4.0 - 0.8 = 3.2
```

若把细胞硬分给第一个簇，结果将是 2.8。差异来自边界细胞对两个局部模型都有贡献。下一轮用更新的坐标重新判断归属；不能拿同一个偏移对上轮结果反复相减。

### 5.6 批次多样性假设的适用条件

假设 B 批来自另一种组织，根本没有 A 批的某种上皮细胞。此时观察数偏离期望可能是真实组成差异。先在两批都存在的已知谱系内计算混合，再单独检查特有群是否保留其邻居和标志。若混合变好却把特有群并入不相干的谱系，应回看输入主成分、批次定义与惩罚强度。[P3 的实际对照](/practice/integration)展示了为什么还需要一个由样本占比决定的基准。

## 6. GitHub 代码阅读记录

| 模块 | 文件路径 | 作用 | 重点函数/类 |
|---|---|---|---|
| 用户入口 | `R/RunHarmony.R` | Seurat、SingleCellExperiment 和 default API。 | `RunHarmony.Seurat()`, `RunHarmony.SingleCellExperiment()` |
| 参数与主入口 | `R/ui.R` | 检查输入、构造 `Phi`、设置 `theta`, `sigma`, `lambda`, `nclust`。 | `RunHarmony.default()` |
| 外层循环 | `R/utils.R` | 执行每轮聚类和校正。 | `harmonize()` |
| C++ 对象定义 | `src/harmony.h` | 保存 `Z_orig`, `Z_corr`, `R`, `Y`, `O`, `E` 等核心状态。 | `class harmony` |
| 初始化与目标函数 | `src/harmony.cpp` | 初始化中心点、计算目标函数。 | `setup()`, `init_cluster_cpp()`, `compute_objective()` |
| 聚类 | `src/harmony.cpp` | 软 k-means + 多样性惩罚。 | `cluster_cpp()`, `update_R()` |
| 校正 | `src/harmony.cpp` | 混合专家岭回归校正。 | `moe_correct_ridge_cpp()` |

## 7. 最小使用流程

### Seurat

```r
library(Seurat)
library(harmony)

obj <- NormalizeData(obj)
obj <- FindVariableFeatures(obj)
obj <- ScaleData(obj)
obj <- RunPCA(obj, npcs = 30)

obj <- RunHarmony(
  object = obj,
  group.by.vars = c("batch"),
  reduction.use = "pca",
  reduction.save = "harmony"
)

obj <- FindNeighbors(obj, reduction = "harmony", dims = 1:30)
obj <- FindClusters(obj)
obj <- RunUMAP(obj, reduction = "harmony", dims = 1:30)
```

### Scanpy 生态

```python
import scanpy as sc
import scanpy.external as sce

sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, batch_key="batch")
adata = adata[:, adata.var["highly_variable"]].copy()
sc.pp.scale(adata)
sc.tl.pca(adata)

sce.pp.harmony_integrate(adata, key="batch")
sc.pp.neighbors(adata, use_rep="X_pca_harmony")
sc.tl.umap(adata)
sc.tl.leiden(adata)
```

## 8. 参数解释

| 参数 | 作用 | 实用建议 |
|---|---|---|
| `group.by.vars` / `vars_use` | 指定要校正的协变量。 | 可以传多个变量，例如 `donor` 和 `chemistry`。 |
| `nclust` | Harmony 内部混合专家数量。 | 默认 `min(round(N / 30), 100)`；太小会接近简单线性回归。 |
| `theta` | 多样性惩罚。 | `theta=0` 等于不鼓励批次混合；过大可能过度混合。 |
| `sigma` | 软 k-means 宽度。 | 小值更接近硬聚类；大值让细胞分配更分散。 |
| `lambda` | 岭惩罚。 | 大值更保守，减少过度校正；小值校正更强。 |
| `max_iter` | 外层 Harmony 迭代次数。 | 默认通常够用；检查收敛曲线更稳。 |

## 9. 结果解释与质控

Harmony 的结果要同时看批次混合和生物学保留。论文提出 LISI 指标：iLISI 用于衡量局部邻域中的数据集混合程度，cLISI 用于衡量细胞类型是否被错误混合 <a id="cite-1-3" href="#ref-1">[1]</a>。直观检查时，可以画：

1. 按 `batch`、`donor`、`platform` 着色的 UMAP。
2. 按已知 `cell_type` 或经典标志基因着色的 UMAP。
3. 每个细胞群内不同批次的比例。
4. Harmony 前后 PCA/UMAP 对比。
5. 已知标志基因表达是否仍符合生物学预期。

如果批次看起来完全混合但标志基因/细胞类型也被混掉了，这不是好结果；如果细胞类型很清晰但批次仍分层，也说明校正不足或批次与生物学差异混杂。

## 10. 常见问题与风险

<div class="check-grid">
  <article>
    <strong>把 Harmony 当成校正后的表达矩阵</strong>
    <span>Harmony 输出的是低维表示。不要把它当作基因表达矩阵做标志基因或差异表达。</span>
  </article>
  <article>
    <strong>校正真实生物差异</strong>
    <span>如果批次与疾病分组完全混杂，任何整合方法都可能把真实差异当作批次去掉。</span>
  </article>
  <article>
    <strong>只看 UMAP</strong>
    <span>整合效果需结合细胞类型标志、样本组成及定量指标评估，不能仅依据 UMAP 布局判断。</span>
  </article>
  <article>
    <strong>前处理不一致</strong>
    <span>论文建议拼接数据后统一做 PCA，避免先对各批次做批次敏感的预处理再整合。</span>
  </article>
</div>

[P3 · 使用 harmonypy 0.0.10 的实测比较](/practice/integration)

## 参考文献

<span id="ref-1">[1]</span> Korsunsky, I. et al. Fast, sensitive and accurate integration of single-cell data with Harmony. *Nature Methods* 16, 1289-1296 (2019). [Nature Methods](https://www.nature.com/articles/s41592-019-0619-0) [↩1](#cite-1-1) [↩2](#cite-1-2) [↩3](#cite-1-3)

<span id="ref-2">[2]</span> Harmony GitHub repository. [immunogenomics/harmony](https://github.com/immunogenomics/harmony)

<span id="ref-3">[3]</span> LISI GitHub repository. [immunogenomics/LISI](https://github.com/immunogenomics/LISI)
