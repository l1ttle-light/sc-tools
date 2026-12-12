# scvi-tools 教程

scvi-tools 是 scverse 生态中的深度生成模型工具箱，常用于批次整合、低维潜空间学习、差异表达、参考映射和多组学模型。它不是 Scanpy 的替代品，而是常接在 AnnData/Scanpy 预处理之后，用模型化方式处理批次和噪声。

官方快速入门和教程的核心思路是：准备 AnnData，保留原始计数，把批次/协变量元数据放进 obs，用 `setup_anndata()` 告诉模型数据在哪里，然后训练 `SCVI` 或其它模型。

<div class="path-grid">
  <a :href="$docPath('/tools/scvi-tools/integration-latent-space.html')">
    <strong>整合与潜空间</strong>
    <span>学习 setup_anndata、SCVI 模型训练、潜在表示、邻居图、UMAP 和聚类。</span>
  </a>
  <a :href="$docPath('/tools/anndata/')">
    <strong>AnnData 基础</strong>
    <span>理解 scvi-tools 为什么依赖 layers、obs 和原始计数。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/')">
    <strong>Scanpy 对接</strong>
    <span>用 Scanpy 做 QC 和可视化，用 scvi-tools 学经过批次校正的潜空间。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>查看 scvi-tools 官方文档、模型论文和实践教程。</span>
  </a>
</div>

## 什么时候使用

<div class="check-grid">
  <article>
    <strong>多样本整合</strong>
    <span>多个供体、批次、建库化学体系或条件混在一起时，用潜变量模型学习共享空间。</span>
  </article>
  <article>
    <strong>参考映射</strong>
    <span>把新数据映射到已有参考图谱，减少每次从头注释的成本。</span>
  </article>
  <article>
    <strong>概率差异表达</strong>
    <span>用模型不确定性辅助差异表达判断，但仍需结合实验设计。</span>
  </article>
  <article>
    <strong>多组学模型</strong>
    <span>TOTALVI、MULTIVI 等模型可用于 RNA + 蛋白或 RNA + ATAC 数据。</span>
  </article>
</div>

## 选模型前，先看每种观测是否真的存在

| 手上的数据 | 可以先考虑 | 必须再核对 |
| --- | --- | --- |
| 只有 RNA 计数 | SCVI | 批次和条件有无交叉 |
| RNA 外还有部分可靠类型标签 | SCANVI | 哪些是未知标签，参考是否覆盖目标谱系 |
| RNA 和抗体衍生标签 | TOTALVI | 抗体面板、对应细胞、缺测与零值 |
| RNA 与染色质可及性 | MULTIVI | 模态配对关系和特征顺序 |

只拿到一种模态时，不要把全零数组补成另一种“已测量”的模态。未测量与测量后计数为零提供的证据不同。模型的选择应来自实际的观测设计，参见[模型目录](https://docs.scvi-tools.org/en/stable/api/models.html)。

## 资料来源

- [scvi-tools documentation](https://docs.scvi-tools.org/)
- [scvi-tools quick start](https://docs.scvi-tools.org/en/stable/tutorials/notebooks/quick_start/api_overview.html)
- [Single Cell Best Practices](https://www.sc-best-practices.org/)
