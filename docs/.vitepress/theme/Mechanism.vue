<script setup>
import { ref } from 'vue'
defineProps({ routes: { type: Array, required: true } })
const selected = ref(0)
</script>

<template>
  <figure class="experiment">
    <div class="modes" role="group" aria-label="机制比较">
      <button v-for="(route,i) in routes" :key="route.title" :aria-pressed="selected===i"
              @click="selected=i">{{ route.title }}</button>
    </div>
    <div class="path" aria-live="polite">
      <div v-for="(step,i) in routes[selected].steps" :key="i" class="point">
        <span>{{ step[0] }}</span>
        <strong>{{ step[1] }}</strong>
        <small>{{ step[2] }}</small>
      </div>
    </div>
    <figcaption>{{ routes[selected].note }}</figcaption>
  </figure>
</template>

<style scoped>
.modes { display: flex; flex-wrap: wrap; gap: 4px; }
.modes button { border-bottom: 2px solid transparent; padding: 6px 12px; font-weight: 600; font-size: 14px; }
.modes [aria-pressed=true] { border-color: currentColor; color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.path { display: grid; gap: 18px; margin-top: 20px; }
.point { position: relative; display: grid; grid-template-columns: 80px 1fr; gap: 2px 14px; align-items: center; font-size: 15px; }
.point span { grid-row: span 2; text-align: center; font-size: 13px; background: var(--vp-c-brand-soft); padding: 9px 0; color: var(--vp-c-brand-1); border-radius: 5px; font-weight: bold; }
.point:last-child span { background: var(--vp-c-warning-soft); color: var(--vp-c-warning-1); }
.point small { font-size: 13px; color: var(--vp-c-text-2); line-height: 1.6; }
.point + .point::before { content: '↓'; position: absolute; left: 33px; top: -21px; color: var(--vp-c-text-2); }
@media (max-width: 440px) {
  .point { grid-template-columns: 62px 1fr; gap: 4px 12px; }
  .point + .point::before { left: 25px; }
  .modes button { padding: 6px 8px; }
}
</style>
