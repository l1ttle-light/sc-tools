<script setup>
import { computed, ref } from 'vue'
defineProps({ harmony: Boolean })

const theta = ref(1)
const offset = ref(1)
const r = computed(() => {
  const a = (5 / 6) ** theta.value
  const b = (5 / 4) ** theta.value
  return a / (a + b)
})
const epsilon = ref(0)
const batch = ref(0)
const z = computed(() => 1 + 0.5 * epsilon.value)
const rho = computed(() => 1 / (1 + Math.exp(-z.value - batch.value)))
const n = x => +x.toFixed(4)
</script>
<template>
  <figure class="experiment latent">
    <template v-if="harmony">
      <label>多样性权重 θ = {{ theta }}<input type="range" min="0" max="3" step="0.25" v-model.number="theta"></label>
      <label>岭惩罚 λ = {{ offset }}<input type="range" min="0.1" max="6" step="0.1" v-model.number="offset"></label>
      <div class="split"><span :style="{width:r*100+'%'}"></span></div>
      <ol aria-live="polite">
        <li>等距离起点：两个簇各占 0.5。</li>
        <li>未归一化权重：(5/6) 的 θ 次方 ≈ {{ n((5/6)**theta) }}，(5/4) 的 θ 次方 ≈ {{ n((5/4)**theta) }}。</li>
        <li>各自除以两项之和：簇一 {{ n(r) }}，簇二 {{ n(1-r) }}。</li>
        <li>假设局部偏移分别为 2/(2+λ) 和 0，第一项 ≈ {{ n(2/(2+offset)) }}。加权扣除 {{ n(2*r/(2+offset)) }}。</li>
        <li>原坐标 4，校正后 {{ n(4-2*r/(2+offset)) }}。</li>
      </ol>
      <figcaption>单步教学模型。固定两个局部回归样本，仅改变测试点的归属和收缩程度。没有运行完整 Harmony 迭代。</figcaption>
    </template>
    <template v-else>
      <label>噪声 ε = {{ epsilon }}<input type="range" min="-2" max="2" step="0.25" v-model.number="epsilon"></label>
      <label>批次项
        <select v-model.number="batch"><option :value="0">甲：0</option><option :value="-1">乙：−1</option></select>
      </label>
      <ol aria-live="polite">
        <li>编码器给出的假设分布：均值 1，标准差 0.5。</li>
        <li>抽样坐标 z = 1 + 0.5 × ({{ epsilon }}) = {{ n(z) }}。</li>
        <li>解码得分：({{ n(z+batch) }}, 0)。取指数得到 {{ n(Math.exp(z+batch)) }} 和 1。</li>
        <li>分母为两数之和 {{ n(1+Math.exp(z+batch)) }}，转成比例后为 ({{ n(rho) }}, {{ n(1-rho) }})。</li>
        <li>总数 100，两个基因的计数均值为 {{ n(100*rho) }} 和 {{ n(100*(1-rho)) }}。</li>
      </ol>
      <div class="split"><span :style="{width:rho*100+'%'}"></span></div>
      <figcaption>教学用两基因解码器，绿色表示第一个基因占比。参数为演算设定，不是训练结果或插补值。</figcaption>
    </template>
  </figure>
</template>

<style scoped>
.latent { font-variant-numeric: tabular-nums; font-size: 15px; }
label { display: flex; align-items: center; gap: 12px; min-height: 42px; }
input { flex: 1; min-width: 50px; accent-color: var(--vp-c-brand-1); }
.split { height: 10px; display: flex; background: var(--vp-c-warning-1); margin: 12px 0; }
.split span { background: var(--vp-c-brand-1); }
</style>
