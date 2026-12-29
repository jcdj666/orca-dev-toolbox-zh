import { BLACK, contrast, contrastLevel, parseColor, toHex, toHsl, toOklch, toRgb, WHITE } from '../tools/color.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'color',
  title: '颜色',
  group: '转换',
  icon: 'droplet',
  color: '#ec4899',
  description: 'HEX、RGB、HSL 与 OKLCH 互转，并给出与白/黑的对比度',
  keywords: ['colour', 'hex', 'rgb', 'rgba', 'hsl', 'oklch', 'css', 'contrast', 'wcag', 'picker', '颜色'],
  create() {
    const source = input({ placeholder: '#3b82f6, rgb(…), hsl(…) or oklch(…)' })
    const picker = h('input', { type: 'color', class: 'picker', 'aria-label': '选择颜色', value: '#3b82f6' })
    const swatch = h('div', { class: 'swatch', 'aria-hidden': 'true' })
    const result = h('div', { class: 'result' })
    function badge(ratio) {
      const level = contrastLevel(ratio)
      return { text: level, kind: level === '不通过' ? 'bad' : level === 'AA 大文本' ? '' : 'ok' }
    }
    function update() {
      try {
        const color = parseColor(source.value)
        if (!color) {
          swatch.style.boxShadow = ''
          return set(result, hint('输入或选择颜色。各种格式均支持透明度：#3b82f680、rgb(59 130 246 / 0.5)。'))
        }
        // An inset shadow paints over the checkerboard, so alpha shows through it.
        swatch.style.boxShadow = `inset 0 0 0 32px ${toRgb(color)}`
        picker.value = toHex({ ...color, a: 1 })
        const onWhite = contrast(color, WHITE)
        const onBlack = contrast(color, BLACK)
        set(result,
          rows([
            ['HEX', toHex(color)],
            ['RGB', toRgb(color)],
            ['HSL', toHsl(color)],
            ['OKLCH', toOklch(color)]
          ]),
          h('div', { class: 'subhead' }, '文本对比度（WCAG 2）'),
          rows([
            ['白色背景上', `${onWhite.toFixed(2)}:1`, badge(onWhite)],
            ['黑色背景上', `${onBlack.toFixed(2)}:1`, badge(onBlack)]
          ]),
          color.outOfGamut ? hint('该 OKLCH 颜色超出 sRGB 范围；以上为最接近的 sRGB 颜色。') : null,
          color.a < 1 ? hint('对比度计算忽略透明度：按不透明颜色比较。') : null)
      } catch (error) {
        swatch.style.boxShadow = ''
        set(result, errorText(error.message))
      }
    }
    function fill(value) {
      source.value = value
      update()
    }
    source.addEventListener('input', update)
    picker.addEventListener('input', () => fill(picker.value))
    fill('#3b82f6')
    return {
      node: h('div', {}, h('div', { class: 'inline color-input' }, swatch, field('颜色', source), picker), result),
      focus: source,
      fill
    }
  }
}
