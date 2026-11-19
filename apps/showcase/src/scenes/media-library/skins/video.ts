import type { SceneSkin } from '../schemas'

/**
 * Video skin. Same schema, same layout, different lexicon.
 *
 * This file exists to prove one thing: swapping the skin must not move the
 * skeleton. If rendering this skin requires touching the layout or adding a
 * component, the prototype is wrong — not the skin.
 */
export const videoSkin: SceneSkin = {
  id: 'video',
  name: { zh: '视频专辑页', en: 'Video library' },
  brand: { zh: '放映室', en: 'SCREENING ROOM' },
  pageTitle: { zh: '本周新片 <em>上线</em>', en: 'New this week' },
  pageLead: {
    zh: '48 部影片 · 更新于今天 09:20',
    en: '48 titles · updated today at 09:20',
  },
  searchPlaceholder: { zh: '搜索影片、剧集或导演', en: 'Search titles, series or directors' },
  actions: {
    play: { zh: '播放', en: 'Play' },
    more: { zh: '详情', en: 'Details' },
  },
  nav: [
    {
      id: 'discover',
      label: { zh: '发现', en: 'Discover' },
      items: [
        { id: 'home', label: { zh: '首页推荐', en: 'Home' } },
        { id: 'premiere', label: { zh: '新片首映', en: 'Premieres' } },
      ],
    },
    {
      id: 'library',
      label: { zh: '片库', en: 'Catalogue' },
      items: [
        { id: 'movies', label: { zh: '电影', en: 'Movies' }, count: 48 },
        { id: 'series', label: { zh: '剧集', en: 'Series' } },
        { id: 'documentary', label: { zh: '纪录片', en: 'Documentaries' } },
        { id: 'unavailable', label: { zh: '仅限会员', en: 'Members only' }, disabled: true },
      ],
    },
    {
      id: 'recent',
      label: { zh: '最近', en: 'Recent' },
      items: [
        { id: 'continue', label: { zh: '继续观看', en: 'Continue watching' } },
        { id: 'offline', label: { zh: '离线缓存', en: 'Offline' }, count: 2 },
      ],
    },
  ],
  filters: [
    { zh: '全部', en: 'All' },
    { zh: '电影', en: 'Movies' },
    { zh: '剧集', en: 'Series' },
    { zh: '纪录片', en: 'Docs' },
  ],
  kindLabels: {
    playlist: { zh: '片单', en: 'Collection' },
    album: { zh: '合集', en: 'Anthology' },
    artist: { zh: '导演', en: 'Director' },
    movie: { zh: '电影', en: 'Movie' },
    series: { zh: '剧集', en: 'Series' },
  },
  statusLabels: {
    published: { zh: '已上线', en: 'Live' },
    draft: { zh: '待审', en: 'In review' },
    removed: { zh: '已下线', en: 'Offline' },
  },
  cards: [
    {
      id: 'long-take',
      title: { zh: '一镜到底：海边十二小时（导演剪辑完整版）', en: 'One Take: Twelve Hours by the Sea (Director’s Complete Cut)' },
      meta: { zh: '1 部 · 248 分钟', en: '1 title · 248 min' },
      kind: 'movie',
      status: 'published',
      badge: { zh: '4K', en: '4K' },
      tone: 3,
    },
    {
      id: 'silent-station',
      title: { zh: '沉默车站', en: 'The Silent Station' },
      meta: { zh: '0 集 · —', en: '0 episodes · —' },
      kind: 'series',
      status: 'draft',
      badge: null,
      tone: 1,
    },
    {
      id: 'short',
      title: { zh: '雾', en: 'Fog' },
      meta: { zh: '1 部 · 12 分钟', en: '1 title · 12 min' },
      kind: 'movie',
      status: 'published',
      badge: null,
      tone: 2,
    },
    {
      id: 'archive',
      title: { zh: '城市档案：1998 至 2026', en: 'City Archive: 1998 to 2026' },
      meta: { zh: '1,284 集 · 6,412 分钟', en: '1,284 episodes · 6,412 min' },
      kind: 'series',
      status: 'published',
      badge: { zh: '4K', en: '4K' },
      tone: 1,
    },
    {
      id: 'withdrawn',
      title: { zh: '退潮之后', en: 'After the Tide' },
      meta: { zh: '1 部 · 96 分钟', en: '1 title · 96 min' },
      kind: 'movie',
      status: 'removed',
      badge: null,
      tone: 2,
    },
    {
      id: 'migration',
      title: { zh: '候鸟计划', en: 'Migration Project' },
      meta: { zh: '8 集 · 384 分钟', en: '8 episodes · 384 min' },
      kind: 'series',
      status: 'published',
      badge: null,
      tone: 3,
    },
  ],
}
