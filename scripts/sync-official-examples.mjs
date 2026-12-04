/** Generate VEYRUI examples from a local Element Plus 2.14.7 source archive.
 * No network, no runtime compiler, no changes to upstream sources.
 * Usage: node scripts/sync-official-examples.mjs /path/to/element-plus-2.14.7
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { transformOfficialExample } from './official-example-transform.mjs'

const upstream = path.resolve(process.argv[2] ?? '')
if (!fs.existsSync(path.join(upstream, 'docs/examples/tag/basic.vue'))) {
  throw new Error('Provide the Element Plus 2.14.7 source directory')
}
const changelog = fs.readFileSync(path.join(upstream, 'CHANGELOG.en-US.md'), 'utf8')
if (changelog.match(/^### ([\d.]+)/m)?.[1] !== '2.14.7') {
  throw new Error('Expected Element Plus 2.14.7 changelog')
}

const taxonomy = JSON.parse(fs.readFileSync('packages/core/taxonomy/ui-theme-taxonomy.json', 'utf8'))
const OFFICIAL_GROUPS = new Set(['basic', 'configuration', 'form', 'data', 'navigation', 'feedback', 'others'])
const PRIMITIVE_ENTRIES = new Set(['border', 'color', 'icon', 'typography'])
const SLUG_ALIAS = {
  'auto-complete': 'autocomplete',
  'layout-container': 'container',
  'virtualized-select': 'select-v2',
  'virtualized-table': 'table-v2',
  'virtualized-tree': 'tree-v2',
}

const root = 'apps/showcase/src/components/official'

// Preserve curated Chinese demo titles from the initial pilot groups.
const PRESERVED_ZH_NAMES = {
  tag: ['基础用法', '可移除标签', '动态编辑标签', '不同尺寸', '主题', '圆角标签', '可选中的标签'],
  divider: ['基础用法', '设置文案', '虚线', '垂直分隔线'],
  breadcrumb: ['基础用法', '图标分隔符'],
  link: ['基础用法', '禁用状态', '下划线', '图标'],
  text: ['基础用法', '尺寸', '省略', '覆盖', '混合使用'],
}

// Common heading translations across Element Plus 2.14.7 component docs.
const ZH_HEADING_MAP = new Map([
  ['Basic usage', '基础用法'],
  ['Basic', '基础用法'],
  ['Disabled', '禁用状态'],
  ['Disabled Button', '禁用状态'],
  ['Disabled Input', '禁用状态'],
  ['Disabled Checkbox', '禁用状态'],
  ['Disabled Switch', '禁用状态'],
  ['Link Button', '链接按钮'],
  ['Text Button', '文字按钮'],
  ['Icon Button', '图标按钮'],
  ['Button Group', '按钮组'],
  ['Loading Button', '加载状态按钮'],
  ['Sizes', '不同尺寸'],
  ['Size', '不同尺寸'],
  ['Multiple Sizes', '多种尺寸'],
  ['Custom Color', '自定义颜色'],
  ['Tag', '默认标签'],
  ['Clearable', '一键清空'],
  ['Show Password', '密码框'],
  ['Input with icon', '带图标的输入框'],
  ['Textarea', '文本域'],
  ['Autosize Textarea', '自适应文本高度的文本域'],
  ['Mixed input', '复合型输入框'],
  ['Limit length', '输入长度限制'],
  ['Formatter', '格式化'],
  ['Vertical mode', '垂直模式'],
  ['Range selection', '范围选择'],
  ['Basic table', '基础表格'],
  ['Striped Table', '带斑马纹表格'],
  ['Table with border', '带边框表格'],
  ['Table with status', '带状态表格'],
  ['Table with fixed header', '固定表头'],
  ['Table with fixed column', '固定列'],
  ['Fluid-height Table with fixed header (and columns)', '流体高度与固定表头'],
  ['Grouping table head', '多级表头'],
  ['Single select', '单选'],
  ['Multiple select', '多选'],
  ['Sorting', '排序'],
  ['Filter', '筛选'],
  ['Custom column template', '自定义列模板'],
  ['Table with custom header', '自定义表头'],
  ['Expandable row', '展开行'],
  ['Tree data and lazy mode', '树形数据与懒加载'],
  ['Summary row', '表尾合计行'],
  ['Rowspan and colspan', '合并行或列'],
  ['Custom index', '自定义索引'],
  ['Table Layout', '表格布局'],
  ['Tooltip formatter', '提示格式化'],
  ['Show overflow tooltip', '单元格文本溢出省略提示'],
  ['Custom Icon', '自定义图标'],
  ['Icon', '图标'],
  ['Custom trigger', '自定义触发方式'],
  ['Alignment', '对齐方式'],
  ['Layout', '布局'],
  ['Common layouts', '常见页面布局'],
  ['Vertical', '垂直方向'],
  ['Horizontal', '水平方向'],
  ['Placement', '弹出位置'],
  ['Trigger', '触发方式'],
  ['Nested Dialog', '嵌套对话框'],
  ['Centered content', '内容居中'],
  ['Customization', '自定义内容'],
  ['Custom Content', '自定义内容'],
  ['Custom content', '自定义内容'],
  ['Fullscreen', '全屏'],
  ['Draggable Dialog', '可拖拽对话框'],
  ['Closable', '可关闭'],
  ['Center', '居中布局'],
  ['Types', '不同类型'],
  ['Theme', '主题风格'],
  ['Effect', '主题风格'],
  ['Closable Message', '可关闭的消息提示'],
  ['HTML String', '使用 HTML 片段'],
  ['Grouping', '分组显示'],
  ['Raw HTML', '使用 HTML 片段'],
  ['Global method', '全局调用'],
  ['Modal', '弹窗确认'],
  ['Prompt', '提交内容'],
  ['Confirm', '确认框'],
  ['Alert', '提示框'],
  ['Accordion', '手风琴效果'],
  ['Custom title', '自定义面板标题'],
  ['Custom prefix', '自定义前缀'],
  ['Step bar that contains status', '含状态步骤条'],
  ['Step bar with description', '有描述的步骤条'],
  ['Centered', '居中的步骤条'],
  ['Simple step bar', '简洁风格的步骤条'],
  ['Dynamic Tabs', '动态增减标签页'],
  ['Tab position', '标签页位置'],
  ['Card style', '选项卡样式'],
  ['Border card', '卡片化'],
  ['Virtualized', '虚拟化'],
  ['Draggable', '可拖拽'],
  ['Lazy load', '懒加载'],
  ['Filterable', '可筛选'],
  ['Checkable', '可勾选'],
  ['Indeterminate', '中间状态'],
  ['Loading', '加载中'],
  ['Max', '限制数量'],
  ['Colors', '多种颜色'],
  ['Border', '带有边框'],
  ['Events', '事件处理'],
])

const CONTAINER_LAYOUT_EXACT = {
  'layout-hm': '上-中布局 (Header · Main)',
  'layout-hmf': '上-中-下布局 (Header · Main · Footer)',
  'layout-am': '左-右布局 (Aside · Main)',
  'layout-ham': '顶栏与侧栏混合 (Header · Aside · Main)',
  'layout-hamf': '顶栏侧栏与底栏 (Header · Aside · Main · Footer)',
  'layout-ahm': '侧栏与顶栏主体 (Aside · Header · Main)',
  'layout-ahmf': '侧栏顶栏与底栏 (Aside · Header · Main · Footer)',
}

const ANCHOR_LOCALE_JSON = fs.readFileSync(
  path.join(upstream, 'docs/.vitepress/crowdin/en-US/component/anchor.json'),
  'utf8',
).trim()

function cleanHeading(raw) {
  return raw
    .replace(/\s*\{#[^}]+\}\s*/g, ' ')
    .replace(/\s*\^?\([^)]+\)\s*/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

const ZH_HEADING_LOWER = new Map([
  ...Array.from(ZH_HEADING_MAP.entries(), ([k, v]) => [k.toLowerCase(), v]),
  ['basic usage', '基础用法'],
  ['disabled state', '禁用状态'],
  ['direction usage', '方向控制'],
  ['aliases for custom options', '自定义字段别名'],
  ['block', '整行撑满'],
  ['custom style', '自定义样式'],
  ['card style', '选项卡风格'],
  ['button style', '按钮样式'],
  ['with borders', '带边框'],
  ['radio group', '单选框组'],
  ['radio button', '单选按钮'],
  ['checkbox group', '多选框组'],
  ['options attribute', '选项配置属性'],
  ['top bar', '顶栏导航'],
  ['left and right', '左右分布'],
  ['side bar', '侧边导航'],
  ['show marks', '显示间断点标记'],
  ['restrict value', '限制取值范围'],
  ['discrete values', '离散值'],
  ['slider with input box', '带输入框的滑块'],
  ['linear progress bar', '线形进度条'],
  ['circular progress bar', '环形进度条'],
  ['dashboard progress bar', '仪表盘进度条'],
  ['internal percentage', '百分比内显'],
  ['customized content', '自定义内容'],
  ['indeterminate progress', '不确定进度'],
  ['striped progress', '条纹进度条'],
  ['customize cell renderer', '自定义单元格渲染'],
])

function toZhTitle(enTitle, exampleSlug) {
  if (exampleSlug.startsWith('container/')) {
    const file = exampleSlug.split('/')[1]
    if (CONTAINER_LAYOUT_EXACT[file]) return CONTAINER_LAYOUT_EXACT[file]
  }
  return ZH_HEADING_MAP.get(enTitle) ?? ZH_HEADING_LOWER.get(enTitle.toLowerCase()) ?? enTitle
}

// Collect the 78 official Vue component groups from `@veyra-ui/core` taxonomy.
const compCategory = taxonomy.categories.find(c => c.id === 'components')
const entries = []
for (const sub of compCategory.subcategories) {
  if (!OFFICIAL_GROUPS.has(sub.id)) continue
  for (const entry of sub.entries) {
    if (PRIMITIVE_ENTRIES.has(entry.id)) continue
    entries.push({ group: sub.id, id: entry.id, slug: SLUG_ALIAS[entry.id] ?? entry.id })
  }
}

const groups = entries.map(e => e.id)
const cases = []

// Clean stale generated files before syncing so counts remain exact.
fs.rmSync(path.join(root, 'upstream'), { recursive: true, force: true })
fs.rmSync(path.join(root, 'generated'), { recursive: true, force: true })

for (const entry of entries) {
  const docPath = path.join(upstream, 'docs/en-US/component', entry.slug + '.md')
  const doc = fs.readFileSync(docPath, 'utf8')
  const docPairs = []
  let h2 = ''
  let h3 = ''
  for (const line of doc.split('\n')) {
    if (line.startsWith('## ')) {
      h2 = cleanHeading(line.slice(3))
      h3 = ''
    } else if (line.startsWith('### ')) {
      h3 = cleanHeading(line.slice(4))
    }
    const m = line.trim().match(new RegExp('^' + entry.slug + '/([\\w-]+)$'))
    if (m) {
      const example = `${entry.slug}/${m[1]}`
      const enTitle = h3 ? `${h2} — ${h3}` : h2
      docPairs.push([example, enTitle])
    }
  }

  // Disambiguate repeated headings within a single component doc.
  const headingTotals = new Map()
  for (const [, enTitle] of docPairs) {
    headingTotals.set(enTitle, (headingTotals.get(enTitle) ?? 0) + 1)
  }
  const headingSeen = new Map()

  for (const [i, [example, rawEnTitle]] of docPairs.entries()) {
    const fileSlug = example.split('/')[1]
    const totalForTitle = headingTotals.get(rawEnTitle) ?? 1
    const seq = (headingSeen.get(rawEnTitle) ?? 0) + 1
    headingSeen.set(rawEnTitle, seq)

    const enTitle = totalForTitle > 1
      ? `${rawEnTitle} (${fileSlug})`
      : rawEnTitle
    const zhTitle = PRESERVED_ZH_NAMES[entry.id]?.[i]
      ?? (totalForTitle > 1 && !CONTAINER_LAYOUT_EXACT[fileSlug]
        ? `${toZhTitle(rawEnTitle, example)}（${seq}）`
        : toZhTitle(rawEnTitle, example))

    const original = fs.readFileSync(path.join(upstream, 'docs/examples', example + '.vue'), 'utf8')
    const upstreamOut = path.join(root, 'upstream', example + '.vue')
    fs.mkdirSync(path.dirname(upstreamOut), { recursive: true })
    fs.writeFileSync(upstreamOut, original)

    for (const theme of ['flat-glass', 'soft-relief']) {
      const code = transformOfficialExample(original, entry.slug, theme, ANCHOR_LOCALE_JSON)
      const outPath = path.join(root, 'generated', theme, example + '.vue')
      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      fs.writeFileSync(outPath, code)
    }

    cases.push({
      component: entry.id,
      group: entry.group,
      example,
      title: [zhTitle, enTitle],
      source: `https://github.com/element-plus/element-plus/blob/2.14.7/docs/examples/${example}.vue`,
      sha256: crypto.createHash('sha256').update(original).digest('hex'),
    })
  }
}

fs.copyFileSync(path.join(upstream, 'LICENSE'), path.join(root, 'UPSTREAM-LICENSE'))
fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify({ version: '2.14.7', groups, cases }, null, 2) + '\n')
// The directory needs only group membership; keep the case manifest off its static loading path.
fs.writeFileSync(path.join(root, 'groups.json'), JSON.stringify(groups, null, 2) + '\n')
console.log(`Generated ${cases.length} official cases across ${groups.length} groups × 2 themes from Element Plus 2.14.7`)
