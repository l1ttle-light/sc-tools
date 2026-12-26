export const stages = [
  [
    ['中心法则与组学', '/biology/central-dogma-omics.html'],
    ['基因调控', '/biology/regulation.html'],
    ['免疫系统与微环境', '/biology/immunology-microenvironment.html']
  ],
  [
    ['测序原理', '/biology/sequencing-principles.html#count-example'],
    ['表达矩阵', '/statistics/matrix.html'],
    ['数据读写', '/tools/anndata/object-structure-io.html'],
    ['质量控制', '/methods/qc.html']
  ],
  [
    ['归一化', '/methods/normalization.html'],
    ['方差与协方差', '/statistics/variation.html'],
    ['高变基因', '/methods/features.html'],
    ['距离与投影', '/statistics/geometry.html'],
    ['降维与近邻', '/algorithms/pca-knn.html'],
    ['聚类与可视化', '/algorithms/umap-leiden.html'],
    ['细胞注释', '/methods/annotation.html'],
    ['矩阵计算实例', '/methods/worked-matrix.html']
  ],
  [
    ['实验设计', '/statistics/design.html'],
    ['差异表达与组成', '/methods/comparisons.html'],
    ['稳健性检验', '/statistics/sensitivity.html'],
    ['文献精读', '/papers/']
  ]
].map(group => group.map(([text, link]) => ({ text, link, path: link.split('#')[0] })))

export const lessons = stages.flat()
