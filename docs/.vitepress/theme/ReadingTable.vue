<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'

const root = ref()
const wide = ref(false)
const stacked = ref(false)
let observer
onMounted(() => {
  const table = root.value.querySelector('table')
  if (!table?.tHead || !table.tBodies[0]) return
  const fields = Array.from(table.tHead.rows[0].cells, h => h.textContent.trim())
  for (const row of table.tBodies[0].rows) {
    for (const cell of row.cells) cell.dataset.field = fields[cell.cellIndex] || '项目'
  }
  observer = new ResizeObserver(() => {
    if (!stacked.value) wide.value = table.scrollWidth > table.clientWidth + 2 ||
      (table.clientWidth < 480 && fields.length >= 4)
  })
  observer.observe(table)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" :class="{ stacked }" class="reading-table">
    <button v-if="wide || stacked" type="button" :aria-pressed="stacked" @click="stacked = !stacked">
      <span class="vpi-layout-list" aria-hidden="true"></span>{{ stacked ? '按表格查看' : '逐行阅读' }}
    </button>
    <slot />
  </div>
</template>

<style scoped>
button { display: flex; margin: 10px 0 -10px auto; align-items: center; gap: 6px; color: var(--vp-c-brand-1); min-height: 36px; font-size: 14px; }
.stacked :deep(thead) { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
.stacked :deep(tbody), .stacked :deep(tr) { display: block; }
.stacked :deep(tbody tr) { border-top: 2px solid var(--sc-border); }
.stacked :deep(table tbody tr td:nth-child(n)) {
  display: block; max-width: none; position: static; width: auto; min-width: 0;
  box-shadow: none; border: none; border-bottom: 1px solid var(--vp-c-divider);
  text-align: left !important; padding: 9px; background: transparent;
}
.stacked :deep(td)::before { content: attr(data-field); font-weight: 600; font-size: 13px; color: var(--vp-c-text-2); margin-right: 12px; }
</style>
