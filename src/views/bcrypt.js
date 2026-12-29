import { basicAuth, describeHash, hashPassword, htpasswdLine, MAX_BYTES, tooLong, verifyPassword } from '../tools/bcrypt.js'
import { errorText, field, h, hint, input, rows, segmented, set } from '../ui.js'

export default {
  id: 'bcrypt',
  title: 'bcrypt 与 Basic Auth',
  group: '生成',
  icon: 'shield',
  color: '#64748b',
  description: '生成或校验 bcrypt 密码；htpasswd 行与 Basic Auth 头',
  keywords: ['bcrypt', 'password', 'hash', 'verify', 'compare', 'htpasswd', 'nginx', 'apache', 'basic auth', 'authorization', 'header', 'seed', '密码', '校验'],
  create() {
    const user = input({ placeholder: '用户名（用于 htpasswd 与 Basic Auth）', value: 'admin' })
    const password = input({ type: 'text', placeholder: '密码' })
    const hash = input({ placeholder: '$2b$10$…', class: 'mono' })
    const cost = input({ type: 'number', min: 4, max: 15, value: 10, 'aria-label': '代价因子' })
    const result = h('div', { class: 'result' })
    let run = 0
    const hashFields = h('div', { class: 'stack' }, h('div', { class: 'inline' }, field('用户名', user), field('代价因子', cost)))
    const verifyFields = h('div', { class: 'stack', hidden: true }, field('哈希', hash))
    const mode = segmented([['hash', '生成哈希'], ['verify', '校验']], 'hash', (value) => {
      hashFields.hidden = value !== 'hash'
      verifyFields.hidden = value !== 'verify'
      update()
    }, '模式')
    async function update() {
      const id = ++run
      const pw = password.value
      if (!pw) return set(result, hint('哈希在本机计算。代价因子 10–12 适合大多数服务器；每加一档耗时翻倍。'))
      const warning = tooLong(pw) ? errorText(`bcrypt 只处理密码的前 ${MAX_BYTES} 字节，超出部分会被忽略。`) : null
      try {
        if (mode.get() === 'hash') {
          const rounds = Math.min(15, Math.max(4, Number(cost.value) || 10))
          set(result, hint(`以代价因子 ${rounds} 生成哈希…`))
          const started = performance.now()
          const value = await hashPassword(pw, rounds)
          if (id !== run) return
          const took = Math.round(performance.now() - started)
          set(result,
            rows([
              ['bcrypt', value],
              ['htpasswd', htpasswdLine(user.value || 'admin', value)],
              ['Basic auth', basicAuth(user.value || 'admin', pw)]
            ]),
            warning,
            hint(`耗时 ${took} 毫秒。每次使用新盐值，因此哈希每次都不同；任何一个都能通过校验。`))
        } else {
          if (!hash.value.trim()) return set(result, hint('粘贴 bcrypt 哈希以校验密码。'))
          const ok = await verifyPassword(pw, hash.value)
          if (id !== run) return
          const info = describeHash(hash.value)
          set(result,
            rows([
              ['结果', ok ? '匹配' : '不匹配', ok ? { text: '匹配', kind: 'ok' } : { text: '不匹配', kind: 'bad' }],
              ['代价因子', String(info.cost)],
              ['版本', `$${info.version}$`]
            ]),
            warning)
        }
      } catch (error) {
        if (id === run) set(result, errorText(error.message))
      }
    }
    for (const control of [user, password, hash, cost]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, mode.node, field('密码', password), hashFields, verifyFields, result),
      focus: password,
      fill(value) {
        hash.value = value.trim()
        mode.set('verify')
      }
    }
  }
}
