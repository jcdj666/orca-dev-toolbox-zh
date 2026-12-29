import { parseTime, timeRows, timeZones, zoneString } from '../tools/time.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'time',
  title: '时间戳',
  group: '检查',
  icon: 'clock',
  color: '#3b82f6',
  description: 'Unix 时间戳 ↔ 本地、UTC 与 ISO 日期',
  keywords: ['unix', 'epoch', 'date', 'iso', 'utc', 'timezone', 'time zone', 'milliseconds', 'convert', '时间', '时间戳'],
  create() {
    const source = input({ placeholder: 'Unix 时间（秒、毫秒、微秒）或日期' })
    const result = h('div', { class: 'result' })
    const zones = timeZones()
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const zone = h('select', { 'aria-label': '同时以此时区显示', onchange: () => update() },
      zones.map((name) => h('option', { value: name }, name.replace(/_/g, ' '))))
    zone.value = localZone === 'America/New_York' ? 'Europe/London' : 'America/New_York'
    const now = h('button', { type: 'button', class: 'secondary', onclick: () => fill(String(Math.floor(Date.now() / 1000))) }, '当前时间')
    const UNIT_ZH = { seconds: '秒', milliseconds: '毫秒', microseconds: '微秒', nanoseconds: '纳秒' }
    function update() {
      try {
        const parsed = parseTime(source.value)
        if (!parsed) return set(result, hint('秒、毫秒、微秒和纳秒按长度区分。也支持 2026-10-31 09:00 这样的日期或 ISO 8601 格式。'))
        const zoneRows = timeRows(parsed.date)
        zoneRows.splice(1, 0, [zone.value.replace(/_/g, ' ').replace(/^.*\//, ''), zoneString(parsed.date, zone.value)])
        set(result,
          rows(zoneRows),
          hint(parsed.unit === 'date' ? '按本地时区的日期解读，除非其中写明了时区。' : `按自 1970-01-01 UTC 起的${UNIT_ZH[parsed.unit] ?? parsed.unit}解读。`))
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    function fill(value) {
      source.value = value
      update()
    }
    source.addEventListener('input', update)
    fill(String(Math.floor(Date.now() / 1000)))
    return {
      node: h('div', {}, h('div', { class: 'inline' }, field('时间', source), now), field('同时显示为', zone), result),
      focus: source,
      fill
    }
  }
}
