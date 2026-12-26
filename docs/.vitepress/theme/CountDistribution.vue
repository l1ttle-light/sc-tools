<script setup>
import { computed, ref } from 'vue'

const mu = ref(1)
const phi = ref(1)
const probabilities = computed(() => {
  const m = mu.value
  const f = phi.value
  const rows = []
  let poisson = Math.exp(-m)
  let nb = (1 + m * f) ** (-1 / f)
  // Step from P(k) to P(k+1) without factorials or Gamma evaluations.
  for (let k = 0; k <= 8; k++) {
    rows.push({ k, poisson, nb })
    poisson *= m / (k + 1)
    nb *= (1 + f * k) * m / ((k + 1) * (1 + m * f))
  }
  const tail = key => 1 - rows.reduce((sum, r) => sum + r[key], 0)
  rows.push({ k: '≥9', poisson: tail('poisson'), nb: tail('nb') })
  return rows
})
const percent = x => (100 * Math.max(0, x)).toFixed(2) + '%'
</script>

<template>
  <figure class="experiment dist">
    <label>均值 μ = {{ mu.toFixed(1) }}<input type="range" min="0.5" max="6" step="0.5" v-model.number="mu"></label>
    <label>离散度 φ = {{ phi.toFixed(1) }}<input type="range" min="0.1" max="2" step="0.1" v-model.number="phi"></label>
    <div class="bin"><span>计数</span><span>泊松</span><span>负二项</span></div>
    <div v-for="r in probabilities" :key="r.k" class="bin">
      <span>{{ r.k }}</span>
      <span v-for="key in ['poisson','nb']" :key="key" class="prob">
        <i :style="{ width: 100*r[key] + '%' }"></i>{{ percent(r[key]) }}
      </span>
    </div>
    <figcaption>教学模型的理论概率，非样本测量。每列合计 100%（显示值有舍入）。同一均值下，泊松方差为 {{ mu }}，负二项方差为 {{ +(mu + phi*mu*mu).toFixed(3) }}。</figcaption>
  </figure>
</template>

<style scoped>
.dist { font-size: 14px; font-variant-numeric: tabular-nums; }
label { display: grid; grid-template-columns: 115px 1fr; min-height: 38px; }
input { width: 100%; accent-color: var(--vp-c-brand-1); }
.bin { display: grid; grid-template-columns: 40px 1fr 1fr; gap: 8px; text-align: right; line-height: 28px; }
.prob { position: relative; padding-right: 4px; }
.prob i { position: absolute; left: 0; top: 4px; height: 20px; background: var(--vp-c-brand-2); opacity: .32; }
.prob:last-child i { background: var(--vp-c-warning-1); }
</style>
