import { readFileSync } from 'node:fs'
import { buildSidebar } from './navigation.mjs'
import { searchIndex } from './search.mjs'
import { formulas } from './formulas.mjs'
import { glossary } from './terms.mjs'

const atlas = JSON.parse(readFileSync(new URL('./theme/cells.json', import.meta.url), 'utf8'))
export default {
  lang: 'zh-CN',
  title: 'Single Cell Notes',
  description: '单细胞研究工具与分析路径知识库',
  base: process.env.BASE_PATH || '/',
  head: [['link', { rel: 'icon', href: (process.env.BASE_PATH || '/') + 'brand-mark.svg', type: 'image/svg+xml' }]],
  cleanUrls: false,
  markdown: { config(md) { glossary(md); formulas(md) } },
  lastUpdated: true,
  themeConfig: {
    logo: '/brand-mark.svg',
    siteTitle: 'Single Cell Notes',
    search: {
      provider: 'local',
      options: {
        miniSearch: searchIndex(process.env.BASE_PATH || '/'),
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
    nav: [{ component: 'SiteNav' }],
    sidebar: buildSidebar(atlas),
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
    sidebarMenuLabel: '栏目目录',
    returnToTopLabel: '返回顶部'
  }
}
