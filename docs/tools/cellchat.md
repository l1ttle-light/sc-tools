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

## 每一步缩小了哪个集合？

1. `createCellChat` 先把矩阵列与 `meta` 行按细胞对应，`group.by` 指明哪些细胞汇成一群。若索引不对齐，先停止，不能靠强制改行名修复。
2. `subsetData` 用指定物种数据库限制信号相关基因。某个基因在全矩阵中存在，却不在这部分特征里，先检查基因名和数据库覆盖。
3. `identifyOverExpressedGenes` 与 `identifyOverExpressedInteractions` 再限定候选。只存在表达、未进入候选的组合，不能称为“模型预测它的强度恰好为零”。
4. `computeCommunProb` 生成带有方向和分子对的数组。若有 8 群、175 对，第一维取一个发送者后仍有 8×175 个位置，第二维再固定一个接收者后留下 175 个。对应[两方向手算](/algorithms/cellchat)。
5. 过滤和汇总后才得到群间矩阵。若这时只保留群间数字，将无法复原到底哪些分子对贡献了它。下面保留原数组逐项核查。

## 逐列复核

`source` 与 `target` 表示推断方向；`prob` 是模型定义的通讯强度指标，不是两者真实发生物理接触的概率。`pval` 对应模型内置置换，不能替代供体间检验。最小细胞数 10 为示例，应报告每群被排除的样本。

先查单条边在各样本的表达覆盖，再比较 `obj@net$count`（条数）与 `obj@net$weight`（权重）。两张图排序不同并不矛盾。若一组缺失接收细胞，就不能把“没有估计值”当作通讯被抑制。

[方法比较](/methods/interpretation) · [空间邻近的边界](/practice/spatial) · [官方仓库](https://github.com/jinworks/CellChat)

## 从汇总结果回查一对细胞群

下面接续上面的对象，按名称取出第一组发送者与接收者。先检查分数和置换结果两张数组是否共用同一套顺序，再比较过滤前后的项数。

```r
s <- obj@net$prob
p <- obj@net$pval
stopifnot(identical(dimnames(s), dimnames(p)))
from <- dimnames(s)[[1]][1]
to <- dimnames(s)[[2]][1]
audit <- data.frame(pair = dimnames(s)[[3]],
                    score = s[from, to, ], pval = p[from, to, ])
audit$kept <- audit$score > 0 & audit$pval < 0.05
print(head(audit[order(-audit$score), ]))
print(c(recount = sum(audit$kept), network = obj@net$count[from, to]))
```

这里核对的是 P7 所用版本的默认汇总分支。若两个数不同，先对照版本、阈值是否包含等号、是否只选了部分信号通路以及是否重新汇总过。若目标配体受体对连第三维名称都找不到，应回查数据库和候选筛选，不能把它记为零分。
