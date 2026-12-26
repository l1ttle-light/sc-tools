# 生物学知识

看到一群细胞带有某个受体的 RNA，能说它们正在接收信号吗？先分开下面四个问题：

1. **表里的数字是什么？** 从[转录与翻译](./central-dogma-omics)区分 RNA 和蛋白，再从[读段计数](./sequencing-principles#count-example)看一次测序记录怎样写入矩阵。
2. **哪一类细胞带着它？** 用[标志基因的四格表](./common-cell-types#four-groups)先核对是否来自同一个条形码，再比对相近谱系。
3. **这些细胞有没有应答？** 在[干扰素案例](./interferon)里依次找受体、信号中继和下游应答的证据。受体转录本只回答其中一部分。
4. **信号从哪里来？** 回到[组织微环境](./immunology-microenvironment)，检查可能的来源、空间位置和时间。即使已经看见下游反应，也可能有不止一种来源。

[从基因调控到细胞命运](./regulation) · [免疫器官、信号与耐受](./immune-states) · [细胞图谱](./common-cell-types)

<div class="path-grid">
  <a :href="$docPath('/biology/central-dogma-omics.html')">
    <strong>中心法则与组学层级</strong>
    <span>从 DNA、RNA、蛋白质到代谢物，再扩展到微生物群落和多组学整合。</span>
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

## 阅读方式

<div class="flow-strip">
  <span>先问分子层级</span>
  <span>再问测量技术</span>
  <span>接着看细胞类型</span>
  <span>再看免疫识别</span>
  <span>理解效应应答</span>
  <span>最后回到组织生态位</span>
</div>

<div class="doc-callout important">
  <strong>为什么先放文献背书</strong>
  <p>单细胞结论很容易被图形直觉带偏。这里优先引用经典论文、高影响力综述和技术方法论文，是为了让每个概念都能回到可靠出处。</p>
</div>

## 贯穿问题：从分子变化到细胞命名

以 `CD14` 为例。基因位点存在、检测到转录本、细胞表面有相应蛋白、一个群被命名为 CD14 阳性单核细胞，分别属于不同层次。最后一个名称是根据一组证据给出的分类，不意味着每个细胞在任何处理下都稳定检出这一个基因。

在[干扰素案例](./interferon)中，处理后 `CD14` 的表达下降。若据此重新用单基因阈值筛选单核细胞，下降最明显的细胞可能恰好被删掉。先用不依赖目标变化的一组谱系证据确定可比细胞，再检验状态变化，可以降低这种循环判断的风险。
