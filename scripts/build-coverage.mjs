/**
 * Builds the adapter coverage inventory.
 *
 * Decisions (theme / conditional / skip) are curated here, because they are
 * design judgements, not something a grep can answer. Status is detected from
 * the real CSS: if neither the theme package nor an adapter paints a component,
 * the inventory says so instead of pretending.
 *
 * Outputs:
 *   packages/theme-flat-glass/components/coverage.json  (machinable)
 *   docs/themes/flat-glass/ADAPTER_COVERAGE.md                            (human)
 *
 * Run: node scripts/build-coverage.mjs
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { buildAppearanceCapabilities } from './component-appearances.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { version: elementPlusVersion } = createRequire(resolve(root, 'apps/showcase/package.json'))('element-plus/package.json')
const themeCss = readFileSync(resolve(root, 'packages/theme-flat-glass/css/index.css'), 'utf8')
const epCss = readFileSync(resolve(root, 'packages/theme-flat-glass/adapters/element-plus/index.css'), 'utf8')

/**
 * decision:
 *   theme       — 通用场景高频出现，必须有材质 / 文字 / 状态色，必须跟配色
 *   conditional — 结构复杂或低频，先继承通用 popper / 表面规则，出问题再补
 *   skip        — 内容由媒体或纯行为主导，主题不该介入
 *
 * native: 主题包自带的等价类（没有就写 null，表示原生做不到）
 */
const components = [
  { id: 'button', zh: '按钮', ep: 'el-button', native: '.fg-button', decision: 'theme' },
  { id: 'input', zh: '输入框', ep: 'el-input', native: null, decision: 'theme' },
  { id: 'input-number', zh: '数字输入框', ep: 'el-input-number', native: null, decision: 'theme' },
  { id: 'textarea', zh: '多行输入', ep: 'el-textarea', native: null, decision: 'theme' },
  { id: 'select', zh: '下拉选择', ep: 'el-select', native: null, decision: 'theme' },
  { id: 'checkbox', zh: '复选框', ep: 'el-checkbox', native: null, decision: 'theme' },
  { id: 'radio', zh: '单选框', ep: 'el-radio', native: null, decision: 'theme' },
  { id: 'switch', zh: '开关', ep: 'el-switch', native: null, decision: 'theme' },
  { id: 'slider', zh: '滑块', ep: 'el-slider', native: null, decision: 'theme' },
  { id: 'form', zh: '表单容器', ep: 'el-form', native: null, decision: 'theme' },
  { id: 'table', zh: '表格', ep: 'el-table', native: null, decision: 'theme' },
  { id: 'pagination', zh: '分页', ep: 'el-pagination', native: null, decision: 'theme' },
  { id: 'tag', zh: '标签', ep: 'el-tag', native: '.fg-tag', decision: 'theme' },
  { id: 'progress', zh: '进度条', ep: 'el-progress', native: '.fg-progress', decision: 'theme' },
  { id: 'tree', zh: '树', ep: 'el-tree', native: null, decision: 'theme' },
  { id: 'badge', zh: '徽标', ep: 'el-badge', native: '.fg-badge', decision: 'theme' },
  { id: 'card', zh: '卡片', ep: 'el-card', native: '.fg-card', decision: 'theme' },
  { id: 'divider', zh: '分割线', ep: 'el-divider', native: '.fg-divider', decision: 'theme' },
  { id: 'empty', zh: '空状态', ep: 'el-empty', native: '.fg-state-empty', decision: 'theme' },
  { id: 'skeleton', zh: '骨架屏', ep: 'el-skeleton', native: '.fg-skeleton-line', decision: 'theme' },
  { id: 'tooltip', zh: '文字提示', ep: 'el-popper', native: null, decision: 'theme' },
  { id: 'dialog', zh: '对话框', ep: 'el-dialog', native: null, decision: 'theme' },
  { id: 'drawer', zh: '抽屉', ep: 'el-drawer', native: null, decision: 'theme' },
  { id: 'message', zh: '轻提示', ep: 'el-message', native: null, decision: 'theme' },
  { id: 'notification', zh: '通知', ep: 'el-notification', native: null, decision: 'theme' },
  { id: 'loading', zh: '加载遮罩', ep: 'el-loading-mask', native: null, decision: 'theme' },
  { id: 'message-box', zh: '消息弹框', ep: 'el-message-box', native: null, decision: 'theme' },
  { id: 'popconfirm', zh: '气泡确认框', ep: 'el-popconfirm', native: null, decision: 'conditional' },
  { id: 'popover', zh: '气泡卡片', ep: 'el-popover', native: null, decision: 'conditional' },
  { id: 'menu', zh: '导航菜单', ep: 'el-menu', native: '.fg-sidebar', decision: 'theme' },
  { id: 'tabs', zh: '标签页', ep: 'el-tabs', native: '.fg-segmented', decision: 'theme' },
  { id: 'breadcrumb', zh: '面包屑', ep: 'el-breadcrumb', native: null, decision: 'theme' },
  { id: 'dropdown', zh: '下拉菜单', ep: 'el-dropdown', native: null, decision: 'theme' },
  { id: 'segmented', zh: '分段控制', ep: 'el-segmented', native: '.fg-segmented', decision: 'theme' },
  { id: 'statistic', zh: '数值展示', ep: 'el-statistic', native: '.fg-stat', decision: 'theme' },
  { id: 'avatar', zh: '头像', ep: 'el-avatar', native: null, decision: 'theme' },
  { id: 'alert', zh: '警告提示', ep: 'el-alert', native: '.fg-surface--note', decision: 'theme' },
  { id: 'layout', zh: '布局容器', ep: 'el-container', native: '.fg-container', decision: 'theme' },
  { id: 'link', zh: '链接', ep: 'el-link', native: null, decision: 'theme' },
  { id: 'steps', zh: '步骤条', ep: 'el-steps', native: null, decision: 'theme' },
  { id: 'collapse', zh: '折叠面板', ep: 'el-collapse', native: '.fg-collapse', decision: 'theme' },
  { id: 'timeline', zh: '时间线', ep: 'el-timeline', native: '.fg-timeline', decision: 'theme' },
  { id: 'descriptions', zh: '描述列表', ep: 'el-descriptions', native: '.fg-descriptions', decision: 'theme' },
  { id: 'date-picker', zh: '日期选择', ep: 'el-date-picker', native: null, decision: 'conditional' },
  { id: 'time-picker', zh: '时间选择', ep: 'el-time-picker', native: null, decision: 'conditional' },
  { id: 'cascader', zh: '级联选择', ep: 'el-cascader', native: null, decision: 'conditional' },
  { id: 'tree-select', zh: '树选择', ep: 'el-tree-select', native: null, decision: 'conditional' },
  { id: 'upload', zh: '上传', ep: 'el-upload', native: null, decision: 'conditional' },
  { id: 'color-picker', zh: '颜色选择', ep: 'el-color-picker', native: null, decision: 'conditional' },
  { id: 'rate', zh: '评分', ep: 'el-rate', native: null, decision: 'conditional' },
  { id: 'calendar', zh: '日历', ep: 'el-calendar', native: null, decision: 'conditional' },
  { id: 'image', zh: '图片', ep: 'el-image', native: null, decision: 'skip' },
  { id: 'result', zh: '结果页', ep: 'el-result', native: null, decision: 'theme' },
  { id: 'auto-complete', zh: '自动补全', ep: 'el-autocomplete', native: null, decision: 'conditional' },
  { id: 'carousel', zh: '轮播', ep: 'el-carousel', native: null, decision: 'skip' },
  { id: 'backtop', zh: '回到顶部', ep: 'el-backtop', native: null, decision: 'skip' },
  { id: 'anchor', zh: '锚点', ep: 'el-anchor', native: null, decision: 'skip' },
  { id: 'affix', zh: '固钉', ep: 'el-affix', native: null, decision: 'skip' },
  { id: 'watermark', zh: '水印', ep: 'el-watermark', native: null, decision: 'skip' },
  { id: 'tour', zh: '漫游引导', ep: 'el-tour', native: null, decision: 'skip' },
]

const SKIP_REASON = {
  image: '内容保持原图，加载占位和失败状态使用主题表面',
  carousel: '内容由使用方提供，主题作用于导航按钮与示例容器',
  backtop: '保留滚动行为，按钮共享主题表面',
  anchor: '纯滚动锚点，无表面',
  affix: '纯定位行为，无视觉',
  watermark: '内容就是水印本身，主题化等于改用户数据',
  tour: '引导卡片采用主题玻璃材质',
}

const status = (css, selector) => (selector && css.includes(selector) ? 'themed' : 'none')

const rows = components.map((c) => {
  const native = c.native ? status(themeCss, c.native) : 'none'
  const ep = status(epCss, '.' + c.ep)
  return {
    id: c.id,
    zh: c.zh,
    decision: c.decision,
    ep: { selector: '.' + c.ep, status: ep },
    native: { selector: c.native, status: native },
    ...(SKIP_REASON[c.id] ? { skipReason: SKIP_REASON[c.id] } : {}),
  }
})

const catalog = JSON.parse(readFileSync(resolve(root, 'apps/showcase/src/data/flatGlassShowcase.json'), 'utf8'))
const sampleSources = ['componentSamples.ts', 'elementPlusCatalog.ts'].map(file =>
  readFileSync(resolve(root, 'apps/showcase/src/data', file), 'utf8'))
const sampleIds = new Set(sampleSources.flatMap(source => [...source.matchAll(/\bid: ['"]([a-z0-9-]+)['"]/g)].map(([, id]) => id)))
const explicit = {
  'color-picker-panel': '.el-color-picker-panel',
  'date-picker-panel': '.el-picker-panel.el-date-picker.is-border',
  'input-tag': '.el-input-tag',
  'input-otp': '.el-input-otp__item',
  'virtualized-table': '.el-table-v2',
  'virtualized-tree': '.el-tree-v2',
  'page-header': '.el-page-header',
  scrollbar: '.el-scrollbar',
  splitter: '.el-splitter',
  transfer: '.el-transfer-panel',
  tour: '.el-tour',
  text: '.el-text.el-text--info',
  'time-picker': '.el-time-panel',
}
const shared = {
  'auto-complete': ['.el-input__wrapper', '.el-popper'],
  'color-picker': ['.el-color-picker__trigger', '.el-popper'],
  'datetime-picker': ['.el-input__wrapper', '.el-date-picker'],
  'time-select': ['.el-select__wrapper', '.el-popper'],
  'tree-select': ['.el-select__wrapper', '.el-tree'],
  'virtualized-select': ['.el-select__wrapper', '.el-select-dropdown__item'],
  mention: ['.el-input__wrapper', '.el-popper'],
  tooltip: ['.el-popper'],
  popconfirm: ['.el-popper'],
  popover: ['.el-popper'],
  dropdown: ['.el-dropdown-menu__item', '.el-popper'],
}
const behavior = new Set(['affix', 'config-provider', 'infinite-scroll', 'watermark'])
const showcase = catalog.map(entry => {
  const row = rows.find(item => item.id === (entry.id === 'layout-container' ? 'layout' : entry.id))
  const sharedSelectors = shared[entry.id]
  const selector = explicit[entry.id] ?? (entry.id === 'layout' ? undefined : row?.ep.selector)
  const adapter =
    entry.foundation || behavior.has(entry.id) ? 'not-applicable'
      : sharedSelectors?.every(item => epCss.includes(item)) ? 'shared'
      : selector && epCss.includes(selector) ? 'explicit'
      : 'inherited'
  // An explicit null records a Showcase review; keep the published optional field compatible.
  const { foundationDependency, ...publicEntry } = entry
  return {
    ...publicEntry,
    ...(foundationDependency ? { foundationDependency } : {}),
    preview: entry.foundation ? 'foundations-reference' : sampleIds.has(entry.id) ? 'element-plus' : 'missing',
    adapter,
    selectors: adapter === 'shared' ? sharedSelectors : adapter === 'explicit' ? [selector] : [],
  }
})
if (showcase.length !== 82 || new Set(showcase.map(entry => entry.id)).size !== showcase.length ||
    showcase.some(entry => entry.preview === 'missing')) {
  throw new Error('Flat Glass Showcase catalog must map all 82 unique entries to live samples or Foundations')
}
const foundationReferences = showcase.filter(entry => entry.foundation)
const componentPreviewCount = showcase.length - foundationReferences.length
const showcaseCounts = Object.fromEntries(['explicit', 'shared', 'inherited', 'not-applicable'].map(status => [
  status, showcase.filter(entry => entry.adapter === status).length,
]))
const showcaseKind = Object.fromEntries(['component', 'service', 'behavior', 'reference'].map(kind => [
  kind, showcase.filter(entry => entry.kind === kind).length,
]))

const themePackages = resolve(root, 'packages')
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const appearanceMatrices = new Map()
for (const directory of readdirSync(themePackages).filter(name => name.startsWith('theme-')).sort()) {
  const themeRoot = resolve(themePackages, directory)
  const manifest = readJson(resolve(themeRoot, 'package.json'))
  const tokensExport = manifest.exports?.['./tokens']
  if (typeof tokensExport !== 'string') continue
  const theme = readJson(resolve(themeRoot, tokensExport))
  if (!theme.themeDesign) continue
  const cssExport = key => typeof manifest.exports[key] === 'string'
    ? readFileSync(resolve(themeRoot, manifest.exports[key]), 'utf8') : ''
  const nativeCss = cssExport('./css')
  const adapterCss = cssExport('./element-plus')
  const inputs = [
    theme, elementPlusVersion, showcase, nativeCss, adapterCss,
    readFileSync(new URL('./component-appearances.mjs', import.meta.url), 'utf8'),
  ]
  for (const directory of ['components/specs', 'tokens/palettes', 'css/palettes']) {
    const location = resolve(themeRoot, directory)
    if (existsSync(location)) {
      for (const filename of readdirSync(location).filter(name => /\.(json|css)$/.test(name)).sort()) {
        inputs.push([filename, readFileSync(resolve(location, filename), 'utf8')])
      }
    }
  }
  const specsDirectory = resolve(themeRoot, 'components/specs')
  const recipes = existsSync(specsDirectory) ? Object.fromEntries(readdirSync(specsDirectory)
    .filter(filename => filename.endsWith('.json'))
    .map(filename => [filename.slice(0, -5), readJson(resolve(specsDirectory, filename)).appearanceRecipes])) : {}
  const entries = theme.meta.id === 'flat-glass' ? showcase : catalog
  const sourceFingerprint = createHash('sha256').update(JSON.stringify(inputs)).digest('hex')
  appearanceMatrices.set(directory, buildAppearanceCapabilities({ theme, entries, baseline: elementPlusVersion, nativeCss, adapterCss, sourceFingerprint, recipes }))
}
const appearanceCapabilities = appearanceMatrices.get('theme-flat-glass')

const count = (list, key, value) => list.filter((r) => r[key] === value).length
const summary = {
  total: rows.length,
  theme: count(rows, 'decision', 'theme'),
  conditional: count(rows, 'decision', 'conditional'),
  skip: count(rows, 'decision', 'skip'),
  epThemed: rows.filter((r) => r.decision === 'theme' && r.ep.status === 'themed').length,
  nativeThemed: rows.filter((r) => r.decision === 'theme' && r.native.status === 'themed').length,
}

const out = {
  $comment:
    'Generated by scripts/build-coverage.mjs. decision=theme 表示通用场景必须跟配色；conditional 表示继承 popper/表面规则、出问题再补；skip 表示主题不该介入。status 由真实 CSS 的选择器探测得出，含义取决于 adapterModel：native=按类名，element-plus=变量映射为主（none 仍可能自动跟随，必须实测）。',
  adapterModel: {
    native: 'class',
    elementPlus: 'variable-map',
  },
  summary,
  appearanceCapabilities,
  components: rows,
  showcase: { baseline: elementPlusVersion, componentPreviewCount, counts: showcaseCounts, kinds: showcaseKind, entries: showcase },
}

const mark = (s) => (s === 'themed' ? '✅' : '—')
const table = (list) =>
  [
    '| 组件 | Element Plus | 原生 CSS |',
    '|---|---|---|',
    ...list.map(
      (r) =>
        `| ${r.zh} \`${r.id}\` | ${mark(r.ep.status)} \`${r.ep.selector}\` | ${
          r.native.selector ? `${mark(r.native.status)} \`${r.native.selector}\`` : '无等价类'
        } |`,
    ),
  ].join('\n')

const docs = `# 适配器组件覆盖清单

> 由 \`scripts/build-coverage.mjs\` 生成，不要手改；改组件清单请改脚本里的 \`components\` 表再重跑。

## 判定规则

一个组件是否需要主题化，按三问判断：

1. **它有没有自己的表面**（背景 / 边框 / 阴影 / 文字色）？没有 → 不主题化。
2. **它的内容是不是由媒体或用户自由内容主导**？是 → 不主题化（轮播、图片、水印）。
3. **它是独立反馈表面，还是通用气泡的变体**？Alert、Message、Notification、Dialog、Drawer、Loading 和 MessageBox 单独评估。Popconfirm 和 Popover 可通过通用 popper 样式接入。

## 读表前提：样式覆盖的判定方式

| 适配器 | 方式 | 表里 "—" 的含义 |
|---|---|---|
| 原生 CSS | 按类名 | 确实没有这个类 |
| Element Plus | **变量映射为主**（\`:root:root\` 映射 20+ 个 \`--el-*\`） | 没有显式选择器，**多半仍会自动跟随**，必须实测 |

Element Plus 的显式选择器计数可能低估实际着色范围。

## Element Plus 官网全目录

画廊使用 Element Plus ${elementPlusVersion}，保留 Native CSS 对照。官网基线包含 Foundations 的引用项。多部件组件通常共享一项目录入口。

| 口径 | 数量 |
| --- | ---: |
| 官方目录基线 | ${showcase.length} |
| Components 实际预览 | ${componentPreviewCount} |
| 迁至 Foundations 的基线条目 | ${foundationReferences.length} |
| 常规组件条目 | ${showcaseKind.component} |
| 服务或指令条目 | ${showcaseKind.service} |
| 行为与配置条目 | ${showcaseKind.behavior} |
| CSS 基础参考条目 | ${showcaseKind.reference} |
| 有显式适配选择器 | ${showcaseCounts.explicit} |
| 复用专门的控件或浮层样式 | ${showcaseCounts.shared} |
| 依赖继承和组合 | ${showcaseCounts.inherited} |
| CSS 参考或无需独立样式的行为 | ${showcaseCounts['not-applicable']} |

截图素材不参与目录预览。Image 沿用原示例内容，上传示例仅展示本地选取。适配分类来自 CSS 选择器和共享样式证据，不等同于逐变体浏览器验证。每项识别结果见主题包的 components/coverage.json。全目录以 [官网 Overview](https://element-plus.org/en-US/component/overview) 为基线。

Input OTP 需要 2.14+，Color Picker Panel 和 Date Picker Panel 需要 2.11+，Splitter 需要 2.10+，Input Tag 需要 2.9+。已有适配器的 peer range 仍为 \`>=2.8.0 <3\`，画廊的运行基线为 ${elementPlusVersion}。

## Component Appearance Capability Matrix

每个主题的 \`appearanceCapabilities\` 由目录结构、区域策略和实际配方生成，包含默认材质、作用区域、排除原因和验证状态。使用 \`node scripts/build-coverage.mjs --appearance-plan\` 可查看组件生成输入。[适配判断规范](../../design-system/COMPONENT_APPEARANCE.md)

## 汇总

| 项 | 数量 |
|---|---|
| 组件总数 | ${summary.total} |
| 需主题化（theme） | ${summary.theme} |
| 视情况（conditional） | ${summary.conditional} |
| 复用主题或保留行为（原 skip 项） | ${summary.skip} |
| Element Plus 已覆盖 | ${summary.epThemed} / ${summary.theme} |
| 原生 CSS 有等价类 | ${summary.nativeThemed} / ${summary.theme} |

## 需要主题化（theme）

${table(rows.filter((r) => r.decision === 'theme'))}

## 视情况（conditional）

${table(rows.filter((r) => r.decision === 'conditional'))}

## 复用主题或保留行为（原 skip 项）

| 组件 | 理由 |
|---|---|
${rows
  .filter((r) => r.decision === 'skip')
  .map((r) => `| ${r.zh} \`${r.id}\` | ${r.skipReason} |`)
  .join('\n')}
`

const outputs = new Map([
  ['packages/theme-flat-glass/components/coverage.json', JSON.stringify(out, null, 2) + '\n'],
  ['docs/themes/flat-glass/ADAPTER_COVERAGE.md', docs],
])

for (const [directory, matrix] of appearanceMatrices) {
  if (directory === 'theme-flat-glass') continue
  const key = `packages/${directory}/components/coverage.json`
  const path = resolve(root, key)
  outputs.set(key, JSON.stringify({
    ...(existsSync(path) ? readJson(path) : {}),
    appearanceCapabilities: matrix,
  }, null, 2) + '\n')
}

if (process.argv.includes('--appearance-plan')) {
  const plan = Array.from(appearanceMatrices.values(), matrix => ({
    themeId: matrix.themeId,
    sourceFingerprint: matrix.sourceFingerprint,
    components: Object.entries(matrix.components).flatMap(([componentId, entry]) => {
      const decisions = [['element-plus', entry]]
      if (entry.native) decisions.push(['native-css', entry.native])
      return decisions.map(([adapter, decision]) => ({
        componentId, adapter, classification: decision.classification,
        defaultAppearance: decision.defaultAppearance,
        targets: decision.appearances.map(variant => ({
          appearance: variant.id, scopes: variant.scopes, styleMaterials: variant.styleMaterials,
          action: variant.implementationStatus === 'pending' ? 'implement-and-verify'
            : variant.validationStatus === 'browser-verified' ? 'reuse' : 'verify',
        })),
      }))
    }),
  }))
  console.log(JSON.stringify(plan, null, 2))
} else if (process.argv.includes('--check')) {
  for (const [path, content] of outputs) {
    if (readFileSync(resolve(root, path), 'utf8') !== content) {
      throw new Error(`${path} is out of sync. Run node scripts/build-coverage.mjs to update both coverage files.`)
    }
  }
  console.log('Adapter coverage files are current')
} else {
  for (const [path, content] of outputs) {
    const target = resolve(root, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  console.log('coverage.json + ADAPTER_COVERAGE.md written')
  console.log(JSON.stringify(summary, null, 2))
}
