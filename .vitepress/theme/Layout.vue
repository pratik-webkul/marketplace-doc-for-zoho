<script setup>
import DefaultTheme from 'vitepress/theme'
import { onMounted, computed, ref, watch, onUnmounted } from 'vue'
import { useData } from 'vitepress'
import ImageViewer from './ImageViewer.vue'
import MenuSearch from './MenuSearch.vue'
import { useDirectory } from './directory'

const { page } = useData()
const directory = useDirectory()
const trail = computed(() => {
  const path = '/' + page.value.relativePath.replace(/(index)?\.md$/, '')
  for (const topic of directory.value) {
    const guide = topic.items.find(item => item.link === path)
    if (guide) return { topic, guide }
  }
  return {}
})
const copyLabel = ref('Copy link')
let resetTimer
function resetCopy() {
  clearTimeout(resetTimer)
  copyLabel.value = 'Copy link'
}
watch(() => page.value.relativePath, resetCopy)
onUnmounted(resetCopy)

async function copyLink() {
  resetCopy()
  try {
    await navigator.clipboard.writeText(window.location.href)
    copyLabel.value = 'Copied!'
  } catch {
    copyLabel.value = 'Copy failed'
  }
  resetTimer = setTimeout(resetCopy, 2400)
}

const { Layout } = DefaultTheme

onMounted(() => {
  if (!document.getElementById('google-translate-script')) {
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages:'af,sq,ar,hy,az,eu,be,bn,bs,bg,ca,ceb,ny,zh-CN,zh-TW,hr,cs,da,nl,en,eo,et,tl,fi,fr,gl,ka,de,el,gu,ht,ha,haw,he,hi,hmn,hu,is,id,ga,it,ja,jw,kn,kk,km,ko,ku,ky,lo,la,lv,lt,lb,mk,mg,ms,ml,mt,mi,mr,mn,my,ne,no,ps,fa,pl,pt,pa,ro,ru,sm,gd,sr,st,sn,sd,si,sk,sl,so,es,su,sw,sv,tg,ta,te,th,tr,uk,ur,uz,vi,cy,xh,yi,yo,zu',
          layout:
            window.google.translate.TranslateElement.InlineLayout.VERTICAL,
        },
        'google_translate_element'
      )
    }

    const script = document.createElement('script')
    script.id = 'google-translate-script'
    script.src =
      'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    script.async = true

    document.body.appendChild(script)
  }
})
</script>

<template>
  <ImageViewer />
  <Layout>
    <template #nav-screen-content-before><MenuSearch location="mobile" /></template>
    <template #sidebar-nav-before><MenuSearch location="sidebar" /></template>
    <template #doc-before>
      <div class="guide-tools">
        <nav class="guide-trail" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <a v-if="trail.topic" :href="'/#topic-' + trail.topic.id">{{ trail.topic.name }}</a>
          <span v-for="parent in trail.guide?.parents" :key="parent">{{ parent }}</span>
          <span aria-current="page">{{ trail.guide?.text || page.title }}</span>
        </nav>
        <button class="copy-link" type="button" @click="copyLink" aria-live="polite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="M9 9h12v12H9zM15 6V3H3v12h3"/>
          </svg>
          {{ copyLabel }}
        </button>
      </div>
    </template>
    <template #nav-bar-content-after>
      <div class="language" title="Select language">
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <ellipse cx="12" cy="12" rx="4.5" ry="10"/>
          <path d="M2 12h20"/>
        </svg>
        <div id="google_translate_element"></div>
      </div>
    </template>
  </Layout>
</template>