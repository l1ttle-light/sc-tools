# 液滴识别与质量控制

## 条形码不一定对应一个细胞

10x 未过滤矩阵含细胞相关条形码和背景。过滤矩阵已经做过细胞识别，但仍可能有低质量细胞或双细胞。两者都可含原始分子计数，“原始计数”和“未过滤液滴”不是同一个概念 <a id="cite-1-1" href="#ref-1">[1]</a>。

| 输入 | 首先检查 | 不能从中直接得到 |
|---|---|---|
| `raw_feature_bc_matrix` | 每通道条形码排序曲线、背景分布和细胞识别 | 每个条形码对应哪个真实细胞 |
| `filtered_feature_bc_matrix` | 上游识别方法与保留数量 | 完整空液滴背景 |
| 已处理的 h5ad | 主矩阵是否取过对数、是否还有全基因计数 | 仅凭文件名无法判断矩阵状态 |

## 三种噪声要分开看

- **空液滴**：可检出游离 RNA。EmptyDrops 比较表达组成与背景的差异，低计数群的选择会影响估计 <a id="cite-2-1" href="#ref-2">[2]</a>。
- **双细胞**：同一液滴捕获多个细胞。scDblFinder 的分类和分数是复核线索，同谱系双细胞尤其难区分。不要把预测分数当成生物学真值。
- **环境 RNA**：真实细胞也会混入游离转录本。红细胞相关基因在很多群中弱表达是排查线索，不是通用污染率。要做去污染，需单独验证背景来源及校正对真实标志的影响。

## 如何读图

![PBMC3k 过滤前后的小提琴图](/cases/qc_violin.png)

横向宽度表示局部密度。左图看检测基因数，两条虚线为教学界限；中图看总计数，未另设硬门槛；右图看线粒体比例的高尾。应逐样本复查，尤其留意被过滤群是否富集某个谱系。单核转录组不能照搬整细胞阈值。

[查看 P1 的过滤记录](/practice/raw-matrix-to-report) · [Scanpy 预处理](/tools/scanpy/qc-preprocessing)

## 参考资料

<span id="ref-1">[1]</span> [10x Genomics 矩阵定义](https://www.10xgenomics.com/support/software/cell-ranger/9.0/analysis/cr-outputs-mex-matrices)。 [↩](#cite-1-1)

<span id="ref-2">[2]</span> [DropletUtils 方法手册](https://bioconductor.org/packages/release/bioc/html/DropletUtils.html) · [scDblFinder 文档](https://bioconductor.org/packages/release/bioc/html/scDblFinder.html)。 [↩](#cite-2-1)
