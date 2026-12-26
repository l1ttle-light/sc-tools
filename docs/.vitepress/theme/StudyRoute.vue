<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { lessons } from '../course.mjs'
import { reviews } from '../review.mjs'
import { useLocation } from './location.js'

defineProps({ summary: Boolean })
const { path } = useLocation()
const i = computed(() => lessons.findIndex(lesson => lesson.path === path.value))
const review = computed(() => reviews[path.value])
const answer = ref(null)
const finished = ref([])
const unavailable = ref(false)
const key = 'sc-notes:lessons-v1'
const next = computed(() => lessons.find(l => !finished.value.includes(l.path)))
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]')
    finished.value = lessons.filter(l => Array.isArray(saved) && saved.includes(l.path)).map(l => l.path)
  } catch { unavailable.value = true }
}
function mark() {
  if (!unavailable.value) load()
  finished.value = finished.value.includes(path.value)
    ? finished.value.filter(item => item !== path.value) : [...finished.value, path.value]
  try { localStorage.setItem(key, JSON.stringify(finished.value)) }
  catch { unavailable.value = true }
}
watch(path, () => { answer.value = null })
onMounted(() => { load(); window.addEventListener('storage', load) })
onBeforeUnmount(() => window.removeEventListener('storage', load))
</script>

<template>
  <div v-if="summary && finished.length" class="progress">
    <b>学习路线 · 已完成 {{ finished.length }} / {{ lessons.length }}</b>
    <progress :value="finished.length" :max="lessons.length"></progress>
    <a v-if="next" :href="withBase(next.link)">继续学习：{{ next.text }}</a>
    <a v-else :href="withBase('/practice/')">前往实战模拟</a>
  </div>
  <section v-if="!summary && review" class="review" aria-label="课后自测">
    <b>课后自测</b>
    <p>{{ review[0] }}</p>
    <fieldset>
      <label v-for="(option,j) in review[1]" :key="j"><input type="radio" name="review" v-model="answer" :value="j"> {{ option }}</label>
    </fieldset>
    <p v-if="answer !== null" role="status"><b>{{ answer===review[2] ? '正确。' : '答案不正确。' }}</b>{{ review[3] }}</p>
    <label class="complete"><input type="checkbox" :checked="finished.includes(path)" @change="mark">本课已学完</label>
    <small v-if="unavailable">浏览器无法保存，进度仅在当前页面有效。</small>
  </section>
  <nav v-if="!summary && i >= 0" class="study-route" aria-label="学习路线">
    <a :href="withBase('/#系统学习')">学习路线 · {{ i + 1 }} / {{ lessons.length }}</a>
    <a v-if="i > 0" :href="withBase(lessons[i-1].link)">
      <span class="vpi-arrow-left" aria-hidden="true"></span> 上一课：{{ lessons[i-1].text }}
    </a>
    <a v-if="i + 1 < lessons.length" class="course-next" :href="withBase(lessons[i+1].link)">
      下一课：{{ lessons[i+1].text }} <span class="vpi-arrow-right" aria-hidden="true"></span>
    </a>
    <a v-else :href="withBase('/practice/')">回到实战案例</a>
  </nav>
</template>

<style scoped>
.progress { margin:22px 0 12px; font-size:14px; }
progress { display:block; margin:8px 0; height:8px; width:100%; accent-color:var(--vp-c-brand-1); }
.progress a, .complete { color:var(--vp-c-brand-1); }
.review { border-top:1px solid var(--vp-c-divider); padding:20px 0; line-height:1.75; }
.review p { margin:8px 0; }
fieldset { display:flex; gap:6px 28px; flex-wrap:wrap; border:none; padding:0; }
label { display:inline-flex; gap:8px; align-items:center; min-height:40px; cursor:pointer; }
input { accent-color:var(--vp-c-brand-1); width:16px; height:16px; flex:none; }
.study-route { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 18px; border-top: 1px solid var(--vp-c-divider); padding-block: 16px 28px; color: var(--vp-c-brand-1); font-size: 14px; }
a { display: inline-flex; gap: 6px; align-items: center; min-height: 36px; }
a:first-child { flex: 1 0 135px; color: var(--vp-c-text-2); }
a:last-child { font-weight: 600; }
a:hover { text-decoration: underline; }
@media(max-width: 660px) { a:first-child { flex: 1 0 100%; } }
</style>
