import type { LocalizedText } from './schemas'

/**
 * Scene declaration — the contract a renderer has to satisfy.
 *
 * `requires` lists materials the skeleton needs. `supportedBy` lists adapters
 * that can actually deliver them; a mode missing from this list must show a
 * downgrade notice instead of pretending to work.
 */
export const mediaLibraryScene = {
  id: 'media-library',
  name: { zh: '媒体库', en: 'Media library' } as LocalizedText,
  skins: ['music', 'video'] as const,

  /**
   * Every entry is a component id from components/coverage.json. If a scene
   * needs something that is not in that inventory, the scene is wrong.
   */
  requires: ['layout', 'menu', 'card', 'segmented', 'input', 'tag', 'divider'],

  /**
   * This prototype uses no behavioural material at all — no table, no select,
   * no dialog. That is why the adapter axis is empty here, and why native CSS
   * is enough. It is a conclusion, not a gap.
   */
  supportedBy: ['native'] as const,

  /** What this screen exists to prove. Deleting a claim means deleting work. */
  proves: [
    { zh: '六张 A 档卡片相邻不互相干扰', en: 'Six A-tier cards side by side, no interference' },
    { zh: '超长标题两行截断', en: 'Long titles clamp to two lines' },
    { zh: '空值占位（0 首 · —）', en: 'Empty values render a placeholder' },
    { zh: '草稿 / 已下架状态可辨', en: 'Draft and removed states are distinguishable' },
    { zh: 'quiet 按钮嵌在玻璃卡内不叠材质', en: 'Quiet button sits on glass without a second layer' },
    { zh: '换皮肤不动骨架', en: 'Swapping the skin never moves the skeleton' },
  ] as LocalizedText[],

  notes: {
    adapterAxis: {
      zh: '这个原型不含表格、下拉、对话框等行为物料，所以适配器轴没有差异——需要这些物料的原型（监控面板）才会出现三份实现。',
      en: 'This prototype uses no behavioural materials (table, select, dialog), so the adapter axis is empty. Prototypes that need them (monitor) are where three implementations appear.',
    },
  },
} as const
