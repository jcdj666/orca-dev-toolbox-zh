import { convert, guessFormat, TOML_TARGETS } from '../tools/toml.js'
import { errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

const NAMES = { json: 'JSON', yaml: 'YAML', toml: 'TOML' }

export default {
  id: 'toml',
  title: 'TOML ↔ JSON / YAML',
  group: '转换',
  icon: 'cog',
  color: '#9333ea',
  description: 'Cargo.toml、pyproject.toml 等 TOML 与 JSON / YAML 互转',
  keywords: ['toml', 'cargo', 'rust', 'pyproject', 'python', 'poetry', 'hugo', 'netlify', 'config', 'json', 'yaml', 'convert', 'ini', '转换'],
  create() {
    const source = textarea({ rows: 8, placeholder: '[package]\nname = "app"\nversion = "0.1.0"\n\n[dependencies]\nserde = { version = "1", features = ["derive"] }' })
    const target = segmented(TOML_TARGETS, 'json', () => update(), '转换为')
    const out = output('JSON')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('粘贴 TOML、JSON 或 YAML：会自动识别输入格式。TOML 没有 null，也没有顶层数组，因此不能转换为 TOML。'))
      const from = guessFormat(source.value)
      let to = target.get()
      if (to === from) to = from === 'toml' ? 'json' : 'toml'
      try {
        out.node.querySelector('.block-head span').textContent = `${NAMES[from]} → ${NAMES[to]}`
        out.set(convert(source.value, from, to))
        set(result, out.node, target.get() === from ? hint(`输入本身就是 ${NAMES[from]}；已按 ${NAMES[to]} 显示。`) : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), field('转换为', target.node), result),
      focus: source,
      fill(value) {
        source.value = value
        target.set(guessFormat(value) === 'toml' ? 'json' : 'toml')
      }
    }
  }
}
