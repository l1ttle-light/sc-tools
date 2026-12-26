import { readFileSync } from 'node:fs'

const file = new URL('../../.vitepress/theme/cells.json', import.meta.url)
const notes = new URL('./interpretation.json', import.meta.url)

const pbmcChecks = {
  t: '第 0 群的两项交集为 770。若要求二者都检出，会排除多少只检出一项的行？',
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
      const [mechanism, question, reasoning] = interpretation[cell.slug]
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

**细胞分类**：${cell.group} · ${cell.family}

${cell.desc}

## 从功能理解标志组合

${mechanism}

## 标志基因与鉴别

**常用人类基因符号**：${cell.genes.join(', ')}。

${cell.check}

### 先把两个候选分开检验

1. **暂时不命名。** 从本条的 ${cell.genes.slice(0,2).join('、')} 开始，逐个统计检出数。分母写成当前群中有该特征记录的细胞数。若矩阵没有这个基因，记作缺失，不记成零。
2. **保留另一个解释。** 把 ${link(other)} 也列为对照。${shared.length ? '两份清单都包含 '+shared.join('、')+'，仅凭这些交集无法二选一。' : '两份短清单没有交集，仍不能把未列入的标志当成生物学阴性。'}
3. **回到同一行。** 在两项都测量过的细胞中，把每一行分到“两项均检出、只检出 ${cell.genes[0]}、只检出 ${cell.genes[1]}、两项均未检出”中的一格。四格相加应回到总行数。[逐步还原四格表](../common-cell-types#four-groups)。
4. **复核分歧。** 在每个样本内重新数共同检出，并回查下表中的其他标志。前两个基因只是演示如何比较，不能规定两者必须共存，也不能把示例比例用作命名门槛。

${check ? '**[P1 公开数据对照](../common-cell-types#pbmc-pairs)**：' + check : ''}

### 与${other.name}对照

| 比较 | 本站面板中的基因 |
|---|---|
| 两个面板共有 | ${shared.join(', ') || '未列出相同基因'} |
| 只在本条列出 | ${distinct(cell)} |
| 只在对照条目列出 | ${distinct(other)} |

这是两份教学清单的差集，不是生物学上的特异性检验。未列出不代表阴性，单个细胞的零计数也不代表该基因从不表达。对照条目：${link(other)}。

## 判读练习

**${question}**

::: details 展开推理与保守结论
${reasoning}
:::

${example}

## 跨条目核查

${cross.join('\n') || '本站其他简表暂未列出相同标志。应在相同组织、物种与平台的图谱中复核，不能据此宣称特异表达。'}

## 证据与延伸

对照${resource}和[人类蛋白质图谱的细胞类型数据](https://www.proteinatlas.org/humanproteome/single%2Bcell/single%2Bcell%2Btype/data)时，先核对组织、整细胞或核、分类粒度。参考图谱提供表达背景，不是对本例每个判据的独立验证。

${cell.group === '上皮、内皮和基质细胞' ? '[人肺图谱：以同一器官内的上皮、内皮和间质为参照](https://www.nature.com/articles/s41586-020-2922-4)' : ''}

[注释判读](/methods/annotation) · ${immune ? '[免疫状态与耐受](/biology/immune-states)' : neural ? '[空间表达读图](/practice/spatial)' : '[调控与细胞命运](/biology/regulation)'}
`
      }
    })
  }
}
