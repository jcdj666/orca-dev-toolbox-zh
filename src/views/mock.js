import { DEFAULT_FIELDS, FIELDS, formatRows, mockRows } from '../tools/mock.js'
import { errorText, field, h, hint, input, output, segmented, set } from '../ui.js'

export default {
  id: 'mock',
  title: '模拟数据',
  group: '生成',
  icon: 'users',
  color: '#d946ef',
  description: '生成假的用户与记录数据，输出 JSON、CSV 或 SQL 插入语句，支持英文或越南文',
  keywords: ['mock', 'fake', 'faker', 'seed', 'fixture', 'test data', 'dummy', 'sample', 'users', 'sql', 'insert', 'csv', 'vietnamese', 'tiếng việt', '模拟', '假数据'],
  create() {
    const chosen = new Set(DEFAULT_FIELDS)
    const count = input({ type: 'number', min: 1, max: 1000, value: 10, 'aria-label': '行数' })
    const table = input({ value: 'users', class: 'mono', 'aria-label': '表名' })
    let seed = 1
    const locale = segmented([['en', 'English'], ['vi', 'Tiếng Việt']], 'en', () => update(), '语言')
    const format = segmented([['json', 'JSON'], ['csv', 'CSV'], ['sql', 'SQL'], ['ndjson', 'NDJSON']], 'json', () => update(), '格式')
    const tableField = field('表', table)
    const out = output('数据')
    const result = h('div', { class: 'result' })
    const chips = h('div', { class: 'chips' }, Object.entries(FIELDS).map(([key, { label }]) =>
      h('button', { type: 'button', class: 'chip', 'aria-pressed': String(chosen.has(key)), onclick: (event) => {
        if (chosen.has(key)) chosen.delete(key)
        else chosen.add(key)
        event.currentTarget.setAttribute('aria-pressed', String(chosen.has(key)))
        update()
      } }, label)))
    const again = h('button', { type: 'button', class: 'secondary', onclick: () => { seed = (seed * 48271 + 1) % 2147483647; update() } }, '重新生成')
    function update() {
      tableField.hidden = format.get() !== 'sql'
      const n = Math.min(1000, Math.max(1, Number(count.value) || 1))
      const fields = Object.keys(FIELDS).filter((key) => chosen.has(key))
      if (!fields.length) return set(result, hint('至少选择一个字段。'))
      try {
        out.set(formatRows(mockRows({ count: n, fields, locale: locale.get(), seed }), format.get(), { table: table.value.trim() || 'users' }))
        set(result, out.node, hint('姓名、邮箱和电话均为虚构；域名使用保留的示例域名。'))
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    count.addEventListener('input', update)
    table.addEventListener('input', update)
    update()
    return {
      node: h('div', {},
        h('div', { class: 'bar' }, locale.node, again),
        field('字段', chips),
        h('div', { class: 'inline' }, field('行数', count), field('格式', format.node), tableField),
        result),
      focus: count,
      fill() {}
    }
  }
}
