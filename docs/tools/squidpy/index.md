# Squidpy 教程

Squidpy 是 scverse 生态中的空间组学分析工具，常用于空间转录组数据的空间邻域、图结构、共定位、空间自相关、配体-受体和图像特征分析。它通常与 Scanpy/AnnData 配合使用：Scanpy 处理表达矩阵，Squidpy 处理空间坐标、组织图像和空间图。

空间分析的关键不是把 UMAP 换成组织图片，而是把“细胞状态在哪里”和“哪些细胞彼此相邻”纳入解释。

<div class="path-grid">
  <a :href="$docPath('/tools/squidpy/spatial-neighborhood.html')">
    <strong>空间邻域与图分析</strong>
    <span>构建空间图，计算邻域富集和空间自相关。</span>
  </a>
  <a :href="$docPath('/biology/sequencing-principles.html')">
    <strong>空间测序原理</strong>
    <span>回到空间转录组平台差异，理解分辨率、捕获效率和坐标含义。</span>
  </a>
  <a :href="$docPath('/tools/anndata/')">
    <strong>AnnData 空间字段</strong>
    <span>理解 obsm["spatial"]、uns["spatial"] 和图像元数据如何保存。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>查看 Squidpy 官方教程和空间组学实践资料。</span>
  </a>
</div>

## 适合回答的问题

<div class="check-grid">
  <article>
    <strong>哪些细胞类型相邻</strong>
    <span>邻域富集用于判断细胞类型配对是否比随机情况更常相邻。</span>
  </article>
  <article>
    <strong>哪些基因有空间模式</strong>
    <span>Moran's I 等空间自相关指标可用于寻找空间变异基因。</span>
  </article>
  <article>
    <strong>组织区域是否有结构</strong>
    <span>把组织学图像、点位坐标、细胞群和表达放在一起解释。</span>
  </article>
  <article>
    <strong>细胞通讯是否有空间支持</strong>
    <span>配体-受体结果若有空间邻近证据，解释会更稳。</span>
  </article>
</div>

## 三种相邻关系不要混用

表达近邻是“谁的分子特征相似”，空间近邻是“谁的位置接近”，细胞接触则要求额外的分割或边界证据。两个远隔的组织区域可能有相同细胞类型，在表达图上相邻、在空间图上却相距很远。

若问题是“每个细胞周围最近的八个细胞是谁”，固定邻居数便于统计，但稀疏区域的搜索距离更长。若问题是“一个固定物理距离内有多少同类”，优先核对坐标单位，按半径构图并允许孤立点。不能把像素值直接报告成微米。

### 用同一把尺子找两次邻居

模拟四个细胞的中心都在一条直线上，位置依次是 A=0、B=2、C=5、D=20，单位为微米。暂时只从一个点向外找，不额外补反向边。

1. 从 B 出发，到 A、C、D 的距离分别为 |2−0|=2、|2−5|=3、|2−20|=18。取最近两个得到 A、C。改成半径 4，结果仍是 A、C。
2. 从 D 出发，距离由近到远是 C=15、B=18、A=20。仍取最近两个就会连上 C、B，而半径 4 内没有其他细胞。
3. 因此固定两个邻居时，B 与 D 都有两条出边，却不能说两处密度相同。半径法下 D 没有邻居，其“邻居中某类型占比”的分母是 0，应标为无法计算，不是 0%。

落到[空间构图代码](./spatial-neighborhood)时还要查看是否对称化。若把 D 到 B 的边反向也补上，B 会多一个邻居，不能继续套用上面的出边数。

## 资料来源

- [Squidpy documentation](https://squidpy.readthedocs.io/)
- [Squidpy tutorials](https://squidpy.readthedocs.io/en/stable/notebooks/tutorials/index.html)
- [scverse spatial ecosystem](https://scverse.org/)
