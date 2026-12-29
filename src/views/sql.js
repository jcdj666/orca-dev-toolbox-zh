import { formatSql, minifySql } from '../tools/sql.js'
import { checkbox, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'sql',
  title: 'SQL 格式化',
  group: '格式化',
  icon: 'database',
  color: '#3b82f6',
  description: '重排 SQL：每个子句一行，条件与子查询缩进',
  keywords: ['sql', 'query', 'format', 'prettify', 'beautify', 'minify', 'postgres', 'mysql', 'sqlite', 'select', 'orm', 'log', '格式化'],
  create() {
    const source = textarea({ rows: 7, placeholder: "select id, name from users where active = true and role = 'admin' order by name" })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const upper = checkbox('关键字大写', () => update(), true)
    const style = segmented([['2', '2 空格'], ['4', '4 空格'], ['min', '单行']], '2', () => update(), '排版')
    function update() {
      if (!source.value.trim()) return set(result, hint('适合整理从日志和 ORM 复制的查询。字符串、引号名称与注释保持原样；任意方言均可解析。'))
      const value = style.get()
      out.set(value === 'min' ? minifySql(source.value) : formatSql(source.value, { uppercase: upper.get(), indent: ' '.repeat(Number(value)) }).trimEnd())
      set(result, out.node)
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('SQL', source), h('div', { class: 'bar' }, style.node, upper.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
