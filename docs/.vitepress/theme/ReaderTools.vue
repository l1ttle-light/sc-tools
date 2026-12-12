<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRoute, onContentUpdated } from 'vitepress'

const route = useRoute()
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
  pictures = document.querySelectorAll('.vp-doc img:not(a img)')
  for (const img of pictures) {
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('title', '放大查看')
    img.addEventListener('click', open)
    img.addEventListener('keydown', open)
  }
})
watch(() => route.path, () => dialog.value?.close())
onBeforeUnmount(cleanup)
</script>
<template>
  <dialog ref="dialog" class="reader" :aria-label="caption" @click.self="dialog.close()">
    <div>
      <button @click="zoom=!zoom">{{ zoom ? '适应窗口' : '原始尺寸' }}</button>
      <button aria-label="关闭大图" @click="dialog.close()">×</button>
    </div>
    <section :class="{ zoom }"><img v-if="picture" :src="picture" :alt="caption"></section>
  </dialog>
</template>
