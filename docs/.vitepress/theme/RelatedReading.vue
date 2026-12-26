<script setup>
import { computed } from 'vue'
import { withBase, useData } from 'vitepress'
import { useLocation } from './location.js'

const { theme } = useData()
const { path } = useLocation()

// Reuse sidebar titles so topic links stay consistent with navigation.
const titles = computed(() => {
  const map = new Map()
  function visit(item) {
    if (item.link) map.set(item.link, item.text)
    item.items?.forEach(visit)
  }
  Object.values(theme.value.sidebar).flat().forEach(visit)
  return map
})

const routes = [
  [/molecule-balance|t-cell-signal/, [
    'biology/central-dogma-omics', 'biology/regulation', 'biology/antigen-recognition-presentation', 'biology/interferon'
  ]],
  [/regression|sctransform|rank-enrichment|calculus|notation/, [
    'statistics/notation', 'statistics/calculus', 'statistics/regression', 'statistics/counts', 'algorithms/sctransform', 'algorithms/rank-enrichment'
  ]],
  [/worked-matrix|neighbors|trajectory/, [
    'methods/worked-matrix', 'algorithms/pca-knn', 'algorithms/neighbors', 'algorithms/umap-leiden', 'algorithms/trajectory'
  ]],
  [/cellchat|communication|interpretation/, [
    'biology/immunology-microenvironment', 'statistics/sensitivity', 'algorithms/cellchat',
    'tools/cellchat', 'practice/communication', 'papers/cellchat'
  ]],
  [/statistics\/(bayes|variational|probability)/, [
    'statistics/probability', 'statistics/bayes', 'statistics/variational', 'algorithms/scvi/'
  ]],
  [/statistics\/(matrix|variation)|methods\/(normalization|features)/, [
    'statistics/matrix', 'methods/normalization', 'statistics/variation', 'methods/features', 'algorithms/pca-knn'
  ]],
  [/harmony|scvi|integration|geometry/, [
    'statistics/geometry', 'algorithms/pca-knn', 'algorithms/harmony/', 'algorithms/scvi/',
    'tools/scvi-tools/integration-latent-space', 'practice/integration'
  ]],
  [/spatial|squidpy|tumor|infercnv|microenvironment|mucosal/, [
    'biology/immunology-microenvironment', 'methods/interpretation', 'tools/squidpy/spatial-neighborhood',
    'practice/tumor', 'practice/spatial'
  ]],
  [/sensitivity|squair/, [
    'statistics/design', 'statistics/sensitivity', 'practice/sensitivity', 'practice/communication', 'papers/squair'
  ]],
  [/paired|design|comparisons|counts|interferon|kang|regulation|immune-states/, [
    'biology/interferon', 'statistics/design', 'statistics/counts', 'methods/comparisons', 'practice/paired', 'papers/kang'
  ]],
  [/pca-knn|umap|clustering|seurat|practical-notes/, [
    'statistics/geometry', 'algorithms/pca-knn', 'algorithms/umap-leiden', 'tools/scanpy/clustering-annotation',
    'practice/raw-matrix-to-report'
  ]],
  [/sequencing|dogma|anndata|scanpy|methods\/qc|raw-matrix/, [
    'biology/sequencing-principles', 'tools/anndata/object-structure-io', 'tools/scanpy/qc-preprocessing',
    'methods/qc', 'practice/raw-matrix-to-report'
  ]],
  [/biology|annotation|celltypist/, [
    'biology/immunology-roadmap', 'biology/common-cell-types', 'methods/annotation',
    'tools/celltypist/annotation-workflow', 'practice/raw-matrix-to-report'
  ]],
  [/template|common-tools|references|papers/, [
    'algorithms/template/', 'tools/common-tools/', 'papers/squair', 'references/'
  ]]
]

const links = computed(() => {
  if (path.value.startsWith('/biology/cells/')) return []
  const route = routes.find(([pattern]) => pattern.test(path.value))
  return (route?.[1] || [])
    .map(slug => '/' + slug + (slug.endsWith('/') ? '' : '.html'))
    .filter(url => url !== path.value && titles.value.has(url))
})
</script>

<template>
  <nav v-if="links.length" class="related-reading" aria-label="关联阅读">
    <strong>关联阅读</strong>
    <a v-for="url in links" :key="url" :href="withBase(url)">{{ titles.get(url) }}</a>
  </nav>
</template>

<style scoped>
.related-reading {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  border-top: 1px solid var(--vp-c-divider);
  padding: 22px 0;
  margin-top: 34px;
  font-size: 14px;
  line-height: 1.8;
}
.related-reading strong { width: 100%; }
.related-reading a { color: var(--vp-c-brand-1); }
.related-reading a:hover { text-decoration: underline; }
</style>
