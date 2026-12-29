import { CLASSES, searchStatus } from '../tools/http.js'
import { field, h, hint, input, set } from '../ui.js'

export default {
  id: 'http',
  title: 'HTTP 状态码',
  group: '检查',
  icon: 'globe',
  color: '#ef4444',
  description: '各 HTTP 状态码的含义与使用时机',
  keywords: ['status', 'code', 'http', 'response', '404', '500', 'error', 'redirect', 'rest', 'api', '状态码'],
  create() {
    const search = input({ placeholder: '代码、名称或关键词：404、4xx、redirect、rate', 'aria-label': '搜索状态码' })
    const list = h('div', { class: 'status-list' })
    function update() {
      const found = searchStatus(search.value)
      if (!found.length) return set(list, hint(`没有匹配“${search.value.trim()}”的状态码。`))
      const groups = []
      for (const [code, name, about] of found) {
        const cls = Math.floor(code / 100)
        if (groups[groups.length - 1]?.cls !== cls) groups.push({ cls, items: [] })
        groups[groups.length - 1].items.push(
          h('div', { class: `status c${cls}` },
            h('span', { class: 'status-code' }, code),
            h('span', { class: 'tool-text' }, h('span', { class: 'status-name' }, name), h('span', { class: 'tool-desc wrap' }, about))))
      }
      set(list, groups.map(({ cls, items }) => h('section', { class: 'group' }, h('h2', {}, `${cls}xx · ${CLASSES[cls]}`), items)))
    }
    search.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('搜索', search), list),
      focus: search,
      fill(value) {
        search.value = value
        update()
      }
    }
  }
}
