import { readFileSync } from 'node:fs'

const file = new URL('../../.vitepress/theme/cells.json', import.meta.url)
const notes = new URL('./interpretation.json', import.meta.url)

const pbmcChecks = {
  t: '第 0 群的两项交集为 770。联合检出条件排除仅检出一项的细胞，排除数等于两项各自的检出数之和减去两倍交集数。',
  'cd4-t': '第 0 群检出 CD3D 的有 989 行，同一行还检出 CD4 的只有 108 行。剩下 881 行没有检出 CD4，不能就此全部划成 CD8 T 细胞。',
  'cd8-t': '第 3 群检出 CD8A 的 152 行中有 140 行同时检出 CD3D。其余 12 行需进一步复核 T 谱系标志和测序深度。',
  'cytotoxic-t': '第 3 群中这两项的交集为 86。再找出同一行里有 T 谱系证据的部分；颗粒相关基因本身不能确定 T 谱系。',
  nk: '第 5 群全部 158 行都检出 NKG7，因此交集必然等于 GNLY 的检出数 151。再叠加 T 谱系证据才能检查另一种解释。',
  b: '第 2 群同时检出两项的有 277 行，但恰好只检出一项的还有 60 行。先回查这些行的其他 B 谱系标志和总计数。',
  monocyte: '第 1 群的两项交集为 464。用同一批细胞复核 S100A8 与 S100A9，交集也有 462 行。这两条证据共享一个基因，不能算作独立支持。',
  neutrophil: '第 1 群的两项交集为 462，换成 LYZ 与 S100A8 也有 464 行。先核对样本来源和其他髓系证据，不凭这对基因改名。',
  macrophage: '第 4 群只有 14/160 行同时检出这两项。少数行的共同信号不足以给整群命名，更不能从外周血直接推断组织驻留。',
  dendritic: '第 6 群的两项交集为 23/36。只改变一行，比例就变动约 2.8 个百分点；小群比较时应同时列出行数。'
}

export default {
  watch: [file.pathname, notes.pathname],
  paths() {
    const cells = JSON.parse(readFileSync(file, 'utf8'))
    const interpretation = JSON.parse(readFileSync(notes, 'utf8'))
    const link = c => '[' + c.name + '](./' + c.slug + ')'
    return cells.map(cell => {
      const [mechanism, observation, reasoning] = interpretation[cell.slug]
      const other = cells.find(c => c.slug === cell.related)
      const shared = cell.genes.filter(g => other.genes.includes(g))
      const distinct = c => c.genes.filter(g => !shared.includes(g)).join(', ') || '请结合更完整的谱系面板'
      const cross = cell.genes.flatMap(gene => {
        const matches = cells.filter(c => c !== cell && c.genes.includes(gene))
        return matches.length ? ['- ' + gene + '：' + matches.map(link).join('、')] : []
      })
      const check = pbmcChecks[cell.slug]
      const immune = cell.group === '免疫细胞'
      const neural = cell.group === '神经系统相关细胞'
      const example = ['nk', 'cytotoxic-t', 'b', 't', 'cd8-t'].includes(cell.slug)
        ? '[P1：检查同一条形码中的标志组合](/practice/raw-matrix-to-report#joint-detection)'
        : neural ? '[P5：从点位的信号理解混合来源](/practice/spatial)'
        : ['monocyte', 'cycling', 'exhausted-t', 'treg'].includes(cell.slug)
          ? '[P2：状态变化与群体身份](/practice/paired)'
          : '[P4：分割、细胞分类与组织分母](/practice/tumor)'
      const resource = immune ? '[人类多组织免疫细胞图谱](https://pubmed.ncbi.nlm.nih.gov/35549406/)'
        : neural ? '[成人脑单核转录组图谱](https://pubmed.ncbi.nlm.nih.gov/37824663/)'
        : '[Tabula Sapiens 多器官图谱](https://pubmed.ncbi.nlm.nih.gov/35549404/)'
      return {
        params: { cell: cell.slug },
        content: `# ${cell.name}

**细胞分类**：${cell.group} · ${cell.family} · ${cell.level}

**常见检索名**：${cell.aliases.join("、")}。

${cell.desc}

## 细胞功能与标志基因的关系

${mechanism}

## 标志基因与鉴别

**常用人类基因符号**：${cell.genes.join(', ')}。

**小鼠检索示例**：${cell.mouse.join(', ')}。仅列举两个小鼠基因，不代表与人类面板逐项同源。[物种与组织核对](../common-cell-types#species)

${cell.support ? '**辅助检索**：'+cell.support.join(', ')+'。不同亚群的候选标志，不要求全部共表达。' : ''}

${cell.check}

### 候选类型的鉴别依据

1. **标志基因检出率。** 分别统计 ${cell.genes.slice(0,2).join('、')} 的检出细胞数，以该群有相应测量记录的细胞数为分母。若矩阵没有这个基因，记作缺失，不记成零。
2. **候选类型对照。** 对照类型为${link(other)}。${shared.length ? '两份清单都包含 '+shared.join('、')+'，共有标志无法单独区分两种注释。' : '两组标志无交集，未列出的基因不代表生物学阴性。'}
3. **单细胞联合检出。** 在两项都测量过的细胞中，把每一行分到“两项均检出、只检出 ${cell.genes[0]}、只检出 ${cell.genes[1]}、两项均未检出”中的一格。四格计数之和应等于纳入分析的细胞数。[联合检出四格表](../common-cell-types#four-groups)。
4. **样本间一致性。** 分样本计算联合检出率，并核对其他标志基因。示例中的两个基因并非必须共表达，示例检出率也不构成通用注释阈值。

${check ? '**[P1 公开数据对照](../common-cell-types#pbmc-pairs)**：' + check : ''}

### 与${other.name}对照

| 比较 | 本站面板中的基因 |
|---|---|
| 两个面板共有 | ${shared.join(', ') || '未列出相同基因'} |
| 只在本条列出 | ${distinct(cell)} |
| 只在对照条目列出 | ${distinct(other)} |

表格比较的是两组候选标志基因的交集与差集，未进行表达特异性检验。未列出不代表阴性，单个细胞的零计数也不代表该基因从不表达。对照条目：${link(other)}。

## 鉴别实例：${observation}

${reasoning}

${example}

## 跨条目核查

${cross.join('\n') || '其他条目未列出相同标志。应在相同组织、物种与平台的图谱中复核，不能据此宣称特异表达。'}

## 证据与延伸

对照${resource}和[人类蛋白质图谱的细胞类型数据](https://www.proteinatlas.org/humanproteome/single%2Bcell/single%2Bcell%2Btype/data)时，需核对组织来源、全细胞或细胞核测量方式及分类粒度。参考图谱提供表达背景，不是对本例每个判据的独立验证。

${cell.group === '上皮、内皮和基质细胞' ? '[人肺图谱：以同一器官内的上皮、内皮和间质为参照](https://www.nature.com/articles/s41586-020-2922-4)' : ''}

[注释判读](/methods/annotation) · ${immune ? '[免疫状态与耐受](/biology/immune-states)' : neural ? '[空间表达读图](/practice/spatial)' : '[调控与细胞命运](/biology/regulation)'}
`
      }
    })
  }
}
