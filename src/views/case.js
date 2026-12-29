import { CASES, convertCase } from '../tools/text.js'
import { removeAccents } from '../tools/transform.js'
import { checkbox, field, h, hint, rows, set, textarea } from '../ui.js'

export default {
  id: 'case',
  title: '大小写转换',
  group: '文本',
  icon: 'type',
  color: '#a855f7',
  description: 'camelCase、snake_case、kebab-case、CONSTANT_CASE 等',
  keywords: ['camel', 'pascal', 'snake', 'kebab', 'constant', 'title', 'upper', 'lower', 'rename', 'identifier', 'variable', 'accents', '大小写'],
  create() {
    const source = textarea({ rows: 3, placeholder: 'userProfileId, user_profile_id or user profile id' })
    const result = h('div', { class: 'result' })
    const ascii = checkbox('去除变音符号（Tên người dùng → tenNguoiDung）', () => update(), true)
    function update() {
      if (!source.value.trim()) return set(result, hint('每行独立转换，可以粘贴一列名称。'))
      const text = ascii.get() ? removeAccents(source.value) : source.value
      set(result, rows(CASES.map(([name]) => [name, convertCase(text, name)])))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), ascii.node, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
