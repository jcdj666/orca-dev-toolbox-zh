import { htmlToJsx } from '../tools/jsx.js'
import { checkbox, field, h, hint, input, output, set, textarea } from '../ui.js'

export default {
  id: 'jsx',
  title: 'HTML 转 JSX',
  group: '转换',
  icon: 'atom',
  color: '#06b6d4',
  description: 'HTML 或 SVG 转 React JSX：className、style 对象、自闭合标签',
  keywords: ['jsx', 'react', 'html', 'svg', 'tsx', 'component', 'classname', 'icon', 'convert', 'next', '转换'],
  create() {
    const source = textarea({ rows: 8, placeholder: '<div class="card" style="padding: 8px">\n  <img src="a.png">\n</div>' })
    const wrap = checkbox('包装为组件', () => update())
    const name = input({ value: 'Component', 'aria-label': '组件名称' })
    const nameField = h('div', { class: 'inline', hidden: true }, field('组件名称', name))
    const result = h('div', { class: 'result' })
    const out = output('JSX')
    function update() {
      nameField.hidden = !wrap.get()
      if (!source.value.trim()) return set(result, hint('可转换属性名（class、for、tabindex、stroke-width…）、内联样式、自闭合标签、注释、事件处理器及文本中的花括号。'))
      const component = wrap.get() ? (name.value.trim() || 'Component').replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/[^\w$]/g, '') : null
      out.set(htmlToJsx(source.value, { component }))
      set(result, out.node)
    }
    source.addEventListener('input', update)
    name.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('HTML 或 SVG', source), wrap.node, nameField, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
