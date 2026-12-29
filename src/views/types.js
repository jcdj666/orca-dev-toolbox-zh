import { jsonToTypes, TYPE_LANGUAGES } from '../tools/types.js'
import { errorText, field, h, hint, input, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'types',
  title: 'JSON 转类型定义',
  group: '转换',
  icon: 'cube',
  color: '#0ea5e9',
  description: '从 JSON 示例生成 TypeScript、Go、Rust 或 Python 类型',
  keywords: ['typescript', 'interface', 'go', 'golang', 'struct', 'rust', 'serde', 'python', 'dataclass', 'schema', 'model', 'quicktype', '类型'],
  create() {
    const source = textarea({ rows: 8, placeholder: '{"id": 1, "name": "Ada", "tags": ["admin"]}' })
    const rootName = input({ value: 'Root', 'aria-label': '根类型名称' })
    const result = h('div', { class: 'result' })
    const out = output('类型定义')
    const language = segmented(TYPE_LANGUAGES, 'typescript', () => update(), '语言')
    function update() {
      if (!source.value.trim()) return set(result, hint('粘贴一段 API 响应。对象数组中，部分对象缺少的字段会转为可选，可能为 null 的字段会转为可空。'))
      try {
        out.set(jsonToTypes(source.value, language.get(), rootName.value.trim() || 'Root'))
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    rootName.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, language.node, field('JSON 示例', source), field('根类型', rootName), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
