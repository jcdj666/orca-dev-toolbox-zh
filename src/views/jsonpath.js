import { queryJson } from '../tools/jsonpath.js'
import { checkbox, errorText, field, h, hint, input, output, set, textarea } from '../ui.js'

const EXAMPLES = [
  ['$..id', '所有 id'],
  ['$.items[*].name', '名称'],
  ['$.items[?(@.price < 10)]', '过滤'],
  ['$.items[-1]', '最后一项'],
  ['$.items[0:3]', '前三项'],
  ['$.items[?(@.tags && length(@.tags) > 1)].name', '函数']
]

export default {
  id: 'jsonpath',
  title: 'JSON 查询',
  group: '格式化',
  icon: 'filter',
  color: '#f97316',
  description: '用 JSONPath 查询从 JSON 中提取值',
  keywords: ['jsonpath', 'json', 'query', 'jq', 'path', 'filter', 'select', 'extract', 'api', 'response', '查询'],
  create() {
    const source = textarea({ rows: 8, placeholder: '{"items": [{"name": "Pen", "price": 3}, {"name": "Lamp", "price": 25}]}' })
    const path = input({ placeholder: '$.items[*].name', class: 'mono', 'aria-label': 'JSONPath' })
    const result = h('div', { class: 'result' })
    const out = output('匹配结果')
    const showPaths = checkbox('显示路径', () => update())
    let data
    let parseError
    function readSource() {
      data = undefined
      parseError = null
      if (source.value.trim()) {
        try {
          data = JSON.parse(source.value)
        } catch (error) {
          parseError = error
        }
      }
      update()
    }
    function update() {
      if (parseError) return set(result, errorText(`不是合法 JSON：${parseError.message}`))
      if (data === undefined) return set(result, hint('粘贴 JSON（如 API 响应），然后写查询。'))
      if (!path.value.trim()) return set(result, hint('在上方写查询，或选择一个示例。'))
      try {
        const matches = queryJson(data, path.value)
        out.set(showPaths.get()
          ? matches.map((m) => `${m.path}\n${JSON.stringify(m.value, null, 2)}`).join('\n\n')
          : JSON.stringify(matches.length === 1 ? matches[0].value : matches.map((m) => m.value), null, 2))
        set(result, out.node, hint(matches.length ? `匹配到 ${matches.length} 个结果。` : '没有匹配结果。'))
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    const examples = h('div', { class: 'chips' }, EXAMPLES.map(([query, label]) =>
      h('button', { type: 'button', class: 'chip', title: query, onclick: () => { path.value = query; update() } }, label)))
    source.addEventListener('input', readSource)
    path.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('JSON', source), field('查询', path), h('div', { class: 'bar' }, examples, showPaths.node), result),
      focus: source,
      fill(value) {
        source.value = value
        readSource()
      }
    }
  }
}
