<script setup>
import { computed, ref } from 'vue'

defineProps({ signaling: Boolean })
const direction = ref(false)
const subunit = ref(0.4)
const ligand = computed(() => direction.value ? 0.2 : 0.8)
const first = computed(() => direction.value ? 0.1 : 0.9)
const receptor = computed(() => Math.sqrt(first.value * subunit.value))
const u = computed(() => ligand.value * receptor.value)
const distance = ref(2)
const weight = ref(0.9236)
const similarity = computed(() => 1/(1+distance.value**2))
const n = x => +x.toFixed(4)
</script>
<template>
  <figure class="experiment">
    <template v-if="signaling">
      <label>信号方向<select v-model="direction"><option :value="false">甲到乙</option><option :value="true">乙到甲</option></select></label>
      <label>接收端 V = {{ subunit }}<input type="range" min="0" max="1" step="0.05" v-model.number="subunit"></label>
      <ol aria-live="polite">
        <li>受体 = √({{ first }} × {{ subunit }}) ≈ {{ n(receptor) }}</li>
        <li>配体 × 受体 = {{ ligand }} × {{ n(receptor) }} ≈ {{ n(u) }}</li>
        <li>基础分数 = {{ n(u) }} / (0.5 + {{ n(u) }}) ≈ {{ n(u/(0.5+u)) }}</li>
      </ol>
      <figcaption>模拟受体复合物。V 为零时，即使 U 非零，基础分数仍为零。基础分数不是置换检验的 P 值。</figcaption>
    </template>
    <template v-else>
      <label>图中目标权重<select v-model.number="weight"><option>0.9236</option><option>0.2</option><option>0</option></select></label>
      <label>二维距离 D = {{ distance }}<input v-model.number="distance" type="range" min="0.05" max="3" step="0.05"></label>
      <ol aria-live="polite">
        <li>当前相似度 q = 1 / (1 + {{ n(distance**2) }}) ≈ {{ n(similarity) }}</li>
        <li>目标减去当前值 ≈ {{ n(weight-similarity) }}</li>
        <li>{{ Math.abs(weight-similarity)<1e-8 ? '这一对已吻合' : weight>similarity ? '缩短距离，使相似度增加' : '拉开距离，使相似度下降' }}</li>
      </ol>
      <figcaption>单对样本的距离调整方向，a = b = 1。权重为零时，没有有限距离能让 q 恰好归零。真实优化还受其他边和负采样影响。</figcaption>
    </template>
  </figure>
</template>
<style scoped>
label { display:flex; flex-wrap:wrap; gap:10px; align-items:center; min-height:44px; }
select { padding: 5px 12px; background:var(--vp-c-bg); border:1px solid var(--vp-c-divider); }
input { flex:1; min-width:80px; accent-color:var(--vp-c-brand-1); }
</style>
