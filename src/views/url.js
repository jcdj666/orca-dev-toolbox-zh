import { parseUrl, urlDecode, urlEncode } from '../tools/codec.js'
import { checkbox, errorText, field, h, output, rows, segmented, set, textarea } from '../ui.js'

const PLACEHOLDERS = {
  parse: 'https://example.com/path?query=1#top',
  encode: '要编码的文本',
  decode: '已编码的文本，例如 a%20b%26c'
}

export default {
  id: 'url',
  title: 'URL',
  group: '编码',
  icon: 'link',
  color: '#0ea5e9',
  description: '将 URL 拆分为各部分与查询参数，或对文本进行百分号编码',
  keywords: ['uri', 'query', 'percent', 'encodeURIComponent', 'params', 'link', '编码', '解码'],
  create() {
    const source = textarea({ rows: 4, placeholder: PLACEHOLDERS.parse })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const whole = checkbox('完整 URL（保留 : / ? & =）', () => update())
    whole.node.hidden = true
    const mode = segmented([['parse', '解析'], ['encode', '编码'], ['decode', '解码']], 'parse', (value) => {
      source.placeholder = PLACEHOLDERS[value]
      whole.node.hidden = value !== 'encode'
      update()
    }, '模式')
    function update() {
      const text = source.value
      if (!text) return set(result)
      try {
        if (mode.get() === 'encode') {
          out.set(urlEncode(text, whole.get()))
          set(result, out.node)
        } else if (mode.get() === 'decode') {
          out.set(urlDecode(text))
          set(result, out.node)
        } else {
          const parts = parseUrl(text)
          if (!parts) return set(result, errorText('不是完整的 URL，请包含协议头，如 https://。'))
          const entries = [['协议', parts.protocol], ['用户名', parts.username], ['主机', parts.host], ['端口', parts.port], ['路径', parts.path], ['片段', parts.fragment]]
          set(result,
            rows(entries.filter(([, value]) => value)),
            parts.query.length ? h('div', { class: 'subhead' }, `查询参数（${parts.query.length} 个）`) : null,
            parts.query.length ? rows(parts.query) : null)
        }
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node, whole.node), field('输入', source), result),
      focus: source,
      fill(value) {
        source.value = value
        mode.set(/%[0-9a-f]{2}/i.test(value) && !/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? 'decode' : 'parse')
      }
    }
  }
}
