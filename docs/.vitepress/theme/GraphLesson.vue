<script setup>
import { computed, ref } from 'vue'
defineProps({ community: Boolean })

const k = ref(2)
const gamma = ref(1)
const points = [[31,62],[78,25],[98,110],[224,101],[245,28],[301,69]]
const edges = [[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5]]
const distance = (i,j) => Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])
const ranked = points.map((_,i) => points.map((_,j)=>j).filter(j=>i!==j).sort((a,b)=>distance(i,a)-distance(i,b)))
const names = 'ABCDEF'
const selected = ref(2)
const near = computed(() => ranked[selected.value].slice(0,k.value))
const label = i => names[i] + ' (' + distance(i,selected.value).toFixed(1) + ')'
const two = computed(() => 6/7 - gamma.value/2)
const one = computed(() => 1 - gamma.value)
</script>
<template>
  <figure class="experiment graph">
    <svg viewBox="0 0 330 142" role="img" :aria-label="community ? '两个三角形之间有一条桥' : '选定点到最近邻的连线'">
      <template v-if="community">
        <line v-for="[a,b] of edges" :key="a+'-'+b" :x1="points[a][0]" :y1="points[a][1]"
              :x2="points[b][0]" :y2="points[b][1]" :stroke-dasharray="a===2?'4 3':null" />
      </template>
      <template v-else>
        <line v-for="j of near" :key="j" :x1="points[selected][0]" :y1="points[selected][1]"
              :x2="points[j][0]" :y2="points[j][1]" />
      </template>
      <g v-for="([x,y],i) of points" :key="i">
        <circle :cx="x" :cy="y" r="12" :fill="(community ? two>one && i>2 : i===selected) ? 'var(--vp-c-warning-1)' : 'var(--vp-c-brand-1)'"/>
        <text :x="x" :y="y+4" text-anchor="middle">{{ names[i] }}</text>
      </g>
    </svg>
    <template v-if="community">
      <label>分辨率 γ = {{ gamma.toFixed(2) }} <input v-model.number="gamma" type="range" min="0" max="1.5" step="0.01"></label>
      <p aria-live="polite">两群：{{ two.toFixed(3) }}；一群：{{ one.toFixed(3) }}。{{ two > one ? '分开' : '合并' }}的得分更高。</p>
      <figcaption>教学图。颜色表示两个候选方案中得分较高的分区；虚线桥和实线边权均为 1。这里只比较两个分数，没有运行 Leiden。</figcaption>
    </template>
    <template v-else>
      <label>起点 <select v-model.number="selected"><option v-for="(pt,i) of points" :key="i" :value="i">{{ names[i] }} ({{ pt.join(', ') }})</option></select></label>
      <label>邻居数 k = {{ k }} <input v-model.number="k" type="range" min="1" max="5" step="1"></label>
      <p aria-live="polite">由近到远：{{ near.map(label).join('，') }}</p>
      <figcaption>教学坐标，原点在左上。只画选定起点找出的邻居，不含自身。括号内为欧氏距离。</figcaption>
    </template>
  </figure>
</template>
<style scoped>
.graph { font-size: 14px; font-variant-numeric: tabular-nums; }
svg { display: block; width: 100%; max-width: 470px; margin: 0 auto 10px; }
line { stroke: var(--vp-c-text-2); stroke-width: 1.6; }
text { fill: var(--vp-c-bg); font-size: 12px; font-weight: 600; }
label { display: flex; align-items: center; gap: 14px; min-height: 38px; }
input { flex: 1; min-width: 0; accent-color: var(--vp-c-brand-1); }
</style>
