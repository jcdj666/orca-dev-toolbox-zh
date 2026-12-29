import { compareVersions, describeRange, increment, parseVersion, satisfies, sortVersions } from '../tools/semver.js'
import { errorText, field, h, hint, input, output, rows, segmented, set, textarea } from '../ui.js'

export default {
  id: 'semver',
  title: 'Semver',
  group: '检查',
  icon: 'tag',
  color: '#10b981',
  description: '校验版本是否满足 ^1.2.0 这类范围，并比较、排序版本',
  keywords: ['semver', 'version', 'range', 'caret', 'tilde', 'npm', 'package.json', 'compare', 'sort', 'bump', 'release', '版本', '范围'],
  create() {
    const version = input({ placeholder: '1.4.2', class: 'mono', 'aria-label': '版本' })
    const range = input({ placeholder: '^1.2.0 || >=2.1.0 <3', class: 'mono', 'aria-label': '范围' })
    const list = textarea({ rows: 6, placeholder: '1.10.0\n1.2.0\n1.2.0-beta.2\n2.0.0' })
    const result = h('div', { class: 'result' })
    const sorted = output('排序结果')
    const mode = segmented([['check', '校验'], ['sort', '排序']], 'check', () => layout(), '模式')
    const checkFields = h('div', { class: 'stack' }, field('版本', version), field('范围或第二个版本', range))
    const sortFields = field('版本号，每行一个', list)
    function layout() {
      checkFields.hidden = mode.get() !== 'check'
      sortFields.hidden = mode.get() !== 'sort'
      update()
    }
    function update() {
      try {
        if (mode.get() === 'sort') {
          if (!list.value.trim()) return set(result, hint('预发布版本排在正式发布之前：1.0.0-rc.1 < 1.0.0。'))
          const { sorted: ordered, invalid } = sortVersions(list.value.split('\n'))
          sorted.set(ordered.join('\n'))
          return set(result, sorted.node, invalid.length ? errorText(`不是合法版本号：${invalid.join(', ')}`) : null)
        }
        const v = version.value.trim()
        const r = range.value.trim()
        if (!v) return set(result, hint('npm 范围语法：^ 允许最左侧非零部分不变的变更，~ 允许补丁级变更，1.x 匹配任意 1.y.z。'))
        const parsed = parseVersion(v)
        const out = []
        if (r) {
          let isVersion = true
          try {
            parseVersion(r)
          } catch {
            isVersion = false
          }
          if (isVersion) {
            const c = compareVersions(parsed, r)
            out.push(rows([['比较', `${v} ${c < 0 ? '<' : c > 0 ? '>' : '='} ${r}`]]))
          } else {
            const ok = satisfies(parsed, r)
            out.push(rows([
              ['满足', ok ? '是' : '否', ok ? { text: '在范围内', kind: 'ok' } : { text: '不在范围内', kind: 'bad' }],
              ['范围含义', describeRange(r)]
            ]))
            if (!ok && parsed.prerelease.length) out.push(hint('预发布版本只会匹配写明了同一 x.y.z 预发布版本的范围。'))
          }
        }
        out.push(h('p', { class: 'subhead' }, '下一个版本'), rows([
          ['补丁版', increment(v, 'patch')],
          ['次版本', increment(v, 'minor')],
          ['主版本', increment(v, 'major')],
          ['预发布', increment(v, 'prerelease')]
        ]))
        set(result, ...out)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    for (const node of [version, range, list]) node.addEventListener('input', update)
    layout()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node), checkFields, sortFields, result),
      focus: version,
      fill(value) {
        const text = value.trim()
        if (text.includes('\n')) {
          list.value = text
          mode.set('sort')
        } else if (/^[v=]?\d+\.\d+\.\d+\S*$/.test(text)) {
          version.value = text
          mode.set('check')
        } else {
          range.value = text
          mode.set('check')
        }
      }
    }
  }
}
