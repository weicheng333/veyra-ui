import type {
  ActivityItem,
  Allocation,
  Holding,
  Kpi,
  LimitRow,
  LocalizedText,
  OrderRow,
  RankingRow,
  SeriesPoint,
  ViewId,
} from './types'

/**
 * Virtual-currency content for the admin console.
 *
 * Numbers are internally consistent (quantity × price = value, allocations add
 * to 100) because a demo that contradicts itself is the fastest way to lose the
 * reader. Three rows exist to stress the layout:
 *   wstETH — the long asset name that must clamp, not make the row taller
 *   DOGE   — zero balance, every numeric cell falls back to `—`
 *   ARB    — the extreme value (−15.89%) that must still align with the others
 */

export const copy = {
  product: { zh: '资金台', en: 'TREASURY DESK' } as LocalizedText,
  workspace: { zh: '主账户 · 现货', en: 'Main account · Spot' } as LocalizedText,
  greeting: { zh: '早上好，林澈', en: 'Good morning, Lin Che' } as LocalizedText,
  greetingSub: { zh: '这是你今天的资产概览。', en: "Here's what's happening with your assets today." } as LocalizedText,
  searchPlaceholder: { zh: '搜索币种、订单或地址', en: 'Search assets, orders or addresses' } as LocalizedText,
  user: { zh: '林澈', en: 'Lin Che' } as LocalizedText,
  userRole: { zh: '风控管理员', en: 'Risk admin' } as LocalizedText,
  range: { zh: '本月', en: 'This month' } as LocalizedText,
  promoTitle: { zh: '开启自动风控', en: 'Turn on auto risk' } as LocalizedText,
  promoBody: { zh: '限额触发前 5 分钟预警', en: 'Alert 5 min before a limit breach' } as LocalizedText,
  promoAction: { zh: '立即开启', en: 'Enable now' } as LocalizedText,
  help: { zh: '帮助中心', en: 'Help centre' } as LocalizedText,
  logout: { zh: '退出登录', en: 'Log out' } as LocalizedText,
  viewAll: { zh: '查看全部', en: 'View all' } as LocalizedText,
  netWorth: { zh: '净资产走势', en: 'Net worth' } as LocalizedText,
  netWorthMeta: { zh: '近 30 天 · USD', en: 'Last 30 days · USD' } as LocalizedText,
  recent: { zh: '最近活动', en: 'Recent activity' } as LocalizedText,
  allocation: { zh: '资产分布', en: 'Allocation' } as LocalizedText,
  topPositions: { zh: '持仓 Top 5', en: 'Top positions' } as LocalizedText,
  topPairs: { zh: '热门交易对', en: 'Top pairs' } as LocalizedText,
  positionsTitle: { zh: '持仓明细', en: 'Holdings' } as LocalizedText,
  positionsLead: { zh: '8 个币种 · 合计 $1,159,124.97', en: '8 assets · $1,159,124.97 total' } as LocalizedText,
  ordersTitle: { zh: '委托订单', en: 'Open orders' } as LocalizedText,
  ordersLead: { zh: '3 笔挂单 · 今日成交 14 笔', en: '3 open · 14 fills today' } as LocalizedText,
  riskTitle: { zh: '限额与保证金', en: 'Limits & margin' } as LocalizedText,
  riskLead: { zh: '保证金率 248.6% · 强平线 80%', en: 'Margin ratio 248.6% · liquidation at 80%' } as LocalizedText,
  settingsTitle: { zh: '账户设置', en: 'Account settings' } as LocalizedText,
  settingsEmpty: { zh: '设置项将随集成指南一起提供', en: 'Settings ship with the integration guide' } as LocalizedText,
  settingsEmptyBody: {
    zh: '这个原型只演示数据密度与材质层级，表单控件见组件画廊。',
    en: 'This prototype only demonstrates data density and material depth; form controls live in the component gallery.',
  } as LocalizedText,
}

export const navGroups: { id: string; label: LocalizedText; items: { id: ViewId; label: LocalizedText; icon: 'grid' | 'bars' | 'list' | 'shield' | 'gear'; count?: number }[] }[] = [
  {
    id: 'main',
    label: { zh: '总览', en: 'Overview' },
    items: [
      { id: 'overview', label: { zh: '概览', en: 'Overview' }, icon: 'grid' },
      { id: 'positions', label: { zh: '持仓', en: 'Positions' }, icon: 'bars', count: 8 },
      { id: 'orders', label: { zh: '委托订单', en: 'Orders' }, icon: 'list', count: 3 },
    ],
  },
  {
    id: 'control',
    label: { zh: '控制', en: 'Control' },
    items: [
      { id: 'risk', label: { zh: '限额与保证金', en: 'Limits' }, icon: 'shield' },
      { id: 'settings', label: { zh: '账户设置', en: 'Settings' }, icon: 'gear' },
    ],
  },
]

export const kpis: Kpi[] = [
  {
    id: 'total',
    label: { zh: '总资产估值', en: 'Total value' },
    value: '$1,159,124.97',
    delta: '+1.47%',
    tone: 'up',
    meta: { zh: '较昨日', en: 'vs. yesterday' },
    icon: 'wallet',
    spark: [0.32, 0.38, 0.35, 0.46, 0.42, 0.55, 0.58, 0.52, 0.66, 0.71, 0.68, 0.79],
  },
  {
    id: 'realized',
    label: { zh: '24h 已实现盈亏', en: '24h realized PnL' },
    value: '+$4,281.60',
    delta: '+0.37%',
    tone: 'up',
    meta: { zh: '14 笔成交', en: '14 fills' },
    icon: 'trend',
    spark: [0.4, 0.44, 0.39, 0.5, 0.48, 0.56, 0.52, 0.6, 0.57, 0.64, 0.62, 0.7],
  },
  {
    id: 'unrealized',
    label: { zh: '未实现盈亏', en: 'Unrealized PnL' },
    value: '−$8,930.44',
    delta: '−0.77%',
    tone: 'down',
    meta: { zh: '3 个币种浮亏', en: '3 under water' },
    icon: 'swap',
    spark: [0.72, 0.68, 0.7, 0.6, 0.63, 0.55, 0.58, 0.5, 0.46, 0.5, 0.43, 0.4],
  },
  {
    id: 'margin',
    label: { zh: '保证金率', en: 'Margin ratio' },
    value: '248.6%',
    meta: { zh: '强平线 80%', en: 'Liquidation 80%' },
    icon: 'shield',
    spark: [0.55, 0.58, 0.54, 0.6, 0.62, 0.58, 0.64, 0.66, 0.62, 0.68, 0.7, 0.72],
  },
  {
    id: 'volume',
    label: { zh: '30 日成交额', en: '30d volume' },
    value: '$18.42M',
    delta: '+12.90%',
    tone: 'up',
    meta: { zh: '较上月', en: 'vs. last month' },
    icon: 'bars',
    spark: [0.3, 0.42, 0.38, 0.5, 0.46, 0.58, 0.54, 0.62, 0.7, 0.66, 0.74, 0.82],
  },
]

/** Net-worth series: 12 samples over 30 days, in thousands of USD. */
export const netWorthSeries: SeriesPoint[] = [
  { label: '10-21', value: 1042 },
  { label: '10-24', value: 1068 },
  { label: '10-27', value: 1051 },
  { label: '10-30', value: 1094 },
  { label: '11-02', value: 1076 },
  { label: '11-05', value: 1112 },
  { label: '11-08', value: 1098 },
  { label: '11-11', value: 1126 },
  { label: '11-14', value: 1104 },
  { label: '11-16', value: 1138 },
  { label: '11-18', value: 1146 },
  { label: '11-19', value: 1159 },
]

export const allocations: Allocation[] = [
  { id: 'btc', label: { zh: 'BTC', en: 'BTC' }, pct: 66.6, alpha: 1 },
  { id: 'sol', label: { zh: 'SOL', en: 'SOL' }, pct: 14.7, alpha: 0.74 },
  { id: 'eth', label: { zh: 'ETH', en: 'ETH' }, pct: 13.5, alpha: 0.54 },
  { id: 'stable', label: { zh: '稳定币', en: 'Stable' }, pct: 3.6, alpha: 0.36 },
  { id: 'other', label: { zh: '其它', en: 'Other' }, pct: 1.6, alpha: 0.22 },
]

export const activities: ActivityItem[] = [
  {
    id: 'a1',
    text: { zh: '买入 0.42 BTC @ $93,880.10', en: 'Bought 0.42 BTC @ $93,880.10' },
    time: { zh: '2 分钟前', en: '2 min ago' },
    tone: 'up',
  },
  {
    id: 'a2',
    text: { zh: '卖出 12.00 SOL @ $214.20', en: 'Sold 12.00 SOL @ $214.20' },
    time: { zh: '18 分钟前', en: '18 min ago' },
    tone: 'down',
  },
  {
    id: 'a3',
    text: { zh: '划转 5,000.00 USDT 至合约账户', en: 'Transferred 5,000.00 USDT to futures' },
    time: { zh: '1 小时前', en: '1 hour ago' },
    tone: 'flat',
  },
  {
    id: 'a4',
    text: { zh: 'ARB-USD 永续触发强制平仓', en: 'ARB-USD perpetual liquidated' },
    time: { zh: '3 小时前', en: '3 hours ago' },
    tone: 'down',
  },
  {
    id: 'a5',
    text: { zh: '保证金率预警阈值调整为 90%', en: 'Margin warning threshold set to 90%' },
    time: { zh: '昨天', en: 'Yesterday' },
    tone: 'flat',
  },
]

export const topPositions: RankingRow[] = [
  { id: 'p1', name: 'BTC', sub: { zh: '8.2041 BTC', en: '8.2041 BTC' }, value: '$772,239.80', delta: '+2.41%', tone: 'up' },
  { id: 'p2', name: 'SOL', sub: { zh: '800.5000 SOL', en: '800.5000 SOL' }, value: '$170,210.32', delta: '+6.72%', tone: 'up' },
  { id: 'p3', name: 'ETH', sub: { zh: '40.1200 ETH', en: '40.1200 ETH' }, value: '$156,633.29', delta: '−1.28%', tone: 'down' },
  { id: 'p4', name: 'USDT', sub: { zh: '42,000.00 USDT', en: '42,000.00 USDT' }, value: '$42,000.00', delta: '0.00%', tone: 'flat' },
  { id: 'p5', name: 'wstETH', sub: { zh: '2.4180 wstETH', en: '2.4180 wstETH' }, value: '$10,128.76', delta: '+0.86%', tone: 'up' },
]

export const topPairs: RankingRow[] = [
  { id: 't1', name: 'BTC/USDT', sub: { zh: '成交额 $842M', en: '$842M volume' }, value: '94,128.40', delta: '+2.41%', tone: 'up' },
  { id: 't2', name: 'ETH/USDT', sub: { zh: '成交额 $412M', en: '$412M volume' }, value: '3,904.12', delta: '−1.28%', tone: 'down' },
  { id: 't3', name: 'SOL/USDT', sub: { zh: '成交额 $186M', en: '$186M volume' }, value: '212.63', delta: '+6.72%', tone: 'up' },
  { id: 't4', name: 'ARB/USDT', sub: { zh: '成交额 $42M', en: '$42M volume' }, value: '0.9420', delta: '−15.89%', tone: 'down' },
  { id: 't5', name: 'DOGE/USDT', sub: { zh: '成交额 $28M', en: '$28M volume' }, value: '0.3842', delta: '+0.31%', tone: 'up' },
]

export const holdings: Holding[] = [
  { id: 'btc', symbol: 'BTC', name: { zh: '比特币', en: 'Bitcoin' }, qty: '8.2041', avg: '63,204.00', price: '94,128.40', change: '+2.41%', changeTone: 'up', value: '772,239.80' },
  { id: 'sol', symbol: 'SOL', name: { zh: 'Solana', en: 'Solana' }, qty: '800.5000', avg: '88.40', price: '212.63', change: '+6.72%', changeTone: 'up', value: '170,210.32' },
  { id: 'eth', symbol: 'ETH', name: { zh: '以太坊', en: 'Ethereum' }, qty: '40.1200', avg: '2,180.55', price: '3,904.12', change: '−1.28%', changeTone: 'down', value: '156,633.29' },
  { id: 'usdt', symbol: 'USDT', name: { zh: '泰达币', en: 'Tether' }, qty: '42,000.0000', avg: '1.00', price: '1.00', change: '0.00%', changeTone: 'flat', value: '42,000.00' },
  { id: 'wsteth', symbol: 'wstETH', name: { zh: 'Wrapped Liquid Staked Ether（Lido）', en: 'Wrapped Liquid Staked Ether (Lido)' }, qty: '2.4180', avg: '2,104.30', price: '4,188.90', change: '+0.86%', changeTone: 'up', value: '10,128.76' },
  { id: 'arb', symbol: 'ARB', name: { zh: 'Arbitrum', en: 'Arbitrum' }, qty: '8,400.0000', avg: '1.12', price: '0.9420', change: '−15.89%', changeTone: 'down', value: '7,912.80' },
  { id: 'doge', symbol: 'DOGE', name: { zh: '狗狗币', en: 'Dogecoin' }, qty: '0.0000', avg: '—', price: '0.3842', change: '—', changeTone: 'flat', value: '—', idle: true },
  { id: 'op', symbol: 'OP', name: { zh: 'Optimism', en: 'Optimism' }, qty: '0.0000', avg: '2.04', price: '1.86', change: '−8.82%', changeTone: 'down', value: '—', idle: true },
]

export const orders: OrderRow[] = [
  { id: 'o1', pair: 'BTC/USDT', side: { zh: '买入', en: 'Buy' }, sideTone: 'up', price: '93,880.10', qty: '0.4200 / 0.6000', filled: '70%', time: { zh: '2 分钟前', en: '2 min ago' } },
  { id: 'o2', pair: 'SOL/USDT', side: { zh: '卖出', en: 'Sell' }, sideTone: 'down', price: '214.20', qty: '12.0000 / 12.0000', filled: '100%', time: { zh: '18 分钟前', en: '18 min ago' } },
  { id: 'o3', pair: 'ETH/USDT', side: { zh: '买入', en: 'Buy' }, sideTone: 'up', price: '3,820.00', qty: '4.0000 / 10.0000', filled: '40%', time: { zh: '1 小时前', en: '1 hour ago' } },
]

export const limits: LimitRow[] = [
  { id: 'l1', scope: { zh: '单笔下单限额', en: 'Per-order limit' }, limit: '$500,000', used: '$310,000', usage: 62, state: { zh: '正常', en: 'Normal' }, stateTone: 'up' },
  { id: 'l2', scope: { zh: '日累计限额', en: 'Daily cumulative' }, limit: '$2,000,000', used: '$820,000', usage: 41, state: { zh: '正常', en: 'Normal' }, stateTone: 'up' },
  { id: 'l3', scope: { zh: '杠杆上限', en: 'Max leverage' }, limit: '10.0x', used: '7.0x', usage: 70, state: { zh: '接近上限', en: 'Near cap' }, stateTone: 'down' },
  { id: 'l4', scope: { zh: '提币白名单', en: 'Withdrawal whitelist' }, limit: '4 个地址', used: '4 个地址', usage: 100, state: { zh: '已满', en: 'Full' }, stateTone: 'flat' },
]
