import type { ActivityItem, Allocation, Holding, Kpi, LocalizedText } from './types'

/**
 * Virtual-currency content for the admin console.
 *
 * The numbers are internally consistent (quantity × price = value, the four
 * allocations add to 100), because a demo that contradicts itself is the fastest
 * way to lose the reader. Three rows exist to stress the layout:
 *   wstETH — the long asset name that must clamp, not wrap the row taller
 *   DOGE   — zero balance, every numeric cell falls back to `—`
 *   ARB    — the extreme value (-15.89%) that must still align with the others
 */

export const consoleMeta = {
  product: { zh: '资金台', en: 'TREASURY DESK' } as LocalizedText,
  workspace: { zh: '主账户 · 现货', en: 'Main account · Spot' } as LocalizedText,
  user: { zh: '林澈', en: 'Lin Che' } as LocalizedText,
  userRole: { zh: '风控管理员', en: 'Risk admin' } as LocalizedText,
  syncedAt: { zh: '14 秒前同步', en: 'Synced 14s ago' } as LocalizedText,
}

export const navGroups: { id: string; label: LocalizedText; items: { id: string; label: LocalizedText; count?: number; disabled?: boolean }[] }[] = [
  {
    id: 'main',
    label: { zh: '总览', en: 'Overview' },
    items: [
      { id: 'dashboard', label: { zh: '资产概览', en: 'Assets' } },
      { id: 'positions', label: { zh: '持仓', en: 'Positions' }, count: 9 },
      { id: 'orders', label: { zh: '委托订单', en: 'Open orders' }, count: 3 },
    ],
  },
  {
    id: 'risk',
    label: { zh: '风控', en: 'Risk' },
    items: [
      { id: 'limits', label: { zh: '限额与保证金', en: 'Limits' } },
      { id: 'alerts', label: { zh: '告警规则', en: 'Alerts' } },
      { id: 'audit', label: { zh: '审计日志', en: 'Audit log' }, disabled: true },
    ],
  },
]

export const rangeOptions: LocalizedText[] = [
  { zh: '今日', en: 'Today' },
  { zh: '近 7 天', en: '7 days' },
  { zh: '近 30 天', en: '30 days' },
]

export const kpis: Kpi[] = [
  {
    id: 'total',
    label: { zh: '总资产估值', en: 'Total value' },
    value: '$1,159,124.97',
    delta: '+$16,842.30 (+1.47%)',
    tone: 'up',
    meta: { zh: '较昨日收盘', en: 'vs. yesterday close' },
  },
  {
    id: 'realized',
    label: { zh: '24h 已实现盈亏', en: '24h realized PnL' },
    value: '+$4,281.60',
    delta: '+0.37%',
    tone: 'up',
    meta: { zh: '共 14 笔成交', en: '14 fills' },
  },
  {
    id: 'unrealized',
    label: { zh: '未实现盈亏', en: 'Unrealized PnL' },
    value: '−$8,930.44',
    delta: '−0.77%',
    tone: 'down',
    meta: { zh: '3 个币种浮亏', en: '3 positions under water' },
  },
  {
    id: 'margin',
    label: { zh: '保证金率', en: 'Margin ratio' },
    value: '248.6%',
    meta: { zh: '强平线 80%', en: 'Liquidation at 80%' },
  },
]

export const holdings: Holding[] = [
  {
    id: 'btc',
    symbol: 'BTC',
    name: { zh: '比特币', en: 'Bitcoin' },
    qty: '8.2041',
    avg: '63,204.00',
    price: '94,128.40',
    change: '+2.41%',
    changeTone: 'up',
    value: '772,239.80',
  },
  {
    id: 'eth',
    symbol: 'ETH',
    name: { zh: '以太坊', en: 'Ethereum' },
    qty: '40.1200',
    avg: '2,180.55',
    price: '3,904.12',
    change: '−1.28%',
    changeTone: 'down',
    value: '156,633.29',
  },
  {
    id: 'sol',
    symbol: 'SOL',
    name: { zh: 'Solana', en: 'Solana' },
    qty: '800.5000',
    avg: '88.40',
    price: '212.63',
    change: '+6.72%',
    changeTone: 'up',
    value: '170,210.32',
  },
  {
    id: 'wsteth',
    symbol: 'wstETH',
    name: { zh: 'Wrapped Liquid Staked Ether（Lido）', en: 'Wrapped Liquid Staked Ether (Lido)' },
    qty: '2.4180',
    avg: '2,104.30',
    price: '4,188.90',
    change: '+0.86%',
    changeTone: 'up',
    value: '10,128.76',
  },
  {
    id: 'arb',
    symbol: 'ARB',
    name: { zh: 'Arbitrum', en: 'Arbitrum' },
    qty: '8,400.0000',
    avg: '1.12',
    price: '0.9420',
    change: '−15.89%',
    changeTone: 'down',
    value: '7,912.80',
  },
  {
    id: 'usdt',
    symbol: 'USDT',
    name: { zh: '泰达币', en: 'Tether' },
    qty: '42,000.0000',
    avg: '1.00',
    price: '1.00',
    change: '0.00%',
    changeTone: 'flat',
    value: '42,000.00',
  },
  {
    id: 'doge',
    symbol: 'DOGE',
    name: { zh: '狗狗币', en: 'Dogecoin' },
    qty: '0.0000',
    avg: '—',
    price: '0.3842',
    change: '—',
    changeTone: 'flat',
    value: '—',
    idle: true,
  },
  {
    id: 'op',
    symbol: 'OP',
    name: { zh: 'Optimism', en: 'Optimism' },
    qty: '0.0000',
    avg: '2.04',
    price: '1.86',
    change: '−8.82%',
    changeTone: 'down',
    value: '—',
    idle: true,
  },
]

export const allocations: Allocation[] = [
  { id: 'btc', label: { zh: 'BTC', en: 'BTC' }, pct: 66.6, alpha: 1 },
  { id: 'sol', label: { zh: 'SOL', en: 'SOL' }, pct: 14.7, alpha: 0.72 },
  { id: 'eth', label: { zh: 'ETH', en: 'ETH' }, pct: 13.5, alpha: 0.52 },
  { id: 'stable', label: { zh: '稳定币', en: 'Stable' }, pct: 3.6, alpha: 0.34 },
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
]
