# 单细胞相关工具

分析 `.h5ad` 文件前，应确认表达矩阵的计数单位、细胞与基因索引及数据层含义。以下以[公开外周血案例](/practice/raw-matrix-to-report#trace-entry)说明各工具的输入要求。

1. **数据层核对**：利用 [AnnData](./anndata/) 对齐细胞和基因索引。同一细胞的 CD3D 原始计数为 4，主矩阵中的对数归一化表达值为 2.864242。
2. **检出率与分群**：按原始计数大于零的标准统计 CD3D 检出细胞数。用 [Scanpy](./scanpy/) 读取低维坐标与聚类标签，无需重复归一化。
3. **注释与组间比较**：依据[标志基因的联合检出](../biology/common-cell-types#four-groups)复核 [CellTypist](./celltypist/) 的候选标签。单份外周血样本不能用于推断供体间变异，条件效应分析参见[配对设计](../practice/paired)。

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

[CellChat：候选通讯网络分析](./cellchat) · [通讯网络实测](/practice/communication) · [空间邻域实测](/practice/spatial) · [算法比较](/practice/integration)

## 基础工具

AnnData 管理表达矩阵及注释。Scanpy 与 Seurat 分别提供 Python 和 R 单细胞分析流程。scvi-tools 提供概率建模与数据整合方法。

<div class="doc-callout important">
  <strong>分析记录</strong>
  <p>记录输入数据层、过滤标准、模型参数和输出字段，保留每次改变参数前后的结果，便于复核差异来源。</p>
</div>

## 工具间的数据传递与输入要求

| 交接 | 真正需要传递的内容 | 不能直接替代的东西 |
| --- | --- | --- |
| Scanpy → CellTypist | 基因名、按每细胞一万归一化后取对数的表达 | 回归残差与主成分 |
| AnnData → scVI | 原始计数、与行对应的批次列 | 名为 `raw` 但已经取过对数的快照 |
| Seurat → CellChat | 基因 × 细胞的非负归一化表达、同序注释 | 缩放值与聚类图 |
| 表达对象 → inferCNV | 计数、参考分组和可排序的基因位置 | 仅高变基因的表达矩阵 |

对象转换前后需核对细胞名、基因名、矩阵方向和数值尺度。选择同一细胞与基因的非零计数作为对照，验证转置与索引匹配是否正确。
