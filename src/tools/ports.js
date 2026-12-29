// Well-known and common development ports: what usually listens there.

export const PORTS = [
  [20, 'tcp', 'FTP 数据', 'FTP 主动模式数据传输。'],
  [21, 'tcp', 'FTP', '文件传输控制通道；明文。'],
  [22, 'tcp', 'SSH', 'SSH、SFTP、scp、Git over SSH。'],
  [23, 'tcp', 'Telnet', '未加密的远程 shell；避免使用。'],
  [25, 'tcp', 'SMTP', '服务器间邮件投递；家庭与云主机常被封锁。'],
  [53, 'tcp/udp', 'DNS', '域名解析。'],
  [67, 'udp', 'DHCP 服务器', '分发 IP 地址（客户端用 68）。'],
  [69, 'udp', 'TFTP', '简单文件传输，如网络启动。'],
  [80, 'tcp', 'HTTP', '万维网，未加密。'],
  [110, 'tcp', 'POP3', '邮件收取，明文。'],
  [123, 'udp', 'NTP', '时间同步。'],
  [143, 'tcp', 'IMAP', '邮件访问，明文或 STARTTLS。'],
  [161, 'udp', 'SNMP', '网络设备监控。'],
  [389, 'tcp', 'LDAP', '目录查询（Active Directory、OpenLDAP）。'],
  [443, 'tcp/udp', 'HTTPS', '基于 TLS 的 Web；UDP 用于 HTTP/3（QUIC）。'],
  [445, 'tcp', 'SMB', 'Windows 文件共享；切勿暴露到公网。'],
  [465, 'tcp', 'SMTPS', '隐式 TLS 的邮件提交。'],
  [514, 'udp', 'Syslog', '日志转发。'],
  [587, 'tcp', 'SMTP 提交', '客户端与应用的邮件提交，带 STARTTLS。'],
  [636, 'tcp', 'LDAPS', '基于 TLS 的 LDAP。'],
  [873, 'tcp', 'rsync', 'rsync 守护进程。'],
  [993, 'tcp', 'IMAPS', '基于 TLS 的 IMAP。'],
  [995, 'tcp', 'POP3S', '基于 TLS 的 POP3。'],
  [1080, 'tcp', 'SOCKS 代理', 'SOCKS4/5，如 ssh -D。'],
  [1194, 'udp', 'OpenVPN', 'OpenVPN 默认端口。'],
  [1433, 'tcp', 'SQL Server', 'Microsoft SQL Server。'],
  [1521, 'tcp', 'Oracle', 'Oracle Database 监听器。'],
  [1883, 'tcp', 'MQTT', 'IoT 消息（8883 为 TLS）。'],
  [2049, 'tcp', 'NFS', '网络文件系统。'],
  [2181, 'tcp', 'ZooKeeper', '客户端端口。'],
  [2375, 'tcp', 'Docker API', '未启用 TLS 的 Docker daemon：等于 root 权限，切勿暴露。'],
  [2376, 'tcp', 'Docker API (TLS)', '启用 TLS 的 Docker daemon。'],
  [2379, 'tcp', 'etcd', '客户端 API（2380 为节点间通信）。'],
  [3000, 'tcp', '开发服务器', 'Node、Next.js、Rails、Grafana 默认。'],
  [3001, 'tcp', '开发服务器', '第二个 Node 或 React 应用。'],
  [3306, 'tcp', 'MySQL', 'MySQL 与 MariaDB。'],
  [3389, 'tcp', 'RDP', 'Windows 远程桌面。'],
  [4000, 'tcp', '开发服务器', 'Jekyll、Phoenix 等。'],
  [4200, 'tcp', 'Angular', 'ng serve 默认。'],
  [4222, 'tcp', 'NATS', '客户端连接。'],
  [4317, 'tcp', 'OTLP gRPC', 'OpenTelemetry collector（4318 为 HTTP）。'],
  [5000, 'tcp', '开发服务器', 'Flask、ASP.NET；macOS 的 AirPlay 接收器也用它。'],
  [5037, 'tcp', 'adb', 'Android Debug Bridge 服务端。'],
  [5173, 'tcp', 'Vite', 'Vite 开发服务器（4173 为预览）。'],
  [5432, 'tcp', 'PostgreSQL', 'PostgreSQL。'],
  [5555, 'tcp', 'adb（Wi-Fi）', 'Android 无线调试；Prisma Studio 也用。'],
  [5601, 'tcp', 'Kibana', 'Kibana Web 界面。'],
  [5672, 'tcp', 'RabbitMQ', 'AMQP（15672 为管理界面）。'],
  [5900, 'tcp', 'VNC', '远程桌面（display :0）。'],
  [6006, 'tcp', 'Storybook / TensorBoard', 'Storybook 与 TensorBoard 默认。'],
  [6379, 'tcp', 'Redis', 'Redis 与 Valkey。'],
  [6443, 'tcp', 'Kubernetes API', 'kube-apiserver。'],
  [7000, 'tcp', 'macOS AirPlay', 'macOS 的 AirPlay 接收器；Cassandra 节点间也用。'],
  [8000, 'tcp', '开发服务器', 'Django、python -m http.server、Laravel artisan serve。'],
  [8080, 'tcp', 'HTTP 备用端口', 'Tomcat、Jenkins、代理、Spring Boot。'],
  [8081, 'tcp', 'Metro / 备用 HTTP', 'React Native Metro bundler。'],
  [8086, 'tcp', 'InfluxDB', 'InfluxDB HTTP API。'],
  [8443, 'tcp', 'HTTPS 备用端口', 'Tomcat、管理控制台。'],
  [8500, 'tcp', 'Consul', 'Consul HTTP API 与界面。'],
  [8888, 'tcp', 'Jupyter', 'Jupyter Notebook 与 Lab。'],
  [9000, 'tcp', 'PHP-FPM / MinIO', 'PHP-FPM、MinIO API、SonarQube。'],
  [9090, 'tcp', 'Prometheus', 'Prometheus 服务端；Cockpit 也用。'],
  [9092, 'tcp', 'Kafka', 'Kafka broker。'],
  [9093, 'tcp', 'Alertmanager', 'Prometheus Alertmanager。'],
  [9100, 'tcp', 'Node exporter', 'Prometheus node exporter；原始打印端口。'],
  [9200, 'tcp', 'Elasticsearch', 'REST API（9300 为节点间通信）；OpenSearch 也用。'],
  [9229, 'tcp', 'Node 调试器', 'node --inspect 调试器。'],
  [9418, 'tcp', 'Git', 'git:// 守护进程。'],
  [11211, 'tcp', 'Memcached', 'Memcached。'],
  [11434, 'tcp', 'Ollama', 'Ollama 本地模型 API。'],
  [19000, 'tcp', 'Expo', 'Expo 开发工具（新版本为 8081）。'],
  [25565, 'tcp', 'Minecraft', 'Minecraft Java 服务端。'],
  [27017, 'tcp', 'MongoDB', 'MongoDB。'],
  [51820, 'udp', 'WireGuard', 'WireGuard 默认端口。']
]

/** Ports matching a number, a range like 8000-8999, or words in the service or notes. */
export function searchPorts(query) {
  const q = String(query).trim().toLowerCase().replace(/^(port\s+|:)/, '')
  if (!q) return PORTS
  const range = q.match(/^(\d+)\s*[-–]\s*(\d+)$/)
  if (range) return PORTS.filter(([port]) => port >= Number(range[1]) && port <= Number(range[2]))
  if (/^\d+$/.test(q)) {
    const exact = PORTS.filter(([port]) => port === Number(q))
    return exact.length ? exact : PORTS.filter(([port]) => String(port).startsWith(q))
  }
  const words = q.split(/\s+/)
  return PORTS.filter(([port, proto, name, about]) => words.every((word) => `${port} ${proto} ${name} ${about}`.toLowerCase().includes(word)))
}

/** Where a port number falls in the IANA ranges. */
export function portRange(port) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) return '不是端口号：范围是 0–65535。'
  if (port < 1024) return '系统端口（0–1023）：在 Linux 上绑定需要 root 或 CAP_NET_BIND_SERVICE。'
  if (port < 49152) return '注册端口（1024–49151）。'
  return '动态/私有端口（49152–65535）：由系统分配给出站连接。'
}
