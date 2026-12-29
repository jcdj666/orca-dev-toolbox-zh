import { ENV_TARGETS, looksSecret, readEnv, writeEnv } from '../tools/env.js'
import { errorText, field, h, hint, input, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'env',
  title: '环境变量',
  group: '转换',
  icon: 'sliders',
  color: '#eab308',
  description: '.env 与 JSON、Kubernetes Secret / ConfigMap、docker -e 互转',
  keywords: ['env', 'dotenv', '.env', 'environment', 'variables', 'kubernetes', 'k8s', 'secret', 'configmap', 'docker', 'export', 'config', '环境变量'],
  create() {
    const source = textarea({ rows: 7, placeholder: 'DATABASE_URL=postgres://localhost/app\nAPI_KEY="abc 123"\n# 注释会被跳过' })
    const name = input({ value: 'app-env', 'aria-label': '资源名称', class: 'mono' })
    const result = h('div', { class: 'result' })
    const out = output('输出')
    const target = segmented(ENV_TARGETS, 'json', () => update(), '输出格式')
    target.node.classList.add('chips-grid')
    const nameField = field('metadata.name', name)
    function update() {
      const kind = target.get()
      nameField.hidden = kind !== 'secret' && kind !== 'configmap'
      if (!source.value.trim()) return set(result, hint('粘贴 .env 文件、JSON 对象、Kubernetes Secret / ConfigMap 或 docker -e 参数。'))
      try {
        const { pairs, from, name: readName } = readEnv(source.value)
        if (readName && name.value === 'app-env') name.value = readName
        out.node.querySelector('.block-head span').textContent = ENV_TARGETS.find(([k]) => k === kind)[1]
        out.set(writeEnv(pairs, kind, { name: name.value.trim() || 'app-env' }))
        const secrets = pairs.filter(([k]) => looksSecret(k)).map(([k]) => k)
        set(result,
          out.node,
          hint(`从 ${from} 读取到 ${pairs.length} 个变量。`),
          kind === 'secret' ? hint('Secret 数据只做 Base64 编码，并未加密。真实值不要提交到 git。') : null,
          secrets.length && kind !== 'secret' ? hint(`疑似密钥：${secrets.join(', ')}。`) : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    name.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), field('输出', target.node), nameField, result),
      focus: source,
      fill(value) {
        source.value = value
        target.set(/^\s*(apiVersion|kind|\{)/m.test(value) ? 'dotenv' : 'json')
      }
    }
  }
}
