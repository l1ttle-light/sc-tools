# 免疫系统与微环境

免疫学是单细胞研究最常见、也最容易解释过度的场景之一。一个 T 细胞群不只是一个名字，它背后牵涉发育谱系、抗原刺激、组织定位、细胞互作、炎症环境和代谢状态。

## 从一张组织图上分开四种证据

假设在同一张切片里，一小片区域同时出现 T 细胞与巨噬细胞。先别急着写“二者正在通讯”，按顺序给这张图提四个问题。

1. **身份从哪里来？** 检查每个标记对应的是分割后的单个细胞、混合点位，还是计算推断的区域比例。若一个点位覆盖多枚细胞，两个标志同处一个点位不能证明同一枚细胞表达两者。
2. **是否真的相邻？** 先给“附近”一个可重复的定义。固定距离时比较相同范围，固定邻居数时比较相同数量。局部密度不同，两种定义可能给出不同答案。
3. **比什么更近？** 在整张组织上重排标签，回答的是相对全局背景的问题；只在同一组织区内重排，问的是控制区域构成以后是否仍有额外邻近。
4. **有没有证据指向一方影响另一方？** 邻近关系本身没有给出信号方向。即使存在候选配体和受体，也要区分共同环境引起的应答与一方造成的应答。

先看 [P4 的组织分母](/practice/tumor)，再沿用同一视野去算 [P5 的相邻关系](/practice/spatial)。[P7 的通讯网络](/practice/communication)来自另一份数据，不能拿来给这张切片补证据。

## 免疫系统的两条主线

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

## T 细胞状态不要只靠一个标志基因

<div class="doc-callout warning">
  <strong>PDCD1 高不等于一句话“耗竭”</strong>
  <p>T 细胞耗竭需要结合多个抑制受体、效应分子、转录因子、克隆扩增、组织环境和功能证据。单个标志基因只能提示方向。</p>
</div>

## 单细胞免疫分析的解释路径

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

## 深入阅读路线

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

## 读图练习：浸润更多，还是分母变小？

以下为假想的两次组织取样。切片 A 捕获 100 个 T 细胞和 900 个其他细胞；切片 B 捕获 80 个 T 细胞和 320 个其他细胞。T 细胞比例从 10% 升到 20%，回收数却下降了 20%。两者都没有告诉我们每平方毫米组织里的 T 细胞数量。

同一份数据还可能出现第三个结果：在 T 细胞内部，细胞毒性程序增强。这里的分母从“所有回收细胞”变成“T 细胞”，估计对象从组成变成状态。报告时分开写三句话：

1. 组成：在每份样本的回收细胞中，T 细胞占比如何变化？换成免疫细胞为分母是否仍然成立？
2. 密度：有无组织面积、区域边界和独立的计数依据？缺少这些信息就暂不下“浸润增多”的结论。
3. 状态：在匹配谱系和亚群之后，表达差异能否在多个供体重复？若只在某个区域出现，还要考虑取材位置。

对照[组成与表达比较](/methods/comparisons)和[空间案例](/practice/spatial)，确认每个图的分母和空间单位。

## 自检问题

::: details 1. 固有免疫和适应性免疫的主要差异是什么？
固有免疫依赖预先编码的模式识别机制，适应性免疫依赖多样化受体与克隆选择。
:::

::: details 2. 为什么细胞类型和细胞状态要分开解释？
同一谱系可出现多种暂时状态，同一种炎症程序也可跨谱系出现。
:::

::: details 3. 肿瘤免疫微环境包含哪些非免疫成分？
包括肿瘤细胞、血管、基质、细胞外基质及局部代谢环境。
:::

::: details 4. 为什么单个标志基因不足以给 T 细胞状态下结论？
近期活化也可上调抑制受体，需结合多基因程序、时间与组织背景。
:::


## 参考文献

<span id="ref-1">[1]</span> Janeway, C. A. Jr. & Medzhitov, R. Innate immune recognition. *Annual Review of Immunology* 20, 197-216 (2002). [Annual Reviews](https://www.annualreviews.org/doi/10.1146/annurev.immunol.20.083001.084359) [↩](#cite-1-1)

<span id="ref-2">[2]</span> Binnewies, M. et al. Understanding the tumor immune microenvironment (TIME) for effective therapy. *Nature Medicine* 24, 541-550 (2018). [Nature Medicine](https://www.nature.com/articles/s41591-018-0014-x) [↩](#cite-2-1)
