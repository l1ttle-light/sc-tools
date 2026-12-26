---
pageClass: study-home
sidebar: false
aside: false
outline: false
prev: false
next: false
description: 单细胞测序原理、表达矩阵分析、细胞类型注释、统计推断与研究案例。
---

<script setup>
import { stages } from './.vitepress/course.mjs'
import StudyRoute from './.vitepress/theme/StudyRoute.vue'
import ReadingShelf from './.vitepress/theme/ReadingShelf.vue'
</script>

# 单细胞研究笔记

<div class="study-intro">
  <p>单细胞测序原理、分析方法与研究实例</p>
  <p>核心内容包括细胞类型鉴定、条件间表达差异、细胞组成及空间分布分析。</p>
  <div class="study-actions">
    <a :href="$docPath('/biology/')">生物学知识<span class="vpi-arrow-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/practice/raw-matrix-to-report.html')">实战分析模板<span class="vpi-arrow-right" aria-hidden="true"></span></a>
  </div>
</div>

<div class="study-columns">
<div class="study-path">

## 学习路线 {#系统学习}

1. **基因表达与细胞功能**

   同一个体的多数体细胞具有相近的基因组。基因表达调控是细胞类型和功能差异的重要基础。

   <a v-for="lesson in stages[0]" :key="lesson.path" :href="$docPath(lesson.link)">{{ lesson.text }}</a>

2. **<span id="从第一格计数开始"></span>表达矩阵构建与质量控制**

   根据细胞条形码和基因注释归属读段，按分子标识去重，构建计数矩阵并评估数据质量。

   <a v-for="lesson in stages[1]" :key="lesson.path" :href="$docPath(lesson.link)">{{ lesson.text }}</a>

3. **表达特征分析与细胞类型注释**

   校正测序深度差异，根据表达相似性聚类，结合标志基因和组织来源鉴定细胞类型。

   <a v-for="lesson in stages[2]" :key="lesson.path" :href="$docPath(lesson.link)">{{ lesson.text }}</a>

4. **样本比较与统计推断**

   分别估计细胞类型内的表达差异和细胞比例变化，评估结果在独立样本间的一致性。

   <a v-for="lesson in stages[3]" :key="lesson.path" :href="$docPath(lesson.link)">{{ lesson.text }}</a>

</div>
<aside class="study-side" aria-label="速查与阅读记录">
  <nav aria-label="常用速查">
    <h2>常用速查</h2>
    <a :href="$docPath('/biology/common-cell-types.html')">细胞图谱与标志基因<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/tools/common-tools/')">常用分析工具<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/references/')">中英文术语对照<span class="vpi-chevron-right" aria-hidden="true"></span></a>
    <a :href="$docPath('/references/#核心论文与引用导出')">核心论文与引用导出<span class="vpi-chevron-right" aria-hidden="true"></span></a>
  </nav>
  <StudyRoute summary />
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

## 研究案例 {#按研究问题出发}

<div class="study-cases">
  <article id="首页这张图-怎样读出一个结论">
    <a :href="$docPath('/practice/raw-matrix-to-report.html')">
      <img :src="$docPath('/cases/umap_leiden.png')" alt="外周血细胞按表达相似性分成八群" width="1081" height="773" loading="lazy">
      <small>细胞注释 · 外周血单细胞测序</small>
      <strong>聚类结果与细胞类型鉴定</strong>
    </a>
    <p>利用原始计数核对同一条形码内多个标志基因的联合检出情况。</p>
    <a :href="$docPath('/practice/raw-matrix-to-report.html#joint-detection')">核对标志组合</a>
    <a :href="$docPath('/tools/celltypist/annotation-workflow.html')">复核自动注释</a>
  </article>
  <article>
    <a :href="$docPath('/practice/paired.html')">
      <img :src="$docPath('/cases/paired.png')" alt="三种基因在八名供体中的配对表达变化" width="1500" height="640" loading="lazy">
      <small>差异表达 · 八名供体的配对样本</small>
      <strong>供体内表达变化与效应稳定性</strong>
    </a>
    <p>计算每位供体的配对差异，逐一剔除供体并重新估计条件效应。</p>
    <a :href="$docPath('/practice/sensitivity.html')">逐一移除供体</a>
    <a :href="$docPath('/papers/kang.html')">对照原论文</a>
  </article>
  <article>
    <a :href="$docPath('/practice/spatial.html')">
      <img :src="$docPath('/cases/field.png')" alt="乳腺肿瘤组织成像视野中不同细胞的位置" width="1360" height="850" loading="lazy">
      <small>空间分析 · 肿瘤组织成像</small>
      <strong>空间邻接与随机置换检验</strong>
    </a>
    <p>固定细胞位置和各类型数量，随机置换标签，比较观测与随机邻接频率。</p>
    <a :href="$docPath('/practice/tumor.html')">查看组织视野</a>
    <a :href="$docPath('/tools/squidpy/spatial-neighborhood.html')">空间分析教程</a>
  </article>
</div>

<div class="study-more">

[多批数据整合对照](/practice/integration) [细胞通讯与置换检验](/practice/communication) [全部实战案例及运行环境](/practice/)

</div>
