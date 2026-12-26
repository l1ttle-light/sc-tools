import { readFileSync } from 'node:fs'
import { buildSidebar } from './navigation.mjs'
import { lessons } from './course.mjs'
import { searchIndex } from './search.mjs'
import { formulas } from './formulas.mjs'
import { glossary, entries } from './terms.mjs'

const atlas = JSON.parse(readFileSync(new URL('./theme/cells.json', import.meta.url), 'utf8'))
const sidebar = buildSidebar(atlas)
function readingTables(md) {
  const { table_open: open, table_close: close } = md.renderer.rules
  md.renderer.rules.table_open = (...args) => '<ReadingTable>' + (open ? open(...args) : '<table>')
  md.renderer.rules.table_close = (...args) => (close ? close(...args) : '</table>') + '</ReadingTable>\n'
}

export default {
  lang: 'zh-CN',
  title: 'Single Cell Notes',
  description: '单细胞研究工具与分析路径知识库',
  base: process.env.BASE_PATH || '/',
  head: [['link', { rel: 'icon', href: (process.env.BASE_PATH || '/') + 'brand-mark.svg', type: 'image/svg+xml' }]],
  cleanUrls: false,
  markdown: { config(md) { glossary(md); formulas(md); readingTables(md) } },
  lastUpdated: true,
  transformPageData(page) {
    // Route navigation already covers consecutive lessons in the same column.
    const url = '/' + page.relativePath.replace(/index\.md$/, '').replace(/\.md$/, '.html')
    const i = lessons.findIndex(l => l.path === url)
    if (i < 0) return
    const siblings = sidebar['/' + url.split('/')[1] + '/'].flatMap(g => g.items)
    const j = siblings.findIndex(l => l.link === url)
    if (j < 0) return
    for (const [key, d] of [['prev', -1], ['next', 1]]) {
      if (lessons[i+d] && lessons[i+d].path === siblings[j+d]?.link) page.frontmatter[key] = false
    }
  },
  themeConfig: {
    notFound: { title: '找不到这篇笔记', quote: '页面可能已移动。可以用标题、基因名或工具名重新搜索。', linkLabel: '返回首页', linkText: '返回首页' },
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
              '## ' + c.name + ' {#' + c.slug + '}\n\n' + [...c.genes, ...c.mouse, ...(c.aliases || []), ...(c.support || []), c.name.replaceAll(' ', '')].join(' ') + ' ' + c.desc)
            source = source.replace('<CellAtlas />', items.join('\n\n'))
          }
          if (env.relativePath === 'references/index.md') {
            source = source.replace('<TermList />', entries.map(t => t.key+' '+t.meaning).join('\n\n'))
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
    sidebar,
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '本栏目 · 上一页',
      next: '本栏目 · 下一页'
    },
    lastUpdated: {
      text: '最后更新'
    },
    darkModeSwitchLabel: '外观',
    sidebarMenuLabel: '栏目目录',
    returnToTopLabel: '返回顶部'
  }
}
