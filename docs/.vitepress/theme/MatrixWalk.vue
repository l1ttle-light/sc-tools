<script setup>
import { ref, computed } from 'vue'

const raw = [[8,2,10], [14,6,20], [6,4,10], [4,6,10], [6,14,20], [2,8,10], [0,0,0]]
const sum = xs => xs.reduce((s,x) => s+x, 0)
const totals = raw.map(sum)
const kept = raw.filter(row => sum(row)>0)
const scaled = kept.map(row => row.map(x => x*20/sum(row)))
const logged = scaled.map(row => row.map(Math.log1p))
const mean = sum(logged.map(r => r[0]))/kept.length
// The two variable columns are permutations of one another.
const sd = Math.sqrt(sum(logged.map(r => (r[0]-mean)**2))/(kept.length-1))
const z = logged.map(r => r.slice(0,2).map(x => (x-mean)/sd))
const pc = z.map(([a,b]) => (a-b)/Math.SQRT2)
const k = ref(2)
const neighbors = computed(() => pc.map((x,i) => pc.map((y,j) => ({ j, d:Math.abs(x-y) }))
  .filter(n => n.j!==i).sort((a,b) => a.d-b.d).slice(0,k.value)))
// Keep an undirected edge when either endpoint picked the other.
const edges = computed(() => {
  const result = []
  for (const [i,row] of neighbors.value.entries()) {
    for (const { j } of row) {
      if (i<j || !neighbors.value[j].some(n => n.j===i)) result.push([i,j])
    }
  }
  return result
})
const xpos = i => 160-75*pc[i]
const component = computed(() => {
  const labels = pc.map(() => '')
  let group = 0
  for (const i of labels.keys()) {
    if (labels[i]) continue
    group++
    const queue = [i]
    while (queue.length) {
      const j = queue.pop()
      if (labels[j]) continue
      labels[j] = '组' + group
      for (const [a,b] of edges.value) {
        if (a===j) queue.push(b)
        if (b===j) queue.push(a)
      }
    }
  }
  return labels
})
const stage = ref(0)
const chosen = ref(1)
const fmt = x => Number(x.toFixed(3))
const cell = i => 'c'+(i+1)
const stages = ['计数','质控','等总量','取对数','标准化','投影','找邻居','分组']
const headers = ['A / B / C','行和','A / B / C','A / B / C','A / B','第一主成分','邻居（由近到远）','连通分量']
function value(i) {
  const s = stage.value
  if (i===6 && s>1) return '已排除'
  if (s===1) return totals[i] + (totals[i] ? ' · 保留' : ' · 排除')
  if (s===5) return fmt(pc[i])
  if (s===6) return neighbors.value[i].map(n => cell(n.j)).join(', ')
  if (s===7) return component.value[i]
  return [raw, null, scaled, logged, z][s][i].map(fmt).join(' / ')
}
const detail = computed(() => {
  const i = chosen.value
  const s = stage.value
  if (s===0) return 'A、B、C 三列依次为 ' + value(i) + '。该条形码尚未注释。'
  if (i===6) return '0 + 0 + 0 = 0。总计数为零，无法进行总量归一化，该行已排除。'
  const a = raw[i][0]
  return [
    '',
    raw[i].join(' + ') + ' = ' + totals[i] + '，总量大于零。',
    'A 列：' + a + ' × 20 ÷ ' + totals[i] + ' = ' + scaled[i][0] + '。三列相加应为 20。',
    'A 列：ln(1 + ' + scaled[i][0] + ') ≈ ' + fmt(logged[i][0]) + '。现在行和不再固定。',
    'A 列：(' + fmt(logged[i][0]) + ' − ' + fmt(mean) + ') ÷ ' + fmt(sd) + ' ≈ ' + fmt(z[i][0]) + '。C 没有变异，已去掉。',
    '(' + fmt(z[i][0]) + ' − (' + fmt(z[i][1]) + ')) ÷ √2 ≈ ' + fmt(pc[i]) + '。',
    '排除自己，按距离排序：' + neighbors.value[i].map(n => cell(n.j) + ' 距离 ' + fmt(n.d)).join('，') + '。',
    '沿无向边可到达的其他细胞：' + pc.flatMap((_,j) => i!==j && component.value[i]===component.value[j] ? [cell(j)] : []).join('、') + '。'
  ][s]
})
</script>

<template>
  <section class="walk" aria-label="逐行推算">
    <div class="steps"><button v-for="(label,j) in stages" :key="label" :aria-pressed="stage===j" @click="stage=j">{{ j+1 }}. {{ label }}</button></div>
    <label v-if="stage>=6">每行邻居数 <select v-model.number="k"><option>1</option><option>2</option><option>3</option></select></label>
    <figure v-if="stage>=5">
      <svg viewBox="0 0 320 122" role="img" :aria-label="stage===5 ? '六个细胞按投影从大到小排列' : k===1 ? '六行分成两组' : 'c3 与 c4 之间已有连接'">
        <path d="M10 74 H310 M160 69 V79" stroke="currentColor" opacity=".45"/>
        <g v-if="stage>=6" fill="none" stroke-width="1.7">
          <path v-for="[a,b] in edges" :key="a+'-'+b"
            :d="'M'+xpos(a)+' 72 Q'+(xpos(a)+xpos(b))/2+' '+(66-Math.abs(b-a)*29)+' '+xpos(b)+' 72'"
            :stroke="pc[a]*pc[b]<0 ? 'var(--vp-c-warning-1)' : 'var(--vp-c-brand-1)'"
            :stroke-dasharray="pc[a]*pc[b]<0 ? '4 2' : null" />
        </g>
        <g v-for="(x,i) in pc" :key="i" :transform="'translate('+xpos(i)+' 74)'">
          <circle :r="chosen===i ? 7 : 4" :fill="stage===7 && component[i]!==component[0] ? 'var(--vp-c-warning-1)' : 'var(--vp-c-brand-1)'"/>
          <text y="22" text-anchor="middle" font-size="12" fill="currentColor">{{ cell(i) }}</text>
          <text y="38" text-anchor="middle" font-size="11" fill="currentColor">{{ x.toFixed(2) }}</text>
        </g>
        <text x="160" y="95" text-anchor="middle" font-size="11" fill="currentColor">0</text>
      </svg>
      <figcaption>第一主成分从大到小排列。<template v-if="stage>=6">任一方向存在近邻关系即保留无向边。{{ k===1 ? '正负坐标对应两个连通分量。' : '虚线连接投影符号相反的节点，六个节点构成一个连通分量。' }}</template></figcaption>
    </figure>
    <div class="line"><small>条形码</small><b>{{ headers[stage] }}</b></div>
    <button v-for="(_,i) in raw" :key="i" class="line" :aria-pressed="chosen===i" @click="chosen=i">
      <b>{{ cell(i) }}</b><span>{{ value(i) }}</span>
    </button>
    <output aria-live="polite"><b>{{ cell(chosen) }} · </b>{{ detail }}</output>
    <div class="controls"><button :disabled="!stage" @click="stage--">上一步</button><span>{{ stage+1 }} / 8</span><button :disabled="stage===7" @click="stage++">下一步</button></div>
  </section>
</template>
<style scoped>
.walk { font-size: 15px; margin: 24px 0; font-variant-numeric: tabular-nums; }
.steps, .controls { display:flex; flex-wrap:wrap; gap:4px; margin:10px 0; align-items:center; }
.controls { justify-content:space-between }
figure { margin:0 auto 10px; max-width:520px; }
svg { display:block; width:100%; }
figcaption { font-size:13px; color:var(--vp-c-text-2); }
select { appearance:auto; }
button,select { padding:7px 10px; color:var(--vp-c-brand-1); border-radius:4px; font-weight:500; min-height:39px; }
button:hover,select { background:var(--vp-c-bg-soft); }
button[aria-pressed=true] { background:var(--vp-c-brand-soft); color:var(--vp-c-brand-1); }
button:disabled { color:var(--vp-c-text-3); cursor:default; }
.line { width:100%; display:grid; grid-template-columns:70px 1fr; text-align:left; border-bottom:1px solid var(--vp-c-divider); padding:7px 10px; }
output { display:block; padding:12px; background:var(--vp-c-bg-soft); min-height:74px; line-height:1.7; }
</style>
