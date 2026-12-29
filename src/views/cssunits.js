import { lengthRows, parseLength, pxToRemInCss, toPx } from '../tools/cssunits.js'
import { errorText, field, h, hint, input, output, rows, set, textarea } from '../ui.js'

export default {
  id: 'cssunits',
  title: 'px ↔ rem',
  group: '转换',
  icon: 'ruler',
  color: '#0ea5e9',
  description: 'px、rem、em、pt、vw 与 Tailwind 步进互转；样式表 px 转 rem',
  keywords: ['px', 'rem', 'em', 'pt', 'vw', 'vh', 'css', 'units', 'font size', 'tailwind', 'spacing', 'convert', '转换'],
  create() {
    const value = input({ placeholder: '24px, 1.5rem, 12pt, 50vw', class: 'mono', value: '24px' })
    const root = input({ type: 'number', value: 16, min: 1, 'aria-label': '根字体大小' })
    const width = input({ type: 'number', value: 1440, min: 1, 'aria-label': '视口宽度' })
    const css = textarea({ rows: 5, placeholder: '.card { padding: 24px 16px; font-size: 14px; border: 1px solid; }' })
    const result = h('div', { class: 'result' })
    const cssResult = h('div', { class: 'result' })
    const out = output('rem 结果')
    function update() {
      const base = Number(root.value) || 16
      try {
        const length = parseLength(value.value)
        set(result, length ? rows(lengthRows(toPx(length, { root: base, width: Number(width.value) || 1440 }), { root: base, width: Number(width.value) || 1440 })) : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
      if (!css.value.trim()) return set(cssResult)
      const converted = pxToRemInCss(css.value, base)
      out.set(converted.css)
      set(cssResult, out.node, hint(`已转换 ${converted.count} 处长度；0 和 1px（细边框）保持原样。`))
    }
    for (const control of [value, root, width, css]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {},
        field('长度', value),
        h('div', { class: 'inline' }, field('根字体大小 (px)', root), field('视口宽度 (px)', width)),
        result,
        field('或转换样式表，px → rem', css),
        cssResult),
      focus: value,
      fill(text) {
        value.value = text
        update()
      }
    }
  }
}
