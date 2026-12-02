/** Generate VEYRUI examples from a local Element Plus 2.14.7 source archive.
 * No network, no runtime compiler, no changes to upstream sources.
 * Usage: node scripts/sync-official-examples.mjs /path/to/element-plus-2.14.7
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { createRequire } from 'node:module'

const require = createRequire(path.resolve('apps/showcase/package.json'))
const ts = require('typescript')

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

const UTILITY_CSS_RULES = [
  ['!ml-0', '.\\!ml-0 { margin-left: 0 !important; }'],
  ['basis-150px', '.basis-150px { flex-basis: 150px; }'],
  ['block', '.block { display: block; }'],
  ['flex', '.flex { display: flex; flex-wrap: wrap; align-items: center; }'],
  ['flex-col', '.flex-col { flex-direction: column; align-items: stretch; }'],
  ['flex-wrap', '.flex-wrap { flex-wrap: wrap; }'],
  ['grid', '.grid { display: grid; }'],
  ['items-center', '.items-center { align-items: center; }'],
  ['items-start', '.items-start { align-items: flex-start; }'],
  ['justify-center', '.justify-center { justify-content: center; }'],
  ['gap-1', '.gap-1 { gap: 4px; }'],
  ['gap-2', '.gap-2 { gap: 8px; }'],
  ['gap-3', '.gap-3 { gap: 12px; }'],
  ['gap-4', '.gap-4 { gap: 16px; }'],
  ['gap-12', '.gap-12 { gap: 48px; }'],
  ['m-2', '.m-2 { margin: 8px; }'],
  ['m-4', '.m-4 { margin: 16px; }'],
  ['mb-2', '.mb-2 { margin-block-end: 8px; }'],
  ['mb-4', '.mb-4 { margin-block-end: 16px; }'],
  ['ml-1', '.ml-1 { margin-inline-start: 4px; }'],
  ['ml-2', '.ml-2 { margin-inline-start: 8px; }'],
  ['ml-4', '.ml-4 { margin-inline-start: 16px; }'],
  ['ml-5', '.ml-5 { margin-inline-start: 20px; }'],
  ['mr-1', '.mr-1 { margin-inline-end: 4px; }'],
  ['mr-2', '.mr-2 { margin-inline-end: 8px; }'],
  ['mr-3', '.mr-3 { margin-inline-end: 12px; }'],
  ['mr-4', '.mr-4 { margin-inline-end: 16px; }'],
  ['mr-5', '.mr-5 { margin-inline-end: 20px; }'],
  ['mt-2', '.mt-2 { margin-block-start: 8px; }'],
  ['mt-4', '.mt-4 { margin-block-start: 16px; }'],
  ['mx-1', '.mx-1 { display: inline-block; margin-inline: 4px; white-space: nowrap; }'],
  ['my-2', '.my-2 { margin-block: 8px; }'],
  ['my-4', '.my-4 { margin-block: 16px; }'],
  ['p-2', '.p-2 { padding: 8px; }'],
  ['p-5', '.p-5 { padding: 20px; }'],
  ['p-6', '.p-6 { padding: 24px; }'],
  ['w-20', '.w-20 { width: 80px; }'],
  ['w-50', '.w-50 { width: 200px; }'],
  ['w-60', '.w-60 { width: 240px; }'],
  ['w-150px', '.w-150px { width: 150px; }'],
  ['h-6', '.h-6 { height: 24px; }'],
  ['h-100%', '.h-100\\% { height: 100%; }'],
  ['h-auto', '.h-auto { height: auto; }'],
  ['font-600', '.font-600 { font-weight: 600; }'],
  ['opacity-70', '.opacity-70 { opacity: 0.7; }'],
  ['text-center', '.text-center { text-align: center; }'],
  ['text-xs', '.text-xs { font-size: 12px; line-height: 16px; }'],
  ['text-sm', '.text-sm { font-size: 14px; line-height: 20px; }'],
  ['text-large', '.text-large { font-size: 16px; }'],
  ['text-gray-500', '.text-gray-500 { color: var(--el-text-color-secondary, #6b7280); }'],
  ['bg-red-100', ':deep(.bg-red-100) { background-color: color-mix(in srgb, #ef4444 16%, transparent); }'],
  ['bg-blue-200', ':deep(.bg-blue-200) { background-color: color-mix(in srgb, #3b82f6 18%, transparent); }'],
]

const ANCHOR_LOCALE_JSON = fs.readFileSync(
  path.join(upstream, 'docs/.vitepress/crowdin/en-US/component/anchor.json'),
  'utf8',
).trim()

const CONTAINER_COMMON_LAYOUT_CSS = `
.common-layout :deep(.el-header),
.common-layout :deep(.el-footer),
.common-layout :deep(.el-main),
.common-layout :deep(.el-aside) {
  display: flex;
  justify-content: center;
  align-items: center;
}
.common-layout :deep(.el-header),
.common-layout :deep(.el-footer) {
  background-color: var(--el-color-primary-light-7);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-aside) {
  background-color: var(--el-color-primary-light-8);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-main) {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
  text-align: center;
  height: 150px;
}
`.trim()

const LAYOUT_DEMO_CSS = `
.row-bg {
  padding: 10px 8px;
  border-radius: 8px;
  background-color: color-mix(in srgb, var(--el-bg-color, #f5f7fa) 72%, var(--el-fill-color-light, #f5f7fa));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-border-color, #dcdfe6) 85%, transparent);
}
.ep-bg-purple-dark {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 58%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 72%, transparent);
}
.ep-bg-purple {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 38%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 48%, transparent);
}
.ep-bg-purple-light {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 18%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 30%, transparent);
}
`.trim()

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

function toVName(elName) {
  return 'V' + elName.slice(2)
}

function formatPropKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : `'${key}'`
}

/** Rewrite JSX nodes in a TSX `<script setup>` body into Vue `h(...)` calls while preserving TypeScript types. */
function transformTsxScriptToTs(scriptContent) {
  const sf = ts.createSourceFile('demo.tsx', scriptContent, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed })
  let needsH = false
  let needsFragment = false

  function exprText(node) {
    return printer.printNode(ts.EmitHint.Expression, node, sf)
  }

  function convertJsxTagName(tagNode) {
    const raw = tagNode.getText(sf).trim()
    if (/^[a-z]/.test(raw) && !raw.includes('.')) {
      return { code: `'${raw}'`, isComponent: false }
    }
    const normalized = raw.startsWith('El') ? toVName(raw) : raw
    return { code: normalized, isComponent: true }
  }

  function convertAttributes(attrsNode) {
    const props = []
    for (const prop of attrsNode.properties) {
      if (ts.isJsxSpreadAttribute(prop)) {
        props.push(`...(${transformNode(prop.expression)})`)
        continue
      }
      const attrName = prop.name.getText(sf)
      if (!prop.initializer) {
        props.push(`${formatPropKey(attrName)}: true`)
        continue
      }
      let valCode
      if (ts.isStringLiteral(prop.initializer)) {
        valCode = JSON.stringify(prop.initializer.text)
      } else if (ts.isJsxExpression(prop.initializer) && prop.initializer.expression) {
        valCode = transformNode(prop.initializer.expression)
      } else {
        valCode = prop.initializer.getText(sf)
      }
      if (attrName === 'v-model' || attrName.startsWith('v-model:')) {
        const modelProp = attrName === 'v-model' ? 'modelValue' : attrName.slice(8)
        props.push(`${formatPropKey(modelProp)}: ${valCode}`)
        props.push(`${formatPropKey('onUpdate:' + modelProp)}: (__v: any) => (${valCode} = __v)`)
      } else {
        props.push(`${formatPropKey(attrName)}: ${valCode}`)
      }
    }
    return props.length > 0 ? `{ ${props.join(', ')} }` : 'null'
  }

  function convertChildren(childrenNodes, isComponent) {
    const converted = []
    for (const child of childrenNodes) {
      if (ts.isJsxText(child)) {
        const text = child.getText(sf)
        if (/^\s*$/.test(text)) continue
        const collapsed = text.replace(/\r?\n\s*/g, ' ').trim()
        if (collapsed) converted.push({ kind: 'expr', code: JSON.stringify(collapsed) })
      } else if (ts.isJsxExpression(child)) {
        if (!child.expression) continue
        if (ts.isObjectLiteralExpression(child.expression) && isComponent && childrenNodes.filter(c => !(ts.isJsxText(c) && /^\s*$/.test(c.getText(sf)))).length === 1) {
          return { slotObject: transformNode(child.expression) }
        }
        converted.push({ kind: 'expr', code: transformNode(child.expression) })
      } else {
        converted.push({ kind: 'expr', code: transformNode(child) })
      }
    }
    if (converted.length === 0) return null
    const arrayCode = `[${converted.map(c => c.code).join(', ')}]`
    return { childrenCode: isComponent ? `() => ${arrayCode}` : arrayCode }
  }

  function transformJsxNode(node) {
    needsH = true
    if (ts.isJsxFragment(node)) {
      needsFragment = true
      const ch = convertChildren(node.children, false)
      return ch ? `h(Fragment, null, ${ch.childrenCode})` : `h(Fragment, null)`
    }
    if (ts.isJsxSelfClosingElement(node)) {
      const { code: tagCode } = convertJsxTagName(node.tagName)
      const propsCode = convertAttributes(node.attributes)
      return propsCode === 'null' ? `h(${tagCode})` : `h(${tagCode}, ${propsCode})`
    }
    const { code: tagCode, isComponent } = convertJsxTagName(node.openingElement.tagName)
    const propsCode = convertAttributes(node.openingElement.attributes)
    const ch = convertChildren(node.children, isComponent)
    if (!ch) return propsCode === 'null' ? `h(${tagCode})` : `h(${tagCode}, ${propsCode})`
    const childArg = ch.slotObject ?? ch.childrenCode
    return `h(${tagCode}, ${propsCode}, ${childArg})`
  }

  function transformNode(rootNode) {
    if (ts.isJsxElement(rootNode) || ts.isJsxSelfClosingElement(rootNode) || ts.isJsxFragment(rootNode)) {
      return transformJsxNode(rootNode)
    }
    // Collect direct replacement spans inside rootNode's text range.
    const edits = []
    function visit(node) {
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) {
        edits.push({ start: node.getStart(sf), end: node.getEnd(), text: transformJsxNode(node) })
        return
      }
      ts.forEachChild(node, visit)
    }
    ts.forEachChild(rootNode, visit)
    if (edits.length === 0) return rootNode.getText(sf)
    edits.sort((a, b) => a.start - b.start)
    const baseStart = rootNode.getStart(sf)
    const raw = rootNode.getText(sf)
    let out = ''
    let cursor = 0
    for (const ed of edits) {
      const s = ed.start - baseStart
      const e = ed.end - baseStart
      out += raw.slice(cursor, s) + ed.text
      cursor = e
    }
    return out + raw.slice(cursor)
  }

  let output = transformNode(sf)
  return { code: output, needsH, needsFragment }
}

/** Scope plain `<style>` blocks safely while preserving `.el-*` descendant selectors via `:deep(...)`. */
function scopeCssText(css) {
  // Drop upstream global body reset if present.
  let cleaned = css.replace(/(^|\n)\s*body\s*\{[^}]*\}/g, '$1')
  // Wrap selectors containing `.el-` with `:deep(...)` at each comma-separated selector outside `@...` headers.
  return cleaned.replace(/(^|\n|\})\s*([^@{}\n][^{}]*?)\s*\{/g, (full, prefix, selectorGroup) => {
    const wrapped = selectorGroup
      .split(',')
      .map(sel => {
        const trimmed = sel.trim()
        if (!trimmed || trimmed.includes(':deep(') || !trimmed.includes('.el-')) return trimmed
        // Find first `.el-` token and wrap from there (or whole selector if it starts with `.el-`).
        const idx = trimmed.indexOf('.el-')
        if (idx === 0) return `:deep(${trimmed})`
        const head = trimmed.slice(0, idx).trimEnd()
        const tail = trimmed.slice(idx)
        // If idx happened inside compound selector like `.foo.el-bar`, wrap whole compound tail.
        const lastSpace = head.lastIndexOf(' ')
        if (head.endsWith('.') === false && lastSpace === -1 && !/[>+~]$/.test(head)) {
          return `:deep(${trimmed})`
        }
        return `${head} :deep(${tail})`
      })
      .join(', ')
    return `${prefix}\n${wrapped} {`
  })
}

function collectUsedUtilities(templateText, scriptText) {
  const combined = `${templateText}\n${scriptText}`
  const rules = []
  for (const [token, cssRule] of UTILITY_CSS_RULES) {
    // Match class token bounded by quotes, whitespace, or string start/end.
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`(^|[\\s'"\\\`])${escaped}($|[\\s'"\\\`])`).test(combined)) {
      rules.push(cssRule)
    }
  }
  return rules
}

function transformSingleFile(original, slug, theme) {
  const isTsx = /<script\b[^>]*lang=["']tsx["'][^>]*>/i.test(original)

  // 1. Transform template `<el-*>` -> `<v-*>` and bind Element Plus directives cleanly.
  let normalizedOriginal = original
    .replace(/<img[^>]*src=["']\/images\/element-plus-logo\.svg["'][^>]*>/g, '<el-tag type="primary" effect="plain">VEYRUI</el-tag>')
    .replace(/<img[^>]*src=["']\/images\/hamburger\.png["'][^>]*>/g, '<el-card shadow="never" style="max-width: 240px">VEYRUI Design Surface</el-card>')
  const templateComponents = [...new Set([...normalizedOriginal.matchAll(/<\/?el-([a-z\d-]+)/g)].map(m =>
    'V' + m[1].split('-').map(v => v[0].toUpperCase() + v.slice(1)).join('')))].sort()
  let code = normalizedOriginal.replace(/(<\/?)(el-)([a-z\d-]+)/g, '$1v-$3')

  const tmplRaw = original.match(/<template>([\s\S]*?)<\/template>/)?.[1] ?? ''
  const importedVSet = new Set(templateComponents)
  if (/\bv-infinite-scroll\b/.test(tmplRaw)) importedVSet.add('VInfiniteScroll as vInfiniteScroll')
  if (/\bv-loading\b/.test(tmplRaw)) importedVSet.add('VLoadingDirective as vLoading')
  if (/(?<!<\/?)(\bv-popover\b)/.test(tmplRaw)) {
    // Rename `vPopover` directive to `vPopoverDirective` so `<v-popover>` resolves to `VPopover` in `<script setup>`.
    code = code.replace(/(<template>[\s\S]*?<\/template>)/, (t) => t.replace(/(?<!<\/?)(\bv-popover\b)/g, 'v-popover-directive'))
    importedVSet.add('VPopoverDirective as vPopoverDirective')
  }

  // 2. Transform `<script ...>` block.
  const scriptMatch = code.match(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/)
  let scriptBody = ''
  const themePkg = `@veyra-ui/theme-${theme}`

  if (scriptMatch) {
    let [, openTag, body, closeTag] = scriptMatch
    if (isTsx) {
      openTag = openTag.replace(/lang=["']tsx["']/, 'lang="ts"')
      const tx = transformTsxScriptToTs(body)
      body = tx.code
      const vueImportSpecs = body.match(/import\s*\{([^}]+)\}\s*from\s*['"]vue['"]/)?.[1] ?? ''
      const vueExtras = []
      if (tx.needsH && !/\bh\b/.test(vueImportSpecs)) vueExtras.push('h')
      if (tx.needsFragment && !/\bFragment\b/.test(vueImportSpecs)) vueExtras.push('Fragment')
      if (vueExtras.length > 0) {
        if (/import\s*\{([^}]+)\}\s*from\s*['"]vue['"]/.test(body)) {
          body = body.replace(/import\s*\{([^}]+)\}\s*from\s*['"]vue['"]/, (_, list) => `import { ${list.trim()}, ${vueExtras.join(', ')} } from 'vue'`)
        } else {
          body = `\nimport { ${vueExtras.join(', ')} } from 'vue'\n` + body.replace(/^\n+/, '')
        }
      }
    }

    // Rewrite value imports from `'element-plus'`: move `El*` components/services to `@veyra-ui/theme-*` `V*`.
    const pendingAliases = []
    body = body.replace(/(^|\n)[ \t]*import\s*\{([^}]*)\}\s*from\s*['"]element-plus['"]/g, (_, lead, rawList) => {
      const specs = rawList.split(',').map(s => s.trim()).filter(Boolean)
      const keepEp = []
      const keepEpTypes = []
      for (const spec of specs) {
        if (spec.startsWith('type ')) {
          keepEpTypes.push(spec.slice(5).trim())
          continue
        }
        const m = spec.match(/^(El[A-Za-z0-9]+)(?:\s+as\s+([A-Za-z0-9_]+))?$/)
        if (m) {
          const [, elName, rawAlias] = m
          const aliasName = elName === 'ElPopoverDirective' && rawAlias === 'vPopover' ? 'vPopoverDirective' : rawAlias
          const vName = toVName(elName)
          importedVSet.add(aliasName ? `${vName} as ${aliasName}` : vName)
          if (aliasName) pendingAliases.push([elName, vName])
        } else {
          keepEp.push(spec)
        }
      }
      const out = []
      if (keepEp.length > 0) out.push(`import { ${keepEp.join(', ')} } from 'element-plus'`)
      if (keepEpTypes.length > 0) out.push(`import type { ${keepEpTypes.join(', ')} } from 'element-plus'`)
      return out.length > 0 ? lead + out.join('\n') : lead
    })
    for (const [elName, vName] of pendingAliases) {
      body = body.replace(new RegExp(`\\b${elName}\\b`, 'g'), vName)
    }

    // Rewrite remaining `ElButton`..`ElTooltip` identifiers if any.
    body = body.replace(/\bEl(Button|Checkbox|Divider|Icon|Input|Link|Loading|Message|MessageBox|Notification|Popover|Switch|Tag|Tooltip)\b/g, (m) => {
      const vName = toVName(m)
      if (![...importedVSet].some(s => s.startsWith(vName + ' as '))) importedVSet.add(vName)
      return vName
    })

    // Replace `~/composables/dark` with reactive `isDark` matching HTML `data-theme`.
    if (/import\s*\{\s*isDark\s*\}\s*from\s*['"]~\/composables\/dark['"]/.test(body)) {
      body = body.replace(
        /import\s*\{\s*isDark\s*\}\s*from\s*['"]~\/composables\/dark['"]/,
        `import { onBeforeUnmount as _veyraUnmounted, onMounted as _veyraMounted, ref as _veyraRef } from 'vue'
const _readVeyraDark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme !== 'light'
const isDark = _veyraRef(_readVeyraDark())
let _veyraThemeObserver: MutationObserver | null = null
_veyraMounted(() => {
  isDark.value = _readVeyraDark()
  _veyraThemeObserver = new MutationObserver(() => { isDark.value = _readVeyraDark() })
  _veyraThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
_veyraUnmounted(() => _veyraThemeObserver?.disconnect())`,
      )
    }

    // Replace `../../.vitepress/i18n/component/anchor.json` and `~/composables/lang`.
    if (body.includes('../../.vitepress/i18n/component/anchor.json')) {
      body = body.replace(
        /import\s+anchorLocale\s+from\s*['"]\.\.\/\.\.\/\.vitepress\/i18n\/component\/anchor\.json['"]/,
        `const anchorLocale: Record<string, Record<string, string>> = {\n  'en-US': ${ANCHOR_LOCALE_JSON},\n}`,
      )
    }
    if (body.includes('~/composables/lang')) {
      body = body.replace(
        /import\s*\{\s*useLang\s*\}\s*from\s*['"]~\/composables\/lang['"]/,
        `const useLang = () => ({ value: 'en-US' })`,
      )
    }

    const vList = [...importedVSet].sort()
    const vImport = vList.length > 0 ? `import { ${vList.join(', ')} } from '${themePkg}'\n` : ''
    // Strip redundant empty lines from removed imports and prepend theme import cleanly.
    body = '\n' + vImport + body.replace(/^\n+/, '')
    scriptBody = body
    code = code.replace(scriptMatch[0], `${openTag}${body}${closeTag}`)
  } else {
    const vList = [...importedVSet].sort()
    const vImport = vList.length > 0 ? `import { ${vList.join(', ')} } from '${themePkg}'\n` : ''
    code += `\n<script setup lang="ts">\n${vImport}</script>\n`
  }

  // 3. Scope any unscoped `<style>` blocks safely.
  code = code.replace(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g, (full, cssContent, offset, whole) => {
    const tagHeader = full.slice(0, full.indexOf('>') + 1)
    if (/\bscoped\b/.test(tagHeader)) return full
    return `<style scoped>\n${scopeCssText(cssContent.trim())}\n</style>`
  })

  // 4. Append only needed utilities / upstream layout demo CSS cleanly.
  const tmpl = code.match(/<template>([\s\S]*)<\/template>/)?.[1] ?? ''
  const extraCss = []
  if (slug === 'container') extraCss.push(CONTAINER_COMMON_LAYOUT_CSS)
  if (slug === 'layout') extraCss.push(LAYOUT_DEMO_CSS)
  extraCss.push(...collectUsedUtilities(tmpl, scriptBody))

  if (extraCss.length > 0) {
    const extraBlock = extraCss.join('\n')
    if (/<style scoped>/.test(code)) {
      code = code.replace(/<\/style>/, `\n${extraBlock}\n</style>`)
    } else {
      code += `\n<style scoped>\n${extraBlock}\n</style>\n`
    }
  }

  return code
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
      const code = transformSingleFile(original, entry.slug, theme)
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
console.log(`Generated ${cases.length} official cases across ${groups.length} groups × 2 themes from Element Plus 2.14.7`)
