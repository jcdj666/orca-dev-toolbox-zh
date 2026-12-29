import { csvToJson, jsonToCsv } from '../tools/csv.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

const NAMES = { ',': '逗号', ';': '分号', '\t': '制表符', '|': '竖线' }

export default {
  id: 'csv',
  title: 'CSV ↔ JSON',
  group: '转换',
  icon: 'table',
  color: '#22c55e',
  description: 'CSV 或 TSV 转 JSON 对象，JSON 数组转回 CSV',
  keywords: ['csv', 'tsv', 'spreadsheet', 'excel', 'table', 'json', 'convert', 'comma', '转换'],
  create() {
    const source = textarea({ rows: 8, placeholder: 'name,email\nAda,ada@example.com' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const header = checkbox('首行是表头', () => update(), true)
    const types = checkbox('识别数字与布尔值', () => update(), true)
    const delimiter = h('select', { 'aria-label': '分隔符', onchange: () => update() },
      [['auto', '自动检测'], [',', '逗号'], [';', '分号'], ['\t', '制表符'], ['|', '竖线']].map(([value, label]) => h('option', { value }, label)))
    const options = h('div', { class: 'bar' }, header.node, types.node)
    const direction = segmented([['toJson', 'CSV → JSON'], ['toCsv', 'JSON → CSV']], 'toJson', (value) => {
      options.hidden = value !== 'toJson'
      source.placeholder = value === 'toJson' ? 'name,email\nAda,ada@example.com' : '[{"name": "Ada", "email": "ada@example.com"}]'
      update()
    }, '方向')
    function update() {
      if (!source.value.trim()) return set(result, hint('按 RFC 4180 规则解析引号字段、双写引号与引号内换行。'))
      try {
        if (direction.get() === 'toJson') {
          const parsed = csvToJson(source.value, { delimiter: delimiter.value, types: types.get(), header: header.get() })
          out.set(JSON.stringify(parsed.value, null, 2))
          set(result, out.node, hint(`共 ${parsed.value.length} 行 × ${parsed.columns} 列，以${NAMES[parsed.delimiter]}分隔。`))
        } else {
          const sep = delimiter.value === 'auto' ? ',' : delimiter.value
          out.set(jsonToCsv(source.value, { delimiter: sep }))
          set(result, out.node)
        }
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, direction.node, field('输入', source), h('div', { class: 'inline' }, field('分隔符', delimiter)), options, result),
      focus: source,
      fill(value) {
        source.value = value
        direction.set('toJson')
      }
    }
  }
}
