import { countText } from '../tools/text.js'
import { field, h, hint, rows, set, textarea } from '../ui.js'

const format = (n) => n.toLocaleString('en-US')

export default {
  id: 'stats',
  title: '文本统计',
  group: '文本',
  icon: 'gauge',
  color: '#f97316',
  description: '字符、词、行、字节数与 token 估算',
  keywords: ['count', 'length', 'characters', 'chars', 'words', 'lines', 'bytes', 'size', 'tokens', 'llm', '统计'],
  create() {
    const source = textarea({ rows: 7, placeholder: '粘贴要统计的文本' })
    const result = h('div', { class: 'result' })
    function update() {
      const c = countText(source.value)
      const minutes = c.readingMinutes < 1 ? '不足 1 分钟' : `${Math.round(c.readingMinutes)} 分钟`
      set(result,
        rows([
          ['字符数', format(c.characters)],
          ['词数', format(c.words)],
          ['行数', format(c.lines)],
          ['段落数', format(c.paragraphs)],
          ['字节数（UTF-8）', format(c.bytes)],
          ['UTF-16 单元', format(c.codeUnits), c.codeUnits !== c.characters ? { text: 'JS .length' } : null],
          ['Token 数', `≈ ${format(c.tokens)}`, { text: '估算' }]
        ]),
        hint(`字符数按所见即所得计算，👋🏽 算一个。token 数为估算值；「Token 计数」工具可查看其占上下文窗口的比例。阅读时间：${minutes}。`))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
