<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
import { entries } from '../terms.mjs'

const query = ref('')
const active = ref('')
const matches = computed(() => {
  const q = query.value.trim().toLowerCase()
  return entries.filter(t => [t.key,t.meaning,t.topic].some(s => s.toLowerCase().includes(q)))
})
function reveal() {
  active.value = location.hash.slice(1)
  if (active.value.startsWith('term-')) query.value = ''
}
onMounted(() => { reveal(); window.addEventListener('hashchange', reveal) })
onBeforeUnmount(() => window.removeEventListener('hashchange', reveal))
</script>
<template>
  <div class="terms">
    <input type="search" v-model="query" aria-label="检索术语" placeholder="中文或缩写，如方差、UMI">
    <p role="status">{{ matches.length }} / {{ entries.length }} 个术语</p>
    <dl>
      <div v-for="t in matches" :key="t.key" :id="'term-'+t.key" :class="{active:active==='term-'+t.key}">
        <dt>{{ t.key }}</dt>
        <dd>{{ t.meaning }} · <a :href="withBase(t.link)">{{ t.topic }}</a></dd>
      </div>
    </dl>
  </div>
</template>
<style scoped>
input { width:100%; padding:10px 12px; border-radius:5px; border:1px solid var(--vp-c-divider); background:var(--vp-c-bg-soft); }
dl div { display:grid; grid-template-columns:66px 1fr; gap:8px; padding:12px 4px; line-height:1.7; border-bottom:1px solid var(--vp-c-divider); scroll-margin-top:120px; }
dl div.active { background:var(--vp-c-brand-soft); }
dt { font-weight:600; }
dd { margin:0; }
</style>
