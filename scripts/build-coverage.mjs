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
 *   docs/ADAPTER_COVERAGE.md                            (human)
 *
 * Run: node scripts/build-coverage.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const themeCss = readFileSync(resolve(root, 'packages/theme-flat-glass/css/index.css'), 'utf8')
const epCss = readFileSync(resolve(root, 'packages/theme-flat-glass/adapters/element-plus/index.css'), 'utf8')
const arcoCss = readFileSync(resolve(root, 'packages/theme-flat-glass/adapters/arco-design/index.css'), 'utf8')

/**
 * decision:
 *   theme       — 通用场景高频出现，必须有材质 / 文字 / 状态色，必须跟配色
 *   conditional — 结构复杂或低频，先继承通用 popper / 表面规则，出问题再补
 *   skip        — 内容由媒体或纯行为主导，主题不该介入
 *
 * native: 主题包自带的等价类（没有就写 null，表示原生做不到）
 */
const components = [
  { id: 'button', zh: '按钮', ep: 'el-button', arco: 'arco-btn', native: '.fg-button', decision: 'theme' },
  { id: 'input', zh: '输入框', ep: 'el-input', arco: 'arco-input', native: null, decision: 'theme' },
  { id: 'textarea', zh: '多行输入', ep: 'el-textarea', arco: 'arco-textarea', native: null, decision: 'theme' },
  { id: 'select', zh: '下拉选择', ep: 'el-select', arco: 'arco-select', native: null, decision: 'theme' },
  { id: 'checkbox', zh: '复选框', ep: 'el-checkbox', arco: 'arco-checkbox', native: null, decision: 'theme' },
  { id: 'radio', zh: '单选框', ep: 'el-radio', arco: 'arco-radio', native: null, decision: 'theme' },
  { id: 'switch', zh: '开关', ep: 'el-switch', arco: 'arco-switch', native: null, decision: 'theme' },
  { id: 'slider', zh: '滑块', ep: 'el-slider', arco: 'arco-slider', native: null, decision: 'theme' },
  { id: 'form', zh: '表单容器', ep: 'el-form', arco: 'arco-form', native: null, decision: 'theme' },
  { id: 'table', zh: '表格', ep: 'el-table', arco: 'arco-table', native: null, decision: 'theme' },
  { id: 'pagination', zh: '分页', ep: 'el-pagination', arco: 'arco-pagination', native: null, decision: 'theme' },
  { id: 'tag', zh: '标签', ep: 'el-tag', arco: 'arco-tag', native: '.fg-tag', decision: 'theme' },
  { id: 'progress', zh: '进度条', ep: 'el-progress', arco: 'arco-progress', native: null, decision: 'theme' },
  { id: 'tree', zh: '树', ep: 'el-tree', arco: 'arco-tree', native: null, decision: 'theme' },
  { id: 'badge', zh: '徽标', ep: 'el-badge', arco: 'arco-badge', native: '.fg-dot', decision: 'theme' },
  { id: 'card', zh: '卡片', ep: 'el-card', arco: 'arco-card', native: '.fg-card', decision: 'theme' },
  { id: 'divider', zh: '分割线', ep: 'el-divider', arco: 'arco-divider', native: '.fg-divider', decision: 'theme' },
  { id: 'empty', zh: '空状态', ep: 'el-empty', arco: 'arco-empty', native: '.fg-state-empty', decision: 'theme' },
  { id: 'skeleton', zh: '骨架屏', ep: 'el-skeleton', arco: 'arco-skeleton', native: '.fg-skeleton-line', decision: 'theme' },
  { id: 'tooltip', zh: '文字提示', ep: 'el-popper', arco: 'arco-tooltip', native: null, decision: 'theme' },
  { id: 'dialog', zh: '对话框', ep: 'el-dialog', arco: 'arco-modal', native: null, decision: 'theme' },
  { id: 'drawer', zh: '抽屉', ep: 'el-drawer', arco: 'arco-drawer', native: null, decision: 'theme' },
  { id: 'message', zh: '轻提示', ep: 'el-message', arco: 'arco-message', native: null, decision: 'theme' },
  { id: 'notification', zh: '通知', ep: 'el-notification', arco: 'arco-notification', native: null, decision: 'theme' },
  { id: 'menu', zh: '导航菜单', ep: 'el-menu', arco: 'arco-menu', native: '.fg-sidebar', decision: 'theme' },
  { id: 'tabs', zh: '标签页', ep: 'el-tabs', arco: 'arco-tabs', native: '.fg-segmented', decision: 'theme' },
  { id: 'breadcrumb', zh: '面包屑', ep: 'el-breadcrumb', arco: 'arco-breadcrumb', native: null, decision: 'theme' },
  { id: 'dropdown', zh: '下拉菜单', ep: 'el-dropdown', arco: 'arco-dropdown', native: null, decision: 'theme' },
  { id: 'segmented', zh: '分段控制', ep: 'el-segmented', arco: 'arco-radio-group', native: '.fg-segmented', decision: 'theme' },
  { id: 'statistic', zh: '数值展示', ep: 'el-statistic', arco: 'arco-statistic', native: '.fg-stat', decision: 'theme' },
  { id: 'avatar', zh: '头像', ep: 'el-avatar', arco: 'arco-avatar', native: null, decision: 'theme' },
  { id: 'alert', zh: '警告提示', ep: 'el-alert', arco: 'arco-alert', native: '.fg-surface--note', decision: 'theme' },
  { id: 'layout', zh: '布局容器', ep: 'el-container', arco: 'arco-layout', native: '.fg-container', decision: 'theme' },
  { id: 'link', zh: '链接', ep: 'el-link', arco: 'arco-link', native: null, decision: 'theme' },
  { id: 'steps', zh: '步骤条', ep: 'el-steps', arco: 'arco-steps', native: null, decision: 'theme' },
  { id: 'descriptions', zh: '描述列表', ep: 'el-descriptions', arco: 'arco-descriptions', native: '.fg-surface--spec', decision: 'theme' },
  { id: 'date-picker', zh: '日期选择', ep: 'el-date-picker', arco: 'arco-picker', native: null, decision: 'conditional' },
  { id: 'time-picker', zh: '时间选择', ep: 'el-time-picker', arco: 'arco-picker', native: null, decision: 'conditional' },
  { id: 'cascader', zh: '级联选择', ep: 'el-cascader', arco: 'arco-cascader', native: null, decision: 'conditional' },
  { id: 'tree-select', zh: '树选择', ep: 'el-tree-select', arco: 'arco-tree-select', native: null, decision: 'conditional' },
  { id: 'upload', zh: '上传', ep: 'el-upload', arco: 'arco-upload', native: null, decision: 'conditional' },
  { id: 'color-picker', zh: '颜色选择', ep: 'el-color-picker', arco: 'arco-color-picker', native: null, decision: 'conditional' },
  { id: 'rate', zh: '评分', ep: 'el-rate', arco: 'arco-rate', native: null, decision: 'conditional' },
  { id: 'calendar', zh: '日历', ep: 'el-calendar', arco: 'arco-calendar', native: null, decision: 'conditional' },
  { id: 'image', zh: '图片', ep: 'el-image', arco: 'arco-image', native: null, decision: 'conditional' },
  { id: 'result', zh: '结果页', ep: 'el-result', arco: 'arco-result', native: null, decision: 'conditional' },
  { id: 'auto-complete', zh: '自动补全', ep: 'el-autocomplete', arco: 'arco-autocomplete', native: null, decision: 'conditional' },
  { id: 'carousel', zh: '轮播', ep: 'el-carousel', arco: 'arco-carousel', native: null, decision: 'skip' },
  { id: 'backtop', zh: '回到顶部', ep: 'el-backtop', arco: 'arco-backtop', native: null, decision: 'skip' },
  { id: 'anchor', zh: '锚点', ep: 'el-anchor', arco: 'arco-anchor', native: null, decision: 'skip' },
  { id: 'affix', zh: '固钉', ep: 'el-affix', arco: 'arco-affix', native: null, decision: 'skip' },
  { id: 'watermark', zh: '水印', ep: 'el-watermark', arco: 'arco-watermark', native: null, decision: 'skip' },
  { id: 'tour', zh: '漫游引导', ep: 'el-tour', arco: 'arco-tour', native: null, decision: 'skip' },
]

const SKIP_REASON = {
  carousel: '内容由媒体主导，主题只能改容器边框，改不进画面',
  backtop: '纯行为控件，出现在边缘，材质反而干扰',
  anchor: '纯滚动锚点，无表面',
  affix: '纯定位行为，无视觉',
  watermark: '内容就是水印本身，主题化等于改用户数据',
  tour: '一次性引导浮层，用完即走，跟随 popper 即可',
}

const status = (css, selector) => (selector && css.includes(selector) ? 'themed' : 'none')

const rows = components.map((c) => {
  const native = c.native ? status(themeCss, c.native) : 'none'
  const ep = status(epCss, '.' + c.ep)
  const arco = status(arcoCss, '.' + c.arco)
  return {
    id: c.id,
    zh: c.zh,
    decision: c.decision,
    ep: { selector: '.' + c.ep, status: ep },
    arco: { selector: '.' + c.arco, status: arco },
    native: { selector: c.native, status: native },
    ...(SKIP_REASON[c.id] ? { skipReason: SKIP_REASON[c.id] } : {}),
  }
})

const count = (list, key, value) => list.filter((r) => r[key] === value).length
const summary = {
  total: rows.length,
  theme: count(rows, 'decision', 'theme'),
  conditional: count(rows, 'decision', 'conditional'),
  skip: count(rows, 'decision', 'skip'),
  epThemed: rows.filter((r) => r.decision === 'theme' && r.ep.status === 'themed').length,
  arcoThemed: rows.filter((r) => r.decision === 'theme' && r.arco.status === 'themed').length,
  nativeThemed: rows.filter((r) => r.decision === 'theme' && r.native.status === 'themed').length,
}

const out = {
  $comment:
    'Generated by scripts/build-coverage.mjs. decision=theme 表示通用场景必须跟配色；conditional 表示继承 popper/表面规则、出问题再补；skip 表示主题不该介入。status 由真实 CSS 的选择器探测得出，含义取决于 adapterModel：native=按类名，element-plus=变量映射为主（none 仍可能自动跟随，必须实测），arco=按选择器（none 即未覆盖）。',
  adapterModel: {
    native: 'class',
    elementPlus: 'variable-map',
    arco: 'selector',
  },
  summary,
  components: rows,
}

writeFileSync(
  resolve(root, 'packages/theme-flat-glass/components/coverage.json'),
  JSON.stringify(out, null, 2) + '\n',
)

const mark = (s) => (s === 'themed' ? '✅' : '—')
const table = (list) =>
  [
    '| 组件 | Element Plus | Arco | 原生 CSS |',
    '|---|---|---|---|',
    ...list.map(
      (r) =>
        `| ${r.zh} \`${r.id}\` | ${mark(r.ep.status)} \`${r.ep.selector}\` | ${mark(r.arco.status)} \`${r.arco.selector}\` | ${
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
3. **它只出现在瞬时浮层里吗**？是 → 继承通用 popper 规则，归入 conditional，不单独写。

## 读表前提：三个适配器的着色方式不同

| 适配器 | 方式 | 表里 "—" 的含义 |
|---|---|---|
| 原生 CSS | 按类名 | 确实没有这个类 |
| Element Plus | **变量映射为主**（\`:root:root\` 映射 20+ 个 \`--el-*\`） | 没有显式选择器，**多半仍会自动跟随**，必须实测 |
| Arco Design | **按选择器**（逐组件写规则） | 基本等于真的没覆盖 |

所以 EP 的覆盖数会被低估，Arco 的覆盖数才是真缺口。别拿这张表直接断定 EP 缺组件。

## 汇总

| 项 | 数量 |
|---|---|
| 组件总数 | ${summary.total} |
| 需主题化（theme） | ${summary.theme} |
| 视情况（conditional） | ${summary.conditional} |
| 不主题化（skip） | ${summary.skip} |
| Element Plus 已覆盖 | ${summary.epThemed} / ${summary.theme} |
| Arco 已覆盖 | ${summary.arcoThemed} / ${summary.theme} |
| 原生 CSS 有等价类 | ${summary.nativeThemed} / ${summary.theme} |

## 需要主题化（theme）

${table(rows.filter((r) => r.decision === 'theme'))}

## 视情况（conditional）

${table(rows.filter((r) => r.decision === 'conditional'))}

## 不主题化（skip）

| 组件 | 理由 |
|---|---|
${rows
  .filter((r) => r.decision === 'skip')
  .map((r) => `| ${r.zh} \`${r.id}\` | ${r.skipReason} |`)
  .join('\n')}
`

writeFileSync(resolve(root, 'docs/ADAPTER_COVERAGE.md'), docs)

console.log('coverage.json + ADAPTER_COVERAGE.md written')
console.log(JSON.stringify(summary, null, 2))
