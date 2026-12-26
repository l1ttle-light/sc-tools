# 经验与排坑

两次分析读入同一份数据，最后相差一个细胞。先不要调聚类参数，回到最后一次行数相同的位置。下面用一个只差等号的例子，从症状定位到具体条形码。

## 哪个细胞在何处消失了？

对照本站 [Scanpy 的筛选条件](./qc-preprocessing)和 [Seurat 的筛选条件](../seurat/pbmc-workflow)。为单独观察不等号的作用，假设两边使用**同一份**基因检出数和线粒体比例，不引入别的过滤差异。

| 模拟条形码 | 检出基因数 | 线粒体占比 | 至少 200 | 多于 200 |
| --- | ---: | ---: | --- | --- |
| a | 199 | 1% | 去掉 | 去掉 |
| b | 200 | 2% | 保留 | 去掉 |
| c | 201 | 2% | 保留 | 保留 |
| d | 230 | 5% | 去掉 | 去掉 |

最后一行虽然满足两种基因数条件，但两边还要求线粒体占比严格小于 5%，因此一起被排除。把每一步的真假都保留下来：

```python
import pandas as pd

qc = pd.DataFrame({
    "genes": [199, 200, 201, 230],
    "mt_pct": [1, 2, 2, 5],
}, index=["a", "b", "c", "d"])
other = (qc.genes < 2500) & (qc.mt_pct < 5)
first = (qc.genes >= 200) & other
second = (qc.genes > 200) & other
print(first.sum(), second.sum())      # 2 1
print(qc.loc[first != second])        # b: 200, 2
assert qc.index[first != second].tolist() == ["b"]
```

`first != second` 在恰好一边保留时为真。即使两边剩余总数相等，也要比较条形码集合，防止一边多保留一个又少保留另一个。若重跑后 b 的检出数本身不同，则再退一步：确认两边是否都在删低表达基因之前计算这个数，是否使用同一列集合。这个模拟只隔离了比较符号，不声称两个真实流程只差这一项。

## 常见风险

<div class="check-grid">
  <article>
    <strong>照抄 QC 阈值</strong>
    <span>不同组织、平台、消化条件和测序深度差异很大。阈值必须回到样本分布。</span>
  </article>
  <article>
    <strong>过度过滤</strong>
    <span>过滤太狠会删掉真实稀有细胞或压力状态细胞，后续再漂亮也可能偏。</span>
  </article>
  <article>
    <strong>忽略批次</strong>
    <span>如果 UMAP 主要按样本分开，先别急着解释细胞类型，回头看批次和实验设计。</span>
  </article>
  <article>
    <strong>只看 UMAP</strong>
    <span>UMAP 是可视化，不是统计检验。结论要回到标志基因、差异分析和样本层面。</span>
  </article>
</div>

## 推荐的项目记录

接续[聚类与注释](./clustering-annotation)得到的 `adata`。先查对象内已经记录的参数，再补上函数无法自动记录的人工理由；不要把示例阈值写成自己实际使用过的阈值。

```python
from pathlib import Path

print(adata.uns["neighbors"]["params"])
print(adata.uns["leiden"]["params"])
Path("results").mkdir(exist_ok=True)

adata.uns["analysis_notes"] = {
    "qc_strategy": "tutorial example: genes >= 200 and < 2500, mt_pct < 5",
    "normalization": "normalize_total target_sum=1e4 followed by log1p",
    "neighbors": dict(adata.uns["neighbors"]["params"]),
    "clustering": dict(adata.uns["leiden"]["params"]),
}

adata.write_h5ad("results/pbmc_scanpy_processed.h5ad")
```

## 做结果汇报时要说清楚

<div class="flow-strip">
  <span>数据来源和样本数</span>
  <span>过滤前后细胞数</span>
  <span>QC 阈值依据</span>
  <span>归一化方法</span>
  <span>HVG 数量</span>
  <span>PCA 与邻居参数</span>
  <span>聚类分辨率</span>
  <span>细胞注释证据</span>
</div>

## 定位第一次分歧：两次分析的 UMAP 看起来不同

按数据流顺序比较。第一次不一致的位置通常比最后一张图更容易定位原因。

| 检查点 | 比较什么 | 典型原因 |
| --- | --- | --- |
| 读入、质控后 | 条形码集合、顺序、逐细胞总计数 | 原始与过滤矩阵混用，阈值边界不同 |
| 特征选择后 | 高变基因交集及物种编号 | 输入层、算法、批次字段不同 |
| 降维后 | 同一批细胞的成对距离 | 主成分符号翻转未必改变距离 |
| 构图后 | 每个细胞的邻居交集、边权 | 主成分数或近似搜索设置改变 |
| 画图后 | 同一邻居图上的分区和局部关系 | 布局随机性、旋转与镜像 |

若邻居图完全相同、只有布局转了个角度，就不应据此重做注释。反过来，即使两张图外轮廓相似，也可能有大量细胞换了近邻。见 [P1 的近邻重叠实测](/algorithms/pca-knn#neighbor-overlap)。

## 何时查官方文档

当你开始调整参数、改数据结构或接入新函数时，优先查官方 API 和教程。博客适合补经验，但版本差异很常见，尤其是 AnnData、Scanpy 和 scverse 生态的对象结构。
