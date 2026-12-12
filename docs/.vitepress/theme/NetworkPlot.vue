<script setup>
import { ref, computed } from 'vue'
import data from './network.json'

const groups = {
  'B cells': ['B 细胞', 'B'],
  'CD14+ Monocytes': ['CD14+ 单核细胞', 'CD14'],
  'CD4 T cells': ['CD4 T 细胞', 'CD4'],
  'CD8 T cells': ['CD8 T 细胞', 'CD8'],
  'Dendritic cells': ['树突细胞', 'DC'],
  'FCGR3A+ Monocytes': ['FCGR3A+ 单核细胞', 'FCGR3A'],
  'Megakaryocytes': ['巨核细胞', '巨核'],
  'NK cells': ['NK 细胞', 'NK']
}
const labels = data.groups.map(name => groups[name][0])
const short = data.groups.map(name => groups[name][1])
const source = ref(data.groups.indexOf('CD14+ Monocytes'))
const target = ref(data.groups.indexOf('FCGR3A+ Monocytes'))
const key = ref('p100')
const filtered = computed(() => data.edges.filter(edge => edge[key.value] < .05))
const matrix = computed(() => {
  const m = labels.map(() => labels.map(() => 0))
  for (const e of filtered.value) m[e.source][e.target]++
  return m
})
const detail = computed(() => data.edges.filter(e => e.source === source.value && e.target === target.value)
  .sort((a,b) => b.score - a.score))
const description = (i, j, n) => labels[i] + ' → ' + labels[j] + '：' + n + ' 条'
</script>

<template>
  <figure class="experiment">
    <div class="toggles" role="group" aria-label="置换次数">
      <button v-for="option in ['p100','p1000']" :key="option" :aria-pressed="key===option"
              @click="key=option">{{ option==='p100' ? '100 次' : '1,000 次' }}</button>
      <strong aria-live="polite">全图 {{ filtered.length }} 条</strong>
    </div>
    <div class="network" role="group" aria-label="行是发送群，列是接收群">
      <span>发送 ↓</span>
      <span v-for="(label,i) in short" :key="label" class="col" :title="labels[i]">{{ label }}</span>
      <template v-for="(row,i) in matrix" :key="i">
        <span class="row" :title="labels[i]">{{ short[i] }}</span>
        <button v-for="(n,j) in row" :key="j" :aria-pressed="source===i && target===j"
                :aria-label="description(i,j,n)" :title="description(i,j,n)"
                :class="'n'+Math.min(4,n)" @click="source=i;target=j">{{ n }}</button>
      </template>
    </div>
    <figcaption>行是发送群，列是接收群。数字为 P &lt; 0.05 的配体受体对数量，颜色由浅到深，最深色为 4 对及以上。DC 指树突细胞。</figcaption>
    <section aria-live="polite">
      <p><strong>{{ labels[source] }} → {{ labels[target] }}</strong></p>
      <template v-if="detail.length">
        <div class="line"><span>非零候选</span><span>模型分数</span><span>P 值</span><span>结果</span></div>
        <div v-for="edge in detail" :key="edge.pair" class="line">
          <span>{{ edge.pair }}</span><span>{{ edge.score.toFixed(6) }}</span>
          <span>{{ edge[key].toFixed(key==='p100' ? 2 : 3) }}</span>
          <b>{{ edge[key] < .05 ? '保留' : '未通过' }}</b>
        </div>
      </template>
      <p v-else>175 个候选对均为零分，不表示两类细胞之间一定没有交流。</p>
    </section>
  </figure>
</template>

<style scoped>
.toggles { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 14px; }
.toggles button { min-width: 74px; padding: 5px; border-radius: 5px; border: 1px solid var(--sc-border); }
.toggles button[aria-pressed=true] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); border-color: currentColor; }
.toggles strong { margin-left: auto; }
.network { display: grid; grid-template-columns: 60px repeat(8,minmax(0,1fr)); gap: 3px; align-items: center; text-align: center; font-size: 13px; margin-top: 18px; }
.network button { font-size: 14px; font-weight: 650; height: 34px; border-radius: 3px; }
.network .row { text-align: right; padding-right: 6px; }
.n0 { background: var(--vp-c-bg-soft); color: var(--vp-c-text-2); }
.n1 { background: #d3eeeb; color: #18453f; }
.n2 { background: #90d6ca; color: #113f38; }
.n3 { background: #227e78; color: white; }
.n4 { background: #0e514d; color: white; }
.network button[aria-pressed=true],.network button:hover { outline: 2px solid #cd6934; outline-offset: -2px; }
.line { display: grid; grid-template-columns: minmax(0,1fr) 85px 60px 56px; border-top: 1px solid var(--vp-c-divider); text-align: right; padding: 7px 0; overflow-wrap: anywhere; font-size: 14px; font-variant-numeric: tabular-nums; }
.line span:first-child { text-align: left; }
@media (max-width: 610px) {
  .network { grid-template-columns: 48px repeat(8,minmax(0,1fr)); gap: 2px; font-size: 11px; }
  .col { writing-mode: vertical-rl; justify-self: center; align-self: end; padding-bottom: 5px; }
  .line { grid-template-columns: minmax(0,1fr) 69px 46px 44px; font-size: 12px; }
}
</style>
