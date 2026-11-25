export const foundationModules = [
  ['colors', '颜色', 'Colors'],
  ['typography', '排版', 'Typography'],
  ['icons', '图标', 'Iconography'],
  ['spacing', '间距与尺寸', 'Spacing & Sizing'],
  ['radius', '圆角与形状', 'Radius & Shapes'],
  ['borders', '边框与阴影', 'Borders & Shadows'],
  ['effects', '视觉效果', 'Effects'],
  ['grid', '布局与栅格', 'Layout & Grid'],
  ['motion', '动效', 'Motion'],
] as const

export const colorGroups = [
  {
    id: 'accent', title: ['品牌主色', 'Brand / Accent'],
    colors: [
      ['--fg-accent-primary', '主色', 'Accent'],
      ['--fg-accent-light-3', '浅色 3 · 悬停映射', 'Light 3 · Hover mapping'],
      ['--fg-accent-light-5', '浅色 5', 'Light 5'],
      ['--fg-accent-light-7', '浅色 7', 'Light 7'],
      ['--fg-accent-light-8', '浅色 8', 'Light 8'],
      ['--fg-accent-light-9', '浅色 9', 'Light 9'],
      ['--fg-accent-dark-2', '深色 2 · 按压映射', 'Dark 2 · Active mapping'],
    ],
  },
  {
    id: 'semantic', title: ['语义状态', 'Semantic Colors'],
    colors: [
      ['--fg-status-success', '成功', 'Success'],
      ['--fg-status-warning', '提示', 'Warning'],
      ['--fg-status-danger', '错误', 'Danger'],
      ['--fg-accent-cyan', '信息强调', 'Info accent'],
    ],
  },
  {
    id: 'surface', title: ['表面', 'Surface Colors'],
    colors: [
      ['--fg-canvas', '画布', 'Canvas'],
      ['--fg-surface-base', '表面 / 浮层底色', 'Surface / Popper base'],
      ['--fg-surface-deep', '深层底色', 'Recessed base'],
      ['--fg-fill-light', '轻填充 / 悬停', 'Light fill / Hover'],
      ['--fg-overlay-mask', '遮罩', 'Overlay mask'],
    ],
  },
  {
    id: 'text', title: ['文字与边界', 'Text & Border'],
    colors: [
      ['--fg-text-primary', '主文字', 'Text primary'],
      ['--fg-text-regular', '常规文字', 'Text regular'],
      ['--fg-text-secondary', '次级文字', 'Text secondary'],
      ['--fg-text-muted', '弱化文字', 'Text muted'],
      ['--fg-border-strong', '控件边框', 'Control border'],
      ['--fg-divider', '分隔线', 'Divider'],
    ],
  },
] as const

export const typeRoles = [
  ['display', 'Display'], ['h1', 'H1'], ['h2', 'H2'], ['h3', 'H3'],
  ['body-lg', 'Body LG'], ['body', 'Body'], ['small', 'Small'], ['caption', 'Caption'],
] as const
export const typeProperties = ['size', 'weight', 'leading'] as const
export type TypeRole = typeof typeRoles[number][0]
export const typeToken = (role: TypeRole, property: typeof typeProperties[number]) => `--uds-type-${role}-${property}`

const coreSpacingSteps = ['1', '2', '3', '4', '5', '6', '8']
export const coreSpacingTokens = coreSpacingSteps.map(step => `--uds-space-${step}`)
export const spacingTokens = [...coreSpacingSteps, '10'].map(step => `--fg-space-${step}`)
export const densityRoles = [
  ['compact', 'small', '紧凑', 'Compact'],
  ['standard', 'default', '标准', 'Standard'],
  ['comfortable', 'large', '宽松', 'Comfortable'],
] as const
export const densityProperties = ['control-height', 'field-height', 'control-padding-x', 'control-gap'] as const
export const radiusRoles = [
  ['compact', '紧凑', 'Compact'], ['standard', '标准', 'Standard'], ['card', '卡片', 'Card'],
  ['panel', '面板', 'Panel'], ['pill', '胶囊', 'Pill'],
] as const

export const borderSamples = [
  ['--fg-divider', '分隔线', 'Divider'],
  ['--fg-surface-border', '安静表面', 'Quiet surface'],
  ['--fg-border-strong', '控件边界', 'Control boundary'],
  ['--fg-focus-light', '聚焦描边', 'Focus ring'],
] as const

export const shadowSamples = [
  ['--fg-popper-shadow', '短时浮层', 'Popper lift', '菜单与短时提示', 'Menus and brief feedback'],
] as const

export const effectSamples = [
  ['gradient', '--fg-accent-gradient', '强调渐变', 'Accent gradient', '强调片段', 'Accent details'],
  ['tint', '--fg-accent-soft', '半透明叠色', 'Translucent tint', '轻量选中反馈', 'Quiet selected states'],
  ['glow', '--fg-canvas-glow', '画布光晕', 'Canvas glow', '背景环境光', 'Ambient canvas light'],
  ['opacity', '--uds-state-disabled-opacity', '透明度', 'Opacity', '减弱非活动内容', 'Subdue inactive content'],
  ['mask', '--fg-overlay-mask', '浮层遮罩', 'Overlay mask', '弱化浮层背后的页面', 'Dim content behind an overlay'],
] as const

export const layoutTokens = [
  '--fg-container-max', '--fg-page-pad-x', '--fg-space-5', '--fg-grid-gap',
  '--fg-stack-gap', '--fg-flow-gap', '--fg-section-gap',
]
export const motionTokens = ['--uds-motion-fast', '--uds-motion-standard', '--uds-easing-standard'] as const

export const foundationTokens = [...new Set([
  ...colorGroups.flatMap(group => group.colors.map(([token]) => token)),
  '--uds-font-family-ui', ...typeRoles.flatMap(([role]) => typeProperties.map(property => typeToken(role, property))),
  ...spacingTokens, ...coreSpacingTokens,
  ...densityRoles.flatMap(([role]) => densityProperties.map(property => `--uds-${property}-${role}`)),
  ...radiusRoles.map(([role]) => `--fg-radius-${role}`),
  ...borderSamples.map(([token]) => token), ...shadowSamples.map(([token]) => token),
  ...effectSamples.map(([, token]) => token),
  '--fg-focus-halo',
  ...layoutTokens, ...motionTokens,
])]
