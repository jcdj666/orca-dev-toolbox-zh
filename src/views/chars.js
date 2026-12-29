import { clean, inspect } from '../tools/chars.js'
import { copyButton, field, h, hint, rows, set, textarea } from '../ui.js'

const SHOWN = 400
const VISIBLE = { 0x20: '␠', 0x09: '⇥', 0x0a: '↵', 0x0d: '␍' }

export default {
  id: 'chars',
  title: '字符检查器',
  group: '检查',
  icon: 'search',
  color: '#8b5cf6',
  description: '查找隐藏字符、形近字母与 NFC/NFD 重音',
  keywords: ['unicode', 'invisible', 'zero width', 'zwsp', 'bom', 'nbsp', 'homoglyph', 'confusable', 'code point', 'normalize', 'nfc', 'nfd', 'utf-8', 'bytes', 'hidden', '隐藏字符'],
  create() {
    const source = textarea({ rows: 4, placeholder: '粘贴“看起来一样其实不同”的文本' })
    const result = h('div', { class: 'result' })
    function update() {
      const text = source.value
      if (!text) return set(result, hint('显示每个字符的代码点与 UTF-8 字节，并标记零宽字符、异常空格、BOM、混入的其他文字体系的相似字母，以及以分解形式（NFD）存储的重音。'))
      const report = inspect(text)
      const summary = [
        ['隐藏字符', String(report.hidden), report.hidden ? { text: '检查', kind: 'bad' } : { text: '无', kind: 'ok' }],
        ['形近字母', String(report.lookalikes), report.lookalikes ? { text: '检查', kind: 'bad' } : { text: '无', kind: 'ok' }],
        ['重音存储形式', report.normalization === 'plain' ? '无重音' : report.normalization,
          report.normalization === 'NFD' || report.normalization === 'mixed' ? { text: '分解形式', kind: 'bad' } : null],
        ['非 ASCII', String(report.nonAscii)],
        ['文字体系', report.scripts.map(([name, n]) => `${name} ${n}`).join(', ') || '—']
      ]
      const cleaned = clean(text)
      const list = h('div', { class: 'chars' }, report.chars.slice(0, SHOWN).map((c) =>
        h('div', { class: `char ${c.flag ?? ''}` },
          h('span', { class: 'glyph' }, VISIBLE[c.cp] ?? (c.flag === 'hidden' || c.category === 'control' || c.category === 'format' ? '·' : c.char)),
          h('span', { class: 'code' }, c.code),
          h('span', { class: 'what' }, c.name ?? [c.script, c.category].filter(Boolean).join(' '), c.flag && c.flag !== 'non-ascii' ? h('span', { class: `badge ${c.flag === 'hidden' || c.flag === 'look-alike' ? 'bad' : ''}` }, { hidden: '隐藏', 'look-alike': '形近' }[c.flag] ?? c.flag) : null),
          h('span', { class: 'bytes' }, c.utf8))))
      set(result,
        rows(summary),
        cleaned !== text
          ? h('div', { class: 'bar' }, copyButton(() => cleaned, '复制清理后的文本', '复制清理后的文本'), h('span', { class: 'hint' }, '已移除隐藏字符、将空格转为普通空格、重音合成为 NFC。'))
          : null,
        list,
        report.chars.length > SHOWN ? hint(`仅显示前 ${SHOWN} 个字符（共 ${report.chars.length} 个）。`) : null)
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
