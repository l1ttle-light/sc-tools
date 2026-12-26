# 单细胞相关工具

拿到一个 `.h5ad` 文件，要先用哪个工具？先读到第一行，再按它的含义决定。下面以[公开外周血案例](/practice/raw-matrix-to-report#trace-entry)为例。

1. 用 [AnnData](./anndata/) 对齐细胞名和基因名。对同一行的 CD3D，计数层读到 4，主矩阵读到 2.864242。文件没有矛盾，两个位置存的是不同阶段的量。
2. 想知道同一群里有多少人源细胞检出这个基因，就在计数层比较是否大于 0。想看这群在整张图上的位置，则由 [Scanpy](./scanpy/) 读取坐标和群号。两次查看都不需要重新做归一化。
3. 若要为这群细胞命名，先看[同一行的标志组合](/biology/common-cell-types#four-groups)，再让 [CellTypist](./celltypist/) 给出候选。若要比较两个条件，一个外周血样本并不能提供两组独立重复，先换到[有配对设计的数据](/practice/paired)。

## 选择教程

<div class="tool-grid">
  <a :href="$docPath('/tools/anndata/')">
    <strong>AnnData</strong>
    <span>Python/scverse 生态的数据容器，承载 X、obs、var、layers、obsm、varm、obsp 和 uns。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/')">
    <strong>Scanpy</strong>
    <span>Python 单细胞分析主力工具，围绕 AnnData 管理矩阵、元数据、降维、聚类和可视化。</span>
  </a>
  <a :href="$docPath('/tools/seurat/')">
    <strong>Seurat</strong>
    <span>R 生态经典工具，适合和 Scanpy 形成互相校验的分析视角。</span>
  </a>
  <a :href="$docPath('/tools/scvi-tools/')">
    <strong>scvi-tools</strong>
    <span>面向整合、批次校正、潜变量建模和概率解释的现代工具链。</span>
  </a>
  <a :href="$docPath('/tools/celltypist/')">
    <strong>CellTypist</strong>
    <span>自动细胞类型注释工具，适合注释迁移和免疫细胞初筛。</span>
  </a>
  <a :href="$docPath('/tools/squidpy/')">
    <strong>Squidpy</strong>
    <span>空间组学分析工具，覆盖空间图、邻域富集和空间模式。</span>
  </a>
  <a :href="$docPath('/tools/infercnv/')">
    <strong>inferCNV</strong>
    <span>从 scRNA-seq 表达矩阵推断大尺度 CNV，常用于肿瘤恶性细胞识别。</span>
  </a>
  <a :href="$docPath('/tools/common-tools/')">
    <strong>常用工具清单</strong>
    <span>自动注释、空间组学、细胞通讯、RNA 速率、双细胞、通路活性和 CNV 推断工具。</span>
  </a>
</div>

## 专题延伸

[CellChat：读懂候选通讯网络](./cellchat) · [通讯网络实测](/practice/communication) · [空间邻域实测](/practice/spatial) · [算法比较](/practice/integration)

## 基础工具

先纳入 AnnData、Scanpy、Seurat 和 scvi-tools。AnnData 是 Python 数据容器，Scanpy 是 Python 常规分析主线，Seurat 是 R 生态主线，scvi-tools 负责更现代的整合和概率建模。

<div class="doc-callout important">
  <strong>学习目标</strong>
  <p>不是只跑通一份笔记本，而是能解释每一步为什么要做、参数改变会影响什么、图上异常应该回到哪一步排查。</p>
</div>

## 同一个对象怎样交给下一个工具？

| 交接 | 真正需要传递的内容 | 不能直接替代的东西 |
| --- | --- | --- |
| Scanpy → CellTypist | 基因名、按每细胞一万归一化后取对数的表达 | 回归残差与主成分 |
| AnnData → scVI | 原始计数、与行对应的批次列 | 名为 `raw` 但已经取过对数的快照 |
| Seurat → CellChat | 基因 × 细胞的非负归一化表达、同序注释 | 缩放值与聚类图 |
| 表达对象 → inferCNV | 计数、参考分组和可排序的基因位置 | 仅高变基因的表达矩阵 |

交接前随机抽一个已知细胞和一个非零基因，核对名称、值、单位与方向。若从 Python 转到 R 后形状恰好相反，先用名称确认转置方向，不要按行号硬拼。
