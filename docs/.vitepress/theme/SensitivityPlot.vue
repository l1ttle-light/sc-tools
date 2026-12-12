<script setup>
import { computed, ref } from 'vue'
import results from './sensitivity.json'

const selected = ref('FCGR3A')
const current = computed(() => results.find(r => r.gene === selected.value))
const fits = computed(() => {
  const { estimates, adjusted, effect, q } = current.value
  return [effect, ...estimates].map((value, i) => ({ value, q: i ? adjusted[i-1] : q }))
})
const limit = computed(() => Math.max(...fits.value.map(f => Math.abs(f.value))) * 1.05)
const pos = n => 50 + 50*n/limit.value + '%'
const effectText = n => (n > 0 ? '+' : '') + n.toFixed(3)
const qText = q => q < .0001 ? q.toExponential(2) : q.toFixed(5)
</script>

<template>
  <figure class="experiment">
    <label>基因
      <select v-model="selected">
        <option v-for="item in results" :key="item.gene">{{ item.gene }}</option>
      </select>
    </label>
    <p aria-live="polite">8 次重算中，{{ current.estimates.filter(x=>x*current.effect>0).length }} 次方向不变，{{ current.adjusted.filter(q=>q<.05).length }} 次校正值小于 0.05。</p>
    <div class="estimate header"><span>供体</span><span>负 ← 0 → 正</span><span>log₂ 倍数</span><span>校正值</span></div>
    <div v-for="(fit,i) in fits" :key="i" class="estimate" :class="{ full: !i }">
      <span>{{ i ? '去掉 ' + i : '完整' }}</span>
      <div class="axis" aria-hidden="true">
        <i :style="{ left: pos(current.effect) }"></i>
        <b :style="{ left: pos(fit.value) }"></b>
      </div>
      <span>{{ effectText(fit.value) }}</span>
      <span :class="{ pass: fit.q < .05 }">{{ qText(fit.q) }}</span>
    </div>
    <figcaption>首行为完整模型，随后每行去掉一位供体的两个条件。圆点表示本次估计，灰线为零，绿线为完整估计。横轴按基因对称缩放，判定使用未取整的校正值。</figcaption>
  </figure>
</template>

<style scoped>
.estimate { display: grid; grid-template-columns: 52px minmax(44px,1fr) 82px 94px; font-size: 14px; font-variant-numeric: tabular-nums; line-height: 32px; text-align: right; }
.estimate span:first-child { text-align: left; }
.header { color: var(--vp-c-text-2); }
.header span:nth-child(2) { text-align: center; }
.full { border-bottom: 1px solid var(--vp-c-divider); font-weight: 650; }
.axis { position: relative; margin: auto 4px; height: 1px; background: var(--vp-c-divider); }
.axis::before,.axis i { content: ''; position: absolute; left: 50%; top: -9px; height: 18px; width: 1px; background: var(--vp-c-text-3); }
.axis i { background: var(--vp-c-brand-1); }
.axis b { position: absolute; top: -4px; margin-left: -4px; width: 9px; height: 9px; border-radius: 50%; background: #cd6934; }
.pass { color: var(--vp-c-brand-1); font-weight: 650; }
@media (max-width: 540px) {
  .estimate { grid-template-columns: 46px minmax(42px,1fr) 63px 78px; font-size: 12px; }
  .header span:nth-child(2) { font-size: 10px; }
}
</style>
