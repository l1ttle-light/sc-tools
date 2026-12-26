import DefaultTheme from 'vitepress/theme'
import { withBase } from 'vitepress'
import StudyRoute from './StudyRoute.vue'
import ReadingTable from './ReadingTable.vue'
import RelatedReading from './RelatedReading.vue'
import ReaderTools from './ReaderTools.vue'
import CellAtlas from './CellAtlas.vue'
import { h } from 'vue'
import SiteNav from './SiteNav.vue'
import BackButton from './BackButton.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.config.globalProperties.$docPath = withBase
    app.component('ReadingTable', ReadingTable)
    app.component('CellAtlas', CellAtlas)
    app.component('SiteNav', SiteNav)
  },
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(BackButton),
      'doc-after': () => [h(StudyRoute), h(RelatedReading), h(ReaderTools)]
    })
  }
}
