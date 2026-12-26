# Seurat 教程

Seurat 是 R 生态中最常用的单细胞分析框架之一。官方教程以 PBMC 数据为入口，展示从读取 10x 数据、创建 Seurat 对象、QC、归一化、特征选择、PCA、邻居图、聚类、UMAP 到标志基因的标准流程。

如果 Scanpy 是 Python/scverse 主线，Seurat 就是 R 生态主线。许多公开数据、论文补充代码和湿实验团队仍大量使用 Seurat。因此学习 Seurat 的价值不仅在于会跑 R 代码，也在于能读懂他人的分析对象和中间结果。

<div class="path-grid">
  <a :href="$docPath('/tools/seurat/pbmc-workflow.html')">
    <strong>PBMC 标准流程</strong>
    <span>参考官方 PBMC 教程，整理 CreateSeuratObject、QC、NormalizeData、PCA、UMAP、细胞群和标志基因。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/')">
    <strong>与 Scanpy 对照</strong>
    <span>把 Seurat 对象和 AnnData 对照起来，理解元数据、降维结果、assay 和 layer。</span>
  </a>
  <a :href="$docPath('/tools/common-tools/')">
    <strong>后续工具</strong>
    <span>细胞注释、空间组学、CNV 推断和通路活性分析可以接在 Seurat 或 Scanpy 后面。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>查看 Seurat 官方教程和单细胞最佳实践资料。</span>
  </a>
</div>

## 实践判断

<div class="doc-callout important">
  <strong>Seurat 的对象版本很重要</strong>
  <p>Seurat v5 引入 layer 概念后，旧教程和旧对象的字段习惯可能不同。复现论文代码时，先记录 Seurat 版本、Assay 类型和数据所在 layer。</p>
</div>

## 在一张图里区分三个开关

当前分析对象的默认测定类型、细胞身份和降维坐标可以分别改变。先分别打印 `DefaultAssay(pbmc)`、`table(Idents(pbmc))` 和 `Reductions(pbmc)`。把活动身份切成样本编号后，不显式指定比较组的标志分析可能转而比较样本；已有的 UMAP 坐标并不会因此重新计算。

做一个对照：在同一套坐标上分别按原聚类与样本着色。若某群几乎只来自一个样本，先检查样本内是否有相同谱系、是否存在批次或质量差异，再决定是否细分。保留原群号，不要用人工名称覆盖唯一一列。

### 把“改颜色”和“改分组”分开验证

假设对象有六个细胞，按聚类分为 0、0、0、1、1、1，按样本分为甲、乙、乙、甲、甲、乙。两种分法都是三对三。若只看各组总数，无法发现换过分组。把每个位置的两个标签配在一起，就能看见差别：

| 聚类 | 甲 | 乙 | 合计 |
| --- | ---: | ---: | ---: |
| 0 | 1 | 2 | 3 |
| 1 | 2 | 1 | 3 |

所以先问图的点有没有动，再问每个点的颜色来自哪一列，最后问比较函数用了哪一种分组。接续[工作流](./pbmc-workflow)中已经完成降维的对象：

```r
before <- Idents(pbmc)
xy <- Embeddings(pbmc, "umap")
print(table(before, pbmc$orig.ident))
DimPlot(pbmc, reduction = "umap", group.by = "orig.ident")
stopifnot(identical(before, Idents(pbmc)))
stopifnot(identical(xy, Embeddings(pbmc, "umap")))
```

`orig.ident` 在单个示例项目里可能只有一个取值，此时只会看到一种颜色。例子中两个断言分别核对活动身份和坐标，不要求真实对象恰好有两个样本。

## 资料来源

- [Seurat official website](https://satijalab.org/seurat/)
- [Seurat PBMC 3K guided tutorial](https://satijalab.org/seurat/articles/pbmc3k_tutorial)
- [Seurat essential commands](https://satijalab.org/seurat/articles/essential_commands)
