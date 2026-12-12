const terms = {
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
  NK: '自然杀伤细胞'
}
const pattern = new RegExp('\\b(' + Object.keys(terms).join('|') + ')\\b', 'g')

export function glossary(md) {
  const plain = md.renderer.rules.text
  md.renderer.rules.text = (tokens, i, ...args) => {
    const text = plain(tokens, i, ...args)
    if (args[1]?.indexing) return text
    return text.replace(pattern, word => '<abbr title="' + terms[word] + '">' + word + '</abbr>')
  }
}
