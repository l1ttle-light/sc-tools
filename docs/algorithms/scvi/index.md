# scVI

scVI 使用概率模型描述单细胞基因表达计数。两个细胞的某基因计数分别为 0 和 2，不能仅凭这一差异判定细胞状态不同。即使基因相对丰度相同，文库大小不同也会影响期望计数；即使期望计数相同，随机抽样仍可能产生不同的观测值。

scVI（单细胞变分推断）从整行计数推断细胞的低维状态，再结合批次和文库大小，给出每个基因可能出现哪些计数、各有多大概率。普通负二项分布本身就允许出现零；零膨胀负二项分布额外给了零一部分概率。两者都不能仅凭一个零判断它的生物学原因 <a id="cite-1-1" href="#ref-1">[1]</a>。

先修知识：[计数的过度离散](/statistics/counts)、[后验分布](/statistics/bayes)、[证据下界](/statistics/variational)。

## 1. 算法基本信息

| 项目 | 内容 |
|---|---|
| 算法名称 | scVI |
| 论文标题 | Deep generative modeling for single-cell transcriptomics |
| 发表信息 | *Nature Methods*, 2018 |
| DOI | `10.1038/s41592-018-0229-2` |
| 论文原始仓库 | `https://github.com/YosefLab/scVI` |
| 当前主流实现 | `https://github.com/scverse/scvi-tools` |
| 任务类型 | 深度生成模型 / 降维 / 批次整合 / 差异表达 |
| 适用数据 | 基于 UMI 的 scRNA-seq 计数矩阵；AnnData/Scanpy 生态最常见 |
| 主要输出 | 潜在表示、归一化表达、后验预测样本、差异表达结果 |

## 2. 算法作用

scVI 通过计数似然、文库大小和批次变量描述测序数据的变异。模型可用于估计潜在表示、归一化表达和差异表达，并为聚类与可视化提供输入 <a id="cite-1-2" href="#ref-1">[1]</a>。

与 Harmony 不同，scVI 直接以原始计数数据为主要输入，并学习一个生成模型；与普通自编码器不同，scVI 输出的是分布参数和后验不确定性，而不仅是一个确定性的低维表示。

<div class="doc-callout important">
  <strong>模型结构</strong>
  <p>scVI 是采用计数似然的变分自编码器。编码器估计潜变量的近似后验分布，解码器根据潜变量、批次信息和文库大小确定基因计数分布的参数。</p>
</div>

## 3. 输入与输出

### 输入文件

| 输入 | 格式 | 形状/字段 | 必需 | 说明 |
|---|---|---|---|---|
| 计数矩阵 | `.h5ad`, `.loom`, `.mtx`, `.csv`, `.tsv` | 细胞 x 基因 | 是 | 推荐使用原始 UMI 计数。当前 `scvi-tools` 通常从 `adata.X` 或指定 `layer` 读取。 |
| 批次元数据 | `adata.obs` 列, `.csv`, `.tsv` | 细胞 x 1 | 可选 | 例如 `batch`, `donor`, `sample`, `chemistry`。 |
| 标签 | `adata.obs` 列 | 细胞 x 1 | 可选 | 可用于某些扩展模型或离散度设置。 |
| 分类协变量 | `adata.obs` 列 | 细胞 x 协变量 | 可选 | 当前实现支持额外分类协变量。 |
| 连续协变量 | `adata.obs` 列 | 细胞 x 协变量 | 可选 | 当前实现支持连续协变量。 |

### 输出文件

| 输出 | 格式 | 形状/字段 | 用途 |
|---|---|---|---|
| 潜在表示 | `adata.obsm["X_scVI"]`, `.npy`, `.csv` | 细胞 x 潜空间维度 | 邻居图、UMAP、聚类、批次整合 |
| 归一化表达 | DataFrame、矩阵、`.csv`、layer | 细胞 x 基因 | 去噪、归一化丰度、可视化 |
| 后验预测样本 | 张量/矩阵 | 细胞 x 基因 x 样本数 | 模型检查、模拟、不确定性分析 |
| 差异表达 | DataFrame、`.csv` | 基因 x 统计量 | 贝叶斯因子、概率、效应量 |
| 训练后的模型 | 目录/checkpoint | 模型权重 + 注册信息 | 复用、迁移学习、查询映射 |

## 4. 算法流程图

![scVI algorithm flow](/algorithms/scvi-flow.svg)

**模型计算步骤**

1. 输入非负整数计数矩阵和批次标签，计算每个细胞的总计数。
2. 编码器估计潜变量的近似后验分布，输出均值和方差。训练时按该分布抽样。
3. 解码器接收潜变量和批次信息，给出基因的相对表达；再结合文库大小得到计数均值。
4. 训练目标包含重构项和约束近似后验的正则项。训练后的潜在表示可用于构建近邻图，其各维度不直接对应基因表达量。

## 5. 模型结构详解

先修推导：[链式法则与积分](../../statistics/calculus) → [似然和后验](../../statistics/bayes) → [变分下界](../../statistics/variational)。

scVI 的核心是一个变分自编码器，但它的解码器不是普通均方误差重构，而是输出计数分布的参数。论文版本默认使用 ZINB，当前 `scvi-tools` 也支持 NB、Poisson 和实验性的正态似然。

### 5.1 生成模型与潜变量先验

设某细胞的三个基因计数为 (10,20,70)，总计数为 100。生成模型根据潜在状态 z、批次标签 s 及文库大小等变量确定计数分布。该分布描述各种可能计数的概率，不唯一确定实际观测值。

1. **状态。** 论文给 z 设定标准正态先验。一个细胞的 z 是一组坐标，不是某一列基因的名称。
2. **总量。** 原论文把文库大小 ℓ 当正的随机变量，对数在给定批次下服从正态分布。下文另讲直接使用观测文库大小的分支。
3. **比例。** 解码器根据 z 和 s 产生一组得分。常见的归一化分支把每个得分取指数，再除以所有指数的总和。若得分是 (0, ln 2, ln 7)，取指数后为 (1,2,7)，除以 10 就是 (0.1,0.2,0.7)。这种变换也叫 softmax。
4. **均值。** 把比例 ρ 乘以 ℓ。假设 ℓ=100，负二项部分的三个均值便是 10、20、70。这里特意设成与观测相同方便检查，并不表示训练必然得到这组得分。
5. **波动与零。** 有了均值仍可能抽到不同计数。逆离散度 θ 决定负二项部分的额外方差；若选零膨胀模型，还多一个额外置零概率 π。模型分配的概率不能当作对某一次技术失败的直接观测。

```math decode
\rho_g=\frac{e^{h_g}}{\sum_j e^{h_j}},\qquad \mu_g=\ell\rho_g
```

### 5.2 编码器与近似后验

此时重新揭开计数 x=(10,20,70)。我们要反推 z，但是很多状态都可能产生同一组数，于是用一个分布回答，而不是宣称找到了唯一真值。

**编码器输入与似然计算**：[scvi-tools 的 VAE 模块](https://github.com/scverse/scvi-tools/blob/main/src/scvi/module/_vae.py)在启用 `log_variational` 时，对编码器输入做 ln(1+x)，这里约为 (2.398,3.045,4.263)。计算观测计数的似然时用的仍然是 (10,20,70)。注册数据时应指定原始计数矩阵，不能用对数变换后的矩阵替代。

**文库大小的建模方式**： 原论文同时对 z 和 ℓ 进行近似后验推断。软件中 `use_observed_lib_size=True` 时直接从计数行和得到 100，在内部常以 ln 100≈4.605 传递，解码时换回原尺度。此时无需再估计一个文库后验。关闭该选项并采用学习文库的分支时，才需要相应的编码器和额外散度项。把批次注册给生成模型也不意味着它必然进入编码器；还要核对 `encode_covariates`。

**最后看抽样。** 假设一维编码器给出均值 1 和标准差 0.5。依照[重参数化公式](/statistics/variational#eq-reparam)，先给出一次噪声 ε，再计算 z。为了方便检查，下面临时减至两个基因，解码得分设为 (z+批次项,0)。

<script setup>
import LatentSteps from '../../.vitepress/theme/LatentSteps.vue'
</script>

<LatentSteps />

先保持 ε=0，在甲批时 z=1，第一项比例约 0.7311。切到乙批，第一项得分减 1，两个得分相同，比例变成各半。这里改变的是解码时给定的条件，细胞没有被重新测量；若真实数据没有这种状态与批次的组合，模型给出的仍是外推。

### 5.3 解码器与计数分布

解码器接收 `z`、批次/协变量和文库大小，输出：

| 代码变量 | 概念 | 说明 |
|---|---|---|
| `px_scale` | `rho` / 归一化表达 | 每个细胞内的基因比例或非负表达尺度。 |
| `px_r` | 逆离散度 | 可设置为基因、基因-批次、基因-标签或基因-细胞级别。 |
| `px_rate` | 计数均值 | 常见形式是文库大小乘以表达尺度。 |
| `px_dropout` | 零膨胀 logit | 使用 ZINB 似然时启用。 |

在当前代码 `VAE.generative()` 中，`gene_likelihood == "zinb"` 时会构造 `ZeroInflatedNegativeBinomial(mu=px_rate, theta=px_r, zi_logits=px_dropout)`；若设置为 `"nb"`，则构造 `NegativeBinomial(mu=px_rate, theta=px_r)`。

### 5.4 损失函数：证据下界

scVI 最大化 ELBO，代码里等价地最小化：

```text
loss = reconstruction_loss + KL_z + KL_l
```

重构损失是观测计数在生成分布下的负对数似然。`KL_z` 约束潜变量后验与标准正态先验的偏离；仅当学习文库大小时，`KL_l` 才约束其后验与批次相关先验的偏离。当前 `VAE.loss()` 对应：

```text
reconst_loss = -px.log_prob(x)
kl_z = KL(qz, pz)
kl_l = KL(ql, pl)
loss = mean(reconst_loss + weighted_KL)
```

### 零计数对损失函数的贡献

只取一个基因，假定 μ=1、θ=1，观察到 x=0。由[负二项概率](/statistics/counts#eq-pmf)，这个零的概率为 0.5。若额外置零概率 π=0.2，两个互斥来源分别贡献 0.2 和 0.8×0.5：

```math zero
P(X=0)=\pi+(1-\pi)P_{\rm NB}(0)=0.6
```

此次观察贡献的负对数似然是 −ln 0.6≈0.511。若 x>0，额外置零分支无法产生这样的观察，只剩 (1−π) 乘以负二项概率。增大 π 可以让零更常见，却会降低所有正计数的概率。模型必须同时解释两种观测。

先对这个细胞的所有基因累加，再加入对应的潜变量散度，最后才在一批细胞上做平均。若潜在分布是均值 1、标准差 0.5 的一维正态，先验为标准正态，二者的散度可由对数密度比取期望得到：

```math normal-kl
D=\frac{\mu_z^2+\sigma_z^2-1-\ln\sigma_z^2}{2}
```

展开时，标准正态密度的平方项给出 E[z²]=μ²+σ²，近似分布自己的标准化平方项均值为 1，归一化常数留下 −ln σ²。代入得 (1+0.25−1−ln 0.25)/2≈0.818。若只讨论这一格的观测、单位 KL 权重且不学习文库，总损失示意为 0.511+0.818≈1.329。多基因时不能给每个基因重复加同一个细胞的散度。

### 5.5 文库大小和相对丰度的计算示例

用三个基因演示解码器的输出。设预测相对丰度是 `(0.60, 0.30, 0.10)`，文库大小为 1,000，负二项部分的均值就是 `(600, 300, 100)`。若只把文库大小改成 2,000，均值随之翻倍，但三者的相对丰度没有变化。这是条件均值，不是要求某个细胞一定观测到这些计数。

以第三个基因为例，在均值为 μ、逆离散度为 θ 的参数化下，负二项方差为 `μ + μ² / θ`。若 μ = 100、θ = 20，方差为 600，高于同均值泊松模型的 100。若另有零膨胀分支，假设额外置零概率为 0.2，则整个混合分布的均值变为 80；不能把这两个“均值”互换。以上均为教学数字。

### 5.6 训练目标与模型诊断

| 现象 | 可能解释 | 对照 |
| --- | --- | --- |
| 训练损失下降，验证损失反向 | 拟合了训练样本细节 | 记录拆分单位；随机拆细胞不等于留出新供体 |
| 潜空间不再分批，但谱系也难分 | 批次与组织来源耦合，或表达特征选择不当 | 在共享谱系内与未整合表示比较，单看稀有群 |
| 用不同批次条件解码，某基因差异明显 | 模型学习到批次相关变化 | 检查该谱系在两个批次中是否都被观察到 |

最后一个问题尤其容易误读。固定潜在表示再切换解码条件，得到的是模型在给定条件下的预测。若某个组合在训练数据中不存在，它属于外推，不是同一个细胞真的在两个批次中被测量。对照[教程中的批次列联表](/tools/scvi-tools/integration-latent-space)。

## 6. GitHub 代码阅读记录

| 模块 | 文件路径 | 作用 | 重点函数/类 |
|---|---|---|---|
| 高层模型 API | `src/scvi/model/_scvi.py` | 注册 AnnData、初始化 VAE、暴露 train/latent/DE 等接口。 | `SCVI`, `setup_anndata()` |
| VAE 核心模块 | `src/scvi/module/_vae.py` | 定义 encoder、decoder、likelihood 和 loss。 | `VAE`, `_regular_inference()`, `generative()`, `loss()` |
| Encoder/Decoder 组件 | `src/scvi/nn/_base_components.py` | MLP blocks、Encoder、DecoderSCVI。 | `Encoder`, `DecoderSCVI` |
| 训练框架 | `scvi-tools` training mixins and Lightning modules | mini-batch stochastic optimization。 | `model.train()` |
| 官方模型文档 | `docs/user_guide/models/scvi.md` | 当前 scVI 数学形式和 API 任务说明。 | generative process, inference, tasks |

## 7. 最小使用流程

下面假定多批次对象有 `counts` 和 `batch`。P1 的单样本对象可只注册计数层，去掉 `batch_key`；那只能练习建模，不能评价跨批次效果。实际多供体比较见 [P3](/practice/integration)。

```python
import scanpy as sc
import scvi

import os
from pathlib import Path

root = Path(os.getenv("SC_OUTPUT", "."))
adata = sc.read_h5ad(root / "data/interim/02_qc_filtered.h5ad")

scvi.model.SCVI.setup_anndata(
    adata,
    layer="counts",
    batch_key="batch"
)

model = scvi.model.SCVI(
    adata,
    n_latent=10,
    n_layers=1,
    n_hidden=128,
    gene_likelihood="zinb"
)
model.train()

adata.obsm["X_scVI"] = model.get_latent_representation()

sc.pp.neighbors(adata, use_rep="X_scVI")
sc.tl.umap(adata)
sc.tl.leiden(adata)

normalized = model.get_normalized_expression()
if "cell_type" in adata.obs and "B cell" in adata.obs["cell_type"].values:
    de = model.differential_expression(groupby="cell_type", group1="B cell")
```

## 8. 参数解释

| 参数 | 作用 | 实用建议 |
|---|---|---|
| `n_latent` | 潜空间维度。 | 论文常用 10；更复杂数据可增大，但不应只靠 UMAP 好看来判断。 |
| `n_hidden` | 每层隐藏单元数。 | 默认 128 常够用；大数据或复杂图谱可调高。 |
| `n_layers` | 编码器/解码器层数。 | 默认 1；更深模型表达力更强但更难训练和解释。 |
| `gene_likelihood` | 计数似然。 | 论文是 ZINB；现代 UMI 数据很多场景 NB 也常用。 |
| `dispersion` | 离散度共享方式。 | `gene` 最稳；批次差异明显可考虑 `gene-batch`。 |
| `batch_key` | 批次/协变量列。 | 用于考虑批次的生成模型和整合。 |
| `use_observed_lib_size` | 是否直接用观测文库大小。 | 当前默认 `True`，和论文原始设定略有差异。 |

## 9. 结果解释与质控

scVI 的潜空间可以用于批次整合、邻居图、UMAP 和聚类；归一化表达可用于表达可视化和模型化去噪；差异表达则基于生成模型后验比较表达差异。解释时要同时检查：

1. `X_scVI` 上 UMAP 是否保留已知细胞类型和标志基因。
2. 批次是否被合理混合，而不是把真实条件效应抹平。
3. 重构损失和验证损失 是否收敛。
4. 归一化表达是否用于适合的任务，不要把去噪结果当作无噪声真实表达。
5. 差异表达结果是否与原始计数、标志基因生物学和样本设计一致。

## 10. 常见问题与风险

<div class="check-grid">
  <article>
    <strong>输入不是原始计数</strong>
    <span>scVI 的似然函数面向计数数据。把对数归一化矩阵当计数输入会破坏模型假设。</span>
  </article>
  <article>
    <strong>批次与生物学分组完全混杂</strong>
    <span>当疾病分组与批次完全混杂时，模型无法独立估计技术效应与疾病效应。</span>
  </article>
  <article>
    <strong>潜空间不可直接解释</strong>
    <span>scVI 潜空间维度通常不像 PCA 载荷那样可解释；需要用标志基因、差异表达和模型诊断辅助解释。</span>
  </article>
  <article>
    <strong>过度相信表达插补</strong>
    <span>插补/去噪表达是模型后验估计，不是直接观测值。用于可视化可以，强结论要回到实验设计和统计检验。</span>
  </article>
</div>

## 11. 和 Harmony 的关键区别

| 维度 | scVI | Harmony |
|---|---|---|
| 输入核心 | 原始计数矩阵 | PCA/细胞低维表示 |
| 模型类型 | 深度生成模型 / VAE | 迭代式低维表示校正 |
| 是否建模计数似然 | 是，ZINB/NB/Poisson | 否 |
| 批次处理 | 放入生成模型和解码器条件中 | 在低维表示空间中做线性校正 |
| 常见输出 | 潜空间、归一化表达、差异表达 | 校正后的低维表示 |
| 训练成本 | 通常更高，GPU 更友好 | 较轻量，常规 CPU 可用 |

[P3 · 使用 scvi-tools 1.3.1.post1 的实测比较](/practice/integration)

## 参考文献

<span id="ref-1">[1]</span> Lopez, R. et al. Deep generative modeling for single-cell transcriptomics. *Nature Methods* 15, 1053-1058 (2018). [Nature Methods](https://www.nature.com/articles/s41592-018-0229-2) [↩1](#cite-1-1) [↩2](#cite-1-2)

<span id="ref-2">[2]</span> scVI original repository. [YosefLab/scVI](https://github.com/YosefLab/scVI)

<span id="ref-3">[3]</span> scvi-tools repository. [scverse/scvi-tools](https://github.com/scverse/scvi-tools)

<span id="ref-4">[4]</span> scvi-tools model documentation. [scVI user guide](https://docs.scvi-tools.org/en/stable/user_guide/models/scvi.html)
