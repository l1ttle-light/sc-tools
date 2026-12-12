# CellChat：读懂候选通讯网络

CellChat 根据已知配体与受体关系及细胞群表达推断候选通讯。这里采用 [CellChat v2 官方示例](https://github.com/jinworks/CellChat/blob/main/tutorial/CellChat-vignette.Rmd) 的对象结构。下面是接口示例，不属于 PBMC3k 默认脚本。

[查看可运行的单样本案例](/practice/communication) · [核对源码和公式](/algorithms/cellchat) · [论文图 3 精读](/papers/cellchat)

## 输入约定

`expr` 是基因 × 细胞的非负归一化表达矩阵，`meta` 是以相同细胞名为行名的注释表，包含人工复核过的 `cell_type`。每次先分析一个可比较的样本。使用与物种相符的基因符号，不输入 PCA 坐标或中心化矩阵。

```r
library(CellChat)
stopifnot(identical(colnames(expr), rownames(meta)), min(expr) >= 0,
          !anyNA(meta$cell_type), !anyDuplicated(rownames(expr)))
obj <- createCellChat(object = expr, meta = meta, group.by = "cell_type")
obj@DB <- CellChatDB.human
obj <- subsetData(obj)
obj <- identifyOverExpressedGenes(obj)
obj <- identifyOverExpressedInteractions(obj)
obj <- computeCommunProb(obj)
obj <- filterCommunication(obj, min.cells = 10)
obj <- computeCommunProbPathway(obj)
obj <- aggregateNet(obj)
edges <- subsetCommunication(obj)
head(edges[, c("source", "target", "ligand", "receptor", "prob", "pval")])
```

## 逐列复核

`source` 与 `target` 表示推断方向；`prob` 是模型定义的通讯强度指标，不是两者真实发生物理接触的概率。`pval` 对应模型内置置换，不能替代供体间检验。最小细胞数 10 为示例，应报告每群被排除的样本。

先查单条边在各样本的表达覆盖，再比较 `obj@net$count`（条数）与 `obj@net$weight`（权重）。两张图排序不同并不矛盾。若一组缺失接收细胞，就不能把“没有估计值”当作通讯被抑制。

[方法比较](/methods/interpretation) · [空间邻近的边界](/practice/spatial) · [官方仓库](https://github.com/jinworks/CellChat)
