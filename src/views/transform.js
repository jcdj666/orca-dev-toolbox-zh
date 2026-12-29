import { transform, TRANSFORMS } from '../tools/transform.js'
import { errorText, field, h, hint, input, output, segmented, set, textarea } from '../ui.js'

const NOTES = {
  accents: '去除变音符号（含越南语 đ）：Tiếng Việt → Tieng Viet。',
  slug: '每行转为 URL slug：小写 ASCII 单词用连字符连接。',
  sqlIn: '数字保持原样；文本加引号，单引号双写。',
  jsonArray: '全数字列表转为数字。',
  table: '粘贴电子表格单元格（制表符分隔）或 CSV；首行为表头。',
  straight: '弯引号、prime 符号和 … 转为普通 ASCII，不换行空格转为普通空格。'
}

export default {
  id: 'transform',
  title: '文本转换',
  group: '文本',
  icon: 'wand',
  color: '#10b981',
  description: '去变音符号、生成 slug、行转 SQL IN 或 JSON、Markdown 表格',
  keywords: ['accents', 'diacritics', 'vietnamese', 'bo dau', 'slug', 'slugify', 'sql', 'in', 'list', 'join', 'split', 'quote', 'wrap', 'markdown', 'table', 'trim', 'whitespace', 'reverse', 'tabs', '转换'],
  create() {
    const source = textarea({ rows: 6, placeholder: '文本，或每行一项' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const prefix = input({ value: "'", 'aria-label': '每行前缀', class: 'mono' })
    const suffix = input({ value: "',", 'aria-label': '每行后缀', class: 'mono' })
    const separator = input({ value: ', ', 'aria-label': '分隔符', class: 'mono' })
    const wrapOptions = h('div', { class: 'inline', hidden: true }, field('前缀', prefix), field('后缀', suffix))
    const listOptions = h('div', { class: 'inline', hidden: true }, field('分隔符', separator))
    const note = hint('')
    const action = segmented(TRANSFORMS.map(([id, label]) => [id, label]), 'accents', () => update(), '转换方式')
    action.node.classList.add('chips-grid')
    function update() {
      const id = action.get()
      wrapOptions.hidden = id !== 'wrap'
      listOptions.hidden = id !== 'toList'
      note.textContent = NOTES[id] ?? ''
      if (!source.value) return set(result)
      try {
        out.set(transform(source.value, id, { prefix: prefix.value, suffix: suffix.value, separator: separator.value.replace(/\\t/g, '\t').replace(/\\n/g, '\n') }))
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    for (const control of [source, prefix, suffix, separator]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), action.node, wrapOptions, listOptions, note, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
