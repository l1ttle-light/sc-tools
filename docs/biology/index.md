# 生物学知识

受体基因的转录、受体蛋白的表达、胞内信号转导和下游应答属于不同的生物学过程。单细胞数据的解释需明确测量对象和推断范围。

1. **测量对象**：[转录与翻译](./central-dogma-omics)决定 RNA 和蛋白的分子来源，[测序与计数](./sequencing-principles#count-example)决定表达矩阵的观测单位。
2. **细胞类型**：利用[标志基因联合检出表](./common-cell-types#four-groups)核对同一条形码内的标志组合，鉴别相近谱系。
3. **细胞状态**：[干扰素应答](./interferon)涉及受体识别、信号转导与下游转录变化。仅检出受体转录本不能判定通路是否活化。
4. **组织环境**：结合[组织微环境](./immunology-microenvironment)、空间位置和采样时间分析信号来源。相似的下游应答可能由多种信号诱导。

[分子存量与更新速率](./molecule-balance) · [T 细胞受体信号转导](./t-cell-signal)

[基因表达调控与细胞命运](./regulation) · [免疫器官、信号与耐受](./immune-states) · [细胞图谱](./common-cell-types)

<div class="path-grid">
  <a :href="$docPath('/biology/central-dogma-omics.html')">
    <strong>中心法则与组学层级</strong>
    <span>基因组、转录组、蛋白组、代谢组与宏基因组的测量对象及联合分析。</span>
  </a>
  <a :href="$docPath('/biology/sequencing-principles.html')">
    <strong>测序方法与技术原理</strong>
    <span>理解不同测序方法的读出对象、实验偏倚和适合回答的问题。</span>
  </a>
  <a :href="$docPath('/biology/common-cell-types.html')">
    <strong>常见细胞类型</strong>
    <span>按细胞谱系整理功能、典型标志基因和注释时的常见注意事项。</span>
  </a>
  <a :href="$docPath('/biology/immunology-microenvironment.html')">
    <strong>免疫系统与微环境</strong>
    <span>免疫细胞谱系、先天/适应性免疫、肿瘤和组织微环境解释框架。</span>
  </a>
  <a :href="$docPath('/biology/immunology-roadmap.html')">
    <strong>詹韦免疫学学习图谱</strong>
    <span>把《詹韦免疫生物学》的五大部分重组为适合单细胞研究的免疫学路线。</span>
  </a>
  <a :href="$docPath('/biology/innate-immunity.html')">
    <strong>固有免疫</strong>
    <span>屏障、补体、模式识别、炎症、干扰素、NK 细胞和固有淋巴样细胞。</span>
  </a>
  <a :href="$docPath('/biology/interferon.html')">
    <strong>I 型干扰素与细胞应答</strong>
    <span>对照受体、信号传递与靶基因，区分信号来源和接收端应答。</span>
  </a>
  <a :href="$docPath('/biology/antigen-recognition-presentation.html')">
    <strong>抗原识别与抗原提呈</strong>
    <span>BCR、TCR、MHC、抗原加工、交叉提呈和非经典抗原识别。</span>
  </a>
  <a :href="$docPath('/biology/lymphocyte-development-activation.html')">
    <strong>淋巴细胞发育与活化</strong>
    <span>V(D)J 重排、B/T 细胞选择、TCR/BCR 信号、共刺激和共抑制。</span>
  </a>
  <a :href="$docPath('/biology/adaptive-effector-immunity.html')">
    <strong>适应性免疫应答</strong>
    <span>T 细胞启动、CD4/CD8 效应分化、B 细胞生发中心、抗体功能和免疫记忆。</span>
  </a>
  <a :href="$docPath('/biology/mucosal-disease-immunotherapy.html')">
    <strong>黏膜免疫、疾病与治疗</strong>
    <span>黏膜屏障、微生物群、免疫缺陷、过敏、自身免疫、移植、疫苗和肿瘤免疫治疗。</span>
  </a>
  <a :href="$docPath('/references/')">
    <strong>参考资料</strong>
    <span>收集本部分引用的经典论文、高质量综述和官方资源。</span>
  </a>
</div>

## 章节安排

<div class="flow-strip">
  <span>分子层级</span>
  <span>测量技术</span>
  <span>细胞类型</span>
  <span>免疫识别</span>
  <span>效应应答</span>
  <span>组织微环境</span>
</div>

<div class="doc-callout important">
  <strong>文献依据与证据范围</strong>
  <p>原始研究提供实验条件和观测结果，综述归纳已有证据，方法论文说明测量原理与局限。解释单细胞数据时，需核对文献中的物种、组织、处理条件及检测方法。</p>
</div>

## 细胞类型注释的分子依据

以 `CD14` 为例。基因位点存在、检测到转录本、细胞表面有相应蛋白、一个群被命名为 CD14 阳性单核细胞，分别属于不同层次。最后一个名称是根据一组证据给出的分类，不意味着每个细胞在任何处理下都稳定检出这一个基因。

在[干扰素案例](./interferon)中，处理后 `CD14` 的表达下降。若据此重新用单基因阈值筛选单核细胞，下降最明显的细胞可能恰好被删掉。先用不依赖目标变化的一组谱系证据确定可比细胞，再检验状态变化，可以降低这种循环判断的风险。
