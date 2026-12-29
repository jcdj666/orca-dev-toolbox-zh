import { ESCAPERS } from '../tools/escape.js'
import { errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

const NOTES = {
  html: { escape: '转义 HTML 文本与属性中的 & < > " 和 \'。', unescape: '识别命名引用（&hellip;）与数字引用（&#8230; &#x2026;）。' },
  json: { escape: 'JSON 或 JavaScript 字符串字面量的内部内容。', unescape: '两端的引号可有可无。' },
  unicode: { escape: '将非 ASCII 字符转为 \\uXXXX，即 JSON、JavaScript 和 Java 读取的格式。', unescape: '识别 \\uXXXX、\\u{1F600}、\\xXX 与 U+XXXX。' }
}

export default {
  id: 'escape',
  title: '转义',
  group: '编码',
  icon: 'code',
  color: '#f97316',
  description: 'HTML 实体、JSON 字符串与 Unicode 转义，双向互转',
  keywords: ['unescape', 'html', 'entities', 'entity', 'json', 'string', 'stringify', 'unicode', 'quote', 'backslash', '\\u', '转义', '反转义'],
  create() {
    const source = textarea({ rows: 5, placeholder: '要转义的文本' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const note = hint('')
    const kind = segmented(Object.entries(ESCAPERS).map(([id, { label }]) => [id, label]), 'html', () => update(), '格式')
    const direction = segmented([['escape', '转义'], ['unescape', '反转义']], 'escape', (value) => {
      source.placeholder = value === 'escape' ? '要转义的文本' : '要还原的转义文本'
      update()
    }, '方向')
    function update() {
      note.textContent = NOTES[kind.get()][direction.get()]
      if (!source.value) return set(result)
      try {
        out.set(ESCAPERS[kind.get()][direction.get()](source.value))
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, kind.node, direction.node), field('输入', source), note, result),
      focus: source,
      fill(value) {
        source.value = value
        kind.set(/&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(value) ? 'html' : 'unicode')
        direction.set('unescape')
      }
    }
  }
}
