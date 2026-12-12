<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { useLocation } from './location.js'

const { path } = useLocation()
const { page } = useData()
const key = 'sc-notes:reading-v1'
const items = ref([])
const tab = ref('recent')
const saved = computed(() => items.value.filter(item => item.saved))
const current = computed(() => items.value.find(item => item.path === path.value))
const label = computed(() => current.value?.saved ? '取消收藏' : '收藏本页')
const visible = computed(() => tab.value === 'recent' ? items.value.slice(0, 5) : saved.value)
const storageError = ref(false)
let timer
let stop

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(data)) {
      items.value = data.filter(i => /^\/[a-z0-9/-]+(?:\.html)?$/.test(i?.path) && typeof i.title === 'string')
    }
  } catch { storageError.value = true }
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(items.value))
  } catch { storageError.value = true }
}

function toggle(item) {
  if (!item) return
  item.saved = !item.saved
  if (!saved.value.length) tab.value = 'recent'
  persist()
}

function visit(url) {
  clearTimeout(timer)
  load()
  if (url === '/' || page.value.isNotFound) return
  const entry = items.value.find(item => item.path === url) || { path: url, saved: false }
  entry.title = page.value.title
  const rest = items.value.filter(i => i.path !== url)
  items.value = [entry, ...rest.filter((i, n) => n < 9 || i.saved)]
  persist()
}

function track() {
  if (!current.value) return
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (!current.value) return
    const doc = document.querySelector('.vp-doc')
    if (!doc) return
    const box = doc.getBoundingClientRect()
    const anchor = [...doc.querySelectorAll('h2[id], h3[id]')]
      .reverse().find(h => h.getBoundingClientRect().top <= 160)
    const progress = Math.round(100 * (innerHeight - box.top) / box.height)
    current.value.percent = Math.min(100, Math.max(0, progress))
    current.value.anchor = progress >= 100 ? '' : anchor?.id || ''
    persist()
  }, 120)
}

onMounted(() => {
  stop = watch(path, visit, { immediate: true, flush: 'post' })
  window.addEventListener('scroll', track, { passive: true })
  window.addEventListener('storage', load)
})
onBeforeUnmount(() => {
  stop?.()
  clearTimeout(timer)
  window.removeEventListener('scroll', track)
  window.removeEventListener('storage', load)
})
</script>

<template>
  <template v-if="path !== '/'">
    <button class="save-page" :title="label" :aria-label="label" :aria-pressed="!!current?.saved"
            @click="toggle(current)">
      <span class="vpi-heart" aria-hidden="true"></span>
    </button>
    <small v-if="storageError" role="status">浏览器未启用本地存储</small>
  </template>
  <section v-else-if="items.length" class="reading-shelf" aria-label="本机阅读记录">
    <div class="shelf-tabs">
      <button :aria-pressed="tab === 'recent'" @click="tab='recent'">最近阅读</button>
      <button :aria-pressed="tab === 'saved'" @click="tab='saved'">收藏 · {{ saved.length }}</button>
    </div>
    <p v-if="!visible.length">暂无收藏</p>
    <div v-for="item of visible" :key="item.path" class="shelf-row">
      <a :href="withBase(item.path) + (item.anchor ? '#' + encodeURIComponent(item.anchor) : '')">
        {{ item.title }}
      </a>
      <small v-if="item.percent" title="阅读进度">{{ item.percent }}%</small>
      <button class="save-page" :aria-pressed="!!item.saved"
              :title="item.saved ? '取消收藏' : '收藏'"
              :aria-label="(item.saved ? '取消收藏：' : '收藏：') + item.title" @click="toggle(item)">
        <span class="vpi-heart" aria-hidden="true"></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.save-page {
  margin-left: auto;
  flex: none;
  display: grid;
  place-items: center;
  color: var(--vp-c-text-2);
  width: 38px;
  height: 38px;
  font-size: 19px;
}
.save-page[aria-pressed=true], .save-page:hover { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); border-radius: 50%; }
.reading-shelf { border-top: 1px solid var(--vp-c-divider); padding-top: 16px; }
.shelf-tabs, .shelf-row { display: flex; align-items: center; gap: 14px; font-size: 14px; }
.shelf-tabs { margin-bottom: 8px; }
.shelf-tabs button { line-height: 36px; color: var(--vp-c-text-2); }
.shelf-tabs button[aria-pressed=true] { color: var(--vp-c-brand-1); font-weight: 600; border-bottom: 2px solid; }
.shelf-row a { flex: 1; overflow-wrap: anywhere; text-decoration: none; }
.shelf-row small { color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
</style>
