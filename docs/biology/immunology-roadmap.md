# Janeway 免疫学学习图谱

《詹韦免疫生物学》适合当作免疫学主干教材来读，但网站里的目标不是逐章复述，而是把教材知识重组为单细胞研究者更容易使用的结构：先知道免疫系统由谁组成，再理解它们怎样识别危险、怎样被激活、怎样执行效应功能，最后回到疾病、疫苗、肿瘤和组织微环境。

## 第一次学，先追踪一份蛋白

假设一份普通蛋白出现在组织里。不要先背 CD 编号，先画三个位置：组织、引流淋巴结、血液。每读完一节，在图上添一个有方向的箭头，并标出**运过去的是什么**。

1. [组织里的感知](./innate-immunity)：局部细胞为什么会改变附近血管的状态？运动的是信号分子还是细胞本身？
2. [材料怎样到淋巴结](./immune-states)：抗原与初始淋巴细胞分别从哪条路线进入？为什么不需要二者先在组织里偶遇？
3. [抗原怎样被展示](./antigen-recognition-presentation)：保持蛋白身份不变，改变它所在的细胞区室，分别画出两条加工路线。
4. [为什么受体能认出它](./lymphocyte-development-activation)：受体多样性和胸腺选择发生在这次应答之前还是之后？
5. [识别后有什么变化](./adaptive-effector-immunity)：把特异性结合、共刺激、细胞扩增和效应功能分成四个事件。
6. [在组织切片中检验解释](./immunology-microenvironment)：把图上每条箭头标成“测量到了”“只有间接线索”或“现有数据无法判断”。

::: details 为什么不把这六步当成唯一的时间顺序？
若按目录顺序理解，可能以为组织反应发生后才创造对应受体。实际上许多初始淋巴细胞早已带有不同受体，接触抗原后是合适的克隆被选中、扩增。第四步是在回溯这些细胞的来源。蛋白的存在本身也不保证有足够的启动环境。
:::

## 总体框架

<div class="flow-strip">
  <span>免疫系统的任务</span>
  <span>固有免疫快速识别</span>
  <span>抗原识别与提呈</span>
  <span>淋巴细胞发育</span>
  <span>适应性免疫效应</span>
  <span>记忆与耐受</span>
  <span>黏膜和组织生态位</span>
  <span>疾病与免疫治疗</span>
</div>

## 五大部分如何重组

| 教材主线 | 网站专题 | 学习目标 | 单细胞分析中的用途 |
|---|---|---|---|
| 免疫生物学和固有免疫概论 | [固有免疫](/biology/innate-immunity) | 理解屏障、补体、模式识别受体、炎症、干扰素、NK 和固有淋巴样细胞。 | 解释单核细胞、巨噬细胞、树突细胞和中性粒细胞的炎症状态和抗病毒程序。 |
| 抗原的识别 | [抗原识别与抗原提呈](/biology/antigen-recognition-presentation) | 理解 BCR、TCR、MHC-I、MHC-II、交叉提呈和非经典提呈。 | 判断抗原提呈细胞、T 细胞活化、TCR 克隆型和抗原特异性线索。 |
| 成熟淋巴细胞受体库的产生 | [淋巴细胞发育与活化](/biology/lymphocyte-development-activation) | 理解 V(D)J 重排、B/T 细胞选择、TCR/BCR 信号和免疫检查点。 | 解释初始、记忆、Treg、浆细胞、增殖中淋巴细胞等状态。 |
| 适应性免疫应答 | [适应性免疫应答](/biology/adaptive-effector-immunity) | 理解 T 细胞启动、CD4/CD8 分化、B 细胞生发中心和抗体功能。 | 支撑 T 细胞亚型、B 细胞成熟和效应基因程序的注释。 |
| 健康与疾病中的免疫系统 | [黏膜免疫、疾病与治疗](/biology/mucosal-disease-immunotherapy) | 理解免疫缺陷、过敏、自身免疫、移植、疫苗和肿瘤免疫治疗。 | 把单细胞发现放回疾病机制、治疗响应和组织微环境。 |

## 免疫学最小概念集

<div class="check-grid">
  <article>
    <strong>识别</strong>
    <span>固有免疫主要识别保守的微生物模式和组织损伤；适应性免疫通过 BCR/TCR 识别高度特异的抗原。</span>
  </article>
  <article>
    <strong>放大</strong>
    <span>细胞因子、趋化因子、补体和克隆扩增把局部信号变成系统性或组织级应答。</span>
  </article>
  <article>
    <strong>效应</strong>
    <span>吞噬、中和、补体裂解、细胞毒杀伤、巨噬细胞活化、屏障修复等机制共同清除威胁。</span>
  </article>
  <article>
    <strong>调控</strong>
    <span>中枢耐受、外周耐受、Treg、免疫检查点受体和组织限制机制避免免疫应答伤害宿主。</span>
  </article>
</div>

[专题：免疫器官、信号与耐受](./immune-states) · [干扰素信号图](./interferon) · [从一张配对图读干扰素应答](/practice/paired)

## 推荐阅读顺序

1. 先读 [常见细胞类型](/biology/common-cell-types)，知道单细胞图上的主要免疫细胞是谁。
2. 再读 [固有免疫](/biology/innate-immunity)，理解炎症和抗病毒基因程序。
3. 接着读 [抗原识别与抗原提呈](/biology/antigen-recognition-presentation)，理解 T 细胞和抗原提呈细胞为什么要配对解释。
4. 然后读 [淋巴细胞发育与活化](/biology/lymphocyte-development-activation)，把初始、活化、耗竭、Treg、浆细胞等状态放进谱系。
5. 最后读 [适应性免疫应答](/biology/adaptive-effector-immunity) 和 [黏膜免疫、疾病与治疗](/biology/mucosal-disease-immunotherapy)，进入疾病和组织场景。

## 单细胞读图提示

<div class="doc-callout warning">
  <strong>不要把标志基因当机制本身</strong>
  <p>标志基因可以帮助命名细胞群，但机制判断需要看细胞类型、受体/配体、转录因子、细胞因子、空间位置、样本设计和功能证据。免疫学教材提供的是解释坐标系，而不是替代实验验证的快捷答案。</p>
</div>

## 用同一个现象串起五条线

设想一份组织图谱里，单核细胞和 T 细胞都出现了干扰素应答，另一小群细胞表达 II 类提呈相关分子。可以把问题按下列顺序拆开。每次只新增一层解释，不把前一步的候选当成后一步的已知事实。

| 读到的现象 | 对应知识 | 要保留的另一种解释 |
| --- | --- | --- |
| 两种谱系同时应答 | [固有免疫](./innate-immunity)、[干扰素信号](./interferon) | 共同暴露于环境信号，不一定有谱系转换 |
| 提呈相关分子增加 | [抗原识别](./antigen-recognition-presentation) | 提呈程序变化或提呈细胞比例变化 |
| 部分 T 细胞富集 | [淋巴细胞发育和活化](./lymphocyte-development-activation) | 回收偏倚、迁移和克隆扩增并不等价 |
| 效应分子升高 | [适应性免疫效应](./adaptive-effector-immunity) | 转录准备不等于已经释放或发挥作用 |
| 现象集中在某个区域 | [免疫微环境](./immunology-microenvironment) | 区域组成差异可能同时解释多个信号 |

最后试着提出一个能被推翻的解释。例如“所有差异都由单核细胞比例改变引起”。若在单核细胞内部、按供体配对后仍有应答差异，这个单一解释就不够了。

## 参考资料

<span id="ref-1">[1]</span> Murphy, K. & Weaver, C. *Janeway's Immunobiology*. 9th ed. Garland Science (2017). 中文版：《詹韦免疫生物学：原书第九版》，科学出版社，2022。
