import { countTokens, tokenCost, tokenRange, WINDOWS } from '../tools/tokens.js'
import { field, h, hint, input, rows, set, textarea } from '../ui.js'

const format = (n) => n.toLocaleString('en-US')

export default {
  id: 'tokens',
  title: 'Token 计数',
  group: '文本',
  icon: 'coins',
  color: '#d97706',
  description: '估算 prompt 或文件的 LLM token 数及其占上下文窗口的比例',
  keywords: ['token', 'tokens', 'llm', 'gpt', 'claude', 'openai', 'anthropic', 'prompt', 'context', 'window', 'cost', 'price', 'ai', 'agent', 'tiktoken', '计数'],
  create() {
    const source = textarea({ rows: 8, placeholder: '粘贴 prompt、文件或 diff' })
    const price = input({ placeholder: '3', class: 'mono', inputmode: 'decimal', 'aria-label': '每百万输入 token 价格（美元）' })
    const result = h('div', { class: 'result' })
    function meter(label, size, tokens) {
      const share = tokens / size
      const tone = share > 1 ? 'over' : share > 0.8 ? 'near' : ''
      return h('div', { class: `meter ${tone}` },
        h('span', { class: 'meter-label' }, label),
        h('span', { class: 'meter-track' }, h('span', { class: 'meter-fill', style: `width:${Math.min(100, share * 100).toFixed(1)}%` })),
        h('span', { class: 'meter-value' }, share > 1 ? `${share.toFixed(1)}×` : `${(share * 100).toFixed(share < 0.01 ? 2 : 1)}%`))
    }
    function update() {
      if (!source.value) return set(result, hint('估算误差约在 15% 以内：各模型有自己的 tokenizer。英文约 4 字符一个 token；越南文、其他带变音符号的文本和中文每字符 token 更多。'))
      const c = countTokens(source.value)
      const { low, high } = tokenRange(c.tokens)
      const cost = price.value.trim() ? tokenCost(c.tokens, price.value) : null
      set(result,
        rows([
          ['Token 数', `≈ ${format(c.tokens)}`, { text: `${format(low)}–${format(high)}` }],
          ['字符数', format(c.characters)],
          ['词数', format(c.words)],
          ['行数', format(c.lines)],
          ['字节数', format(c.bytes)],
          cost !== null ? ['输入成本', `$${cost < 0.01 ? cost.toFixed(5) : cost.toFixed(4)}`] : null
        ].filter(Boolean)),
        h('div', { class: 'meters', role: 'group', 'aria-label': '上下文窗口占用' }, WINDOWS.map(([label, size]) => meter(label, size, c.tokens))),
        hint('占 32K、128K、200K 和 1M token 上下文窗口的比例。也要给回复留出空间。'))
    }
    source.addEventListener('input', update)
    price.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), field('每百万输入 token 价格（美元，可选）', price), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
