import { convertCurl, CURL_TARGETS } from '../tools/curl.js'
import { errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'curl',
  title: 'cURL 转代码',
  group: '转换',
  icon: 'terminal',
  color: '#64748b',
  description: 'curl 命令转 fetch、Python requests 或 HTTPie',
  keywords: ['curl', 'fetch', 'http', 'request', 'python', 'requests', 'httpie', 'api', 'convert', 'javascript', '转换'],
  create() {
    const source = textarea({ rows: 6, placeholder: "curl -X POST https://api.example.com/items \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"name\": \"pen\"}'" })
    const result = h('div', { class: 'result' })
    const out = output('代码')
    const target = segmented(CURL_TARGETS.map(([id, label]) => [id, label.replace('JavaScript ', '').replace('Python requests', 'Python')]), 'fetch', () => update(), '语言')
    function update() {
      if (!source.value.trim()) return set(result, hint('从浏览器 Network 面板中 Copy as cURL 后粘贴到这里。支持引号、续行符以及 -H、-d、--json、-u、-F。'))
      try {
        const { code, request } = convertCurl(source.value, target.get())
        out.set(code)
        set(result, out.node, request.ignored.length ? hint(`未转换：${request.ignored.join(', ')}。`) : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, target.node, field('curl 命令', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
