/**
 * Types for the admin console prototype.
 *
 * Numbers are pre-formatted strings on purpose: a demo must show the real
 * typographic behaviour (thousands separators, tabular figures, the `—` used for
 * an empty cell) instead of whatever a formatter happens to output on the day.
 */

export interface LocalizedText {
  zh: string
  en: string
}

/** Red = up, green = down, following the Chinese market convention. */
export type Tone = 'up' | 'down' | 'flat'

export interface Kpi {
  id: string
  label: LocalizedText
  value: string
  delta?: string
  tone?: Tone
  meta?: LocalizedText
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
  /** Renders the action pair as disabled — used for zero-balance rows. */
  idle?: boolean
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

export const pick = (text: LocalizedText, locale: string): string =>
  locale.toLowerCase().startsWith('zh') ? text.zh : text.en
