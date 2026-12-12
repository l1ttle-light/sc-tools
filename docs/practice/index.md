# 实战模拟

七个案例使用四份公开数据。图和数值是本地复算结果，不是论文原图，也不是模拟测量。P2 为 P3、P6 和 P7 准备输入，P4 和 P5 共享肿瘤视野，P5 另含空间转录组对照。

| 项目 | 研究问题 | 数据与方法 |
|---|---|---|
| [P1 · 质控与注释](./raw-matrix-to-report) | 聚类能否直接当作细胞类型？ | PBMC3k，Scanpy 与 scDblFinder |
| [P2 · 配对差异表达](./paired) | 同一供体的单核细胞如何变化？ | Kang，按样本汇总与 edgeR |
| [P3 · 整合对照](./integration) | 供体混合和保留生物差异能否兼顾？ | 同一子集，PCA、Harmony、scVI |
| [P4 · 肿瘤微环境](./tumor) | 细胞比例能代表组织全貌吗？ | 乳腺肿瘤成像质谱，细胞组成 |
| [P5 · 空间邻域](./spatial) | 观察到的相邻是否超出随机期望？ | 成像视野与 Visium 切片，置换及空间相关 |
| [P6 · 逐供体重算](./sensitivity) | 少一对样本会改变结论吗？ | Kang，固定基因集合的八次配对重算 |
| [P7 · 通讯网络](./communication) | 置换次数为什么影响网络边数？ | Kang 对照样本，CellChat 与置换检验 |

## 运行环境

[下载本版案例脚本与配置](/examples.zip) · [项目仓库](https://github.com/l1ttle-light/sc-tools)

在解压后的项目根目录执行。P1、P2、P4、P5 和 P6 使用基础环境；[P3](./integration) 另需安装模型包，[P7](./communication) 另需安装指定版本的 CellChat。首次运行需要联网下载公开数据。已有结果会被同名文件替换，设置 `SC_OUTPUT` 可分开存放。

```bash
conda env create -f environment.yml
conda activate sc-tools-pbmc
bash scripts/run_pbmc_pipeline.sh
Rscript --vanilla scripts/07_kang.R
Rscript --vanilla scripts/12_sensitivity.R
python scripts/09_spatial.py
python scripts/10_visium.py
```

本次复算使用现有 Python 3.10 与 R 4.4.2 环境，所附环境文件用于新建环境，并非完整依赖锁。不同平台或依赖版本可能改变聚类编号和模型结果。P1 的默认下载缓存在 `data/`，P2 的数据在 `results/kang/`，P4 的 `imc.h5ad` 首次下载至输出根目录。

## 两条复算路线

- **应答是否稳定**：[干扰素信号](/biology/interferon) → [P2 配对分析](./paired) → [P6 逐供体重算](./sensitivity)。从原始配对方向读到重新拟合后的效应。
- **网络能否验证机制**：[CellChat 论文](/papers/cellchat) → [算法拆解](/algorithms/cellchat) → [P7 单样本网络](./communication)。从数据库候选读到置换阈值。

完成 P2 并安装 P7 的额外依赖后运行 `Rscript --vanilla scripts/11_cellchat.R`。P6、P7 都已完成时，可用 `Rscript --vanilla scripts/13_case_tables.R` 导出两个交互图的汇总数据。

## 七个案例之间，哪些结果能接着用？

| 路线 | 固定什么 | 改变什么 | 对照文件或结果 |
| --- | --- | --- | --- |
| [P1](./raw-matrix-to-report) | 一个外周血样本的细胞 | 标志组合、主成分数 | 逐细胞共检出、邻居交集 |
| [P2](./paired) → [P6](./sensitivity) | 同一套供体与细胞类型定义 | 每次移除一个完整配对 | 全模型与八组系数 |
| [P3](./integration) | 同一批细胞 | 构图表示 | 混合程度和类型保留 |
| [P4](./tumor) 与 [P5](./spatial) | 同一成像视野 | 统计分母和邻居数 | 细胞占比、空间结构 |
| [P7](./communication) | 同一输入与候选库 | 置换次数 | 非零得分和通过条目 |

P4 到 P5 沿用同一个成像视野，从细胞计数转到有方向的相邻关系。P5 后半的小鼠脑切片则是另一份数据，不能把点位对应到前面的单细胞。P2 到 P6 则需要保留同一套汇总计数与样本表。复算前先明确是要重建上游输入，还是只改变一项设置。
