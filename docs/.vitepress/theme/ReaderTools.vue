<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRoute, onContentUpdated, withBase } from 'vitepress'

const route = useRoute()
const definition = ref(null)
const term = ref('')
const meaning = ref('')
let abbreviations = []
function showTerm(event) {
  if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return
  event.preventDefault()
  term.value = event.currentTarget.textContent
  meaning.value = event.currentTarget.title
  definition.value.showModal()
}
const dialog = ref(null)
const picture = ref('')
const caption = ref('')
const zoom = ref(false)
function open(event) {
  const img = event.currentTarget
  if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return
  event.preventDefault()
  picture.value = img.currentSrc
  caption.value = img.alt
  zoom.value = false
  dialog.value.showModal()
}
let pictures = []
let outlineObserver
function followSection() {
  const panel = document.querySelector('.VPDoc .aside-container')
  const active = panel?.querySelector('.outline-link.active')
  if (!active || !panel.clientHeight || panel.matches(':hover, :focus-within')) return
  const { top, bottom } = active.getBoundingClientRect()
  const box = panel.getBoundingClientRect()
  if (bottom > box.bottom - 32) panel.scrollTop += bottom - box.bottom + 64
  else if (top < box.top + 24) panel.scrollTop += top - box.top - 48
}
function cleanup() {
  outlineObserver?.disconnect()
  for (const el of abbreviations) {
    el.removeEventListener('click', showTerm)
    el.removeEventListener('keydown', showTerm)
  }
  for (const img of pictures) {
    img.removeEventListener('click', open)
    img.removeEventListener('keydown', open)
  }
}
onContentUpdated(() => {
  cleanup()
  const outline = document.querySelector('.VPDoc .aside-container')
  if (outline) {
    outlineObserver = new MutationObserver(followSection)
    outlineObserver.observe(outline, { attributes: true, attributeFilter: ['class'], subtree: true })
    followSection()
  }
  const seen = new Set()
  abbreviations = [...document.querySelectorAll('.vp-doc abbr')].filter(el =>
    !el.closest('a,button,summary,h1,h2,h3,h4,label')
  )
  for (const el of abbreviations) {
    el.tabIndex = seen.has(el.textContent) ? -1 : 0
    seen.add(el.textContent)
    el.setAttribute('role', 'button')
    el.addEventListener('click', showTerm)
    el.addEventListener('keydown', showTerm)
  }
  pictures = document.querySelectorAll('.vp-doc img:not(a img)')
  for (const img of pictures) {
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('title', '放大查看')
    img.addEventListener('click', open)
    img.addEventListener('keydown', open)
  }
})
watch(() => route.path, () => { dialog.value?.close(); definition.value?.close() })
onBeforeUnmount(cleanup)
</script>
<template>
  <dialog ref="definition" class="definition" :aria-label="term" @click.self="definition.close()">
    <button type="button" aria-label="关闭释义" @click="definition.close()">×</button>
    <b>{{ term }}</b>
    <p>{{ meaning }}</p>
    <a v-if="term" :href="withBase('/references/#term-'+term)" @click="definition.close()">查看术语与延伸阅读</a>
  </dialog>
  <dialog ref="dialog" class="reader" :aria-label="caption" @click.self="dialog.close()">
    <div>
      <button @click="zoom=!zoom">{{ zoom ? '适应窗口' : '原始尺寸' }}</button>
      <button aria-label="关闭大图" @click="dialog.close()">×</button>
    </div>
    <section :class="{ zoom }"><img v-if="picture" :src="picture" :alt="caption"></section>
  </dialog>
</template>

<style scoped>
.definition { position:fixed; margin:auto; max-width:min(360px,90%); border:1px solid var(--vp-c-divider); border-radius:8px; padding:22px; background:var(--vp-c-bg); color:var(--vp-c-text-1); line-height:1.7; }
.definition::backdrop { background:rgba(0,0,0,.3); }
.definition p { margin:10px 0; }
.definition button { float:right; font-size:22px; line-height:24px; width:32px; }
.definition a { color:var(--vp-c-brand-1); }
</style>
