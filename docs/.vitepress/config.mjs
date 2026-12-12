import { readFileSync } from 'node:fs'
import { glossary } from './terms.mjs'

const atlas = JSON.parse(readFileSync(new URL('./theme/cells.json', import.meta.url), 'utf8'))
const themes = [
  ['biology', '生物学知识'], ['statistics', '数学与统计学基础'], ['methods', '单细胞分析方法'],
  ['tools', '单细胞相关工具'], ['algorithms', '算法详解'], ['practice', '实战模拟'],
  ['papers', '文献精读与复现']
].map(([slug, text]) => ({ text, link: '/' + slug + '/' }))
const home = { text: '首页', link: '/' }
const refs = { text: '参考资料', link: '/references/' }
const entry = { text: '站点入口', collapsed: true, items: [home, ...themes, refs] }
function section(prefix, entries) {
  const text = themes.find(item => item.link === '/' + prefix + '/')?.text || entries[0][1]
  const items = entries.map(([slug, text]) => ({ text, link: '/' + prefix + '/' + slug }))
  return [{ text, items }, entry]
}

export default {
  lang: 'zh-CN',
  title: 'Single Cell Notes',
  description: '单细胞研究工具与分析路径知识库',
  base: process.env.BASE_PATH || '/',
  head: [['link', { rel: 'icon', href: (process.env.BASE_PATH || '/') + 'brand-mark.svg', type: 'image/svg+xml' }]],
  cleanUrls: false,
  markdown: { config: glossary },
  lastUpdated: true,
  themeConfig: {
    logo: '/brand-mark.svg',
    siteTitle: 'Single Cell Notes',
    search: {
      provider: 'local',
      options: {
        // The local indexer only sees Markdown files, not generated routes or Vue content.
        _render(source, env, md) {
          if (env.relativePath === 'biology/common-cell-types.md') {
            const items = atlas.map(c =>
              '## ' + c.name + ' {#' + c.slug + '}\n\n' + c.genes.join(' ') + ' ' + c.desc)
            source = source.replace('<CellAtlas />', items.join('\n\n'))
          }
          env.indexing = true
          return md.render(source, env)
        },
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索',
                buttonAriaLabel: '搜索文档'
              },
              modal: {
                noResultsText: '没有结果',
                resetButtonTitle: '清空搜索',
                backButtonTitle: '关闭搜索',
                displayDetails: '显示详情',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭'
                }
              }
            }
          }
        }
      }
    },
    nav: [home, { text: '研究主题', items: themes }, { text: '细胞图谱', link: '/biology/common-cell-types' }, refs],
    sidebar: {
      '/': [{ ...entry, collapsed: false }],
      '/biology/': section('biology', [
        ['', '知识总览'], ['central-dogma-omics','中心法则与组学层级'], ['regulation','从基因调控到细胞命运'],
        ['sequencing-principles','测序与技术偏倚'], ['common-cell-types','细胞图谱与标志基因'],
        ['immunology-microenvironment','免疫系统与微环境'], ['immunology-roadmap','詹韦免疫学图谱'],
        ['innate-immunity','固有免疫'], ['interferon','I 型干扰素与应答'], ['antigen-recognition-presentation','抗原识别与提呈'],
        ['lymphocyte-development-activation','淋巴细胞发育与活化'], ['adaptive-effector-immunity','适应性免疫应答'],
        ['immune-states','免疫器官、信号与耐受'], ['mucosal-disease-immunotherapy','黏膜免疫、疾病与治疗']
      ]),
      '/statistics/': section('statistics', [
        ['', '统计问题导航'], ['design', '实验设计与独立重复'], ['counts', '计数分布与统计推断'],
        ['geometry','线性代数与贝叶斯推断'], ['sensitivity','敏感性分析与置换检验']
      ]),
      '/methods/': section('methods', [
        ['', '从问题选择分析方法'], ['qc','液滴识别与质量控制'], ['annotation','降维、聚类与注释'],
        ['comparisons','差异表达与组成变化'], ['interpretation','通路、通讯与轨迹']
      ]),
      '/tools/': section('tools', [
        ['', '工具总览'], ['anndata/','AnnData'], ['scanpy/','Scanpy'], ['seurat/','Seurat'],
        ['scvi-tools/','scvi-tools'], ['celltypist/','CellTypist'], ['squidpy/','Squidpy'],
        ['infercnv/','inferCNV'], ['cellchat','CellChat'], ['common-tools/','常用工具清单']
      ]),
      '/tools/scanpy/': section('tools/scanpy', [
        ['', 'Scanpy 教程'], ['setup-anndata','环境与数据结构'], ['qc-preprocessing','质控与预处理'],
        ['clustering-annotation','降维、聚类与注释'], ['practical-notes','经验与排坑']
      ]),
      ...Object.fromEntries([
        ['anndata', 'AnnData', 'object-structure-io','对象结构与读写'],
        ['seurat', 'Seurat', 'pbmc-workflow','PBMC 标准流程'],
        ['scvi-tools', 'scvi-tools', 'integration-latent-space','整合与潜空间'],
        ['celltypist', 'CellTypist', 'annotation-workflow','自动注释流程'],
        ['squidpy', 'Squidpy', 'spatial-neighborhood','空间邻域与图分析'],
        ['infercnv', 'inferCNV', 'cnv-workflow','CNV 推断流程']
      ].map(([slug, tool, page, title]) => ['/tools/' + slug + '/', section('tools/' + slug, [['', tool + ' 教程'], [page, title]])])),
      '/algorithms/': section('algorithms', [
        ['', '按任务选算法'], ['pca-knn', '主成分与近邻图'], ['umap-leiden', 'UMAP 与 Leiden'],
        ['harmony/','Harmony'], ['scvi/','scVI'], ['cellchat','CellChat 通讯模型']
      ]),
      '/practice/': section('practice', [
        ['', '案例总览'], ['raw-matrix-to-report', 'P1 · PBMC3k 质控与注释'], ['paired','P2 · 配对差异表达'],
        ['integration','P3 · 三种表示对照'], ['tumor','P4 · 肿瘤免疫微环境'], ['spatial','P5 · 空间邻域'],
        ['sensitivity','P6 · 逐供体重算'], ['communication','P7 · 通讯网络与置换']
      ]),
      '/papers/': section('papers', [['','精读索引'], ['kang','Kang · 多供体应答'], ['squair','Squair · 假阳性'], ['cellchat','Jin · CellChat 读图']])
    },
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    lastUpdated: {
      text: '最后更新'
    },
    darkModeSwitchLabel: '外观',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部'
  }
}
