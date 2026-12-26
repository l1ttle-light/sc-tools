# PBMC 标准流程

这一页按 Seurat 官方 PBMC 3K 教程的逻辑组织。代码用 R，概念尽量和 Scanpy 对照。

## 读取数据与创建对象

这段从独立的 10x 基因表达目录开始。先在项目根目录下准备 `data/raw/pbmc3k/filtered_feature_bc_matrix/`，确认里面有 `matrix.mtx.gz`、`features.tsv.gz` 和 `barcodes.tsv.gz`。如果是旧版未压缩的三件套，改用实际包含 `genes.tsv` 的目录。[实战 P1](/practice/raw-matrix-to-report) 默认直接读取公开的 PBMC3k 对象，不生成这个文件夹。

```r
library(Seurat)

pbmc.data <- Read10X(data.dir = "data/raw/pbmc3k/filtered_feature_bc_matrix")
pbmc <- CreateSeuratObject(
  counts = pbmc.data,
  project = "pbmc3k",
  min.cells = 3,
  min.features = 200
)
```

先比较 `dim(pbmc.data)` 与 `dim(pbmc)`。这里先读基因数，再读细胞数。`min.cells=3` 指一个基因至少在几个细胞检出，`min.features=200` 指一个细胞至少检出几种特征。两个参数的名字描述的是计数单位，实际被删掉的分别是基因和细胞。

对应 Scanpy 里大致是 `sc.read_10x_mtx()` 加 AnnData 的 `obs` 和 `var` 元数据。

### 计数矩阵的行列方向

下面独立于真实 PBMC 输入。取与 [AnnData 小例子](../anndata/object-structure-io) 相同的三行，先按细胞写入，再转置给 Seurat。方阵转置后形状不变，所以要查名字和具体数字。

```r
cells <- matrix(c(10,20,70, 20,40,140, 50,30,20),
                nrow = 3, byrow = TRUE,
                dimnames = list(c("c1","c2","c3"), c("A","B","C")))
counts <- t(cells)
print(counts["B","c2"])            # 40
print(sum(counts["C",c("c1","c2")]))  # 210
print(colSums(counts))             # 100 200 100
```

转置前 c2 是第二行，转置后是第二列。`counts["B","c2"]` 与 Python 的 `toy["c2","B"]` 查的是同一格。若用行和代替列和，得到的是每个基因跨细胞的总量 80、90、230。

## QC 指标

```r
pbmc[["percent.mt"]] <- PercentageFeatureSet(pbmc, pattern = "^MT-")

VlnPlot(pbmc, features = c("nFeature_RNA", "nCount_RNA", "percent.mt"), ncol = 3)
FeatureScatter(pbmc, feature1 = "nCount_RNA", feature2 = "percent.mt")
FeatureScatter(pbmc, feature1 = "nCount_RNA", feature2 = "nFeature_RNA")

pbmc <- subset(pbmc, subset = nFeature_RNA > 200 & nFeature_RNA < 2500 & percent.mt < 5)
```

<div class="doc-callout warning">
  <strong>不要直接照抄阈值</strong>
  <p>PBMC3K 的 <code>nFeature_RNA < 2500</code> 和 <code>percent.mt < 5</code> 是教学示例。真实项目应按样本、组织、建库化学体系和测序深度分开检查 QC 分布。</p>
</div>

## 归一化、高变基因和标准化

```r
pbmc <- NormalizeData(pbmc, normalization.method = "LogNormalize", scale.factor = 10000)
pbmc <- FindVariableFeatures(pbmc, selection.method = "vst", nfeatures = 2000)

all.genes <- rownames(pbmc)
pbmc <- ScaleData(pbmc, features = all.genes)
```

看一个细胞的同一个基因。假设原始计数为 4，所在列总和为 2419。`LogNormalize` 先算 4/2419×10000≈16.536，再取 ln(1+16.536)≈2.864。后面的特征选择记录参与降维的基因名，而 `ScaleData` 对每个基因跨细胞缩放；所以后者出现负值不说明计数有负数。下文用真实对象的一个非零格子检查这种对应。

Scanpy 中对应 `normalize_total()`、`log1p()`、`highly_variable_genes()` 和 `scale()`。

想知道计数模型与这条对数路线的差别，可另看 [SCTransform 残差演算](../../algorithms/sctransform)。两条路线不能按顺序叠加。

## PCA、邻居图、细胞群和 UMAP

```r
pbmc <- RunPCA(pbmc, features = VariableFeatures(object = pbmc))
pbmc <- FindNeighbors(pbmc, dims = 1:10)
pbmc <- FindClusters(pbmc, resolution = 0.5)
pbmc <- RunUMAP(pbmc, dims = 1:10)

DimPlot(pbmc, reduction = "umap")
```

Seurat 的 `FindNeighbors()` + `FindClusters()` 和 Scanpy 的 `pp.neighbors()` + `tl.leiden()` 在分析语义上相似：先建图，再在图上找社区。

## 标志基因

```r
cluster.markers <- FindAllMarkers(
  pbmc,
  only.pos = TRUE,
  min.pct = 0.25,
  logfc.threshold = 0.25
)
```

实践中不要只用标志基因表自动命名。更可靠的命名需要结合经典标志基因、组织背景、样本分组、是否存在双细胞、是否是细胞周期或应激状态。

## Seurat 对象和 AnnData 对照

<div class="check-grid">
  <article>
    <strong>counts/data/scale.data</strong>
    <span>大致对应 AnnData 中计数层、归一化/对数转换后的 X 和标准化矩阵。</span>
  </article>
  <article>
    <strong>meta.data</strong>
    <span>对应 AnnData 的 obs，用来保存样本、QC 指标、细胞群和细胞类型。</span>
  </article>
  <article>
    <strong>reductions</strong>
    <span>对应 AnnData 的 obsm/uns，保存 PCA、UMAP 和相关载荷。</span>
  </article>
  <article>
    <strong>assays/layers</strong>
    <span>Seurat v5 里 layer 更重要，整合和多样本分析时要确认当前 assay 和 layer。</span>
  </article>
</div>

## 单个基因归一化表达量的复算

在这个单文库的 Seurat v5 示例中，挑一个实际非零的基因，按前文的 `scale.factor` 手算。以下代码使用 [Seurat v5 的层接口](https://satijalab.org/seurat/articles/seurat5_essential_commands.html)。

```r
counts <- LayerData(pbmc, assay = "RNA", layer = "counts")
expr <- LayerData(pbmc, assay = "RNA", layer = "data")
cell <- colnames(counts)[1]
gene <- rownames(counts)[which(counts[, cell] > 0)[1]]
expect <- log1p(10000 * counts[gene, cell] / sum(counts[, cell]))
print(c(gene = gene, cell = cell))
stopifnot(isTRUE(all.equal(as.numeric(expect), as.numeric(expr[gene, cell]),
                           tolerance = 1e-6)))
```

若不一致，先看 `Layers(pbmc[["RNA"]])`。多文库对象可能有多个以 `counts.` 开头的层，需指明同一文库的计数和表达层。再确认是否换过归一化方法或删过基因。这里分母是该细胞在**归一化当时**的总计数，不是选出的 2,000 个高变基因的和。`scale.data` 是按基因中心化、缩放后的值，不应该通过这项检查。

## 知识要点

::: details 1. nFeature_RNA、nCount_RNA 与 percent.mt 的定义
依次为检测到的特征数、总计数、线粒体计数占比。
:::

::: details 2. FindVariableFeatures 对下游分析的影响
改变进入主成分分析的特征，间接影响近邻图与分区。
:::

::: details 3. 分辨率与聚类数量
通常会得到更细的社区，但数量不保证严格单调。
:::

::: details 4. Seurat 和 AnnData 互转的完整性检查
检查矩阵方向、基因编号、计数层、细胞元数据及降维坐标是否对齐。
:::
