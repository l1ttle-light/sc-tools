---
pageClass: study-home
sidebar: false
aside: false
outline: false
prev: false
next: false
description: 从基因表达、测序和计数矩阵出发，学习单细胞分析方法，用公开数据练习细胞注释、样本比较与空间分析。
---

<script setup>
import ReadingShelf from './.vitepress/theme/ReadingShelf.vue'
</script>

# 单细胞研究笔记

<div class="study-intro">
  <p>从基因表达与测序原理，到数据分析与论文复现。</p>
  <p>一份组织里有哪些细胞？它们在不同条件下如何变化？在组织中又是怎样分布的？</p>
  <div class="study-actions">
    <a :href="$docPath('/biology/')">先读生物学知识<span class="vpi-arrow-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/practice/raw-matrix-to-report.html')">查看实战模板<span class="vpi-arrow-right" aria-hidden="true"></span></a>
  </div>
</div>

<div class="study-columns">
<div class="study-path">

## 学习路线 {#系统学习}

1. **从基因表达认识细胞**

   同一个体的细胞大多拥有相同的基因。为什么它们表达不同的基因，承担不同的功能？

   [中心法则与组学](/biology/central-dogma-omics) [基因调控](/biology/regulation) [免疫系统与微环境](/biology/immunology-microenvironment)

2. **<span id="从第一格计数开始"></span>从测序读段到计数矩阵**

   从一条测序记录追溯到一个细胞和一个基因，再看这些记录如何汇总成表、怎样检查质量。

   [测序原理](/biology/sequencing-principles#count-example) [表达矩阵](/statistics/matrix) [数据读写](/tools/anndata/object-structure-io) [质量控制](/methods/qc)

3. **从表达差异到细胞类型**

   先考虑测序深度的影响，再按表达相似性分群，最后用多种标志基因核对细胞身份。

   [归一化](/methods/normalization) [高变基因](/methods/features) [降维与近邻](/algorithms/pca-knn) [聚类与可视化](/algorithms/umap-leiden) [细胞注释](/methods/annotation)

4. **从样本比较到研究结论**

   先区分细胞内的表达变化和细胞占比的变化，再看差异能否在不同样本中重现。

   [实验设计](/statistics/design) [差异表达与组成](/methods/comparisons) [稳健性检验](/statistics/sensitivity) [文献精读](/papers/)

</div>
<aside class="study-side" aria-label="速查与阅读记录">
  <nav aria-label="常用速查">
    <h2>常用速查</h2>
    <a :href="$docPath('/biology/common-cell-types.html')">细胞图谱与标志基因<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/tools/common-tools/')">常用分析工具<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/references/')">中英文术语对照<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/references/#核心论文与引用导出')">核心论文与引用导出<span class="vpi-chevron-right" aria-hidden="true"></span></a>
  </nav>
  <ReadingShelf />
  <nav class="study-tools" aria-label="工具教程">
    <h2>工具教程</h2>
    <a :href="$docPath('/tools/anndata/')">AnnData</a>
    <a :href="$docPath('/tools/scanpy/')">Scanpy</a>
    <a :href="$docPath('/tools/seurat/')">Seurat</a>
    <a :href="$docPath('/tools/scvi-tools/')">scvi-tools</a>
    <a :href="$docPath('/tools/celltypist/')">CellTypist</a>
    <a :href="$docPath('/tools/squidpy/')">Squidpy</a>
    <a :href="$docPath('/tools/infercnv/')">inferCNV</a>
    <a :href="$docPath('/tools/cellchat.html')">CellChat</a>
  </nav>
</aside>
</div>

## 按研究问题找案例 {#按研究问题出发}

<div class="study-cases">
  <article id="首页这张图-怎样读出一个结论">
    <a :href="$docPath('/practice/raw-matrix-to-report.html')">
      <img :src="$docPath('/cases/umap_leiden.png')" alt="外周血细胞按表达相似性分成八群" width="1081" height="773" loading="lazy">
      <small>细胞注释 · 外周血单细胞测序</small>
      <strong>图上的一个群就是一种细胞吗？</strong>
    </a>
    <p>从一张分群图回到原始计数，检查多个标志是否出现在同一个细胞里。</p>
    <a :href="$docPath('/practice/raw-matrix-to-report.html#joint-detection')">核对标志组合</a>
    <a :href="$docPath('/tools/celltypist/annotation-workflow.html')">复核自动注释</a>
  </article>
  <article>
    <a :href="$docPath('/practice/paired.html')">
      <img :src="$docPath('/cases/paired.png')" alt="三种基因在八名供体中的配对表达变化" width="1500" height="640" loading="lazy">
      <small>差异表达 · 八名供体的配对样本</small>
      <strong>每位供体的变化方向都相同吗？</strong>
    </a>
    <p>沿着每条连线比较同一人的两份样本，再看去掉一位供体会不会改变结论。</p>
    <a :href="$docPath('/practice/sensitivity.html')">逐一移除供体</a>
    <a :href="$docPath('/papers/kang.html')">对照原论文</a>
  </article>
  <article>
    <a :href="$docPath('/practice/spatial.html')">
      <img :src="$docPath('/cases/field.png')" alt="乳腺肿瘤组织成像视野中不同细胞的位置" width="1360" height="850" loading="lazy">
      <small>空间分析 · 肿瘤组织成像</small>
      <strong>两类细胞是否经常相邻？</strong>
    </a>
    <p>先统计各类细胞的数量，再固定位置、打乱标签，比较实际和随机的相邻次数。</p>
    <a :href="$docPath('/practice/tumor.html')">查看组织视野</a>
    <a :href="$docPath('/tools/squidpy/spatial-neighborhood.html')">空间分析教程</a>
  </article>
</div>

<div class="study-more">

[多批数据整合对照](/practice/integration) [细胞通讯与置换检验](/practice/communication) [全部实战案例及运行环境](/practice/)

</div>
