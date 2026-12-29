import { base64ToBytes, bytesToBase64, bytesToText, utf8 } from './codec.js'
import { hmac } from './hash.js'

const TIME_CLAIMS = { exp: '过期时间', iat: '签发时间', nbf: '生效时间', auth_time: '认证时间' }

function part(segment, name) {
  let text
  try {
    text = bytesToText(base64ToBytes(segment))
  } catch {
    text = null
  }
  if (text === null) throw new Error(`${name} 不是 Base64URL 编码的文本。`)
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`${name} 不是 JSON。`)
  }
}

/**
 * Decodes a JWS compact token without verifying its signature. Returns the header, the payload, and
 * the time claims as dates with their status at `now`.
 */
export function decodeJwt(input, now = Date.now()) {
  const token = input.trim().replace(/^Bearer\s+/i, '')
  const segments = token.split('.')
  if (segments.length === 5) throw new Error('这是加密 token（JWE）；不持有密钥只能读取签名 token（JWS）。')
  if (segments.length !== 3) throw new Error('JWT 由点号分隔的三部分组成：header.payload.signature。')
  const header = part(segments[0], 'header')
  const payload = part(segments[1], 'payload')
  const times = []
  if (payload && typeof payload === 'object') {
    for (const [claim, label] of Object.entries(TIME_CLAIMS)) {
      const value = payload[claim]
      if (typeof value !== 'number' || !Number.isFinite(value)) continue
      const date = new Date(value * 1000)
      let status = null
      if (claim === 'exp') status = date.getTime() <= now ? '已过期' : '有效'
      if (claim === 'nbf' && date.getTime() > now) status = '尚未生效'
      times.push({ claim, label, value, date, status })
    }
  }
  return { header, payload, signature: segments[2], times, unsigned: header?.alg === 'none' || segments[2] === '' }
}

const HMAC_ALGS = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' }
export const SIGNING_ALGS = Object.keys(HMAC_ALGS)

function signature(alg, secret, signingInput) {
  return bytesToBase64(hmac(HMAC_ALGS[alg], utf8(secret), utf8(signingInput)), true)
}

/**
 * Checks an HS256/384/512 signature with the shared secret: true, false, or null when the token
 * uses another algorithm (RS, ES and PS need a public key).
 */
export function verifyJwt(input, secret) {
  const token = input.trim().replace(/^Bearer\s+/i, '')
  const [head, body, sig] = token.split('.')
  const { header } = decodeJwt(token)
  if (!HMAC_ALGS[header?.alg]) return null
  return signature(header.alg, secret, `${head}.${body}`) === sig
}

/** Signs a payload object with an HMAC algorithm and returns the compact token. */
export function signJwt(payload, secret, alg = 'HS256', extraHeader = {}) {
  if (!HMAC_ALGS[alg]) throw new Error(`签名仅支持 ${SIGNING_ALGS.join('、')}。`)
  const header = { alg, typ: 'JWT', ...extraHeader }
  const encode = (value) => bytesToBase64(utf8(JSON.stringify(value)), true)
  const signingInput = `${encode(header)}.${encode(payload)}`
  return `${signingInput}.${signature(alg, secret, signingInput)}`
}
