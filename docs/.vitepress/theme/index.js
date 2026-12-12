import DefaultTheme from 'vitepress/theme'
import { withBase } from 'vitepress'
import ReaderTools from './ReaderTools.vue'
import CellAtlas from './CellAtlas.vue'
import { h } from 'vue'
import BackButton from './BackButton.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.config.globalProperties.$docPath = withBase
    app.component('CellAtlas', CellAtlas)
  },
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(BackButton),
      'doc-after': () => h(ReaderTools)
    })
  }
}
