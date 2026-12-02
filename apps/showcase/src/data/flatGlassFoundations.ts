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

export const softReliefColorGroups = [
  {
    id: 'accent', title: ['品牌主色与轮廓光', 'Accent & Contour Lumen'],
    colors: [
      ['--accent', '交互强调色', 'Interactive accent'],
      ['--lk-glow', '物理轮廓光色', 'Contour glow'],
      ['--el-color-primary-light-3', '浅色 3 · 悬停映射', 'Light 3 · Hover mapping'],
      ['--el-color-primary-light-5', '浅色 5', 'Light 5'],
      ['--el-color-primary-light-7', '浅色 7 · 轻染色', 'Light 7 · Tint'],
      ['--el-color-primary-dark-2', '深色 2 · 按压映射', 'Dark 2 · Active mapping'],
      ['--lk-edge', '焦点光环色', 'Focus rim color'],
    ],
  },
  {
    id: 'semantic', title: ['语义状态', 'Semantic Colors'],
    colors: [
      ['--el-color-success', '成功', 'Success'],
      ['--el-color-warning', '提示', 'Warning'],
      ['--el-color-danger', '错误', 'Danger'],
      ['--el-color-info', '信息', 'Info'],
    ],
  },
  {
    id: 'surface', title: ['画布与表面层级', 'Canvas & Surface Hierarchy'],
    colors: [
      ['--bg', '画布', 'Canvas'],
      ['--lk-panel', '实色面板 / 浮层', 'Solid panel / Popper'],
      ['--surface', '柔和表面', 'Soft surface'],
      ['--soft', '浅填充 / 轨道底色', 'Soft fill / Track'],
      ['--el-mask-color', '浮层遮罩', 'Overlay mask'],
    ],
  },
  {
    id: 'text', title: ['文字与边界', 'Text & Border'],
    colors: [
      ['--fg', '主文字', 'Text primary'],
      ['--muted', '次级弱化文字', 'Muted text'],
      ['--strong-line', '控件强边框', 'Control border'],
      ['--line', '发丝分隔线', 'Hairline divider'],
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
export const softReliefSpacingTokens = [...coreSpacingTokens, '--sr-space-10']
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

export const softReliefBorderSamples = [
  ['--line', '分隔线 / 发丝边', 'Divider / Hairline'],
  ['--strong-line', '控件边界', 'Control boundary'],
  ['--lk-edge', '2px 焦点轮廓', '2px focus rim'],
] as const

export const foundationTokens = [...new Set([
  ...colorGroups.flatMap(group => group.colors.map(([token]) => token)),
  '--uds-font-family-ui', '--fg-accent-gradient', '--fg-canvas-glow', '--fg-focus-halo',
  ...typeRoles.flatMap(([role]) => typeProperties.map(property => typeToken(role, property))),
  ...spacingTokens, ...coreSpacingTokens,
  ...densityRoles.flatMap(([role]) => densityProperties.map(property => `--uds-${property}-${role}`)),
  ...radiusRoles.map(([role]) => `--fg-radius-${role}`),
  ...borderSamples.map(([token]) => token),
])]

export const softReliefFoundationTokens = [...new Set([
  ...softReliefColorGroups.flatMap(group => group.colors.map(([token]) => token)),
  '--sans', '--brand-font', '--mono', '--lk-raised', '--lk-well',
  ...typeRoles.flatMap(([role]) => typeProperties.map(property => typeToken(role, property))),
  ...softReliefSpacingTokens,
  ...densityRoles.flatMap(([role]) => densityProperties.map(property => `--uds-${property}-${role}`)),
  ...radiusRoles.map(([role]) => `--sr-radius-${role}`),
  ...softReliefBorderSamples.map(([token]) => token),
])]
