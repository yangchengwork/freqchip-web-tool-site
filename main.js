// 工具列表：数据驱动，新增应用时加一张卡（应用自己部署到 tools/<名>/ 子目录）
const TOOLS = [
  {
    name: 'FreqChip 烧录工具',
    description: '在浏览器里给 FreqChip 芯片烧录固件、执行 BLE OTA 升级',
    url: '/tools/freqchip/',
    ready: true,
  },
  { name: '敬请期待', description: '更多工具准备中', placeholder: true },
  { name: '敬请期待', description: '更多工具准备中', placeholder: true },
]

const grid = document.getElementById('tools')

for (const tool of TOOLS) {
  const card = document.createElement(tool.ready ? 'a' : 'div')
  card.className = 'card' + (tool.ready ? '' : ' placeholder')
  if (tool.ready) {
    card.href = tool.url
  }
  const title = document.createElement('h2')
  title.textContent = tool.name
  const desc = document.createElement('p')
  desc.textContent = tool.description
  card.append(title, desc)
  grid.append(card)
}
