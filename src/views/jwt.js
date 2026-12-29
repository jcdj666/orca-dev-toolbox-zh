import { decodeJwt, signJwt, SIGNING_ALGS, verifyJwt } from '../tools/jwt.js'
import { localString, relative } from '../tools/time.js'
import { copyButton, errorText, field, h, hint, input, output, rows, segmented, set, textarea } from '../ui.js'

const SAMPLE_PAYLOAD = () => JSON.stringify({ sub: 'user_123', name: 'Ada', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }, null, 2)

export default {
  id: 'jwt',
  title: 'JWT 解码器',
  group: '检查',
  icon: 'key',
  color: '#f59e0b',
  description: '解码 JSON Web Token、校验 HMAC 签名或签发 token',
  keywords: ['token', 'bearer', 'auth', 'jws', 'claims', 'exp', 'verify', 'sign', 'hs256', 'secret', 'encode', '解码', '签名', '令牌'],
  create() {
    // Decode
    const token = textarea({ rows: 5, placeholder: '粘贴 JWT（eyJ…），可带可不带 “Bearer ”' })
    const secret = input({ placeholder: '可选：HS256/384/512 密钥' })
    const result = h('div', { class: 'result' })
    const header = output('头部')
    const payload = output('载荷')
    function decode() {
      if (!token.value.trim()) return set(result, hint('在本机解码；内容不会离开 Orca。'))
      try {
        const jwt = decodeJwt(token.value)
        header.set(JSON.stringify(jwt.header, null, 2))
        payload.set(JSON.stringify(jwt.payload, null, 2))
        const times = jwt.times.map((t) => [
          t.label,
          localString(t.date),
          t.status ? { text: t.status, kind: t.status === '有效' ? 'ok' : 'bad' } : { text: relative(t.date) }
        ])
        let check
        if (jwt.unsigned) check = hint('未签名的 token（alg 为 “none”）：任何人都能伪造。')
        else if (!secret.value) check = hint(`使用 ${jwt.header?.alg ?? '未知算法'} 签名。输入密钥以校验签名。`)
        else {
          const valid = verifyJwt(token.value, secret.value)
          check = valid === null
            ? hint(`${jwt.header.alg} 签名需要签发方的公钥；这里只能校验 HMAC（HS256、HS384、HS512）。`)
            : rows([['签名', jwt.header.alg, valid ? { text: '已验证', kind: 'ok' } : { text: '无效', kind: 'bad' }]])
        }
        set(result, times.length ? rows(times) : null, check, header.node, payload.node)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    token.addEventListener('input', decode)
    secret.addEventListener('input', decode)
    const decodePane = h('div', { class: 'stack' }, field('Token', token), field('密钥', secret), result)

    // Sign
    const claims = textarea({ rows: 7, placeholder: '{"sub": "user_123"}' })
    claims.value = SAMPLE_PAYLOAD()
    const signSecret = input({ placeholder: '共享密钥' })
    const alg = h('select', { 'aria-label': '算法', onchange: () => sign() }, SIGNING_ALGS.map((name) => h('option', { value: name }, name)))
    const signed = h('div', { class: 'result' })
    const tokenOut = h('pre', { class: 'out' })
    function sign() {
      if (!signSecret.value) return set(signed, hint('输入密钥以签名。仅用于测试密钥：拿到密钥的人都能签发 token。'))
      let value
      try {
        value = JSON.parse(claims.value)
      } catch (error) {
        return set(signed, errorText(`载荷不是合法 JSON：${error.message}`))
      }
      tokenOut.textContent = signJwt(value, signSecret.value, alg.value)
      set(signed, h('div', { class: 'block' }, h('div', { class: 'block-head' }, h('span', {}, 'Token'), copyButton(() => tokenOut.textContent)), tokenOut))
    }
    claims.addEventListener('input', sign)
    signSecret.addEventListener('input', sign)
    const signPane = h('div', { class: 'stack', hidden: true },
      field('载荷', claims),
      h('div', { class: 'inline' }, field('密钥', signSecret), field('算法', alg)),
      signed)

    const mode = segmented([['decode', '解码'], ['sign', '签名']], 'decode', (value) => {
      decodePane.hidden = value !== 'decode'
      signPane.hidden = value !== 'sign'
      ;(value === 'decode' ? token : claims).focus()
    }, '模式')
    decode()
    sign()
    return {
      node: h('div', {}, mode.node, decodePane, signPane),
      focus: token,
      fill(value) {
        mode.set('decode')
        token.value = value
        decode()
      }
    }
  }
}
