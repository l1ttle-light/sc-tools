<script setup>
import { computed, ref } from 'vue'

const cells = ['甲', '乙', '丙']
const genes = ['A', 'B', 'C']
const initial = () => [[10, 20, 70], [20, 40, 140], [50, 30, 20]]
const counts = ref(initial())
const target = ref(10000)
const phase = ref(1)
const selected = ref(0)
const labels = ['行内比例', '统一总数', '取对数']
const rows = computed(() => counts.value.map(row => {
  if (!row.every(x => Number.isInteger(x) && x >= 0 && x <= 99999)) return { error: '请输入 0 到 99999 的整数' }
  const sum = row.reduce((a, b) => a + b, 0)
  if (!sum) return { error: '总数为 0，不能作分母' }
  const ratio = row.map(n => n / sum)
  const scaled = ratio.map(n => n * target.value)
  const values = [ratio, scaled, scaled.map(Math.log1p)][phase.value]
  return { sum, values, total: values.reduce((a, b) => a + b, 0), ratio, scaled }
}))
const active = computed(() => rows.value[selected.value])
const fmt = n => +n.toFixed(4)
function reset() {
  counts.value = initial()
  target.value = 10000
  phase.value = 1
  selected.value = 0
}
</script>

<template>
  <figure class="experiment norm">
    <div class="line"><strong>模拟原始计数</strong><button @click="reset">重置</button></div>
    <div class="grid"><b></b><span v-for="gene in genes" :key="gene">{{ gene }}</span><span>合计</span></div>
    <div class="grid" v-for="(row,i) in counts" :key="i">
      <b>{{ cells[i] }}</b>
      <input v-for="(_,j) in row" :key="j" v-model.number="row[j]" type="number"
             step="1" min="0" max="99999" :aria-label="cells[i] + '的' + genes[j]"
             @focus="selected=i">
      <span>{{ rows[i].sum ?? '—' }}</span>
    </div>
    <div class="line controls">
      <div role="group" aria-label="计算步骤">
        <button v-for="(name,i) in labels" :key="i" :aria-pressed="i === phase" @click="phase=i">{{ name }}</button>
      </div>
      <label>目标总数
        <select v-model.number="target" :disabled="phase === 0">
          <option v-for="k in [100,1000,10000]" :key="k" :value="k">{{ k }}</option>
        </select>
      </label>
    </div>
    <div class="grid"><b></b><span v-for="gene in genes" :key="gene">{{ gene }}</span><span>合计</span></div>
    <div class="grid" v-for="(row,i) in rows" :key="i" :class="{current:selected===i}">
      <b>{{ cells[i] }}</b>
      <span v-if="row.error" class="error">{{ row.error }}</span>
      <template v-else>
        <span v-for="(n,j) of row.values" :key="j">{{ fmt(n) }}</span><span>{{ fmt(row.total) }}</span>
      </template>
    </div>
    <figcaption aria-live="polite">
      {{ cells[selected] }} 的 A：
      <template v-if="!active.error">
        {{ counts[selected][0] }} ÷ {{ active.sum }} ≈ {{ fmt(active.ratio[0]) }}
        <template v-if="phase > 0">；乘 {{ target }} 得 {{ fmt(active.scaled[0]) }}</template>
        <template v-if="phase === 2">；ln(1 + {{ fmt(active.scaled[0]) }}) ≈ {{ fmt(active.values[0]) }}</template>。
        合计按未舍入的值计算。
      </template>
      <template v-else>{{ active.error }}。</template>
    </figcaption>
  </figure>
</template>

<style scoped>
.norm { font-size: 14px; font-variant-numeric: tabular-nums; }
.grid { display: grid; grid-template-columns: 20px repeat(4,minmax(0,1fr)); gap: 8px; text-align: right; align-items: center; min-height: 38px; }
input { border: 1px solid var(--sc-border); border-radius: 4px; appearance: textfield; padding: 6px; text-align: right; width: 100%; min-width: 0; }
input::-webkit-inner-spin-button { appearance: none; }
input:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.grid span { overflow-wrap: anywhere; }
.current { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.error { grid-column: 2 / -1; text-align: left; color: var(--vp-c-warning-1); }
.line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.controls { margin: 18px 0 6px; }
button { padding: 7px 10px; border-bottom: 2px solid transparent; }
button:hover, button[aria-pressed=true] { color: var(--vp-c-brand-1); border-color: currentColor; }
@media(max-width: 480px) {
  .grid { gap: 3px; font-size: 12px; grid-template-columns: 16px repeat(4,minmax(0,1fr)); }
  input { font-size: 16px; padding: 5px 2px; }
}
</style>
