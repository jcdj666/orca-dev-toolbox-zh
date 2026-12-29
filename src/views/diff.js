import { diffLines, hunks, summarize, unifiedDiff } from '../tools/diff.js'
import { checkbox, copyButton, field, h, hint, set, textarea } from '../ui.js'

const SIGNS = { equal: ' ', delete: '−', insert: '+' }

function lineNode(line) {
  const content = line.parts
    ? line.parts.map((part) => (part.changed ? h(line.type === 'delete' ? 'del' : 'ins', {}, part.text) : part.text))
    : line.text || ' '
  return h('div', { class: `dl ${line.type}` },
    h('span', { class: 'ln' }, line.oldLine ?? ''),
    h('span', { class: 'ln' }, line.newLine ?? ''),
    h('span', { class: 'sign' }, SIGNS[line.type]),
    h('span', { class: 'code' }, content))
}

export default {
  id: 'diff',
  title: '文本对比',
  group: '文本',
  icon: 'diff',
  color: '#06b6d4',
  description: '逐行对比两段文本，标出变化的词',
  keywords: ['compare', 'difference', 'changes', 'patch', 'unified', 'git', 'delta', 'text', 'diff', '对比'],
  create() {
    const before = textarea({ rows: 5, placeholder: '原始文本' })
    const after = textarea({ rows: 5, placeholder: '修改后的文本' })
    const ignoreWhitespace = checkbox('忽略空白', () => update())
    const result = h('div', { class: 'result' })
    let patch = ''
    const swap = h('button', { type: 'button', class: 'secondary', onclick: () => {
      ;[before.value, after.value] = [after.value, before.value]
      update()
    } }, '交换')
    function update() {
      if (!before.value && !after.value) return set(result)
      const lines = diffLines(before.value, after.value, { ignoreWhitespace: ignoreWhitespace.get() })
      if (!lines) return set(result, hint('两段文本差异过多，无法在此对比。'))
      const { added, removed } = summarize(lines)
      if (!added && !removed) return set(result, hint(ignoreWhitespace.get() ? '没有差异（已忽略空白）。' : '两段文本完全相同。'))
      patch = unifiedDiff(lines, { oldName: 'a/original', newName: 'b/changed' })
      const body = h('div', { class: 'diff' })
      let shown = 0
      for (const { from, to } of hunks(lines, 3)) {
        if (from > shown) body.append(h('div', { class: 'fold' }, `⋯ ${from - shown} 行未变化`))
        for (let i = from; i <= to; i++) body.append(lineNode(lines[i]))
        shown = to + 1
      }
      if (shown < lines.length) body.append(h('div', { class: 'fold' }, `⋯ ${lines.length - shown} 行未变化`))
      set(result,
        h('div', { class: 'block' },
          h('div', { class: 'block-head' },
            h('span', {}, h('b', { class: 'added' }, `+${added}`), ' ', h('b', { class: 'removed' }, `−${removed}`)),
            copyButton(() => patch, '复制为补丁')),
          body),
        hint('复制得到 unified diff，可被 git apply 和 patch 接受。'))
    }
    before.addEventListener('input', update)
    after.addEventListener('input', update)
    return {
      node: h('div', {},
        field('原始', before),
        field('修改后', after),
        h('div', { class: 'bar' }, ignoreWhitespace.node, swap),
        result),
      focus: before,
      fill(value) {
        before.value = value
        update()
      }
    }
  }
}
