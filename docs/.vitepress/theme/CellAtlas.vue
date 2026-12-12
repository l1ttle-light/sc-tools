<script>
// Keep filter text in memory only, never in shareable URLs or analytics.
const lastFilter = { query: '', group: '' }
</script>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import cells from './cells.json'
import { withBase } from 'vitepress'

const query = ref('')
const group = ref('')
const selected = ref('')
function locate() {
  selected.value = window.location.hash.slice(1)
  if (cells.some(cell => cell.slug === selected.value)) {
    if (!filtered.value.some(cell => cell.slug === selected.value)) {
      query.value = ''
      group.value = ''
    }
    nextTick(() => document.getElementById(selected.value)?.scrollIntoView())
  }
}
onMounted(() => {
  query.value = lastFilter.query
  group.value = lastFilter.group
  locate()
  window.addEventListener('hashchange', locate)
})
onBeforeUnmount(() => {
  lastFilter.query = query.value
  lastFilter.group = group.value
  window.removeEventListener('hashchange', locate)
})
const groups = [...new Set(cells.map(c => c.group))]
const filtered = computed(() => {
  const words = query.value.trim().toUpperCase().split(/[\s,，、]+/).filter(Boolean)
  return cells.filter(c => (!group.value || group.value === c.group) &&
    words.every(w => c.name.toUpperCase().includes(w) || c.genes.includes(w)))
})
</script>
<template>
  <div ref="bar" class="atlas-filter">
    <input v-model="query" type="search" aria-label="细胞名或标志基因" placeholder="细胞名或基因，如 NKG7, GNLY">
    <select v-model="group" aria-label="细胞类别">
      <option value="">全部类别</option>
      <option v-for="item in groups" :key="item">{{ item }}</option>
    </select>
    <button @click="group = ''; query = ''">重置</button>
  </div>
  <p role="status">{{ filtered.length }} / {{ cells.length }} 条 · 多个基因取交集</p>
  <p v-if="!filtered.length">未找到匹配的条目。请核对人类基因符号或减少筛选条件。</p>
  <article v-for="cell in filtered" :key="cell.name" class="atlas-row" :id="cell.slug" :class="{ selected: selected === cell.slug }">
    <strong><a :href="withBase('/biology/cells/' + cell.slug + '.html')">{{ cell.name }}</a></strong> <small>{{ cell.group }}</small>
    <p>{{ cell.desc }}</p>
    <button v-for="gene in cell.genes" :key="gene" :title="'反查 ' + gene" @click="group='';query=gene;$refs.bar.scrollIntoView()">
      {{ gene }}
    </button>
    <p><b>鉴别：</b>{{ cell.check }}</p>
  </article>
</template>
