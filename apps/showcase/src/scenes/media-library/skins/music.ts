import type { SceneSkin } from '../schemas'

/**
 * Music skin. The stress values are deliberate:
 *   -「夜航西飞（Live 2026 重制版）」 is the long-title case (18 chars, wraps to 2 lines)
 *   -「凌晨四点的便利店」 carries the extreme value (1,284 tracks)
 *   -「无人的海边」 is the draft with an empty meta (`—`), testing placeholders
 *   -「城市失重」 is removed, testing the status treatment
 * English strings are 30–50% longer on purpose: they are the length test.
 */
export const musicSkin: SceneSkin = {
  id: 'music',
  name: { zh: '音乐 App', en: 'Music app' },
  brand: { zh: '声场', en: 'SOUNDFIELD' },
  pageTitle: { zh: '今晚听 <em>夜航</em>', en: 'Tonight: <em>Night Flight</em>' },
  pageLead: {
    zh: '12 个歌单 · 最近同步于 3 分钟前',
    en: '12 playlists · synced 3 minutes ago',
  },
  searchPlaceholder: { zh: '搜索曲目、专辑或艺人', en: 'Search tracks, albums or artists' },
  actions: {
    play: { zh: '播放', en: 'Play' },
    more: { zh: '更多', en: 'More' },
  },
  nav: [
    {
      id: 'discover',
      label: { zh: '发现', en: 'Discover' },
      items: [
        { id: 'for-you', label: { zh: '为你推荐', en: 'For you' } },
        { id: 'new-releases', label: { zh: '新歌速递', en: 'New releases' } },
      ],
    },
    {
      id: 'library',
      label: { zh: '曲库', en: 'Library' },
      items: [
        { id: 'playlists', label: { zh: '歌单', en: 'Playlists' }, count: 12 },
        { id: 'albums', label: { zh: '专辑', en: 'Albums' } },
        { id: 'artists', label: { zh: '艺人', en: 'Artists' } },
        { id: 'local', label: { zh: '本地文件', en: 'Local files' }, disabled: true },
      ],
    },
    {
      id: 'recent',
      label: { zh: '最近', en: 'Recent' },
      items: [
        { id: 'recent-played', label: { zh: '最近播放', en: 'Recently played' } },
        { id: 'downloads', label: { zh: '离线下载', en: 'Downloads' }, count: 3 },
      ],
    },
  ],
  filters: [
    { zh: '全部', en: 'All' },
    { zh: '歌单', en: 'Playlists' },
    { zh: '专辑', en: 'Albums' },
    { zh: '艺人', en: 'Artists' },
  ],
  kindLabels: {
    playlist: { zh: '歌单', en: 'Playlist' },
    album: { zh: '专辑', en: 'Album' },
    artist: { zh: '艺人', en: 'Artist' },
    movie: { zh: '电影', en: 'Movie' },
    series: { zh: '剧集', en: 'Series' },
  },
  statusLabels: {
    published: { zh: '已发布', en: 'Published' },
    draft: { zh: '草稿', en: 'Draft' },
    removed: { zh: '已下架', en: 'Removed' },
  },
  cards: [
    {
      id: 'night-flight',
      title: { zh: '夜航西飞（Live 2026 重制版）', en: 'Night Flight Westbound (Live 2026 Remaster)' },
      meta: { zh: '32 首 · 128 分钟', en: '32 tracks · 128 min' },
      kind: 'playlist',
      status: 'published',
      badge: { zh: 'Hi-Res', en: 'Hi-Res' },
      tone: 1,
    },
    {
      id: 'empty-coast',
      title: { zh: '无人的海边', en: 'The Empty Coast' },
      meta: { zh: '0 首 · —', en: '0 tracks · —' },
      kind: 'album',
      status: 'draft',
      badge: null,
      tone: 2,
    },
    {
      id: 'interlude',
      title: { zh: '间奏', en: 'Interlude' },
      meta: { zh: '3 首 · 9 分钟', en: '3 tracks · 9 min' },
      kind: 'album',
      status: 'published',
      badge: null,
      tone: 3,
    },
    {
      id: 'convenience-store',
      title: { zh: '凌晨四点的便利店', en: 'Convenience Store at 4 A.M.' },
      meta: { zh: '1,284 首 · 6,412 分钟', en: '1,284 tracks · 6,412 min' },
      kind: 'playlist',
      status: 'published',
      badge: { zh: 'Hi-Res', en: 'Hi-Res' },
      tone: 2,
    },
    {
      id: 'weightless-city',
      title: { zh: '城市失重', en: 'Weightless City' },
      meta: { zh: '11 首 · 46 分钟', en: '11 tracks · 46 min' },
      kind: 'album',
      status: 'removed',
      badge: null,
      tone: 3,
    },
    {
      id: 'southern-migrants',
      title: { zh: '南方候鸟', en: 'Southern Migrants' },
      meta: { zh: '58 首 · 214 分钟', en: '58 tracks · 214 min' },
      kind: 'playlist',
      status: 'published',
      badge: null,
      tone: 1,
    },
  ],
}
