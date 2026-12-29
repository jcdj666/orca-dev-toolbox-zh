import { base64Overhead, formatBytes, parseDataUri, snippets } from '../tools/image.js'
import { copyButton, errorText, h, hint, set, textarea } from '../ui.js'

const MAX_BYTES = 10 * 1024 * 1024
const PREVIEW_CHARS = 160

function snippetRows(dataUri, details) {
  return h('div', { class: 'rows' }, snippets(dataUri, details).map(([label, value]) =>
    h('div', { class: 'row' },
      h('span', { class: 'row-label' }, label),
      h('span', { class: 'row-value clip' }, value.length > PREVIEW_CHARS ? `${value.slice(0, PREVIEW_CHARS)}…` : value),
      copyButton(() => value, `复制 ${label}`))))
}

export default {
  id: 'image',
  title: '图片转 Base64',
  group: '编码',
  icon: 'image',
  color: '#ec4899',
  description: '拖入、选择或粘贴图片，生成 data URI、CSS 或 <img>',
  keywords: ['image', 'base64', 'data uri', 'data url', 'png', 'jpg', 'jpeg', 'svg', 'webp', 'gif', 'icon', 'inline', 'favicon', 'css', '图片'],
  create() {
    const picker = h('input', { type: 'file', accept: 'image/*', class: 'file', 'aria-label': '选择图片' })
    const zone = h('label', { class: 'dropzone', tabindex: '0' },
      picker,
      h('strong', {}, '将图片拖到这里'),
      h('span', {}, '或点击选择，或用 ⌘V 粘贴'))
    const back = textarea({ rows: 3, placeholder: '或粘贴 data URI（data:image/png;base64,…）进行预览' })
    const result = h('div', { class: 'result' })

    function show(dataUri, { name, size, type }) {
      const image = h('img', { class: 'preview', alt: name })
      image.addEventListener('load', () => {
        const details = { name: name.replace(/\.[^.]+$/, ''), width: image.naturalWidth, height: image.naturalHeight }
        set(result,
          h('div', { class: 'preview-frame' }, image),
          hint(`${name} · ${type} · ${image.naturalWidth}×${image.naturalHeight} · ${formatBytes(size)} → Base64 后 ${formatBytes(base64Overhead(size))}`),
          snippetRows(dataUri, details),
          size > 20 * 1024 ? hint('超过约 20 KB 的内联图片改用文件加载通常更快：Base64 会让体积增加约三分之一，且图片无法单独缓存。') : null)
      })
      image.addEventListener('error', () => set(result, errorText('无法将其解码为图片。')))
      image.src = dataUri
      set(result, image)
    }

    function readFile(file) {
      if (!file) return
      if (!file.type.startsWith('image/')) return set(result, errorText(`${file.name} 不是图片。`))
      if (file.size > MAX_BYTES) return set(result, errorText(`${file.name} 为 ${formatBytes(file.size)}；此处上限为 10 MB。`))
      const reader = new FileReader()
      reader.onload = () => show(reader.result, { name: file.name, size: file.size, type: file.type })
      reader.onerror = () => set(result, errorText('文件读取失败。'))
      reader.readAsDataURL(file)
    }

    picker.addEventListener('change', () => readFile(picker.files?.[0]))
    zone.addEventListener('dragover', (event) => {
      event.preventDefault()
      zone.classList.add('over')
    })
    zone.addEventListener('dragleave', () => zone.classList.remove('over'))
    zone.addEventListener('drop', (event) => {
      event.preventDefault()
      zone.classList.remove('over')
      readFile(event.dataTransfer?.files?.[0])
    })
    const node = h('div', {}, zone, back, result)
    node.addEventListener('paste', (event) => {
      const file = [...(event.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      if (file) {
        event.preventDefault()
        readFile(file)
      }
    })
    back.addEventListener('input', () => {
      const parsed = parseDataUri(back.value)
      if (!back.value.trim()) return set(result)
      if (!parsed) return set(result, errorText('不是 data URI：应以 data:image/…;base64, 开头'))
      show(back.value.trim(), { name: 'image', size: parsed.bytes, type: parsed.mime })
    })
    set(result, hint('全部内容保留在本机：图片在面板内读取，不会上传。'))
    return {
      node,
      focus: zone,
      fill(value) {
        back.value = value
        back.dispatchEvent(new Event('input'))
      }
    }
  }
}
