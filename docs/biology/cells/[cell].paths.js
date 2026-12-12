import { readFileSync } from 'node:fs'

const file = new URL('../../.vitepress/theme/cells.json', import.meta.url)

export default {
  watch: [file.pathname],
  paths() {
    const cells = JSON.parse(readFileSync(file, 'utf8'))
    const link = c => '[' + c.name + '](./' + c.slug + ')'
    return cells.map(cell => {
      const other = cells.find(c => c.slug === cell.related)
      const shared = cell.genes.filter(g => other.genes.includes(g))
      const distinct = c => c.genes.filter(g => !shared.includes(g)).join(', ') || '请结合更完整的谱系面板'
      const cross = cell.genes.flatMap(gene => {
        const matches = cells.filter(c => c !== cell && c.genes.includes(gene))
        return matches.length ? ['- ' + gene + '：' + matches.map(link).join('、')] : []
      })
      const immune = cell.group === '免疫细胞'
      const neural = cell.group === '神经系统相关细胞'
      const resource = immune ? '[人类多组织免疫细胞图谱](https://pubmed.ncbi.nlm.nih.gov/35549406/)'
        : neural ? '[成人脑单核转录组图谱](https://pubmed.ncbi.nlm.nih.gov/37824663/)'
        : '[Tabula Sapiens 多器官图谱](https://pubmed.ncbi.nlm.nih.gov/35549404/)'
      return {
        params: { cell: cell.slug },
        content: `# ${cell.name}

[细胞图谱](/biology/common-cell-types) / ${cell.group} / ${cell.family}

${cell.desc}

## 标志基因与鉴别

**常用人类基因符号**：${cell.genes.join(', ')}。

${cell.check}

### 与${other.name}对照

| 比较 | 本站面板中的基因 |
|---|---|
| 两个面板共有 | ${shared.join(', ') || '未列出相同基因'} |
| 只在本条列出 | ${distinct(cell)} |
| 只在对照条目列出 | ${distinct(other)} |

这是两份教学清单的差集，不是生物学上的特异性检验。未列出不代表阴性，单个细胞的零计数也不代表该基因从不表达。对照条目：${link(other)}。

## 跨条目核查

${cross.join('\n') || '本站其他简表暂未列出相同标志。应在相同组织、物种与平台的图谱中复核，不能据此宣称特异表达。'}

## 证据与延伸

${resource}提供组织背景对照，不是逐项标志的验证结果。记录正向证据、冲突信号以及跨样本稳定性，再决定注释精度。

[注释判读](/methods/annotation) · ${immune ? '[免疫状态与耐受](/biology/immune-states)' : neural ? '[空间表达读图](/practice/spatial)' : '[调控与细胞命运](/biology/regulation)'}
`
      }
    })
  }
}
