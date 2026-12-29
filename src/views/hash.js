import { bytesToBase64, utf8 } from '../tools/codec.js'
import { DIGESTS, hex, hmac } from '../tools/hash.js'
import { field, h, hint, input, rows, segmented, set, textarea } from '../ui.js'

export default {
  id: 'hash',
  title: '哈希与 HMAC',
  group: '生成',
  icon: 'hash',
  color: '#84cc16',
  description: 'MD5、SHA-1、SHA-256、SHA-512 及带密钥的 HMAC',
  keywords: ['md5', 'sha', 'sha1', 'sha256', 'sha512', 'digest', 'checksum', 'hmac', 'signature', 'webhook', '哈希'],
  create() {
    const source = textarea({ rows: 4, placeholder: '要哈希的文本（UTF-8）' })
    const key = input({ placeholder: '可选：HMAC 密钥' })
    const result = h('div', { class: 'result' })
    const encoding = segmented([['hex', 'Hex'], ['base64', 'Base64']], 'hex', () => update(), '输出编码')
    function update() {
      const message = utf8(source.value)
      const secret = key.value ? utf8(key.value) : null
      const encode = encoding.get() === 'hex' ? hex : (bytes) => bytesToBase64(bytes)
      set(result,
        rows(Object.keys(DIGESTS).map((name) => [
          secret ? `HMAC-${name}` : name,
          encode(secret ? hmac(name, secret, message) : DIGESTS[name].digest(message))
        ])),
        hint(secret
          ? '用密钥对文本做 HMAC，GitHub、Stripe 和 Slack 就是这样签名 webhook 载荷的。'
          : 'MD5 和 SHA-1 适合校验和，不适合安全场景。'))
    }
    source.addEventListener('input', update)
    key.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), field('HMAC 密钥', key), encoding.node, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
