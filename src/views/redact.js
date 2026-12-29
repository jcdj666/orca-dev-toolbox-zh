import { redact } from '../tools/redact.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

const REDACT_KIND_ZH = {
  'private-key': '私钥', jwt: 'JWT', 'anthropic-key': 'Anthropic 密钥', 'openai-key': 'OpenAI 密钥',
  'github-token': 'GitHub token', 'gitlab-token': 'GitLab token', 'aws-access-key': 'AWS 访问密钥',
  'google-api-key': 'Google API 密钥', 'slack-token': 'Slack token', 'stripe-key': 'Stripe 密钥',
  'npm-token': 'npm token', 'sendgrid-key': 'SendGrid 密钥', 'twilio-key': 'Twilio 密钥',
  password: 'URL 中的密码', auth: 'Authorization 头', cookie: 'Cookie', secret: '密钥',
  email: '邮箱', ip: 'IP 地址'
}

export default {
  id: 'redact',
  title: '密钥脱敏',
  group: '文本',
  icon: 'eyeoff',
  color: '#e11d48',
  description: '分享日志前，遮蔽其中的 token、密钥和密码',
  keywords: ['redact', 'mask', 'secret', 'secrets', 'token', 'api key', 'password', 'credentials', 'sanitize', 'scrub', 'log', 'share', 'issue', 'obfuscate', 'pii', 'leak', '脱敏', '日志'],
  create() {
    const source = textarea({ rows: 8, placeholder: 'DATABASE_URL=postgres://app:hunter2@db:5432/prod\ncurl -H "Authorization: Bearer abc123…" …' })
    const emails = checkbox('邮箱', () => update())
    const ips = checkbox('IP 地址', () => update())
    const keep = checkbox('保留最后 4 位', () => update())
    const out = output('脱敏结果')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('遮蔽 API 密钥与 token（GitHub、OpenAI、Anthropic、AWS、Stripe、Slack…）、JWT、私钥、URL 中的密码、Authorization 与 Cookie 头，以及名为 password、secret、token 等的字段值。同一密钥每次都会替换为相同的标签。'))
      const { text, found, total } = redact(source.value, { emails: emails.get(), ips: ips.get(), keep: keep.get() ? 4 : 0 })
      out.set(text)
      set(result, out.node,
        total
          ? hint(`已遮蔽 ${total} 处：${found.map(({ kind, count }) => `${count} ${REDACT_KIND_ZH[kind] ?? kind}`).join('、')}。分享前请人工检查：不常见的密钥可能漏掉。`)
          : hint('没有发现疑似密钥。分享前也请人工过目。'))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), h('div', { class: 'bar' }, emails.node, ips.node, keep.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
