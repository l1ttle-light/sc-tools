# CellTypist 教程

CellTypist 是常用的自动细胞类型注释工具，适合把 待注释的单细胞转录组数据映射到已有参考模型。它在免疫细胞注释场景里尤其常见，因为官方和社区模型覆盖了不少免疫细胞状态。

CellTypist 的定位不是替代人工注释，而是给出一个可复核的第一版标签：它能帮助快速发现主要细胞类型、检查细胞群是否合理、辅助发现疑似双细胞或不确定细胞群。最终结论仍要回到标志基因、组织背景和实验设计。

<div class="path-grid">
  <a :href="$docPath('/tools/celltypist/annotation-workflow.html')">
    <strong>自动注释流程</strong>
    <span>从 AnnData 输入、模型选择、annotate 到 majority voting 和结果回写。</span>
  </a>
  <a :href="$docPath('/tools/scanpy/clustering-annotation.html')">
    <strong>与标志基因注释对照</strong>
    <span>把 CellTypist 标签和 Leiden 细胞群、标志基因一起检查。</span>
  </a>
  <a :href="$docPath('/tools/common-tools/')">
    <strong>其它注释工具</strong>
    <span>SingleR、Azimuth、Garnett、scmap 等工具也可用于注释迁移。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>查看 CellTypist 官方文档和细胞注释实践资料。</span>
  </a>
</div>

## 什么时候适合使用

<div class="check-grid">
  <article>
    <strong>初步细胞类型注释</strong>
    <span>快速给细胞群或细胞级注释一个候选标签。</span>
  </article>
  <article>
    <strong>免疫细胞数据</strong>
    <span>许多公开模型对免疫细胞图谱比较友好，但仍需标志基因验证。</span>
  </article>
  <article>
    <strong>批量检查项目</strong>
    <span>多个样本或多个数据集做初筛时，可以快速发现异常样本和混合群。</span>
  </article>
  <article>
    <strong>参考映射辅助</strong>
    <span>适合和手工标志基因、Seurat/Azimuth、SingleR 等结果互相校验。</span>
  </article>
</div>

## 自动注释的错误可能发生在哪一层？

第一层是输入。即使矩阵数值范围正确，基因编号不匹配也会丢掉分类器使用的特征。第二层是参考范围。一个只有免疫谱系的参考无法可靠地给上皮细胞提供细分名称。第三层才是单细胞表达噪声。三种情况都可能造成一片低置信度，但解决方法不同。

把低置信度细胞按样本和粗谱系交叉统计。若整个样本都异常，先查基因映射和归一化；若多个样本的同一类群都异常，先查参考覆盖；若只是群边缘的小部分细胞，再比较检出基因数和混合信号。保留“未确定”这一类，后续再做[投票前后复核](./annotation-workflow)。

### 一共 20 个待复核标签，先查参考还是先查样本？

设两个样本各有 50 个 T 细胞候选和 50 个 B 细胞候选。以下是两种模拟分布，“待复核”按同一规则标记，分母取人工粗分的群体。每个格子都是待复核的个数。

| 情形 | 甲 T | 甲 B | 乙 T | 乙 B |
| --- | ---: | ---: | ---: | ---: |
| 一 | 9 | 9 | 1 | 1 |
| 二 | 9 | 1 | 9 | 1 |

两行都是 20/200 = 10%。第一行按样本相加得到甲 18%、乙 2%，按谱系却都是 10%，先比较两个样本的基因名匹配率与输入尺度。第二行按样本都是 10%，按谱系却是 T 18%、B 2%，先检查模型是否覆盖这类 T 细胞。若粗分群本身就来自同一个分类器，需另找独立标志核查，避免用预测结果证明预测可靠。

## 资料来源

- [CellTypist documentation](https://celltypist.readthedocs.io/)
- [CellTypist models](https://www.celltypist.org/models)
- [CellTypist GitHub](https://github.com/Teichlab/celltypist)
