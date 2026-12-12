# 单细胞研究知识路径

<div class="home-hero">
  <div>
    <h2>怎样给图中的细胞群命名？</h2>
    <p>一组细胞高表达 NKG7，就能叫作 NK 细胞吗？沿着外周血案例，比较谱系标志、细胞状态与供体差异。</p>
    <div class="hero-actions">
      <a class="secondary-action" :href="$docPath('/biology/')">先读生物学知识</a>
      <a class="secondary-action" :href="$docPath('/practice/raw-matrix-to-report.html')">查看实战模板</a>
    </div>
  </div>
  <figure>
    <img :src="$docPath('/cases/umap_leiden.png')" alt="PBMC3k 的八个聚类" />
    <figcaption>PBMC3k · 2,638 个细胞，8 个聚类</figcaption>
  </figure>
</div>

<script setup>
import ReadingShelf from './.vitepress/theme/ReadingShelf.vue'
</script>

<ReadingShelf />

## 按研究问题出发

| 现在的问题 | 推荐阅读顺序 |
|---|---|
| 第一次拿到计数矩阵 | [测序原理](/biology/sequencing-principles) → [AnnData](/tools/anndata/object-structure-io) → [质控](/methods/qc) → [PBMC3k 案例](/practice/raw-matrix-to-report) |
| 有一群细胞不知道怎么命名 | [标志基因反查](/biology/common-cell-types) → [注释证据](/methods/annotation) → [自动注释复核](/tools/celltypist/annotation-workflow) |
| 想知道组间差异是否可信 | [独立重复](/statistics/design) → [差异表达与组成](/methods/comparisons) → [配对案例](/practice/paired) → [逐供体重算](/practice/sensitivity) |
| 看到干扰素应答，能找到信号来源吗？ | [应答机制](/biology/interferon) → [通讯推断](/algorithms/cellchat) → [候选网络](/practice/communication) → [论文读图](/papers/cellchat) |
| 多批数据整合后差异消失了 | [近邻图](/algorithms/pca-knn) → [整合对照](/practice/integration) → [结果解释](/papers/kang) |

## 首页这张图，怎样读出一个结论？

从图里的第 3 群和第 5 群开始。两群都有 `NKG7` 阳性细胞，但这是两群共有的线索，还不能区分身份。在 [PBMC3k 交互图](/practice/raw-matrix-to-report#joint-detection)里，要求同一细胞同时检出 `NKG7`、`CD3D` 和 `CD3E`，第 3 群有 **195/317**，第 5 群只有 **14/158**。

这条差异支持优先复核第 3 群的 T 细胞谱系。第 5 群还要看哪些标志？为什么不能把那 14 个条形码全部判作双细胞？带着这两个问题对照[细胞图谱](/biology/common-cell-types)和[注释证据](/methods/annotation)。

## 系统学习

1. [生物学知识](/biology/)：从分子调控到组织微环境，区分细胞身份与状态。
2. [数学与统计学基础](/statistics/)：识别独立重复，理解计数、效应量和不确定性。
3. [单细胞分析方法](/methods/)：为具体问题选择分析策略，判断证据的边界。
4. [单细胞相关工具](/tools/)：在 Python 和 R 中组织数据、运行分析、复核输出。
5. [算法详解](/algorithms/)：理解低维空间、聚类、批次整合和细胞通讯的输入与假设。
6. [实战模拟](/practice/)：复算公开数据，阅读质控图、配对图、整合对照图与通讯网络。
7. [文献精读与复现](/papers/)：对照原论文、复算结果和仍需验证的解释。

[常用术语与参考资料](/references/)
