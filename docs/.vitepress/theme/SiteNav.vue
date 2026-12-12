<script setup>
import { inject } from 'vue'
import { withBase } from 'vitepress'
import { navigation } from '../navigation.mjs'
import { useLocation } from './location.js'

defineProps({ screenMenu: Boolean })
const { section } = useLocation()
const close = inject('close-screen')
</script>

<template>
  <a v-for="item in navigation" :key="item.link" class="site-nav-link"
     :href="withBase(item.link)" :aria-label="item.text" :title="item.text"
     :aria-current="item.link === section ? 'location' : undefined"
     @click="screenMenu && close()">
    <template v-if="screenMenu">{{ item.text }}</template>
    <template v-else>
      <span class="normal-label">{{ item.label || item.text }}</span>
      <span class="compact-label">{{ item.compact || item.text }}</span>
    </template>
  </a>
</template>
