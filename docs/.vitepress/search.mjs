// Only the index uses these terms. Visible titles and anchor IDs stay unchanged.
const topics = {
  'methods/worked-matrix.html': '手算 演算 全流程 七行计数 例题 矩阵',
  'statistics/notation.html': '求和 连乘 阶乘 对数 组合数',
  'statistics/calculus.html': '梯度 微分 导数 积分 链式法则',
  'statistics/regression.html': '泊松回归 广义线性模型 GLM 偏置项 offset',
  'algorithms/sctransform.html': 'SCT SCTransform 皮尔逊残差',
  'algorithms/trajectory.html': 'Monocle Monocle3 RNA velocity scVelo 拟时序 轨迹分析',
  'algorithms/neighbors.html': 'tSNE t-SNE Louvain 社区检测',
  'algorithms/rank-enrichment.html': 'Wilcoxon 秩和检验 富集分析 GSEA',
  'biology/t-cell-signal.html': 'TCR 受体信号 钙信号 NFAT',
  'biology/molecule-balance.html': 'RNA 蛋白 稳态 代谢通量',
  'biology/interferon.html': '干扰素 I型干扰素 一型干扰素 干扰素应答 IFN IFNB IFNAR ISG',
  'biology/antigen-recognition-presentation.html': '抗原 抗原提呈 抗原呈递 交叉提呈 交叉呈递 MHC',
  'biology/common-cell-types.html': '细胞图谱 细胞类型 常见细胞类型 标志基因 T细胞 B细胞 NK细胞 CD4+ CD8+ CD14 T cell B cell NK cell 四格表 共同检出 marker markers 细胞标记',
  'biology/immunology-roadmap.html': '詹韦 Janeway 免疫学 免疫系统',
  'biology/central-dogma-omics.html': '中心法则 基因组 转录组 代谢组 蛋白组 宏基因组 多组学',
  'biology/sequencing-principles.html': '测序原理 测序技术 测序方法 UMI 条形码',
  'methods/annotation.html': '细胞注释 细胞类型注释 手工注释',
  'methods/comparisons.html': '差异表达 差异分析 差异表达分析 差异丰度 组成分析 pseudobulk 伪批量',
  'methods/interpretation.html': '基因集富集分析 富集分数 GSEA 超几何分布 拟时序 RNA速率',
  'methods/qc.html': '质量控制 质量评估 环境RNA 空液滴',
  'algorithms/harmony/': '批次效应 批次校正 去批次 Harmony',
  'algorithms/scvi/': '变分自编码器 生成模型 VAE ELBO scVI',
  'algorithms/cellchat.html': '细胞通讯 细胞通信 配体受体 CellChat',
  'algorithms/pca-knn.html': '主成分分析 主成分 PCA KNN 近邻图 邻居图',
  'algorithms/umap-leiden.html': 'UMAP Leiden 聚类 社区发现',
  'statistics/matrix.html': '表达矩阵 矩阵 转置 行列 向量 求和',
  'statistics/variation.html': '方差 均值 标准差 协方差 相关系数',
  'statistics/probability.html': '概率 泊松分布 二项分布 Gamma分布 伽马分布',
  'statistics/geometry.html': '线性代数 投影 特征值 奇异值分解 SVD',
  'statistics/bayes.html': '贝叶斯 先验 后验 最大似然 似然',
  'statistics/variational.html': '变分推断 证据下界 KL散度 编码器 解码器',
  'methods/normalization.html': '归一化 对数变换 log1p 总计数 标准化区别',
  'methods/features.html': '标准化 高变基因 缩放 HVG',
  'statistics/counts.html': '错误发现率 FDR 多重检验 负二项分布',
  'statistics/design.html': '独立重复 伪重复 配对设计 混杂',
  'statistics/sensitivity.html': '置换检验 置换 敏感性分析 蒙特卡洛 P值',
  'practice/paired.html': '配对 配对分析 配对差异表达 edgeR P2',
  'practice/raw-matrix-to-report.html': 'PBMC3k 可复现 实战模板 h5ad P1',
  'practice/integration.html': '批次整合 数据整合 多样本整合 P3',
  'practice/spatial.html': '空间邻域 空间分析 空间转录组 P5',
  'tools/anndata/object-structure-io.html': 'AnnData 矩阵 数据结构 计数层 raw layers',
  'tools/scanpy/qc-preprocessing.html': 'Scanpy 质控 质量控制 双细胞 双细胞检测 Scrublet QC',
  'tools/celltypist/annotation-workflow.html': '自动注释 CellTypist 多数投票',
  'tools/infercnv/cnv-workflow.html': '拷贝数变异 拷贝数 CNV inferCNV',
  'tools/common-tools/': '工具清单 常用工具 工具选择',
  'references/': '术语 中英文对照 缩写 参考资料 参考文献 BibTeX'
}

const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })

export function searchIndex(base) {
  return {
    options: {
      fields: ['title', 'titles', 'text', 'topic', 'words'],
      extractField(doc, field) {
        if (field === 'topic') {
          if (doc.titles.length) return ''
          return topics[doc.id.slice(base.length).split('#')[0]] || ''
        }
        if (field === 'words') {
          return Array.from(segmenter.segment(doc.title || ''))
            .filter(word => word.isWordLike && word.segment.length > 1)
            .map(word => word.segment).join(' ')
        }
        return doc[field]
      }
    },
    searchOptions: {
      boost: { topic: 14, title: 5, words: 3, text: 1, titles: 0.5 },
      fuzzy: 0.1
    }
  }
}
