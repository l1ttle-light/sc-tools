# 测序方法与技术原理

测序方法的核心差异在于：它测的是哪一种分子、在哪个分辨率测、读长多长、是否保留空间位置、是否能同时读取多个模态。理解这些差异，比记住工具参数更重要。

## 常见技术按问题分类

<div class="check-grid">
  <article>
    <strong>DNA-seq / WGS / WES</strong>
    <span>读基因组变异、结构变异、拷贝数变化和克隆关系。</span>
  </article>
  <article>
    <strong>群体 RNA-seq（bulk RNA-seq）</strong>
    <span>读样本平均表达，适合差异表达、通路和剪接分析。</span>
  </article>
  <article>
    <strong>scRNA-seq</strong>
    <span>读单细胞表达异质性，适合细胞类型、状态和轨迹问题。</span>
  </article>
  <article>
    <strong>ATAC-seq / scATAC-seq</strong>
    <span>读染色质开放区域，用于推断调控元件和转录因子活性。</span>
  </article>
  <article>
    <strong>CITE-seq / multiome</strong>
    <span>把 RNA、表面蛋白或染色质开放放在同一细胞里联合测量。</span>
  </article>
  <article>
    <strong>空间转录组</strong>
    <span>保留组织位置，把表达状态放回空间结构和细胞邻域。</span>
  </article>
</div>

## scRNA-seq 的基本原理

多数高通量 scRNA-seq 流程可以拆成五步：单细胞分隔、mRNA 捕获、反转录、细胞条形码和 UMI 标记、测序后按条形码还原表达矩阵。Tang 等人在 2009 年展示了单细胞 mRNA-seq 的早期路线，后续微流控和液滴技术让单细胞转录组进入高通量阶段 <a id="cite-1-1" href="#ref-1">[1]</a>。

<div class="flow-strip">
  <span>分隔单细胞</span>
  <span>捕获 mRNA</span>
  <span>加入条形码/UMI</span>
  <span>建库测序</span>
  <span>比对或伪比对</span>
  <span>生成计数矩阵</span>
  <span>质控与过滤</span>
  <span>下游分析</span>
</div>

## UMI 为什么重要

UMI 用随机分子标签标记原始 RNA 分子，帮助区分 PCR 扩增副本和真实分子数。它不能消除所有偏倚，但能显著改善分子计数的可解释性。

## ATAC-seq 与染色质开放

ATAC-seq 使用 Tn5 转座酶优先进入开放染色质区域，并把测序接头插入这些区域。Buenrostro 等人在 2013 年提出 ATAC-seq 后，它迅速成为低输入量染色质可及性分析的重要方法 <a id="cite-2-1" href="#ref-2">[2]</a>。单细胞 ATAC-seq 则把调控层面的异质性拆到单细胞分辨率。

## 空间转录组

空间转录组回答“表达状态在组织中在哪里”。Stahl 等人 2016 年提出的 spatial transcriptomics 使用带空间条形码的阵列捕获组织切片中的 RNA <a id="cite-3-1" href="#ref-3">[3]</a>。这类方法牺牲或调整了某些分辨率、捕获效率和覆盖度，但换来了组织结构信息。

## 多组学测序

CITE-seq 通过寡核苷酸标记抗体同时读取 RNA 和表面蛋白，适合免疫细胞注释 <a id="cite-4-1" href="#ref-4">[4]</a>。10x Multiome 等方法则把 RNA 和 ATAC 放在同一细胞中联合测量，适合调控解释。

<div class="doc-callout warning">
  <strong>技术选择决定问题边界</strong>
  <p>scRNA-seq 很适合发现细胞状态，但不擅长直接证明蛋白活性；空间转录组适合组织定位，但不同平台的单细胞分辨率差异很大；ATAC-seq 能提示调控潜力，但需要和表达、转录因子结合基序、染色质足迹等证据一起解释。</p>
</div>

## 从读段到矩阵，一格数字是怎样来的

用一个抽象记录表理解带分子标签的转录组计数。下面仅用符号代替标签，不是真实序列。假定比对、特征归属和条形码校正已经完成。

| 细胞标签 | 归属基因 | 分子标签 | 支持读段数 |
|---|---|---|---:|
| 甲 | X | u1 | 8 |
| 甲 | X | u2 | 1 |
| 甲 | Y | u1 | 3 |
| 乙 | X | u1 | 6 |

在这个简化例子中，甲细胞的 X 计数为 2，而不是 9。Y 的同名标签和乙细胞的同名标签在其他分组中，不能跨细胞或跨基因一起去重。最终有 18 条读段、4 个分子记录、2 个细胞标签。真正的软件还要处理标签碰撞、读段归属歧义和测序误差。

### 计数为零究竟是哪一步的零？

最初就没有目标转录本、分子未被捕获、读段不能唯一归属、该特征在后续过滤中被删除，是四种不同情形。最后一种甚至不应该是一格零：若整个基因不在矩阵列中，查询失败与观测到零有本质差别。合并多个样本时，直接补齐缺失列为零可能制造样本特异的假信号。

### 三种技术看似都是矩阵，分母却不同

| 数据对象 | 一行的意义（转为观察 × 特征后） | 总量变化的另一种解释 |
|---|---|---|
| 单细胞 RNA 计数 | 被保留的条形码 | 捕获效率和 RNA 总量共同影响 |
| 单核开放染色质 | 细胞核对应的片段记录 | 可检测片段与峰集合变化 |
| 多细胞空间点位 | 带坐标的采样区域 | 覆盖组织面积、局部细胞数和组成共同变化 |

因此同一个“每行总量归一化”操作在三者中消除的尺度不同。对空间点位尤其要先看组织覆盖，不能把两个点的总计数差直接换算成细胞数。参见 [10x 矩阵文件定义](https://www.10xgenomics.com/support/software/cell-ranger/9.0/analysis/cr-outputs-mex-matrices) 和 [P5 点位案例](/practice/spatial)。

## 自检问题

::: details 1. 条形码和 UMI 分别解决什么问题？
细胞条形码区分来源液滴，UMI 区分原始分子及其扩增副本。
:::

::: details 2. 为什么 scRNA-seq 计数矩阵不是原始生物分子状态的完整复制？
捕获与测序只抽到了部分分子，解离、扩增和比对也会影响计数。
:::

::: details 3. ATAC-seq 的信号为什么可以反映染色质开放？
转座酶较容易接近开放区域；插入偏好与测序深度也会影响信号。
:::

::: details 4. 空间转录组和基于组织解离的 scRNA-seq 各自失去了什么信息？
解离会丢失原位置；空间平台的分辨率或捕获效率可能有限，一个点位不一定对应单个细胞。
:::


## 参考文献

<span id="ref-1">[1]</span> Tang, F. et al. mRNA-Seq whole-transcriptome analysis of a single cell. *Nature Methods* 6, 377-382 (2009). [Nature Methods](https://www.nature.com/articles/nmeth.1315) [↩](#cite-1-1)

<span id="ref-2">[2]</span> Buenrostro, J. D. et al. Transposition of native chromatin for fast and sensitive epigenomic profiling of open chromatin. *Nature Methods* 10, 1213-1218 (2013). [Nature Methods](https://www.nature.com/articles/nmeth.2688) [↩](#cite-2-1)

<span id="ref-3">[3]</span> Stahl, P. L. et al. Visualization and analysis of gene expression in tissue sections by spatial transcriptomics. *Science* 353, 78-82 (2016). [Science](https://www.science.org/doi/10.1126/science.aaf2403) [↩](#cite-3-1)

<span id="ref-4">[4]</span> Stoeckius, M. et al. Simultaneous epitope and transcriptome measurement in single cells. *Nature Methods* 14, 865-868 (2017). [Nature Methods](https://www.nature.com/articles/nmeth.4380) [↩](#cite-4-1)
