/**
 * Scene schema — the part that a skin may NOT change.
 *
 * A scene has three layers:
 *   schema (this file)  field structure: how many fields a card has, what a nav
 *                       group is, which statuses exist          → fixed
 *   skin (skins/*.ts)   lexicon and values: "歌单" vs "剧集"       → swappable
 *   data                the stress values themselves              → fixed roles
 *
 * Keeping the split means a skin can never force a new layout: if a skin needs
 * a field the schema does not have, the prototype is wrong, not the skin.
 */

export interface LocalizedText {
  zh: string
  en: string
}

/** Statuses a scene is allowed to express. Each one has to be rendered. */
export type MediaStatus = 'published' | 'draft' | 'removed'

export type MediaKind = 'playlist' | 'album' | 'artist' | 'movie' | 'series'

export interface NavItem {
  id: string
  label: LocalizedText
  /** Right-aligned counter. Proves the nav can carry a number. */
  count?: number
  /** Proves the disabled treatment exists. */
  disabled?: boolean
}

export interface NavGroup {
  id: string
  label: LocalizedText
  items: NavItem[]
}

export interface MediaCardItem {
  id: string
  title: LocalizedText
  /** One line of metadata: numbers + units. Must never wrap past one line. */
  meta: LocalizedText
  kind: MediaKind
  status: MediaStatus
  /** Quality badge such as Hi-Res. `null` renders no badge. */
  badge: LocalizedText | null
  /** Cover tone, so covers differ without shipping images. */
  tone: 1 | 2 | 3
}

export interface SceneSkin {
  id: string
  name: LocalizedText
  brand: LocalizedText
  pageTitle: LocalizedText
  pageLead: LocalizedText
  searchPlaceholder: LocalizedText
  actions: {
    play: LocalizedText
    more: LocalizedText
  }
  nav: NavGroup[]
  filters: LocalizedText[]
  /** Which kind labels to show on covers. */
  kindLabels: Record<MediaKind, LocalizedText>
  statusLabels: Record<MediaStatus, LocalizedText>
  cards: MediaCardItem[]
}

/** Resolve a localized string for the active locale. */
export const pick = (text: LocalizedText, locale: string): string =>
  locale.toLowerCase().startsWith('zh') ? text.zh : text.en
