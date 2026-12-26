<script setup>
import { computed, ref } from 'vue'

const angle = ref(0)
const unit = computed(() => {
  const a = angle.value * Math.PI / 180
  return { x: Math.cos(a), y: Math.sin(a) }
})
const points = computed(() => [-1, 0, 1].map((n, i) => {
  const { x, y } = unit.value
  const t = n * (x + 2*y)
  return { x: 160 + 46*n, y: 128 - 92*n, a: 160 + 46*t*x, b: 128 - 46*t*y, t, label: '甲乙丙'[i] }
}))
const variance = computed(() => points.value[0].t ** 2)
</script>

<template>
  <figure class="experiment projection">
    <svg viewBox="0 0 320 256" role="img" aria-label="三点沿虚线投影到绿色直线上">
      <path d="M16 128H304 M160 10V246" stroke="var(--vp-c-divider)"/>
      <text x="299" y="146">A</text><text x="142" y="18">B</text>
      <line :x1="160-118*unit.x" :x2="160+118*unit.x" :y1="128+118*unit.y" :y2="128-118*unit.y" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
      <g v-for="d in points" :key="d.label">
        <line :x1="d.x" :y1="d.y" :x2="d.a" :y2="d.b" stroke="currentColor" stroke-dasharray="4 4"/>
        <circle :cx="d.x" :cy="d.y" r="5" fill="var(--vp-c-warning-1)"/>
        <text :x="d.x+10" :y="d.y-6">{{ d.label }}</text>
        <circle :cx="d.a" :cy="d.b" r="7" stroke="var(--vp-c-brand-1)" stroke-width="2" fill="none"/>
      </g>
    </svg>
    <label>投影角度 {{ +angle.toFixed(2) }}°
      <input type="range" min="0" max="180" step="any" v-model.number="angle">
    </label>
    <div class="preset">
      <button @click="angle=0">水平轴</button>
      <button @click="angle=90">竖直轴</button>
      <button @click="angle=Math.atan(2)*180/Math.PI">沿数据方向</button>
      <button @click="angle=90+Math.atan(2)*180/Math.PI">垂直数据方向</button>
    </div>
    <p aria-live="polite">读数：{{ points.map(d=>+d.t.toFixed(3)).join('，') }}。样本方差：<b>{{ variance.toFixed(3) }}</b>。</p>
    <figcaption>教学坐标已减去均值。实心点为原细胞，空心圈为垂足，虚线长度是丢失的垂直距离。方差按未舍入的坐标计算。</figcaption>
  </figure>
</template>
<style scoped>
svg { display: block; max-width: 400px; margin: 0 auto; }
text { fill: currentColor; font-size: 13px; }
.projection { font-size: 14px; font-variant-numeric: tabular-nums; }
label { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
input { width: 50%; accent-color: var(--vp-c-brand-1); }
.preset { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 8px; }
button { color: var(--vp-c-brand-1); padding: 6px 0; }
</style>
