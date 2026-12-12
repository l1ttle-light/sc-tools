# CellChat：从表达矩阵到有向网络

假设接收一个信号需要两种受体亚基。只看其中一个基因，即使表达很高，也不能说明完整受体存在。CellChat 的做法是把配体、受体复合物及辅助因子的知识放进同一套评分模型，然后询问：在给定的细胞群划分下，哪些群之间的表达组合比打乱标签时更突出 <a id="cite-1-1" href="#ref-1">[1]</a>？

以下对应 [CellChat v2 指定源码](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L63-L77) 的非空间、已有细胞注释分支。数字来自 [P7](/practice/communication)，不套用到其他版本或空间分支。

## 输入、维度与输出

<Mechanism :routes="views" />

| 对象或文件 | 格式与方向 | 内容检查 |
|---|---|---|
| `kang.rda` | R 序列化的 SingleCellExperiment 对象 | 这是本案例的上游文件，不是 CellChat 强制要求的格式 |
| `expr` | 稀疏数值矩阵，基因 × 细胞 | 非负归一化表达，行名与物种库的基因符号一致 |
| `meta` | 数据框，细胞 × 注释字段 | 行名与矩阵列名完全同序，群标签无缺失 |
| `obj@LR$LRsig` | 候选关系表 | 一条关系可以引用多个基因组成的复合物 |
| `obj@net$prob`, `obj@net$pval` | 两个同维三维数组 | 依次为发送群、接收群、配体受体对 |
| `obj@net$count`, `obj@net$weight` | 两个群 × 群矩阵 | 一张数保留的关系条数，一张加总其分数 |

如果从 AnnData 开始，细胞通常在行上，转换时要同时核对转置和标识顺序。不能直接使用主成分、整合后的潜在坐标或带负数的中心化矩阵。`raw.use = TRUE` 在这里表示读取 `data.signaling` 而非平滑后的 `data.smooth`，并不要求原始 UMI 计数。

## 第一步：候选关系与群体汇总

先限定数据库类别，从表达矩阵取出信号相关基因，再根据群间表达差异筛选候选。一个配体受体对成为候选，并不表示它在每个方向都有非零分数。未被数据库收录、未通过筛选、得到零分和未通过置换阈值是四种不同情况。

程序先用信号表达矩阵的全局最大值缩放，再在各群内部对每个基因求[三均值](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L878-L882)：

**三均值 = (下四分位数 + 2 × 中位数 + 上四分位数) / 4**

例如一个假设的群内表达序列为 `0, 0, 0, 0, 1`，按默认分位数算法，三均值是 0，而算术均值为 0.2。少数细胞表达很高时，两种汇总给出的群体信息不同。这是教学算例，不是 P7 的测量值。

## 第二步：复合物与饱和效应

对于需要多个亚基的复合物，程序用相关亚基的群表达计算几何均值。两个亚基时就是两者乘积的平方根。任一项为零，组合也会得到零；反过来，两个群平均值都为正不能保证两个亚基在同一个细胞内共存。

[接收端的表达](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L111-L124)还会乘以促进型共受体因子，再除以抑制型共受体因子。令 `L` 为发送群配体表达，`R` 为接收群调整后的受体表达，令 `u = L × R`。程序对每个配体受体对计算一个群 × 群的矩阵，核心是 [Hill 饱和函数](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L220-L224)：

<p><strong>基础分数 = u<sup>n</sup> / (K<sub>h</sub><sup>n</sup> + u<sup>n</sup>)</strong></p>

这里用代码中的 `Kh` 表示半饱和参数，默认 `Kh = 0.5`, `n = 1`。此时函数就是 `u / (0.5 + u)`。当 `u = 0.5` 时基础分数为 0.5；继续增加表达乘积，边际增量会变小。该参数不是对当前样本实际测定的结合常数。

[最终分数](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L231-L256)还要乘以激动因子、拮抗因子、群体丰度和空间因子。P7 不按群体丰度加权，也没有组织坐标，后两项均为 1。改变数据库、汇总方法或归一化范围会影响尺度，不能跨项目直接比较分数大小。

## 第三步：把一次观测与标签置换比较

固定表达和候选集合，打乱细胞的分组标签，保留各群细胞数，重算分数。[源码](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L302-L313)统计置换分数**严格大于**观测分数的次数，再除以置换总次数。观测为零的条目被置为 `P = 1`。这里检验的是表达与分组的关联，不是不同供体之间的处理差异。

同一个版本中，两个汇总函数的阈值细节有区别：

| 函数与默认分支 | 被置零的条件 | 当 P 恰为 0.05 |
|---|---|---|
| [computeCommunProbPathway](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L350-L359) | `p > thresh` | 可计入通路 |
| [aggregateNet](https://github.com/jinworks/CellChat/blob/75253cd0c9e68410e6e721a6d3a0419a1d7e358f/R/modeling.R#L403-L413) | `p >= thresh` | 不计入群间条数和权重 |

因此对照两张网络时，先确认是配体受体层还是通路层、计算的是权重还是条数、是否保留等号。仅仅比较图上的线条数很容易误判。

## 从代码追到结果

```r
# obj: 已在同一轮计算中执行 aggregateNet 的对象
s <- obj@net$prob
p <- obj@net$pval
keep <- s > 0 & p < 0.05
counts <- apply(keep, c(1, 2), sum)
weights <- apply(s * keep, c(1, 2), sum)
stopifnot(all(counts == obj@net$count))
stopifnot(max(abs(weights - obj@net$weight)) < 1e-8)
```

[P7 的交互矩阵](/practice/communication)以条数着色。把置换次数从 100 改成 1,000 后，`PPIA_BSG` 的一个方向从不计入变为计入。分数保持 0.006828，变化的是对背景尾部的估计。查看[为什么 P 值可以显示为零](/statistics/sensitivity)。

## 为什么边的数量和总权重可能反向变化？

做一个手算例子。甲方向有三个通过的分子对，分数分别为 0.01、0.02、0.03；乙方向只有一个，分数为 0.09。按数量排序甲在前，按总权重排序乙在前。若甲的第三项因置换阈值被排除，数量从 3 降至 2，总权重从 0.06 降至 0.03，前两项本身并没有减弱。

因此读汇总网络时应保存三层中间结果：候选库中是否有这一项、未按显著性过滤的分数、最终汇总是否纳入。只拿两张网络相减，会把候选库变化、表达变化和筛选变化混成一种差异。对照 [P7 的真实边界项](/practice/communication)。

## 参考资料

<span id="ref-1">[1]</span> [Jin 等，CellChat 模型原文，Nature Communications, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7889871/)。 [↩](#cite-1-1)

[官方仓库](https://github.com/jinworks/CellChat) · [使用教程](/tools/cellchat) · [论文图 3 精读](/papers/cellchat)

<script setup>
import Mechanism from '../.vitepress/theme/Mechanism.vue'
const views = [
  { title: '从输入到网络', steps: [
    ['输入', '35,635 个基因 × 2,738 个细胞', '另有 2,738 行注释，细胞名与表达矩阵的列名一一对应。'],
    ['候选', '8 个细胞群，175 对配体受体', '数据库限定候选范围，群内表达汇总和复合物规则决定各个方向的输入。'],
    ['评分', '8 × 8 × 175 个位置', '每个位置记录模型分数，并通过标签置换得到同维度的 P 值。'],
    ['汇总', '两张 8 × 8 的有向矩阵', '沿第三轴统计通过条件的条数或分数之和。对角线表示群内方向。']
  ], note: 'P7 的非空间分支。维度来自实际运行，不表示每个位置都有证据。' },
  { title: '追踪一条候选边', steps: [
    ['发送', 'CD14 阳性单核细胞', '在发送端考察配体 PPIA 的群表达。'],
    ['接收', 'FCGR3A 阳性单核细胞', '在接收端考察受体 BSG 的群表达。'],
    ['观测', '同一个方向，分数 0.006828', '两轮计算使用相同的表达、群标签、数据库与候选。'],
    ['判断', '100 次未计入，1,000 次计入', '置换 P 值为 0.05 和 0.041，默认汇总用严格小于号。']
  ], note: '这是数据库定义的信号方向，并非直接观察到蛋白从一群细胞移动到另一群。' }
]
</script>
