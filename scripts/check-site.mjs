import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { baseParse } from '@vue/compiler-dom'

import { lessons } from '../docs/.vitepress/course.mjs'
import { reviews } from '../docs/.vitepress/review.mjs'
import { entries } from '../docs/.vitepress/terms.mjs'

const root = 'docs/.vitepress/dist'
const home = new URL(process.env.BASE_PATH || '/', 'https://example.org')
const pages = new Map()
const equations = new Map()
const refs = []
const errors = []
function visit(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, f.name)
    if (f.isDirectory()) visit(file)
    if (!file.endsWith('.html') || f.name === '404.html') continue
    const ids = new Set()
    pages.set(file, ids)
    const page = new URL(relative(root, file), home)
    const nav = { sections: 0, currentLinks: 0, crumbs: 0, back: 0, save: 0 }
    let number = 0
    let mathCount = 0
    function inspect(node, inSidebar = false) {
      const attr = name => node.props?.find(p => p.name === name)?.value?.content
      if (attr('id') === 'VPSidebarNav') inSidebar = true
      if (attr('aria-current') === 'location') nav.sections++
      if (attr('aria-current') === 'page') nav.crumbs++
      if (attr('class')?.split(' ').includes('page-back-button')) nav.back++
      if (attr('class')?.split(' ').includes('save-page')) nav.save++
      if (node.tag === 'math') mathCount++
      if (attr('class') === 'equation') {
        const id = attr('id')
        const link = node.children.find(c => c.tag === 'a')
        const href = link?.props.find(p => p.name === 'href')?.value?.content
        number++
        if (!id?.startsWith('eq-') || ids.has(id) || href !== '#' + id ||
            link?.children[0]?.content !== '(' + number + ')') {
          errors.push([file, 'invalid equation id or number', id, number])
        }
        equations.set(file + '#' + id, number)
      }
      if (attr('class') === 'related-reading' && !node.children.some(c => c.tag === 'a')) {
        errors.push([file, 'empty reading route'])
      }
      for (const prop of node.props || []) {
        const value = prop.value?.content
        if (!value) continue
        if (prop.name === 'id') ids.add(value)
        if ((['a', 'link'].includes(node.tag) && prop.name === 'href') || (['img', 'script'].includes(node.tag) && prop.name === 'src')) {
          const url = new URL(value, page)
          if (url.origin !== home.origin) continue
          if (!url.pathname.startsWith(home.pathname)) {
            errors.push([file, value, 'outside deployment base'])
            continue
          }
          const path = decodeURIComponent(url.pathname.slice(home.pathname.length))
          const dest = join(root, path, url.pathname.endsWith('/') ? 'index.html' : '')
          if (inSidebar && dest === file) nav.currentLinks++
          const label = node.tag === 'a' && node.children[0]?.content
          const cited = label && /^式 \((\d+)\)$/.exec(label)?.[1]
          refs.push({ file, dest, anchor: decodeURIComponent(url.hash.slice(1)), value, cited })
        }
      }
      for (const child of node.children || []) inspect(child, inSidebar)
    }
    const html = readFileSync(file, 'utf8')
    if (html.includes('§§§') || html.includes('&lt;&lt;&lt; ../../scripts/') || /<pre\b[^>]*>\s*<code[^>]*>\s*<\/code>/.test(html)) {
      errors.push([file, 'unrendered code snippet'])
    }
    inspect(baseParse(html, {
      // VitePress repeats scoped data-v attributes on nested sidebar components.
      onError(err) { if (err.code !== 2) throw err },
      parseMode: 'html', isVoidTag: tag => /^(meta|link|input|br|img|hr|source|wbr)$/.test(tag)
    }))
    if (mathCount !== number) errors.push([file, 'missing MathML', mathCount, number])
    const expected = file === join(root, 'index.html') ? 0 : 1
    if (nav.sections !== 1 || nav.back !== expected || nav.save !== expected || nav.crumbs !== expected || nav.currentLinks !== expected) {
      errors.push([file, 'inconsistent navigation', nav])
    }
  }
}
visit(root)
const destination = path => join(root, path, path.endsWith('/') ? 'index.html' : '')
const course = new Set(lessons.map(l => l.path))
if (course.size !== lessons.length || Object.keys(reviews).some(path => !course.has(path))) {
  errors.push('inconsistent course and review list')
}
for (const { path } of lessons) {
  const quiz = reviews[path]
  const file = destination(path)
  if (!quiz?.[1][quiz[2]] || !quiz[3] || !pages.has(file) ||
      !readFileSync(file, 'utf8').includes('aria-label="课后自测"')) errors.push([file, 'missing lesson or quiz'])
}
for (const { key, meaning, link } of entries) {
  if (!meaning || !pages.has(destination(link)) || !pages.get(destination('/references/'))?.has('term-'+key)) {
    errors.push([key, 'missing definition or target'])
  }
}
const cells = JSON.parse(readFileSync('docs/.vitepress/theme/cells.json', 'utf8'))
for (const c of cells) {
  if (!c.mouse?.length || !c.level || !c.aliases?.length || !cells.some(x => x.slug === c.related)) {
    errors.push([c.slug, 'incomplete atlas entry'])
  }
}
for (const { file, value, dest, anchor, cited } of refs) {
  if (!existsSync(dest)) errors.push([file, value, 'missing file'])
  else if (anchor && !pages.get(dest)?.has(anchor)) errors.push([file, value, 'missing anchor'])
  else if (cited && equations.get(dest + '#' + anchor) !== Number(cited)) {
    errors.push([file, value, 'wrong formula reference', cited])
  }
}
if (errors.length) {
  console.error(errors.slice(0, 20))
  throw Error(errors.length + ' site checks failed')
}
console.log('Verified', pages.size, 'pages,', equations.size, 'equations and', refs.length, 'links and assets under', home.pathname)
