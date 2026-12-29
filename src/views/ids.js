import { nanoid, randomString, STRING_ALPHABETS, ulid, ulidTime, uuidv4, uuidv7, uuidv7Time } from '../tools/ids.js'
import { localString } from '../tools/time.js'
import { checkbox, copyButton, field, h, hint, input, segmented } from '../ui.js'

export default {
  id: 'ids',
  title: 'UUID 与随机字符串',
  group: '生成',
  icon: 'dice',
  color: '#10b981',
  description: 'UUID v4 / v7、ULID、Nano ID 与随机字符串',
  keywords: ['guid', 'uuid', 'v4', 'v7', 'ulid', 'nanoid', 'random', 'password', 'secret', 'token', 'id', '随机'],
  create() {
    const list = h('pre', { class: 'out ids' })
    const count = input({ type: 'number', min: 1, max: 100, value: 5, 'aria-label': '生成数量' })
    const upper = checkbox('大写', () => generate())
    const length = input({ type: 'number', min: 1, max: 512, value: 32, 'aria-label': '长度' })
    const alphabet = h('select', { 'aria-label': '字符集', onchange: () => generate() }, STRING_ALPHABETS.map((name) => h('option', { value: name }, name)))
    const options = h('div', { class: 'inline', hidden: true }, field('长度', length), field('字符集', alphabet))
    const inspected = h('p', { class: 'hint' })
    const kind = segmented([['v4', 'UUID v4'], ['v7', 'UUID v7'], ['ulid', 'ULID'], ['nanoid', 'Nano ID'], ['string', '随机字符串']], 'v4', () => {
      options.hidden = kind.get() !== 'string'
      generate()
    }, '类型')
    function generate() {
      const n = Math.min(100, Math.max(1, Number(count.value) || 1))
      const size = Math.min(512, Math.max(1, Number(length.value) || 32))
      const make = { v4: () => uuidv4(), v7: () => uuidv7(), ulid: () => ulid(), nanoid: () => nanoid(), string: () => randomString(size, alphabet.value) }[kind.get()]
      list.textContent = Array.from({ length: n }, make).map((id) => (upper.get() ? id.toUpperCase() : id)).join('\n')
    }
    count.addEventListener('input', generate)
    length.addEventListener('input', generate)
    generate()
    return {
      node: h('div', {},
        kind.node,
        h('div', { class: 'inline' }, field('数量', count), upper.node),
        options,
        h('div', { class: 'block' },
          h('div', { class: 'block-head' },
            h('span', {}, '生成结果'),
            h('button', { type: 'button', class: 'secondary small', onclick: generate }, '重新生成'),
            copyButton(() => list.textContent, '全部复制')),
          list),
        inspected,
        hint('UUID v7 和 ULID 以创建时间开头，可按时间排序；v4 和 Nano ID 完全随机。均使用系统安全随机数生成器。')),
      focus: count,
      fill(value) {
        const time = uuidv7Time(value) ?? ulidTime(value)
        inspected.textContent = time ? `${value.trim()} 创建于 ${localString(time)}。` : ''
      }
    }
  }
}
