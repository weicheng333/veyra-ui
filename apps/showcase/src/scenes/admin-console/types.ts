/**
 * Types for the admin console prototype.
 *
 * Money is pre-formatted text on purpose: a demo has to show real typographic
 * behaviour (thousands separators, tabular figures, `—` for an empty cell)
 * instead of whatever a formatter outputs on the day.
 */

export interface LocalizedText {
  zh: string
  en: string
}

/** Red = up, green = down, following the Chinese market convention. */
export type Tone = 'up' | 'down' | 'flat'

export type ViewId = 'overview' | 'positions' | 'orders' | 'risk' | 'settings'

export type IconName =
  | 'grid'
  | 'bars'
  | 'list'
  | 'shield'
  | 'gear'
  | 'wallet'
  | 'trend'
  | 'swap'
  | 'search'
  | 'bell'

export interface Kpi {
  id: string
  label: LocalizedText
  value: string
  delta?: string
  tone?: Tone
  meta?: LocalizedText
  icon: IconName
  /** Normalised 0–1 sparkline samples; the card draws them as a mini line. */
  spark: number[]
}

export interface SeriesPoint {
  label: string
  value: number
}

export interface Allocation {
  id: string
  label: LocalizedText
  pct: number
  alpha: number
}

export interface ActivityItem {
  id: string
  text: LocalizedText
  time: LocalizedText
  tone: Tone
}

export interface RankingRow {
  id: string
  name: string
  sub: LocalizedText
  value: string
  delta?: string
  tone?: Tone
}

export interface Holding {
  id: string
  symbol: string
  name: LocalizedText
  qty: string
  avg: string
  price: string
  change: string
  changeTone: Tone
  value: string
  idle?: boolean
}

export interface OrderRow {
  id: string
  pair: string
  side: LocalizedText
  sideTone: Tone
  price: string
  qty: string
  filled: string
  time: LocalizedText
}

export interface LimitRow {
  id: string
  scope: LocalizedText
  limit: string
  used: string
  usage: number
  state: LocalizedText
  stateTone: Tone
}

export const pick = (text: LocalizedText, locale: string): string =>
  locale.toLowerCase().startsWith('zh') ? text.zh : text.en

/** A rendered table cell: text plus optional semantic tone or inline bar. */
export interface TableCell {
  text: string
  tone?: Tone
  /** 0–100 progress bar drawn under the text. */
  bar?: number
  /** Muted second line (asset full name). */
  hint?: string
}

export interface TableColumn {
  key: string
  label: string
  align?: 'left' | 'right'
  minWidth?: number
}

export interface TableRow {
  id: string
  /** Row-level disabled state, used by the asset rows with a zero balance. */
  disabled?: boolean
  cells: Record<string, TableCell>
}
