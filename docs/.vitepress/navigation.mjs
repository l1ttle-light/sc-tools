const home = { text: '首页', link: '/' }
export const atlas = { text: '细胞图谱', link: '/biology/common-cell-types.html', compact: '图谱' }
const sections = [
  ['biology', '生物学知识', '生物学', '生物'],
  ['statistics', '数学与统计学基础', '统计基础', '统计'],
  ['methods', '单细胞分析方法', '分析方法', '方法'],
  ['tools', '单细胞相关工具', '工具教程', '工具'],
  ['algorithms', '算法详解', '算法详解', '算法'],
  ['practice', '实战模拟', '实战模拟', '实战'],
  ['papers', '文献精读与复现', '文献精读', '文献'],
  ['references', '参考资料', '参考资料', '资料']
].map(([slug, text, label, compact]) => ({ link: '/' + slug + '/', text, label, compact }))

export const navigation = [home, ...sections.slice(0, -1), atlas, sections.at(-1)]

const group = (text, items) => ({ text, items })
const pages = (prefix, entries) => entries.map(([slug, text]) => ({
  text, link: '/' + prefix + '/' + (slug && !slug.endsWith('/') ? slug + '.html' : slug)
}))
const tool = (slug, text, entries) => ({
  text, link: '/tools/' + slug + '/', collapsed: true, items: pages('tools/' + slug, entries)
})

export function buildSidebar(cells) {
  const cellGroups = [...new Set(cells.map(cell => cell.group))]
  const cellIndex = [
    group('细胞图谱', [{ ...atlas, text: '图谱与标志基因速查' }]),
    ...cellGroups.map(text => ({
      text, collapsed: true,
      items: pages('biology/cells', cells.filter(cell => cell.group === text).map(cell => [cell.slug, cell.name]))
    }))
  ]
  const resources = [
    group('常用速查', [atlas, ...pages('tools', [['common-tools/', '常用工具清单']]),
      ...pages('algorithms', [['template/', '算法解读模板']])]),
    group('案例与文献', [...pages('practice', [['', '实战案例与脚本']]), ...pages('papers', [['', '文献精读与复现']])])
  ]
  return {
    '/': [
      group('基础知识', sections.slice(0, 2)),
      group('分析与实践', sections.slice(2, 6)),
      group('查阅与拓展', [sections[6], atlas, sections[7]])
    ],
    '/biology/common-cell-types.md': cellIndex,
    '/biology/cells/': cellIndex,
    '/biology/': [
      group('分子与细胞', pages('biology', [
        ['', '生物学知识总览'], ['central-dogma-omics', '中心法则与组学层级'],
        ['regulation', '从基因调控到细胞命运'], ['sequencing-principles', '测序与技术偏倚'],
        ['common-cell-types', '细胞图谱与标志基因']
      ])),
      group('免疫学基础', pages('biology', [
        ['immunology-microenvironment', '免疫系统与微环境'], ['immunology-roadmap', '詹韦免疫学图谱'],
        ['innate-immunity', '固有免疫'], ['interferon', 'I 型干扰素与应答'],
        ['antigen-recognition-presentation', '抗原识别与提呈'],
        ['lymphocyte-development-activation', '淋巴细胞发育与活化'], ['adaptive-effector-immunity', '适应性免疫应答']
      ])),
      group('组织与疾病', pages('biology', [
        ['immune-states', '免疫器官、信号与耐受'], ['mucosal-disease-immunotherapy', '黏膜免疫、疾病与治疗']
      ]))
    ],
    '/statistics/': [group('数学与统计学基础', pages('statistics', [
      ['', '统计问题导航'], ['matrix', '从一个数字到矩阵'], ['variation', '均值、方差与协方差'],
      ['probability', '从抽样到计数分布'], ['design', '实验设计与独立重复'],
      ['counts', '计数分布与统计推断'], ['sensitivity', '敏感性分析与置换检验'],
      ['geometry', '从距离到矩阵分解'], ['bayes', '似然与贝叶斯更新'],
      ['variational', '从后验到变分自编码器']
    ]))],
    '/methods/': [group('单细胞分析方法', pages('methods', [
      ['', '从问题选择分析方法'], ['qc', '液滴识别与质量控制'],
      ['normalization', '归一化与对数变换'], ['features', '高变基因与标准化'], ['annotation', '降维、聚类与注释'],
      ['comparisons', '差异表达与组成变化'], ['interpretation', '通路、通讯与轨迹']
    ]))],
    '/tools/': [
      group('工具导航', pages('tools', [['', '工具总览'], ['common-tools/', '常用工具清单']])),
      group('数据与基础分析', [
        tool('anndata', 'AnnData', [['object-structure-io', '对象结构与读写']]),
        tool('scanpy', 'Scanpy', [
          ['setup-anndata', '环境与数据结构'], ['qc-preprocessing', '质控与预处理'],
          ['clustering-annotation', '降维、聚类与注释'], ['practical-notes', '经验与排坑']
        ]),
        tool('seurat', 'Seurat', [['pbmc-workflow', 'PBMC 标准流程']])
      ]),
      group('专题分析', [
        tool('scvi-tools', 'scvi-tools', [['integration-latent-space', '整合与潜空间']]),
        tool('celltypist', 'CellTypist', [['annotation-workflow', '自动注释流程']]),
        tool('squidpy', 'Squidpy', [['spatial-neighborhood', '空间邻域与图分析']]),
        tool('infercnv', 'inferCNV', [['cnv-workflow', '拷贝数变异推断']]),
        ...pages('tools', [['cellchat', 'CellChat']])
      ])
    ],
    '/algorithms/': [
      group('降维与聚类', pages('algorithms', [
        ['', '按任务选算法'], ['pca-knn', '主成分与近邻图'], ['umap-leiden', 'UMAP 与 Leiden']
      ])),
      group('整合与通讯', pages('algorithms', [
        ['harmony/', 'Harmony'], ['scvi/', 'scVI'], ['cellchat', 'CellChat 通讯模型']
      ])),
      group('阅读工具', pages('algorithms', [['template/', '算法解读模板']]))
    ],
    '/practice/': [
      group('基础流程', pages('practice', [
        ['', '案例总览与运行环境'], ['raw-matrix-to-report', 'P1 · PBMC3k 质控与注释'],
        ['paired', 'P2 · 配对差异表达'], ['integration', 'P3 · 三种表示对照']
      ])),
      group('组织与空间', pages('practice', [['tumor', 'P4 · 肿瘤免疫微环境'], ['spatial', 'P5 · 空间邻域']])),
      group('统计与通讯', pages('practice', [['sensitivity', 'P6 · 逐供体重算'], ['communication', 'P7 · 通讯网络与置换']]))
    ],
    '/papers/': [group('文献精读与复现', pages('papers', [
      ['', '精读索引'], ['kang', 'Kang · 多供体应答'], ['squair', 'Squair · 假阳性'], ['cellchat', 'Jin · CellChat 读图']
    ]))],
    '/references/': [group('参考资料', pages('references', [['', '术语与参考文献']])), ...resources]
  }
}
