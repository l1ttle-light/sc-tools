const terms = {
  RNA: '核糖核酸。测序读段反映捕获到的分子，不能直接代表蛋白活性',
  DNA: '脱氧核糖核酸，储存遗传信息',
  mRNA: '信使核糖核酸，为翻译提供模板',
  GLM: '广义线性模型，用连接函数把响应均值和线性预测量联系起来',
  GSEA: '基因集富集分析，考察集合成员在排序中的集中程度',
  NB: '负二项分布，可描述方差超过均值的计数',
  UMI: '唯一分子标识符，用于区分原始分子和扩增副本',
  HVG: '高变基因，变异度相对突出的基因',
  PCA: '主成分分析，寻找解释主要变异的正交方向',
  UMAP: '统一流形逼近与投影，常用于低维可视化',
  ELBO: '证据下界，变分推断常用的优化目标',
  QC: '质量控制，识别技术噪声和异常观测',
  FDR: '错误发现率，错误发现比例的期望',
  PBMC: '外周血单个核细胞',
  TCR: 'T 细胞受体',
  BCR: 'B 细胞受体',
  MHC: '主要组织相容性复合体',
  CNV: '拷贝数变异',
  VAE: '变分自编码器',
  ZINB: '零膨胀负二项分布',
  IFNAR: 'I 型干扰素受体',
  ISGF3: '干扰素刺激基因因子 3，由 STAT1、STAT2 和 IRF9 组成',
  ISRE: '干扰素刺激应答元件',
  BH: 'Benjamini-Hochberg 多重检验校正方法',
  IFN: '干扰素，一组参与免疫信号传递的细胞因子',
  ISG: '干扰素刺激基因',
  DC: '免疫学中常指树突状细胞；皮肤发育图中也可能指真皮凝聚细胞',
  APC: '抗原提呈细胞，需结合上下文确认缩写',
  HLA: '人类白细胞抗原',
  TSS: '转录起始位点',
  KNN: 'K 近邻，按距离为每个观测选择邻居',
  UTR: '非翻译区',
  LFC: '对数倍数变化，需确认对数底和比较方向',
  CPM: '每百万计数',
  ATAC: '转座酶可及染色质测定',
  ADT: '抗体衍生标签',
  NK: '自然杀伤细胞'
}
const topics = [
  ['DNA RNA mRNA UTR', '分子与表达', '/biology/central-dogma-omics.html'],
  ['TSS ATAC ADT UMI', '测序与读段', '/biology/sequencing-principles.html'],
  ['QC PBMC', '质控实例', '/practice/raw-matrix-to-report.html'],
  ['HVG', '特征选择', '/methods/features.html'],
  ['PCA KNN', '降维与近邻', '/algorithms/pca-knn.html'],
  ['UMAP', '图与布局', '/algorithms/umap-leiden.html'],
  ['VAE ELBO', '变分推断', '/statistics/variational.html'],
  ['ZINB NB', '计数模型', '/algorithms/scvi/'],
  ['GLM LFC CPM', '计数与深度', '/statistics/regression.html'],
  ['BH FDR', '统计检验', '/statistics/counts.html'],
  ['GSEA', '富集分析', '/algorithms/rank-enrichment.html'],
  ['TCR BCR MHC HLA APC', '抗原识别', '/biology/antigen-recognition-presentation.html'],
  ['IFNAR ISGF3 ISRE IFN ISG', '干扰素信号', '/biology/interferon.html'],
  ['DC NK', '细胞图谱', '/biology/common-cell-types.html'],
  ['CNV', '拷贝数分析', '/tools/infercnv/']
]
export const entries = topics.flatMap(([keys, topic, link]) =>
  keys.split(' ').map(key => ({ key, meaning: terms[key], topic, link }))
)
const pattern = new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'g')

export function glossary(md) {
  const plain = md.renderer.rules.text
  md.renderer.rules.text = (tokens, i, ...args) => {
    const text = plain(tokens, i, ...args)
    if (args[1]?.indexing) return text
    return text.replace(pattern, word => '<abbr title="' + terms[word] + '">' + word + '</abbr>')
  }
}
