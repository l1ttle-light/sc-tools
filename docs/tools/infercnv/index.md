# inferCNV 教程

inferCNV 是常用于从单细胞 RNA-seq 表达矩阵中推断大尺度拷贝数变异的工具，特别常见于肿瘤单细胞分析。它通过基因在染色体上的位置，对表达信号按染色体区域平滑，比较目标细胞与参考正常细胞的表达偏移，从而推断疑似 CNV 模式。

它的核心用途不是精确替代 DNA 层面的 CNV 检测，而是帮助区分恶性细胞和非恶性参考细胞，或观察肿瘤亚克隆结构。结论应尽量与 WGS/WES、拷贝数实验或肿瘤标志基因互相验证。

<div class="path-grid">
  <a :href="$docPath('/tools/infercnv/cnv-workflow.html')">
    <strong>CNV 推断流程</strong>
    <span>准备计数矩阵、细胞注释、基因排序文件和参考细胞群，并运行 inferCNV。</span>
  </a>
  <a :href="$docPath('/biology/central-dogma-omics.html')">
    <strong>基因组与转录组关系</strong>
    <span>理解表达推断 CNV 的假设和局限。</span>
  </a>
  <a :href="$docPath('/tools/common-tools/')">
    <strong>同类工具</strong>
    <span>CopyKAT, HoneyBADGER, CONICSmat 等也常用于肿瘤 CNV 推断。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>查看 inferCNV 官方文档和肿瘤单细胞分析实践资料。</span>
  </a>
</div>

## 适合场景

<div class="check-grid">
  <article>
    <strong>肿瘤上皮细胞识别</strong>
    <span>比较上皮样细胞和免疫/基质参考细胞，识别疑似恶性细胞。</span>
  </article>
  <article>
    <strong>肿瘤亚群结构</strong>
    <span>观察不同细胞群是否共享 CNV 模式或呈现亚克隆差异。</span>
  </article>
  <article>
    <strong>质量控制辅助</strong>
    <span>检查疑似恶性细胞群是否有一致的染色体臂级别信号。</span>
  </article>
  <article>
    <strong>论文结果解释</strong>
    <span>许多肿瘤单细胞论文会用 inferCNV 图展示恶性细胞与非恶性细胞的差异。</span>
  </article>
</div>

## 一片红色可能有哪些解释？

沿染色体排序后，连续基因共同上升支持进一步检查大片段拷贝数变化。但另一种解释是目标群和参考群本来就有不同的表达程序。若所有上皮细胞相对免疫细胞都出现相同的偏移，换成更可比的正常上皮参考后是否还存在，就比单看颜色更有信息量。

读图时并列保留正常参考、身份待定的目标群和独立证据。若缺少合适参考或染色体覆盖不均，把结果写成“相对参考的表达偏移”。表达热图无法单独确定精确的 DNA 拷贝数、断点或恶性身份。

### 只换参考，不换待判断的细胞

取按基因组位置排列的三个相邻基因，假设已经换算到同一种连续表达尺度。以下只演示参考中心化，不代表软件最终的拷贝数估计。

| 组别 | 基因甲 | 基因乙 | 基因丙 |
| --- | ---: | ---: | ---: |
| 待判断的上皮群 | 6 | 7 | 5 |
| 免疫参考均值 | 2 | 3 | 1 |
| 可比的正常上皮参考均值 | 5 | 7 | 6 |

逐列减去免疫参考，得到 (4, 4, 4)。连续三个基因都为正，平均偏移是 4。再从相同的第一行减去正常上皮参考，得到 (1, 0, −1)，平均偏移变为 0。目标群的观测一个都没改。

这说明第一种偏移可能包含谱系差异。第二种偏移接近零也不证明 DNA 正常，还要检查正常参考是否合适、片段的基因覆盖和独立 DNA 证据。接着在[输入文件核对](./cnv-workflow)里确认实际选中了哪些参考细胞。

## 资料来源

- [inferCNV documentation](https://github.com/broadinstitute/infercnv)
- [inferCNV wiki](https://github.com/broadinstitute/infercnv/wiki)
- [Trinity CTAT inferCNV page](https://github.com/broadinstitute/infercnv/wiki)
