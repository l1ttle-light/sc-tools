# 参考资料

## 常用术语

| 缩写 | 中文 | 延伸 |
|---|---|---|
| UMI | 唯一分子标识符 | [测序原理](/biology/sequencing-principles) |
| QC / HVG | 质量控制 / 高变基因 | [案例 P1](/practice/raw-matrix-to-report) |
| PCA / UMAP | 主成分分析 / 统一流形逼近与投影 | [降维原理](/algorithms/) |
| FDR | 错误发现率 | [统计推断](/statistics/counts) |
| VAE / ELBO | 变分自编码器 / 证据下界 | [scVI](/algorithms/scvi/) |
| BCR / TCR | B 细胞受体 / T 细胞受体 | [抗原识别](/biology/antigen-recognition-presentation) |
| ISGF3 / ISRE | 干扰素刺激基因因子 3 / 干扰素刺激应答元件 | [干扰素信号](/biology/interferon) |
| BH | Benjamini-Hochberg 多重检验校正 | [阈值和稳定性](/statistics/sensitivity) |

## 中英文对照：容易混用的词

| 中文 | 英文或代码 | 判别要点 |
| --- | --- | --- |
| 原始计数 | raw counts | [AnnData](/tools/anndata/object-structure-io) 的 `raw` 只是快照，不承诺计数单位 |
| 按样本汇总 | pseudobulk | 按供体、条件和类型把细胞计数求和，保留重复 |
| 检出率 | detection rate | 至少检出一次的细胞比例，不是该基因在总计数中的占比 |
| 细胞丰度 | abundance | [组成变化](/methods/comparisons)依赖分母，不等于表达差异 |
| 技术批次 | batch | 采集或处理来源，不能默认等同于供体或实验条件 |
| 对数倍数变化 | log fold change | 分子、分母调换时符号相反；对数底决定数值 |
| 邻接矩阵 | adjacency matrix | 行列都对应细胞或点位，边权不一定是距离 |
| 逆离散度 | inverse dispersion | [负二项模型](/algorithms/scvi/)中需核对方差参数化 |
| 标签置换 | label permutation | 交换什么标签决定所检验的零假设 |
| 逐一剔除 | leave-one-out | [P6](/practice/sensitivity)去掉的是一位供体的完整配对 |

## 核心论文与引用导出

<a :href="$docPath('/core-studies.bib')" download>下载核心论文 BibTeX（6 篇）</a>

| 主题与期刊 | 原文 DOI | 对应阅读 |
| --- | --- | --- |
| Kang 等，2018，Nature Biotechnology | [10.1038/nbt.4042](https://doi.org/10.1038/nbt.4042) | [多供体设计](/papers/kang) |
| Squair 等，2021，Nature Communications | [10.1038/s41467-021-25960-2](https://doi.org/10.1038/s41467-021-25960-2) | [差异表达假阳性](/papers/squair) |
| Jin 等，2021，Nature Communications | [10.1038/s41467-021-21246-9](https://doi.org/10.1038/s41467-021-21246-9) | [通讯图阅读](/papers/cellchat) |
| Korsunsky 等，2019，Nature Methods | [10.1038/s41592-019-0619-0](https://doi.org/10.1038/s41592-019-0619-0) | [Harmony](/algorithms/harmony/) |
| Lopez 等，2018，Nature Methods | [10.1038/s41592-018-0229-2](https://doi.org/10.1038/s41592-018-0229-2) | [scVI](/algorithms/scvi/) |
| Wolf 等，2018，Genome Biology | [10.1186/s13059-017-1382-0](https://doi.org/10.1186/s13059-017-1382-0) | [Scanpy](/tools/scanpy/) |

条目来自 [Crossref](https://www.crossref.org/)。Kang 论文在线发表于 2017 年 12 月，卷期使用 2018 年。论文解释方法设计，当前接口与默认参数仍应核对对应软件版本。

## 官方资料

- [Scanpy documentation](https://scanpy.readthedocs.io/)
- [Scanpy PBMC3k clustering tutorial](https://scanpy.scverse.org/en/stable/tutorials/basics/clustering-2017.html)
- [AnnData documentation](https://anndata.readthedocs.io/)
- [AnnData getting started tutorial](https://anndata.readthedocs.io/en/stable/tutorials/notebooks/getting-started.html)
- [scverse project](https://scverse.org/)
- [Seurat official website](https://satijalab.org/seurat/)
- [Seurat PBMC 3K guided tutorial](https://satijalab.org/seurat/articles/pbmc3k_tutorial)
- [Seurat essential commands](https://satijalab.org/seurat/articles/essential_commands)
- [scvi-tools documentation](https://docs.scvi-tools.org/)
- [scvi-tools quick start](https://docs.scvi-tools.org/en/stable/tutorials/notebooks/quick_start/api_overview.html)
- [CellTypist documentation](https://celltypist.readthedocs.io/)
- [Squidpy documentation](https://squidpy.readthedocs.io/)
- [inferCNV documentation](https://github.com/broadinstitute/infercnv)
- [CellChat tutorial](https://github.com/jinworks/CellChat)
- [CellPhoneDB documentation](https://cellphonedb.readthedocs.io/)
- [NicheNet tutorial](https://github.com/saeyslab/nichenetr)
- [LIANA documentation](https://liana-py.readthedocs.io/)
- [scVelo documentation](https://scvelo.readthedocs.io/)
- [Muon documentation](https://muon.readthedocs.io/)
- [decoupler documentation](https://decoupler.readthedocs.io/)

## 生物学与组学基础

- Crick, F. Central dogma of molecular biology. *Nature* 227, 561-563 (1970). [Nature](https://www.nature.com/articles/227561a0)
- International Human Genome Sequencing Consortium. Initial sequencing and analysis of the human genome. *Nature* 409, 860-921 (2001). [Nature](https://www.nature.com/articles/35057062)
- Wang, Z., Gerstein, M. & Snyder, M. RNA-Seq: a revolutionary tool for transcriptomics. *Nature Reviews Genetics* 10, 57-63 (2009). [Nature Reviews Genetics](https://www.nature.com/articles/nrg2484)
- Aebersold, R. & Mann, M. Mass-spectrometric exploration of proteome structure and function. *Nature* 537, 347-355 (2016). [Nature](https://www.nature.com/articles/nature19949)
- Human Microbiome Project Consortium. Structure, function and diversity of the healthy human microbiome. *Nature* 486, 207-214 (2012). [Nature](https://www.nature.com/articles/nature11234)
- Vandereyken, K. et al. Methods and applications for single-cell and spatial multi-omics. *Nature Reviews Genetics* 24, 494-515 (2023). [Nature Reviews Genetics](https://www.nature.com/articles/s41576-023-00580-2)
- Baysoy, A. et al. The technological landscape and applications of single-cell multi-omics. *Nature Reviews Molecular Cell Biology* (2023). [Nature Reviews Molecular Cell Biology](https://www.nature.com/articles/s41580-023-00615-w)

## 测序技术

- Tang, F. et al. mRNA-Seq whole-transcriptome analysis of a single cell. *Nature Methods* 6, 377-382 (2009). [Nature Methods](https://www.nature.com/articles/nmeth.1315)
- Buenrostro, J. D. et al. Transposition of native chromatin for fast and sensitive epigenomic profiling of open chromatin. *Nature Methods* 10, 1213-1218 (2013). [Nature Methods](https://www.nature.com/articles/nmeth.2688)
- Stahl, P. L. et al. Visualization and analysis of gene expression in tissue sections by spatial transcriptomics. *Science* 353, 78-82 (2016). [Science](https://www.science.org/doi/10.1126/science.aaf2403)
- Stoeckius, M. et al. Simultaneous epitope and transcriptome measurement in single cells. *Nature Methods* 14, 865-868 (2017). [Nature Methods](https://www.nature.com/articles/nmeth.4380)

## 免疫学与微环境

- Murphy, K. & Weaver, C. *Janeway's Immunobiology*. 9th ed. Garland Science (2017). 中文版：《詹韦免疫生物学：原书第九版》，科学出版社，2022。
- Janeway, C. A. Jr. & Medzhitov, R. Innate immune recognition. *Annual Review of Immunology* 20, 197-216 (2002). [Annual Reviews](https://www.annualreviews.org/doi/10.1146/annurev.immunol.20.083001.084359)
- Binnewies, M. et al. Understanding the tumor immune microenvironment (TIME) for effective therapy. *Nature Medicine* 24, 541-550 (2018). [Nature Medicine](https://www.nature.com/articles/s41591-018-0014-x)
- [Blum 等，抗原加工途径，Annual Review of Immunology, 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC4026165/)
- [Ivashkiv 与 Donlin，I 型干扰素应答的调节，Nature Reviews Immunology, 2014](https://www.nature.com/articles/nri3581)

## 方法与复算

- [Kang 等，多供体单细胞测序](https://www.nature.com/articles/nbt.4042) · [配对与敏感性案例](/practice/sensitivity)
- [Jin 等，CellChat 模型](https://pmc.ncbi.nlm.nih.gov/articles/PMC7889871/) · [源码解读](/algorithms/cellchat)
- [Phipson 与 Smyth，随机置换 P 值](https://pubmed.ncbi.nlm.nih.gov/21044043/) · [置换次数对照](/practice/communication)

## 实践型补充

- [Single Cell Best Practices](https://www.sc-best-practices.org/)
- [Current best practices in single-cell RNA-seq analysis: a tutorial](https://www.embopress.org/doi/full/10.15252/msb.20188746)

## 本站使用原则

官方文档用于确认函数、参数和推荐流程；实践资料用于补充项目判断、质量控制和报告规范。遇到冲突时，以当前版本官方文档和实际数据分布为准。
