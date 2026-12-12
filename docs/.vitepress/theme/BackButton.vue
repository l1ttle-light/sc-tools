<script setup>
import ReadingShelf from './ReadingShelf.vue'
import { computed } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { atlas, navigation } from '../navigation.mjs'
import { useLocation } from './location.js'

const { page, theme } = useData()
const router = useRouter()
const { path, section } = useLocation()

// Only linked parents belong in the trail, not the sidebar's visual group headings.
function trail(items) {
  for (const item of items) {
    if (item.link === path.value) return [item]
    if (!item.items) continue
    const nested = trail(item.items)
    if (nested) return item.link ? [item, ...nested] : nested
  }
}

const crumbs = computed(() => {
  const home = navigation[0]
  const parent = navigation.find(item => item.link === section.value)
  if (path.value === section.value) return [home, parent]
  const groups = theme.value.sidebar[section.value === atlas.link ? '/biology/cells/' : section.value]
  const pages = trail(groups || []) ?? [{ text: page.value.title, link: path.value }]
  return [home, parent, ...pages]
})

function goBack() {
  if (window.history.length > 1) window.history.back()
  else router.go(withBase(crumbs.value.at(-2).link))
}
</script>

<template>
  <div v-if="path !== '/'" class="page-back-wrap">
    <button type="button" class="page-back-button" aria-label="返回上一页" title="返回上一页" @click="goBack">
      <span class="vpi-arrow-left" aria-hidden="true"></span>
      <span class="back-label">返回</span>
    </button>
    <nav class="page-trail" aria-label="当前位置" :class="{ deep: crumbs.length > 2 }">
      <template v-for="(item, i) in crumbs" :key="item.link">
        <span v-if="i" class="vpi-chevron-right" aria-hidden="true"></span>
        <a v-if="item.link !== path" :href="withBase(item.link)">{{ item.text }}</a>
        <span v-else aria-current="page">{{ item.text }}</span>
      </template>
    </nav>
    <ReadingShelf />
  </div>
</template>
