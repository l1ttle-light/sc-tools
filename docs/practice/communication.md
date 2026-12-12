# P7 · 同一份数据，两张通讯网络

**为什么网络从 49 条边变成 53 条，模型分数却一项也没变？** 下面用同一份外周血对照样本、同一个候选库和同一组参数，分别进行 100 次和 1,000 次细胞群标签置换。图中显示的是 CellChat 实际计算的候选关系，不是观察到的蛋白结合，也不是干扰素条件间的比较 <a id="cite-1-1" href="#ref-1">[1]</a>。

## 从群间数量查到单个配体受体对

<NetworkPlot />

共有 8 个发送群、8 个接收群和 175 个候选配体受体对，包含同群方向。11,200 个组合中有 68 个分数大于零。按 `aggregateNet` 默认分支的严格判据，100 次置换保留的 49 项在 1,000 次中全部保留，另有 4 项越过阈值。这里没有做跨候选的多重检验校正。

## 三种结果怎么读

| 发送 → 接收 | 配体受体对 | 分数 | P 值，100 → 1,000 次 |
|---|---|---:|---:|
| 巨核细胞 → CD8 T 细胞 | PF4_CXCR3 | 0.059262 | 0.00 → 0.000 |
| CD14+ 单核细胞 → FCGR3A+ 单核细胞 | PPIA_BSG | 0.006828 | 0.05 → 0.041 |
| B 细胞 → CD8 T 细胞 | PPIA_BSG | 0.004082 | 0.10 → 0.110 |

**保留例**是本次最高分，发送群仅有 20 个细胞。分数是表达汇总经模型变换后的相对指标，不能解读为 5.93% 的接触概率。零只表示没有置换分数严格超过实测分数。

**边界例**是 100 次中唯一恰好等于 0.05 的非零项。5 次超过观测分数时，严格小于 0.05 的条件不成立；1,000 次中有 41 次超过，才被计入。不是配体表达突然增强了。

**未通过例**选用同一配体受体对，但改变发送和接收群。两次都有正分数，却都不能排除标签置换下的常见波动。未通过不等于生物学上不存在。

## 按三个分母复核网络

- 方向组合共 `8 × 8 = 64` 种，包含同群方向；一对群之间可以有多个配体受体对。
- 方向与分子对的组合共 `64 × 175 = 11,200` 个；其中 68 个模型分数大于零。这里的分母不是所有可能的生物互作，而是这次进入计算的候选。
- 在这 68 个非零组合中，严格通过的比例从 `49/68 ≈ 72.1%` 变为 `53/68 ≈ 77.9%`。新增 4 个组合不等于多了 4 种细胞群方向，更不意味着发生了新的相互作用。

试着只保留 `PPIA_BSG`，再比较不同方向。若一个方向在图里消失，先查原分数是否为零、是否被阈值挡住，最后再讨论生物学差异。这里两个网络的细胞完全相同，已知变化来自计算设置。

## 样本选择和输入

复用 [P2](./paired) 下载的公开数据 [EH2259](https://bioconductor.org/packages/release/bioc/vignettes/muscat/inst/doc/analysis.html)，只保留对照条件、有供体和细胞注释的单细胞条目。先计算每位供体最小群的细胞数，选这个数最大的一位；选择过程不查看通讯结果。这样能保留小群，但不能代表一般人群。

| B 细胞 | CD14+ 单核 | CD4 T | CD8 T | 树突细胞 | FCGR3A+ 单核 | 巨核细胞 | NK 细胞 |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 453 | 779 | 848 | 179 | 30 | 252 | 20 | 177 |

输入为 35,635 个基因 × 2,738 个细胞。每列按总计数换算到一万，再取 `log1p`。仅使用人类库中分泌信号条目，分组采用原注释。群表达取三均值，不按群体大小加权，最小细胞数为 10，随机种子为 42。与[通用工具示例](/tools/cellchat)相比，这里收窄了数据库范围，且不依赖快速秩和检验扩展包。

## 复算与核对

先准备[案例环境](./)。CellChat 不在基础环境内；建议在独立环境里准备编译工具，再在 R 中安装以下依赖和指定版本。实测 R 4.4.2、CellChat 2.2.0.9001。仅版本号不足以定位开发版代码，下面固定到此次使用的[源码提交](https://github.com/jinworks/CellChat/tree/75253cd0c9e68410e6e721a6d3a0419a1d7e358f)。

```r
install.packages(c("BiocManager", "remotes"))
BiocManager::install(c("ComplexHeatmap", "BiocNeighbors"), update = FALSE)
remotes::install_github(
  "jinworks/CellChat", ref = "75253cd0c9e68410e6e721a6d3a0419a1d7e358f",
  upgrade = "never"
)
```

```bash
Rscript --vanilla scripts/07_kang.R
Rscript --vanilla scripts/11_cellchat.R
```

已有 P2 的 `results/kang/kang.rda` 时可以跳过第一行。两次计算从同一个候选对象出发，脚本核对每一条边的身份和分数。输出目录为 `results/cellchat/`。

| 文件 | 复核内容 |
|---|---|
| `edges.csv` | 每行一个方向及配体受体对，含 `score`, `p100`, `p1000`，保留零分组合 |
| `count_100.csv`, `count_1000.csv` | 两张 8 × 8 的保留条数表，按行发送、按列接收 |
| `weight_100.csv`, `weight_1000.csv` | 对应方向保留的模型分数之和，不是条数 |
| `versions.txt` | 软件版本和会话信息 |

::: details 查看网络计算脚本
<<< ../../scripts/11_cellchat.R
:::

::: details 如何还原 P6 与 P7 的网页数据？
完成 P6 和 P7 后，在同一输出根目录执行 `Rscript --vanilla scripts/13_case_tables.R`。脚本逐格核对两种置换次数下的计数和权重，再在 `results/teaching/` 生成 `network.json` 和 `sensitivity.json`。网页展示的是预先算好的汇总值，不会在浏览器里重跑模型。

<<< ../../scripts/13_case_tables.R
:::

[算法和源码逐步解读](/algorithms/cellchat) · [置换 P 值](/statistics/sensitivity) · [精读原论文](/papers/cellchat)

## 参考资料

<span id="ref-1">[1]</span> [Jin 等，CellChat 细胞通讯推断与分析，Nature Communications, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7889871/)。 [↩](#cite-1-1)

<script setup>
import NetworkPlot from '../.vitepress/theme/NetworkPlot.vue'
</script>
