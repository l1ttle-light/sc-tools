# 教程维护约定

## 从一个问题展开

1. 给读者一个具体问题，明确每一行、每一列、分母和单位。模拟数字、软件默认值、论文报告值与本站复算结果分开标注。
2. 先用可以手算的例子写出中间量，再引入符号和一般公式。一个等号只承担一步操作。涉及取对数、归一化、条件概率时尤其要写清比较对象。
3. 换一个条件或给一个反例，指出哪些信息丢失，什么结论仍然不能下。
4. 把手算对应到代码里的输入层、操作、输出位置和检查点。真实数据请列出来源、筛选方式和足以复核的代码。不要把教学例子写成软件实测。
5. 给一个可以自行作答的问题，在折叠区展开过程。关联阅读链接到下一步的具体问题。

## 编号公式

在 Markdown 的独立代码围栏中使用一行 LaTeX 和页内唯一的稳定标识。正文引用写作 `[式 (1)](#eq-mean)`。不要把公式放在列表或引用块内部。

```math mean
\bar x=\frac{x_1+x_2+x_3}{3}=30
```

渲染器在构建时将公式替换为静态 MathML，不需要浏览器加载外部脚本。源表达式作为 `mathml.json` 的键；用已有的 KaTeX 模块生成对应值。修改或删除旧键时须检查是否还有其他页面复用该式。以下示例只输出 JSON，不写文件；`KATEX_MODULE` 指向已有的本地 KaTeX 模块 URL。无需在站点依赖里添加 KaTeX。

```js
import fs from 'node:fs'
const { renderToString } = await import(process.env.KATEX_MODULE)
const entries = {}
for (const file of fs.readdirSync('docs', { recursive: true }).sort()) {
  if (!file.endsWith('.md') || file.startsWith('.vitepress/')) continue
  const source = fs.readFileSync('docs/' + file, 'utf8')
  for (const [, tex] of source.matchAll(/^\x60{3}math [a-z0-9-]+\n([^\n]+)\n\x60{3}$/gm)) {
    entries[tex] = renderToString(tex, {
      displayMode: true, output: 'mathml', strict: 'error', throwOnError: true
    }).replace(/<annotation[\s\S]+?<\/annotation>/, '')
  }
}
console.log(JSON.stringify(entries, null, 2))
```

在仓库根目录运行 `npm run build` 和 `BASE_PATH=/sc-tools/ npm run build`，检查公式、页内引用、导航和相对链接。发布前另用手机宽度检查分式、矩阵、交互区和表格。长推导优先用多行等式拆开，避免整体缩小字号。
