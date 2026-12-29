import { decodePem } from '../tools/cert.js'
import { localString } from '../tools/time.js'
import { errorText, field, h, hint, rows, set, textarea } from '../ui.js'

const STATUS = { '有效': 'ok', '即将过期': '', '已过期': 'bad', '尚未生效': 'bad' }

function certRows(c) {
  if (c.type === 'request') {
    return rows([
      ['类型', '证书签名请求（CSR）'],
      ['主体', c.subject.text],
      c.san.length ? ['SAN 名称', c.san.join('\n')] : null,
      ['密钥', c.key.label],
      ['签名', c.signature]
    ].filter(Boolean))
  }
  const days = c.daysLeft >= 0 ? `还剩 ${c.daysLeft} 天过期` : `${-c.daysLeft} 天前已过期`
  return rows([
    ['通用名称（CN）', c.subject.cn ?? '—', c.selfSigned ? { text: '自签名' } : c.ca ? { text: 'CA' } : null],
    c.san.length ? ['SAN 名称', c.san.join('\n')] : null,
    ['过期时间', localString(c.notAfter), { text: `${c.status} · ${days}`, kind: STATUS[c.status] }],
    ['生效时间', localString(c.notBefore)],
    ['颁发者', c.issuer.text],
    ['主体', c.subject.text],
    ['密钥', c.key.label],
    ['签名', c.signature],
    c.keyUsage.length ? ['密钥用途', c.keyUsage.join(', ')] : null,
    c.extKeyUsage.length ? ['扩展用途', c.extKeyUsage.join(', ')] : null,
    ['序列号', c.serial],
    ['SHA-256', c.sha256],
    ['SHA-1', c.sha1]
  ].filter(Boolean))
}

export default {
  id: 'cert',
  title: '证书解码器',
  group: '检查',
  icon: 'badge',
  color: '#22c55e',
  description: '查看 PEM 证书或 CSR 的有效期、名称、颁发者与指纹',
  keywords: ['ssl', 'tls', 'x509', 'x.509', 'pem', 'certificate', 'cert', 'csr', 'expiry', 'expire', 'san', 'fingerprint', 'https', 'letsencrypt', 'chain', '证书', '过期', '指纹'],
  create() {
    const source = textarea({ rows: 6, placeholder: '-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----' })
    const result = h('div', { class: 'result' })
    function update() {
      try {
        const certs = decodePem(source.value)
        if (!certs) return set(result, hint('粘贴单个证书、完整证书链（fullchain.pem）或 CSR。获取服务器证书：openssl s_client -connect host:443 -showcerts'))
        set(result, certs.map((c, i) => h('div', { class: 'stack' },
          certs.length > 1 ? h('div', { class: 'subhead' }, i === 0 ? '证书 1 · 叶证书' : `证书 ${i + 1}${c.ca ? ' · CA' : ''}`) : null,
          certRows(c))))
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('PEM', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
