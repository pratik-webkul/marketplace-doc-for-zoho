import { computed } from 'vue'
import { useData } from 'vitepress'

function flatten(items, parents = []) {
  return items.flatMap(item => {
    const guides = item.link ? [{ ...item, parents }] : []
    if (item.items) guides.push(...flatten(item.items, [...parents, item.text.trim()]))
    return guides
  })
}

export function useDirectory() {
  const { theme } = useData()
  return computed(() => theme.value.sidebar['/zenith/'].map(group => {
    const name = group.text.trim()
    return {
      name,
      id: name.toLowerCase().replace(/\s+/g, '-'),
      title: name === 'Introduction' ? 'Getting Started' : name,
      items: flatten(group.items)
    }
  }))
}

export function guideUrl(link) {
  return link.endsWith('/') ? link : link + '.html'
}
