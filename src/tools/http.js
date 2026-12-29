// HTTP status codes from RFC 9110 and the other registered RFCs, with when each is used.

export const STATUS = [
  [100, 'Continue',  '服务器已收到请求头；请继续发送请求体。'],
  [101, 'Switching Protocols',  '正在升级协议，如切换到 WebSocket。'],
  [102, 'Processing',  'WebDAV：请求仍在处理中。'],
  [103, 'Early Hints',  '在最终响应之前发送的预加载提示。'],
  [200, 'OK',  '请求成功。'],
  [201, 'Created',  '已创建新资源；Location 指向它。'],
  [202, 'Accepted',  '已接受处理，但尚未完成。'],
  [203, 'Non-Authoritative Information',  '代理修改了源站的响应。'],
  [204, 'No Content',  '成功但无响应体，如 DELETE 或保存操作。'],
  [205, 'Reset Content',  '成功；客户端应重置其表单。'],
  [206, 'Partial Content',  'Range 请求的部分字节范围。'],
  [207, 'Multi-Status',  'WebDAV：一个 XML 体中包含多个结果。'],
  [208, 'Already Reported',  'WebDAV：成员已在之前列出。'],
  [226, 'IM Used',  '对响应应用了增量编码。'],
  [300, 'Multiple Choices',  '有多种表示；由客户端选择其一。'],
  [301, 'Moved Permanently',  '资源已永久迁移；客户端可将 POST 改为 GET。'],
  [302, 'Found',  '临时位于别处；客户端可将 POST 改为 GET。'],
  [303, 'See Other',  '用 Location 的 GET 获取结果，如表单 POST 之后。'],
  [304, 'Not Modified',  '缓存副本仍然有效（ETag 或 Last-Modified 匹配）。'],
  [307, 'Temporary Redirect',  '临时位于别处；用相同方法和请求体重试。'],
  [308, 'Permanent Redirect',  '已永久迁移；用相同方法和请求体重试。'],
  [400, 'Bad Request',  '语法错误或输入无效。'],
  [401, 'Unauthorized',  '缺少或无效的凭证：请认证后重试。'],
  [402, 'Payment Required',  '保留字段；一些 API 用它表示计费限制。'],
  [403, 'Forbidden',  '已认证但无权访问；重试无济于事。'],
  [404, 'Not Found',  '此 URL 下没有资源，或资源对你隐藏。'],
  [405, 'Method Not Allowed',  'URL 存在但不支持此方法；见 Allow 头。'],
  [406, 'Not Acceptable',  '没有与 Accept 头匹配的表示。'],
  [407, 'Proxy Authentication Required',  '请先通过代理认证。'],
  [408, 'Request Timeout',  '客户端发送请求耗时过长。'],
  [409, 'Conflict',  '与当前状态冲突，如编辑冲突或重复。'],
  [410, 'Gone',  '已永久删除，且没有转发地址。'],
  [411, 'Length Required',  '请发送 Content-Length 头。'],
  [412, 'Precondition Failed',  'If-Match 或 If-Unmodified-Since 条件不成立。'],
  [413, 'Content Too Large',  '请求体大于服务器允许的大小。'],
  [414, 'URI Too Long',  'URL 长于服务器允许的长度。'],
  [415, 'Unsupported Media Type',  '此处不接受该 Content-Type。'],
  [416, 'Range Not Satisfiable',  'Range 超出了资源范围。'],
  [417, 'Expectation Failed',  '无法满足 Expect 头。'],
  [418, 'I’m a teapot',  '一个留传下来的愚人节玩笑（RFC 2324）。'],
  [421, 'Misdirected Request',  '此服务器无法代该主机作答。'],
  [422, 'Unprocessable Content',  '格式正确但语义无效，如校验失败。'],
  [423, 'Locked',  'WebDAV：资源已锁定。'],
  [424, 'Failed Dependency',  'WebDAV：其依赖的前序请求失败。'],
  [425, 'Too Early',  '拒绝处理可能被重放的数据。'],
  [426, 'Upgrade Required',  '请切换到 Upgrade 头所指的协议。'],
  [428, 'Precondition Required',  '请发送条件请求，如 If-Match。'],
  [429, 'Too Many Requests',  '触发限流；Retry-After 指明了重试时间。'],
  [431, 'Request Header Fields Too Large',  '请求头（常为 cookie）过大。'],
  [451, 'Unavailable For Legal Reasons',  '因法律原因不可用，如法院命令。'],
  [500, 'Internal Server Error',  '服务器内部意外错误。'],
  [501, 'Not Implemented',  '服务器不支持此方法。'],
  [502, 'Bad Gateway',  '代理从上游收到无效响应。'],
  [503, 'Service Unavailable',  '过载或正在维护；Retry-After 可能指明时间。'],
  [504, 'Gateway Timeout',  '代理等待上游超时。'],
  [505, 'HTTP Version Not Supported',  '不支持该 HTTP 版本。'],
  [506, 'Variant Also Negotiates',  '服务器上的内容协商出现循环。'],
  [507, 'Insufficient Storage',  'WebDAV：没有空间存储结果。'],
  [508, 'Loop Detected',  'WebDAV：处理时出现无限循环。'],
  [511, 'Network Authentication Required',  '请先登录网络，如酒店 Wi-Fi。']
]

export const CLASSES = { 1: '信息', 2: '成功', 3: '重定向', 4: '客户端错误', 5: '服务端错误' }

/** Codes whose number, name or description contains every word of the query. */
export function searchStatus(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return STATUS
  // "4xx" or "40" match by number prefix.
  if (words.length === 1 && /^[1-5](\d|x){0,2}$/.test(words[0])) {
    const prefix = words[0].replace(/x+$/, '')
    return STATUS.filter(([code]) => String(code).startsWith(prefix))
  }
  return STATUS.filter(([code, name, about]) => {
    const haystack = `${code} ${name} ${about}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
