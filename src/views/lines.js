import { processLines, SORTS } from '../tools/text.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

export default {
  id: 'lines',
  title: '行处理',
  group: '文本',
  icon: 'lines',
  color: '#3b82f6',
  description: '对行排序、去重、修剪、反转或洗牌',
  keywords: ['sort', 'unique', 'dedupe', 'duplicate', 'uniq', 'trim', 'empty', 'reverse', 'shuffle', 'list', '行'],
  create() {
    const source = textarea({ rows: 7, placeholder: '每行一项' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const sort = h('select', { 'aria-label': '排序方式', onchange: () => update() }, SORTS.map(([value, label]) => h('option', { value }, label)))
    const trim = checkbox('修剪首尾空白', () => update(), true)
    const dropEmpty = checkbox('移除空行', () => update(), true)
    const unique = checkbox('去重', () => update(), true)
    const ignoreCase = checkbox('忽略大小写', () => update())
    function update() {
      if (!source.value) return set(result)
      const lines = processLines(source.value, {
        trim: trim.get(), dropEmpty: dropEmpty.get(), unique: unique.get(), ignoreCase: ignoreCase.get(), sort: sort.value
      })
      out.set(lines.text)
      const removed = lines.duplicates ? `，移除 ${lines.duplicates} 个重复项` : ''
      set(result, out.node, hint(`${lines.before} 行 → ${lines.after}${removed}。排序为自然排序：file9 在 file10 之前。`))
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {},
        field('行内容', source),
        h('div', { class: 'inline' }, field('排序方式', sort)),
        h('div', { class: 'bar' }, trim.node, dropEmpty.node, unique.node, ignoreCase.node),
        result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
