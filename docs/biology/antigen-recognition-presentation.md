# 抗原识别与抗原提呈

适应性免疫的精细识别依赖两套受体逻辑：B 细胞受体（BCR）和抗体可以直接识别天然抗原表面；T 细胞受体（TCR）通常识别肽-MHC 复合物。抗原提呈则把细胞内外蛋白加工成 T 细胞能读懂的信号 <a id="cite-1-1" href="#ref-1">[1]</a>。

## BCR 和 TCR 的差异

| 维度 | BCR / 抗体 | TCR |
|---|---|---|
| 识别对象 | 天然蛋白、糖、脂质或复杂构象表面。 | 多数为 MHC 呈递的抗原肽。 |
| 抗原形式 | 可识别可溶或细胞表面抗原。 | 需要抗原提呈细胞（APC）或靶细胞表面的肽-MHC 复合物。 |
| 后续效应 | 分化为浆细胞、产生抗体、形成记忆 B 细胞。 | 分化为 CD4 辅助 T 细胞、CD8 细胞毒性 T 细胞、Treg 等效应群。 |
| 单细胞线索 | `MS4A1`, `CD79A`, `CD79B`, `IGH*`, `JCHAIN`。 | `CD3D`, `CD3E`, `TRAC`, `CD4`, `CD8A`, 克隆型。 |

## MHC-I 和 MHC-II

| 通路 | 抗原来源 | 主要表达细胞 | 识别细胞 | 关键意义 |
|---|---|---|---|---|
| MHC-I | 细胞质蛋白、病毒蛋白、肿瘤抗原 | 几乎所有有核细胞 | CD8 T 细胞 | 让 CD8 T 细胞监视细胞内部异常。 |
| MHC-II | 胞吞、吞噬、自噬来源的蛋白 | 专职抗原提呈细胞 | CD4 T 细胞 | 让 CD4 T 细胞感知外源病原和组织抗原。 |
| 交叉提呈 | 外源抗原进入 MHC-I 通路 | 树突细胞 | CD8 T 细胞 | 让树突细胞激活初始 CD8 T 细胞。 |
| 非经典提呈 | 脂质或微生物代谢物 | 表达 CD1d 或 MR1 的细胞 | 分别包括 NKT、MAIT 细胞 | 连接屏障组织、微生物群和快速 T 样应答。 |

## 抗原加工路线

先区分两件事：蛋白从哪里来，最后由哪一类主要组织相容性复合体（MHC）展示。两条经典路线并行，交叉提呈则说明外源抗原也能由 I 类分子展示 <a id="cite-2-1" href="#ref-2">[2]</a>。

<Mechanism :routes="routes" />

**判断例**：同一群细胞中 `HLA-DRA` 和 `CD74` 同时升高，支持 II 类提呈相关转录程序较强。它不能告诉我们所装载的肽是什么，也不足以判断特定 CD4 T 细胞是否已经应答。

## 单细胞中的抗原提呈细胞判断

<div class="check-grid">
  <article>
    <strong>抗原提呈能力</strong>
    <span>看 <code>HLA-DRA</code>, <code>HLA-DRB1</code>, <code>HLA-DPA1</code>, <code>HLA-DPB1</code>, <code>B2M</code>, <code>HLA-A/B/C</code> 等，不只看细胞类型名字。</span>
  </article>
  <article>
    <strong>成熟树突细胞</strong>
    <span>抗原摄取、迁移、共刺激和细胞因子程序共同决定 T 细胞启动能力。</span>
  </article>
  <article>
    <strong>B 细胞作为抗原提呈细胞</strong>
    <span>B 细胞可高效提呈其 BCR 捕获的抗原，尤其在 T-B 连锁识别中重要。</span>
  </article>
  <article>
    <strong>肿瘤微环境</strong>
    <span>MHC-I 降低、抗原提呈细胞缺失或共刺激不足都可能削弱 T 细胞介导的杀伤。</span>
  </article>
</div>

## 自检问题

::: details 1. 为什么 CD8 T 细胞通常读 MHC-I，而 CD4 T 细胞通常读 MHC-II？
发育选择使共受体与相应 MHC 类别匹配，CD8 偏向 I 类，CD4 偏向 II 类。
:::

::: details 2. 交叉提呈解决了什么免疫学问题？
使外源抗原进入 I 类提呈途径，为初始 CD8 T 细胞启动提供条件。
:::

::: details 3. BCR 识别抗原和 TCR 识别抗原的本质差异是什么？
BCR 可结合天然表位，多数常规 TCR 识别肽与 MHC 组成的复合物。
:::

::: details 4. 在单细胞数据中，为什么 HLA 高表达不一定意味着有效 T 细胞启动？
转录量不代表特定肽已装载，也不能说明共刺激与细胞接触充分。
:::


## 参考资料

<span id="ref-1">[1]</span> Murphy, K. & Weaver, C. *Janeway's Immunobiology*. 9th ed. Garland Science (2017). 中文版：《詹韦免疫生物学：原书第九版》，科学出版社，2022。 [↩](#cite-1-1)

<span id="ref-2">[2]</span> [Blum、Wearsch 与 Cresswell，抗原加工途径，Annual Review of Immunology, 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC4026165/)。 [↩](#cite-2-1)

<script setup>
import Mechanism from '../.vitepress/theme/Mechanism.vue'
const routes = [
  { title: 'MHC-I', steps: [
    ['胞质', '自身合成的蛋白质', '蛋白质周转时，蛋白酶体产生多种短肽。'],
    ['内质网', '转运和装载', '抗原加工相关转运体（TAP）将肽送入内质网，合适的肽与 I 类分子结合。'],
    ['表面', '展示肽和 MHC-I 的复合物', '常规 CD8 T 细胞通过其受体识别相匹配的复合物。']
  ], note: '经典 I 类路线以细胞内蛋白为主。MHC-I 表达本身不能确定所展示的肽。' },
  { title: 'MHC-II', steps: [
    ['内吞体', '加工摄入的蛋白', '外源蛋白在内吞系统中被分解成肽。'],
    ['装载区', '更换占位片段', '不变链保护 II 类分子的结合槽。降解后残留的 CLIP 片段在 HLA-DM 帮助下与抗原肽交换。'],
    ['表面', '展示肽和 MHC-II 的复合物', '常规 CD4 T 细胞识别与自身受体匹配的肽和 II 类分子。']
  ], note: '经典 II 类路线以摄入的抗原为主，也有来自细胞内部的底物。' },
  { title: '交叉提呈', steps: [
    ['来源', '树突细胞摄取外源材料', '被展示的蛋白可以由另一细胞产生。'],
    ['分流', '外源抗原进入 I 类提呈途径', '可经胞质或囊泡内加工路线，不能把所有交叉提呈画成同一个细胞器步骤。'],
    ['表面', '由 MHC-I 向 CD8 T 细胞展示', '分类的关键在于外源材料与 I 类展示的组合。']
  ], note: '交叉提呈描述展示过程。是否进一步启动初始 CD8 T 细胞，还取决于共刺激等条件。' }
]
</script>
