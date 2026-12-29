import { qrcode } from 'qrcode-generator'
import { copyButton, field, h, hint, segmented, set, textarea } from '../ui.js'

// UTF-8 bytes, so accents and emoji scan correctly.
qrcode.stringToBytes = (text) => Array.from(new TextEncoder().encode(text))

/** An SVG of `text` as a QR code, dark modules on white, with a 4-module quiet zone. */
export function qrSvg(text, level = 'M') {
  const code = qrcode(0, level)
  code.addData(text, 'Byte')
  code.make()
  const count = code.getModuleCount()
  const size = count + 8
  let path = ''
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) if (code.isDark(r, c)) path += `M${c + 4} ${r + 4}h1v1h-1z`
  }
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`,
    modules: count
  }
}

export default {
  id: 'qr',
  title: '二维码',
  group: '生成',
  icon: 'qr',
  color: '#a855f7',
  description: '为 URL 或文本生成二维码，方便在手机上打开',
  keywords: ['qr', 'qrcode', 'barcode', 'phone', 'mobile', 'scan', 'link', 'wifi', 'svg', '二维码'],
  create() {
    const source = textarea({ rows: 3, placeholder: 'http://192.168.1.20:5173 or any text' })
    const result = h('div', { class: 'result' })
    let svg = ''
    const level = segmented([['L', 'L 7%'], ['M', 'M 15%'], ['Q', 'Q 25%'], ['H', 'H 30%']], 'M', () => update(), '容错级别')
    function update() {
      const text = source.value
      if (!text) return set(result, hint('适合在手机上打开本地开发服务器：请用本机的局域网 IP，而不是 localhost。'))
      try {
        const qr = qrSvg(text, level.get())
        svg = qr.svg
        const image = h('img', { class: 'qr', alt: `${text.slice(0, 80)} 的二维码`, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` })
        set(result,
          h('div', { class: 'qr-frame' }, image),
          h('div', { class: 'bar' }, copyButton(() => svg, '复制 SVG', '复制 SVG')),
          hint(`${qr.modules}×${qr.modules} 个模块，${new TextEncoder().encode(text).length} 字节。容错级别越高越耐污损，但码图更密。`))
      } catch {
        set(result, hint('内容太长，无法生成二维码：L 级上限约 2,900 字节。'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本或 URL', source), h('div', { class: 'inline' }, field('容错级别', level.node)), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
