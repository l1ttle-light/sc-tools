<script setup>
import { computed, ref } from 'vue'
import tables from './detection.json'

const rule = ref('both')
const filtered = ref(false)
const rules = {
  NKG7: ['单基因', '只要求检出 NKG7'],
  either: ['宽松', '检出 NKG7 且至少检出 CD3D、CD3E 之一'],
  both: ['严格', '同时检出 NKG7、CD3D 和 CD3E'],
  pair: ['颗粒组合', '同时检出 NKG7 和 GNLY']
}
const rows = computed(() => Object.entries(filtered.value ? tables.filtered : tables.all)
  .map(([id, values]) => ({
    id, total: values.total, hits: values[rule.value],
    percent: (100 * values[rule.value] / values.total).toFixed(1)
  })))
const sum = key => rows.value.reduce((acc, item) => acc + item[key], 0)
</script>

<template>
  <figure class="experiment detection" aria-label="八个群的标志联合检出率">
    <div class="rules" role="group" aria-label="标志组合">
      <button v-for="([name], key) of rules" :key="key" :aria-pressed="key === rule"
              @click="rule = key">{{ name }}</button>
    </div>
    <label><input type="checkbox" v-model="filtered"> 暂去双细胞标记</label>
    <p aria-live="polite">{{ rules[rule][1] }} · {{ sum('hits') }}/{{ sum('total') }}</p>
    <div class="group header"><span>群</span><span>检出率</span><span>检出 / 总数</span><span>占比</span></div>
    <div v-for="row in rows" :key="row.id" class="group" :class="{ focus: ['3','5'].includes(row.id) }">
      <span>{{ row.id }}</span>
      <span class="track" aria-hidden="true"><i :style="{width: row.percent + '%'}"></i></span>
      <span>{{ row.hits }} / {{ row.total }}</span><span>{{ row.percent }}%</span>
    </div>
    <figcaption>PBMC3k 实测。条长表示该群内满足条件的细胞比例，满格为 100%。绿色突出正文对比的第 3、5 群，不代表通过判定。勾选后分子和分母同时重算，聚类标签保持不变。</figcaption>
  </figure>
</template>

<style scoped>
.rules { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--vp-c-bg-soft); border-radius: 6px; }
.rules button { padding: 6px 10px; border-radius: 4px; font-size: 14px; color: var(--vp-c-text-2); }
.rules button[aria-pressed=true] { background: var(--vp-c-brand-1); color: var(--vp-c-bg); font-weight: 600; }
.detection label { display: inline-flex; align-items: center; margin: 6px 0; padding: 6px 10px; gap: 6px; font-size: 14px; cursor: pointer; }
.detection input { appearance: auto; width: 16px; height: 16px; accent-color: var(--vp-c-brand-1); }
.detection p { font-size: 14px; line-height: 1.6; }
.group { display: grid; grid-template-columns: 28px minmax(42px,1fr) 92px 62px; align-items: center; text-align: right; font-size: 14px; font-variant-numeric: tabular-nums; line-height: 32px; }
.group span:nth-child(-n+2) { text-align: left; }
.header { color: var(--vp-c-text-2); font-size: 13px; }
.track { display: block; background: var(--vp-c-default-soft); height: 10px; }
.track i { display: block; background: var(--vp-c-text-3); height: 100%; }
.focus { color: var(--vp-c-brand-1); font-weight: 600; }
.focus i { background: currentColor; }
@media (max-width: 420px) {
  .rules button { padding-inline: 7px; }
  .group { font-size: 13px; grid-template-columns: 22px minmax(34px,1fr) 82px 54px; }
}
</style>
