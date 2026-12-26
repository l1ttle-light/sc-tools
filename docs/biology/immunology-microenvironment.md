# 免疫系统与微环境

免疫学是单细胞研究最常见、也最容易解释过度的场景之一。一个 T 细胞群不只是一个名字，它背后牵涉发育谱系、抗原刺激、组织定位、细胞互作、炎症环境和代谢状态。

## 组织成像的四类证据

组织切片中 T 细胞与巨噬细胞共定位可提示空间关联。推断潜在细胞通讯时，需区分测量单位、邻接定义、随机参照和作用方向。

1. **测量单位**：区分分割后的单个细胞、混合点位与推断的区域比例。一个点位覆盖多个细胞时，两种标志同处一个点位不能证明单细胞共表达。
2. **邻接定义**：固定半径法限制空间距离，固定近邻数法限制邻居数量。局部密度不同时，两种定义产生的邻接关系可能不同。
3. **随机参照**：全组织标签置换估计全局随机背景；区域内置换保留各区的细胞组成，用于评估控制区域差异后的邻域富集。
4. **作用方向**：空间邻近本身不指示信号方向。即使存在候选配体和受体，也需区分细胞间作用与共同环境引发的应答。

先看 [P4 的组织分母](/practice/tumor)，再沿用同一视野去算 [P5 的相邻关系](/practice/spatial)。[P7 的通讯网络](/practice/communication)来自另一份数据，不能拿来给这张切片补证据。

## 固有免疫与适应性免疫

<div class="check-grid">
  <article>
    <strong>固有免疫</strong>
    <span>巨噬细胞、树突细胞、中性粒细胞、NK 细胞等快速响应病原体、损伤和炎症信号。</span>
  </article>
  <article>
    <strong>适应性免疫</strong>
    <span>T 细胞和 B 细胞通过抗原特异性受体形成更精细的识别、记忆和效应功能。</span>
  </article>
</div>

Janeway 和 Medzhitov 对固有免疫识别、模式识别受体和适应性免疫激活之间的关系做过奠基性阐述 <a id="cite-1-1" href="#ref-1">[1]</a>。读免疫单细胞数据时，可以把“细胞谱系”和“激活状态”分开看：谱系回答它是谁，状态回答它正在做什么。

## 免疫细胞速查

<div class="flow-strip">
  <span>T 细胞：杀伤、辅助、调节和记忆</span>
  <span>B 细胞：抗体、抗原提呈和浆细胞分化</span>
  <span>NK 细胞：天然杀伤和应激识别</span>
  <span>单核细胞：循环髓系前体与炎症响应</span>
  <span>巨噬细胞：吞噬、修复、抗原提呈</span>
  <span>树突细胞：抗原提呈和 T 细胞启动</span>
  <span>中性粒细胞：吞噬、脱颗粒与急性炎症</span>
  <span>肥大细胞：过敏、屏障和组织炎症</span>
</div>

## 免疫微环境

微环境指细胞周围的组织生态：免疫细胞、基质细胞、内皮细胞、肿瘤细胞、细胞外基质、细胞因子、代谢条件和空间位置共同决定细胞状态。肿瘤免疫微环境尤其重要，因为免疫浸润、耗竭、抗原提呈、Treg、髓系抑制和空间排斥都会影响治疗响应。

Binnewies 等人在 *Nature Medicine* 综述中把肿瘤免疫微环境整理为动态生态系统，强调免疫细胞、肿瘤细胞和基质成分之间的互作 <a id="cite-2-1" href="#ref-2">[2]</a>。单细胞研究常用这个视角解释不同细胞群之间的配体-受体通讯、耗竭状态和炎症程序。

## T 细胞状态的多标志联合判定

<div class="doc-callout warning">
  <strong>PDCD1 高表达不足以判定 T 细胞耗竭</strong>
  <p>T 细胞耗竭需要结合多个抑制受体、效应分子、转录因子、克隆扩增、组织环境和功能证据。单个标志基因只能提示方向。</p>
</div>

## 单细胞免疫数据的解释步骤

<div class="flow-strip">
  <span>先分谱系</span>
  <span>再看亚群</span>
  <span>检查激活/耗竭/干扰素状态</span>
  <span>结合样本和疾病分组</span>
  <span>看空间或组织来源</span>
  <span>用标志基因支撑命名</span>
  <span>保留不确定细胞</span>
  <span>回到功能验证</span>
</div>

## 专题阅读

<div class="path-grid">
  <a :href="$docPath('/biology/immunology-roadmap.html')">
    <strong>Janeway 免疫学学习图谱</strong>
    <span>先建立免疫系统整体地图，再进入固有免疫、抗原识别、淋巴细胞发育和疾病免疫。</span>
  </a>
  <a :href="$docPath('/biology/innate-immunity.html')">
    <strong>固有免疫</strong>
    <span>理解 PRR、补体、炎症、干扰素、NK 和 ILC，适合解释髓系与组织炎症状态。</span>
  </a>
  <a :href="$docPath('/biology/adaptive-effector-immunity.html')">
    <strong>适应性免疫应答</strong>
    <span>理解 T/B 细胞如何被启动、分化、产生效应功能和形成记忆。</span>
  </a>
  <a :href="$docPath('/biology/mucosal-disease-immunotherapy.html')">
    <strong>黏膜免疫、疾病与治疗</strong>
    <span>把免疫耐受、炎症性疾病、疫苗和肿瘤免疫治疗放回真实组织场景。</span>
  </a>
</div>

## 免疫细胞浸润密度与相对比例

以下为假想的两次组织取样。切片 A 捕获 100 个 T 细胞和 900 个其他细胞；切片 B 捕获 80 个 T 细胞和 320 个其他细胞。T 细胞比例从 10% 升到 20%，回收数却下降了 20%。两者都没有告诉我们每平方毫米组织里的 T 细胞数量。

同一份数据还可能出现第三个结果：在 T 细胞内部，细胞毒性程序增强。这里的分母从“所有回收细胞”变成“T 细胞”，估计对象从组成变成状态。报告时分开写三句话：

1. **组成**：分别以全部回收细胞和免疫细胞为分母，计算各样本的 T 细胞比例，比较两种定义下的变化方向。
2. **密度**：根据组织面积、区域边界和独立的细胞计数计算单位面积的 T 细胞数。缺少面积数据时，不能由相对比例推断浸润密度。
3. **状态**：在相同谱系与亚群内评估表达差异的跨供体一致性。区域特异性变化还需考虑取材位置。

对照[组成与表达比较](/methods/comparisons)和[空间案例](/practice/spatial)，确认每个图的分母和空间单位。

## 知识要点

::: details 1. 固有免疫与适应性免疫
固有免疫依赖预先编码的模式识别机制，适应性免疫依赖多样化受体与克隆选择。
:::

::: details 2. 细胞类型与细胞状态
同一谱系可出现多种暂时状态，同一种炎症程序也可跨谱系出现。
:::

::: details 3. 肿瘤免疫微环境的非免疫成分
包括肿瘤细胞、血管、基质、细胞外基质及局部代谢环境。
:::

::: details 4. T 细胞状态判定的标志组合
近期活化也可上调抑制受体，需结合多基因程序、时间与组织背景。
:::


## 参考文献

<span id="ref-1">[1]</span> Janeway, C. A. Jr. & Medzhitov, R. Innate immune recognition. *Annual Review of Immunology* 20, 197-216 (2002). [Annual Reviews](https://www.annualreviews.org/doi/10.1146/annurev.immunol.20.083001.084359) [↩](#cite-1-1)

<span id="ref-2">[2]</span> Binnewies, M. et al. Understanding the tumor immune microenvironment (TIME) for effective therapy. *Nature Medicine* 24, 541-550 (2018). [Nature Medicine](https://www.nature.com/articles/s41591-018-0014-x) [↩](#cite-2-1)
