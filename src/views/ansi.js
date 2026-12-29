import { stripAnsi } from '../tools/ansi.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

export default {
  id: 'ansi',
  title: '清理终端输出',
  group: '格式化',
  icon: 'eraser',
  color: '#475569',
  description: '去除终端输出与 CI 日志中的颜色和光标代码',
  keywords: ['ansi', 'escape', 'color', 'colour', 'terminal', 'console', 'log', 'strip', 'clean', 'tty', 'x1b', '033', 'ci', 'output', '日志'],
  create() {
    const source = textarea({ rows: 8, placeholder: '\\x1b[32m✓\\x1b[0m 12 passed\n\\x1b[31m✗\\x1b[0m 1 failed' })
    const trim = checkbox('去除行尾空白', () => update(), true)
    const squeeze = checkbox('折叠空行', () => update())
    const out = output('纯文本')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value) return set(result, hint('粘贴终端、CI 日志或 agent 会话的输出。以文本形式写出的转义符（\\x1b[、\\033[、\\e[、^[[）也会被移除。'))
      const clean = stripAnsi(source.value, { trim: trim.get(), squeeze: squeeze.get() })
      out.set(clean.text)
      set(result, out.node, hint(clean.removed ? `已移除 ${clean.removed} 个转义码。` : '未发现转义码。'))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('终端输出', source), h('div', { class: 'bar' }, trim.node, squeeze.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
