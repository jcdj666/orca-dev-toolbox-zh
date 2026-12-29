import { durationRows, parseDuration, parseSize, sizeRows } from '../tools/units.js'
import { errorText, field, h, hint, input, rows, segmented, set } from '../ui.js'

const PLACEHOLDERS = { size: '1.5 GB, 512 MiB, 2g or 1048576', duration: '1h30m, 90s, 250ms, 01:30:00 or PT1H30M' }

export default {
  id: 'units',
  title: '大小与时长',
  group: '转换',
  icon: 'ruler',
  color: '#eab308',
  description: '字节 ↔ KB、MiB、GB；时长 ↔ 毫秒、秒、1h 30m、ISO 8601',
  keywords: ['bytes', 'kb', 'mb', 'gb', 'kib', 'mib', 'gib', 'size', 'storage', 'memory', 'duration', 'time', 'ms', 'seconds', 'minutes', 'timeout', 'iso 8601', 'units', '大小', '时长'],
  create() {
    const source = input({ class: 'mono' })
    const result = h('div', { class: 'result' })
    const unit = segmented([['ms', '毫秒'], ['s', '秒']], 'ms', () => update(), '纯数字按')
    const unitField = h('div', { class: 'inline', hidden: true }, field('纯数字按', unit.node))
    const mode = segmented([['size', '数据大小'], ['duration', '时长']], 'size', (value) => {
      source.placeholder = PLACEHOLDERS[value]
      unitField.hidden = value !== 'duration'
      update()
    }, '类型')
    source.placeholder = PLACEHOLDERS.size
    function update() {
      try {
        if (mode.get() === 'size') {
          const bytes = parseSize(source.value)
          if (bytes === null) return set(result, hint('KB、MB、GB 是 1000 的幂；KiB、MiB、GiB 是 1024 的幂。单独的 k、m、g（如 -Xmx2g 或 Docker 的 --memory）按二进制计算。'))
          set(result, rows(sizeRows(bytes)))
        } else {
          const ms = parseDuration(source.value, unit.get())
          if (ms === null) return set(result, hint('支持 Go / Prometheus 风格（1h30m）、钟表时间（01:30:00）和 ISO 8601（PT1H30M）。'))
          set(result, rows(durationRows(ms)))
        }
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, mode.node, field('数值', source), unitField, result),
      focus: source,
      fill(value) {
        source.value = value
        mode.set(/^\s*(\d+(\.\d+)?\s*(b|bytes?|[kmgtp]i?b|[kmgt])\s*)$/i.test(value) ? 'size' : 'duration')
      }
    }
  }
}
