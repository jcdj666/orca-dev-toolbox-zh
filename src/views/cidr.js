import { subnet } from '../tools/cidr.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

const format = (n) => (n < 10n ** 15n ? Number(n).toLocaleString('en-US') : `2^${n.toString(2).length - 1}`)

export default {
  id: 'cidr',
  title: '子网 / CIDR',
  group: '检查',
  icon: 'network',
  color: '#06b6d4',
  description: 'IPv4 / IPv6 CIDR 网段的网络地址、主机范围与掩码',
  keywords: ['ip', 'ipv4', 'ipv6', 'subnet', 'netmask', 'mask', 'network', 'cidr', 'range', 'vpc', '子网', '网段'],
  create() {
    const source = input({ placeholder: '10.0.0.0/16, 192.168.1.10 255.255.255.0 or 2001:db8::/48', class: 'mono' })
    const probe = input({ placeholder: '该地址是否在网段内？例如 10.0.42.7', class: 'mono' })
    const result = h('div', { class: 'result' })
    function update() {
      try {
        const net = subnet(source.value)
        if (!net) return set(result, hint('单个地址按单主机处理（/32 或 /128）。'))
        const inside = probe.value.trim() ? net.contains(probe.value) : undefined
        set(result,
          rows([
            ['网络地址', net.network, { text: net.kind }],
            net.netmask ? ['子网掩码', net.netmask] : null,
            net.wildcard ? ['通配符', net.wildcard] : null,
            ['首个主机', net.first],
            ['末位主机', net.last],
            net.broadcast ? ['广播地址', net.broadcast] : null,
            ['主机数', format(net.hosts)],
            net.binary ? ['二进制', net.binary] : null
          ].filter(Boolean)),
          inside === undefined ? null
            : inside === null ? errorText(`“${probe.value.trim()}” 不是合法的 IPv${net.version} 地址。`)
              : rows([[probe.value.trim(), inside ? '在网段内' : '不在网段内', inside ? { text: '在范围内', kind: 'ok' } : { text: '不在范围内', kind: 'bad' }]]),
          net.version === 4 && net.prefix < 31 ? hint('主机数不含网络地址和广播地址。') : null)
      } catch (error) {
        set(result, errorText(error.message))
      }
    }
    source.addEventListener('input', update)
    probe.addEventListener('input', update)
    source.value = '192.168.1.0/24'
    update()
    return {
      node: h('div', {}, field('地址或网段', source), field('检查地址', probe), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
