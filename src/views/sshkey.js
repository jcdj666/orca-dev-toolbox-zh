import { parseSshKeys } from '../tools/sshkey.js'
import { errorText, field, h, hint, rows, set, textarea } from '../ui.js'

export default {
  id: 'sshkey',
  title: 'SSH 密钥',
  group: '检查',
  icon: 'fingerprint',
  color: '#64748b',
  description: 'SSH 公钥的类型、长度与指纹',
  keywords: ['ssh', 'key', 'public key', 'pub', 'fingerprint', 'authorized_keys', 'ed25519', 'rsa', 'ecdsa', 'github', 'deploy key', '公钥', '指纹'],
  create() {
    const source = textarea({ rows: 5, placeholder: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA… you@laptop\n\n粘贴整个 authorized_keys 文件也可以。' })
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('将 SHA256 指纹与 GitHub 或 ssh 显示的进行比对。只粘贴公钥（.pub）。'))
      try {
        const { keys, errors } = parseSshKeys(source.value)
        set(result,
          keys.map((key, i) => h('div', { class: 'stack' },
            keys.length > 1 ? h('p', { class: 'subhead' }, `密钥 ${i + 1}${key.comment ? ` · ${key.comment}` : ''}`) : null,
            rows([
              ['类型', key.label, key.weak ? { text: '过弱', kind: 'bad' } : null],
              key.bits ? ['长度', `${key.bits} 位`] : null,
              ['SHA256', key.sha256],
              ['MD5', key.md5],
              key.comment ? ['注释', key.comment] : null,
              key.options ? ['选项', key.options] : null
            ].filter(Boolean)))),
          errors.map((message) => errorText(message)),
          keys.some((key) => key.weak) ? hint('低于 2048 位的 RSA 密钥和 DSA 密钥已被当前 OpenSSH 拒绝。建议使用 Ed25519。') : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('公钥', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
