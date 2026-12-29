import { describeJson, formatJson } from '../tools/json.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'json',
  title: 'JSON 格式化',
  group: '格式化',
  icon: 'braces',
  color: '#eab308',
  description: '校验、美化、压缩与排序 JSON',
  keywords: ['format', 'prettify', 'beautify', 'minify', 'validate', 'lint', 'sort', '格式化'],
  create() {
    const source = textarea({ rows: 8, placeholder: '{"paste": "JSON here"}' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const sort = checkbox('键排序', () => update())
    const style = segmented([['2', '2 空格'], ['4', '4 空格'], ['tab', 'Tab'], ['0', '压缩']], '2', () => update(), '缩进')
    function update() {
      if (!source.value.trim()) return set(result)
      try {
        const indent = style.get() === 'tab' ? '\t' : Number(style.get())
        out.set(formatJson(source.value, { indent, sort: sort.get() }))
        set(result, hint(`合法 JSON · ${describeJson(source.value)}`), out.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, field('JSON', source), h('div', { class: 'bar' }, style.node, sort.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
