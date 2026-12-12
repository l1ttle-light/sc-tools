import { computed } from 'vue'
import { useData } from 'vitepress'
import { atlas, navigation } from '../navigation.mjs'

export function useLocation() {
  const { page } = useData()
  const path = computed(() => '/' + page.value.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html'))
  const section = computed(() => {
    if (path.value.startsWith('/biology/cells/')) return atlas.link
    return navigation.find(item => item.link === path.value)?.link
      ?? navigation.find(item => item.link !== '/' && path.value.startsWith(item.link))?.link
      ?? '/'
  })
  return { path, section }
}
