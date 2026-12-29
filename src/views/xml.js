import { describeXml, formatXml, minifyXml } from '../tools/xml.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'xml',
  title: 'XML 格式化',
  group: '格式化',
  icon: 'brackets',
  color: '#f97316',
  description: '美化、压缩与检查 XML、SVG 和 plist',
  keywords: ['xml', 'svg', 'plist', 'pom', 'maven', 'android', 'rss', 'soap', 'format', 'prettify', 'beautify', 'minify', 'validate', '格式化'],
  create() {
    const source = textarea({ rows: 8, placeholder: '<config><item id="1">value</item></config>' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const comments = checkbox('保留注释', () => update(), true)
    const style = segmented([['2', '2 空格'], ['4', '4 空格'], ['tab', 'Tab'], ['min', '压缩']], '2', (value) => {
      comments.node.hidden = value !== 'min'
      update()
    }, '缩进')
    comments.node.hidden = true
    function update() {
      if (!source.value.trim()) return set(result, hint('检查标签嵌套与闭合；不做 schema 校验。'))
      try {
        const value = style.get()
        out.set(value === 'min' ? minifyXml(source.value, { comments: comments.get() }) : formatXml(source.value, { indent: value === 'tab' ? '\t' : Number(value) }))
        const { root, elements } = describeXml(source.value)
        set(result, hint(`格式良好 · 根元素 <${root ?? '—'}> · 共 ${elements} 个元素`), out.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('XML', source), h('div', { class: 'bar' }, style.node, comments.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
