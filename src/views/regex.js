import { MAX_MATCHES, replaceRegex, runRegex } from '../tools/regex.js'
import { errorText, field, h, hint, input, output, set, textarea } from '../ui.js'

const SHOWN = 50

function groupName(match, index) {
  const named = match.named && Object.entries(match.named).find(([, value]) => value === match.groups[index])
  return named ? named[0] : `$${index + 1}`
}

export default {
  id: 'regex',
  title: '正则测试',
  group: '文本',
  icon: 'regex',
  color: '#d946ef',
  description: '测试 JavaScript 正则表达式，查看分组并替换',
  keywords: ['regexp', 'pattern', 'match', 'replace', 'groups', 'test', '正则'],
  create() {
    const pattern = input({ placeholder: '例如 (\\w+)@(\\w+)\\.com', class: 'mono' })
    const flags = input({ value: 'g', class: 'mono flags', 'aria-label': '标志', maxlength: 8 })
    const text = textarea({ rows: 5, placeholder: '要测试的文本' })
    const replacement = input({ placeholder: '可选，例如 $2/$1', class: 'mono' })
    const result = h('div', { class: 'result' })
    function update() {
      if (!pattern.value) return set(result, hint('标志：g 匹配全部，i 忽略大小写，m 多行模式，s 让 . 匹配换行，u 启用 Unicode。'))
      try {
        const { matches, truncated } = runRegex(pattern.value, flags.value, text.value)
        const preview = h('pre', { class: 'out highlight' })
        let last = 0
        for (const match of matches) {
          if (match.text === '') continue
          preview.append(text.value.slice(last, match.index), h('mark', {}, match.text))
          last = match.index + match.text.length
        }
        preview.append(text.value.slice(last))
        let replaced = null
        if (replacement.value) {
          replaced = output('替换结果')
          replaced.set(replaceRegex(pattern.value, flags.value, text.value, replacement.value))
        }
        const count = `共 ${matches.length} 个匹配${truncated ? '+' : ''}`
        set(result,
          h('div', { class: 'subhead' }, truncated ? `${count}（前 ${MAX_MATCHES} 个）` : count),
          text.value ? preview : null,
          replaced?.node,
          matches.slice(0, SHOWN).map((match, i) =>
            h('div', { class: 'match' },
              h('div', { class: 'match-head' }, `#${i + 1} · 位置 ${match.index}`),
              h('code', {}, match.text === '' ? '（空）' : match.text),
              match.groups.map((group, g) => h('div', { class: 'capture' }, h('span', {}, groupName(match, g)), h('code', {}, group ?? '（无）'))))),
          matches.length > SHOWN ? hint(`仅显示前 ${SHOWN} 个匹配。`) : null)
      } catch (error) {
        set(result, errorText(error.message.replace(/^Invalid regular expression: /, '')))
      }
    }
    for (const control of [pattern, flags, text, replacement]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {},
        h('div', { class: 'inline' }, field('模式', pattern), field('标志', flags)),
        field('测试文本', text),
        field('替换为', replacement),
        result),
      focus: pattern,
      fill(value) {
        text.value = value
        update()
      }
    }
  }
}
