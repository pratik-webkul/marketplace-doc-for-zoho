<script setup>
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'

import { useDirectory, guideUrl } from './directory'

const directory = useDirectory()
const props = defineProps({ location: String })
const { page } = useData()
const query = ref('')
const input = ref(null)
const results = ref(null)
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '')
const term = computed(() => normalize(query.value))
const matches = computed(() => {
  if (!term.value) return []
  return directory.value.map(group => ({
    text: group.title,
    items: group.items.filter(item =>
      normalize([group.title, ...item.parents, item.text].join(' ')).includes(term.value)
    )
  })).filter(group => group.items.length)
})

function step(direction) {
  if (!results.value) return
  const links = [...results.value.querySelectorAll('a')]
  const current = links.indexOf(document.activeElement)
  if (!links.length) return
  const next = current === -1 && direction < 0 ? links.length - 1 : current + direction
  if (links[next]) links[next].focus()
  else input.value.focus()
}
function reset() {
  query.value = ''
  input.value?.focus()
}
watch(() => page.value.relativePath, () => { query.value = '' })
</script>

<template>
  <div class="menu-filter" :class="['filter-' + location, { filtering: term }]"
       @keydown.esc.stop.prevent="reset" @keyup.esc.stop
       @keydown.down.prevent="step(1)" @keydown.up.prevent="step(-1)">
    <label class="menu-search">
      <span class="vp-icon DocSearch-Search-Icon" aria-hidden="true"></span>
      <input ref="input" v-model="query" type="text" placeholder="Search menu"
             aria-label="Search menu" autocomplete="off"
             @keydown.enter.prevent="results?.querySelector('a')?.click()" />
      <button v-if="query" type="button" aria-label="Clear menu search" @click="reset">×</button>
    </label>
    <div v-if="term" ref="results" class="menu-results" aria-live="polite">
      <p v-if="!matches.length">No matching menu items</p>
      <div v-for="group in matches" :key="group.text">
        <strong>{{ group.text }}</strong>
        <a v-for="item in group.items" :key="item.link" :href="guideUrl(item.link)"
           @click="query = ''">{{ [...item.parents, item.text].join(' › ') }}</a>
      </div>
    </div>
  </div>
</template>
