<script>
// Keep filter text in memory only, never in shareable URLs or analytics.
const lastFilter = { query: '', group: '', level: '', species: 'human' }
</script>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import cells from './cells.json'
import { withBase } from 'vitepress'

const query = ref('')
const group = ref('')
const level = ref('')
const species = ref('human')
const levels = [...new Set(cells.map(c => c.level))]
const choices = ref(['nk', 'cytotoxic-t'])
const pair = computed(() => choices.value.map(slug => cells.find(c => c.slug === slug)))
const panel = c => species.value === 'human' ? c.genes : c.mouse
const shared = computed(() => panel(pair.value[0]).filter(g => panel(pair.value[1]).includes(g)))
const selected = ref('')
function locate() {
  selected.value = window.location.hash.slice(1)
  if (cells.some(cell => cell.slug === selected.value)) {
    if (!filtered.value.some(cell => cell.slug === selected.value)) {
      query.value = ''
      group.value = ''
      level.value = ''
    }
    nextTick(() => document.getElementById(selected.value)?.scrollIntoView())
  }
}
onMounted(() => {
  query.value = lastFilter.query
  group.value = lastFilter.group
  level.value = lastFilter.level
  species.value = lastFilter.species
  locate()
  window.addEventListener('hashchange', locate)
})
onBeforeUnmount(() => {
  lastFilter.query = query.value
  lastFilter.group = group.value
  lastFilter.level = level.value
  lastFilter.species = species.value
  window.removeEventListener('hashchange', locate)
})
const groups = [...new Set(cells.map(c => c.group))]
const normalize = text => text.normalize('NFKC').toUpperCase().replace(/[\s+()-]/g, '').replace(/CELLS$/, 'CELL')
const filtered = computed(() => {
  const text = query.value.trim()
  const words = text.split(/[\s,，、;；]+/).filter(Boolean)
  return cells.filter(c => {
    if (group.value && group.value !== c.group) return false
    if (level.value && level.value !== c.level) return false
    const names = [c.name, ...c.aliases].map(normalize)
    const match = word => names.some(n => n.includes(normalize(word)))
    return match(text) || words.every(w => match(w) || [...panel(c), ...(species.value==='human' ? c.support || [] : [])].some(g => g.toUpperCase()===w.toUpperCase()))
  })
})
</script>
<template>
  <div ref="bar" class="atlas-filter">
    <input v-model="query" type="search" aria-label="细胞名或标志基因" placeholder="细胞名或基因，如 NKG7, GNLY">
    <select v-model="group" aria-label="细胞类别">
      <option value="">全部类别</option>
      <option v-for="item in groups" :key="item">{{ item }}</option>
    </select>
    <select v-model="level" aria-label="注释层级">
      <option value="">全部层级</option><option v-for="item in levels" :key="item">{{ item }}</option>
    </select>
    <select v-model="species" aria-label="物种">
      <option value="human">人类面板</option><option value="mouse">小鼠示例</option>
    </select>
    <button @click="group = ''; query = ''; level = ''; species='human'; choices=['nk','cytotoxic-t']">重置</button>
  </div>
  <p v-if="species==='mouse'">小鼠面板每条仅举两个检索符号，并非人类面板的逐个同源转换。缺项不等于不表达。</p>
  <details class="compare">
    <summary>并排鉴别 · {{ pair[0].name }} 与 {{ pair[1].name }}</summary>
    <label v-for="(c,i) in pair" :key="i">{{ i ? '候选乙' : '候选甲' }}
      <select v-model="choices[i]">
        <option v-for="item in cells" :key="item.slug" :value="item.slug" :disabled="item.slug===choices[1-i]">{{ item.name }}</option>
      </select>
    </label>
    <p>面板交集：{{ shared.join(', ') || '短清单没有重合项' }}。交集不能独立区分两者。</p>
    <div class="pair">
      <div v-for="c in pair" :key="c.slug">
        <a :href="withBase('/biology/cells/'+c.slug+'.html')">{{ c.name }}</a>
        <p>{{ c.family }} · {{ c.level }}</p>
        <b>仅本面板列出</b>
        <p>{{ panel(c).filter(g => !shared.includes(g)).join(', ') || '没有其他条目' }}</p>
        <template v-if="species==='human'"><b>还要核对</b><p>{{ c.check }}</p></template>
      </div>
    </div>
    <p>短清单之差不代表生物学特异性。状态与谱系可以同时成立。</p>
  </details>
  <p role="status">{{ filtered.length }} / {{ cells.length }} 条 · 多个基因取交集</p>
  <p v-if="!filtered.length">未找到匹配的条目。请核对物种与基因符号或减少筛选条件。</p>
  <article v-for="cell in filtered" :key="cell.name" class="atlas-row" :id="cell.slug" :class="{ selected: selected === cell.slug }">
    <strong><a :href="withBase('/biology/cells/' + cell.slug + '.html')">{{ cell.name }}</a></strong> <small>{{ cell.family }} · {{ cell.level }}</small>
    <p>{{ cell.desc }}</p>
    <button v-for="gene in panel(cell)" :key="gene" :title="'反查 ' + gene" @click="group='';level='';query=gene;$refs.bar.scrollIntoView()">
      {{ gene }}
    </button>
    <div v-if="species==='human' && cell.support?.length">辅助标志：
      <button v-for="gene in cell.support" :key="gene" :title="'反查 ' + gene" @click="group='';level='';query=gene;$refs.bar.scrollIntoView()">{{ gene }}</button>
    </div>
    <p v-if="species==='human'"><b>鉴别：</b>{{ cell.check }}</p>
  </article>
</template>

<style scoped>
.compare { margin:16px 0; border-block:1px solid var(--vp-c-divider); padding:12px 0; }
summary { cursor:pointer; color:var(--vp-c-brand-1); font-weight:600; }
label { display:flex; align-items:center; gap:12px; margin-top:12px; }
.compare select { min-width:0; max-width:74%; padding:6px; background:var(--vp-c-bg-soft); appearance:auto; }
.pair { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; font-size:14px; overflow-wrap:anywhere; }
.pair p { margin:6px 0; line-height:1.65; }
</style>
