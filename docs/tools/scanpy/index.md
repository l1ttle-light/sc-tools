# Scanpy 教程

Scanpy 是用于单细胞 RNA 测序数据分析的 Python 工具包。本教程参考[官方 PBMC3k 经典工作流](https://scanpy.scverse.org/en/stable/tutorials/basics/clustering-2017.html)，依次介绍表达矩阵读取、质量控制、归一化、降维、聚类、标志基因筛选和细胞类型注释。

## 输入数据与分析流程

- **第一次见到矩阵**：先做[三个细胞的纸笔练习](/statistics/matrix)，再把同样的三行数输入[归一化演算](/methods/normalization)。全程不需要下载数据。
- **已经有 10x 计数目录**：按下面四节连续读。前一页中的 `adata` 是下一页的输入，若中途重新读原文件，刚才增加的字段就不在了。
- **希望核对真实数字**：读 [P1 同一格计数的去向](/practice/raw-matrix-to-report#trace-entry)。那里只对选中的特征副本做回归和缩放，最后的 `X` 仍保留全部过滤后基因的对数值。本页末尾的短代码是另一条独立演示。

## 推荐阅读顺序

<div class="path-grid">
  <a :href="$docPath('/tools/scanpy/setup-anndata.html')">
    <strong>环境与数据结构</strong>
    <span>安装 Scanpy，理解 AnnData 的核心字段，知道结果会被写到哪里。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/qc-preprocessing.html')">
    <strong>质控与预处理</strong>
    <span>计算 QC 指标、处理双细胞、归一化、log1p、高变基因选择和标准化。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/clustering-annotation.html')">
    <strong>降维、聚类与注释</strong>
    <span>PCA、邻居图、UMAP、Leiden、标志基因和细胞类型命名。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/practical-notes.html')">
    <strong>常见误差与结果复核</strong>
    <span>常见误区、参数记录、批次效应、保存结果和复现检查。</span>
  </a>
</div>

## 最小运行示例

这段从独立的 10x 基因表达目录开始。先在项目根目录下准备 `data/raw/pbmc3k/filtered_feature_bc_matrix/`，确认里面有 `matrix.mtx.gz`、`features.tsv.gz` 和 `barcodes.tsv.gz`。如果是旧版未压缩的三件套，改用实际包含 `genes.tsv` 的目录。[实战 P1](/practice/raw-matrix-to-report) 默认直接读取公开的 PBMC3k 对象，不生成这个文件夹。

```python
import scanpy as sc

adata = sc.read_10x_mtx("data/raw/pbmc3k/filtered_feature_bc_matrix")
adata.var_names_make_unique()

adata.var["mt"] = adata.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(adata, qc_vars=["mt"], inplace=True)

sc.pp.filter_cells(adata, min_genes=200)
sc.pp.filter_genes(adata, min_cells=3)
adata = adata[adata.obs.pct_counts_mt < 5].copy()

sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, min_mean=0.0125, max_mean=3, min_disp=0.5)
adata.raw = adata.copy()
adata = adata[:, adata.var.highly_variable].copy()
sc.pp.scale(adata, max_value=10)

sc.tl.pca(adata)
sc.pp.neighbors(adata, n_neighbors=10, n_pcs=40)
sc.tl.umap(adata)
sc.tl.leiden(adata)
sc.tl.rank_genes_groups(adata, "leiden", method="wilcoxon")
```

<div class="doc-callout warning">
  <strong>PBMC3k 参数的适用范围</strong>
  <p>示例阈值依据 PBMC3k 数据设定。其他组织、物种或测序平台的计数分布可能不同，应结合实验设计和各样本的质控指标分布重新评估阈值。</p>
</div>

## 最小示例与 P1 脚本的差异

本页最小示例直接按高变基因截列，方便观察降维。这样做后，`adata.var_names` 不再包含所有基因。若一个经典标志不在图上，先确认它是否还在当前矩阵或之前保留的全基因快照里，再谈生物学缺失。

[P1](/practice/raw-matrix-to-report) 需要交付可用于标志复查的全基因对象，因此把用于降维的处理和最终表达读取分开。复现时先记录过滤后行列数、计数层、对数表达位置及构图参数。只对齐 `resolution` 并不能让两个不同邻居图产生相同的群。
