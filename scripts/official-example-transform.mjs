/**
 * Pure single-file Element Plus 2.14.7 -> VEYRUI theme example transformer.
 * Shared by sync-official-examples.mjs and build-theme-from-template.mjs.
 */
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(path.resolve('apps/showcase/package.json'))
const ts = require('typescript')

export const DEFAULT_ANCHOR_LOCALE_JSON = JSON.stringify({
  'basic-usage': 'basic-usage',
  'horizontal-mode': 'horizontal-mode',
  'scroll-container': 'scroll-container',
  'anchor-api': 'anchor-api',
  'anchor-attributes': 'anchor-attributes',
  'anchor-events': 'anchor-events',
  'Basic Usage': 'Basic Usage',
  'Horizontal Mode': 'Horizontal Mode',
  'Scroll Container': 'Scroll Container',
  'Anchor API': 'Anchor API',
  'Anchor Attributes': 'Anchor Attributes',
  'Anchor Events': 'Anchor Events',
}, null, 2)

export const UTILITY_CSS_RULES = [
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

export const CONTAINER_COMMON_LAYOUT_CSS = `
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

export const LAYOUT_DEMO_CSS = `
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

function toVName(elName) {
  return 'V' + elName.slice(2)
}

function formatPropKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : `'${key}'`
}

/** Rewrite JSX nodes in a TSX `<script setup>` body into Vue `h(...)` calls while preserving TypeScript types. */
export function transformTsxScriptToTs(scriptContent) {
  const sf = ts.createSourceFile('demo.tsx', scriptContent, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let needsH = false
  let needsFragment = false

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

  return { code: transformNode(sf), needsH, needsFragment }
}

function skipCssString(css, start) {
  const quote = css[start]
  let i = start + 1
  while (i < css.length) {
    if (css[i] === '\\') i += 2
    else if (css[i] === quote) return i + 1
    else i++
  }
  return css.length
}

function skipCssComment(css, start) {
  const end = css.indexOf('*/', start + 2)
  return end === -1 ? css.length : end + 2
}

function splitTopLevelCommas(input) {
  const out = []
  let depthParen = 0
  let depthBracket = 0
  let start = 0
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (ch === '"' || ch === "'") {
      i = skipCssString(input, i) - 1
    } else if (ch === '/' && input[i + 1] === '*') {
      i = skipCssComment(input, i) - 1
    } else if (ch === '(') {
      depthParen++
    } else if (ch === ')' && depthParen > 0) {
      depthParen--
    } else if (ch === '[') {
      depthBracket++
    } else if (ch === ']' && depthBracket > 0) {
      depthBracket--
    } else if (ch === ',' && depthParen === 0 && depthBracket === 0) {
      out.push(input.slice(start, i))
      start = i + 1
    }
  }
  out.push(input.slice(start))
  return out
}

function findDeepSplitIndex(sel, deepClasses) {
  let minIdx = sel.indexOf('.el-')
  for (const cls of deepClasses) {
    const token = `.${cls}`
    let from = 0
    while (from < sel.length) {
      const idx = sel.indexOf(token, from)
      if (idx === -1) break
      const after = sel[idx + token.length]
      if (!after || !/[A-Za-z0-9_-]/.test(after)) {
        if (minIdx === -1 || idx < minIdx) minIdx = idx
        break
      }
      from = idx + token.length
    }
  }
  return minIdx
}

function rewriteSelectorGroup(selectorGroup, deepClasses, insideDeep) {
  if (insideDeep) return { text: selectorGroup.trim(), isDeep: true }
  let anyDeep = false
  const rewritten = splitTopLevelCommas(selectorGroup)
    .map(raw => {
      const trimmed = raw.trim()
      if (!trimmed) return trimmed
      if (trimmed.includes(':deep(')) {
        anyDeep = true
        return trimmed
      }
      const idx = findDeepSplitIndex(trimmed, deepClasses)
      if (idx === -1) return trimmed
      anyDeep = true
      if (idx === 0) return `:deep(${trimmed})`
      const head = trimmed.slice(0, idx).trimEnd()
      const tail = trimmed.slice(idx)
      const lastSpace = head.lastIndexOf(' ')
      if (!head.endsWith('.') && lastSpace === -1 && !/[>+~]$/.test(head)) {
        return `:deep(${trimmed})`
      }
      return `${head} :deep(${tail})`
    })
    .join(', ')
  return { text: rewritten, isDeep: anyDeep }
}

function scopeCssBlockList(css, deepClasses, insideDeep) {
  let out = ''
  let i = 0
  while (i < css.length) {
    if (/\s/.test(css[i])) {
      const wsStart = i
      while (i < css.length && /\s/.test(css[i])) i++
      out += css.slice(wsStart, i)
      continue
    }
    if (css[i] === '/' && css[i + 1] === '*') {
      const next = skipCssComment(css, i)
      out += css.slice(i, next)
      i = next
      continue
    }

    // Read prelude / declaration up to `{` or `;`
    const headerStart = i
    let depthParen = 0
    let depthBracket = 0
    let terminator = ''
    while (i < css.length) {
      const ch = css[i]
      if (ch === '"' || ch === "'") {
        i = skipCssString(css, i)
      } else if (ch === '/' && css[i + 1] === '*') {
        i = skipCssComment(css, i)
      } else if (ch === '(') {
        depthParen++
        i++
      } else if (ch === ')' && depthParen > 0) {
        depthParen--
        i++
      } else if (ch === '[') {
        depthBracket++
        i++
      } else if (ch === ']' && depthBracket > 0) {
        depthBracket--
        i++
      } else if ((ch === '{' || ch === ';') && depthParen === 0 && depthBracket === 0) {
        terminator = ch
        break
      } else {
        i++
      }
    }

    const rawHeader = css.slice(headerStart, i)
    if (terminator === ';') {
      out += rawHeader + ';'
      i++
      continue
    }
    if (terminator !== '{') {
      out += rawHeader
      break
    }

    // Match balanced block `{ ... }`
    const blockStart = i + 1
    let depth = 1
    i = blockStart
    while (i < css.length && depth > 0) {
      const ch = css[i]
      if (ch === '"' || ch === "'") {
        i = skipCssString(css, i)
      } else if (ch === '/' && css[i + 1] === '*') {
        i = skipCssComment(css, i)
      } else if (ch === '{') {
        depth++
        i++
      } else if (ch === '}') {
        depth--
        if (depth === 0) break
        i++
      } else {
        i++
      }
    }
    const rawBody = css.slice(blockStart, i)
    if (css[i] === '}') i++

    const trimmedHeader = rawHeader.trim()
    if (trimmedHeader === 'body' && !insideDeep) {
      continue
    }
    if (trimmedHeader.startsWith('@')) {
      if (/^@(?:-\w+-)?keyframes\b/i.test(trimmedHeader)) {
        out += `${trimmedHeader} {${rawBody}}`
      } else {
        out += `${trimmedHeader} {${scopeCssBlockList(rawBody, deepClasses, insideDeep)}}`
      }
      continue
    }

    const { text: wrappedSelector, isDeep } = rewriteSelectorGroup(rawHeader, deepClasses, insideDeep)
    const hasNestedRule = /\{/.test(rawBody.replace(/\/\*[\s\S]*?\*\//g, ''))
    const scopedBody = hasNestedRule ? scopeCssBlockList(rawBody, deepClasses, isDeep) : rawBody
    out += `${wrappedSelector} {${scopedBody}}`
  }
  return out
}

function collectScriptDeepClasses(scriptBody) {
  const classes = new Set()
  if (!scriptBody) return classes
  const sf = ts.createSourceFile('script.ts', scriptBody, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS)
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      for (const token of node.text.trim().split(/\s+/)) {
        if (/^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(token)) classes.add(token)
      }
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(sf, visit)
  return classes
}

/** Scope plain `<style>` blocks safely while preserving `.el-*` and dynamic render/callback selectors via `:deep(...)`. */
export function scopeCssText(css, options = {}) {
  const deepClasses = options.deepClasses instanceof Set ? options.deepClasses : new Set(options.deepClasses ?? [])
  return scopeCssBlockList(css, deepClasses, false).replace(/^\s*\n/, '').trimEnd()
}

function collectUsedUtilities(templateText, scriptText) {
  const combined = `${templateText}\n${scriptText}`
  const rules = []
  for (const [token, cssRule] of UTILITY_CSS_RULES) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`(^|[\\s'"\\\`])${escaped}($|[\\s'"\\\`])`).test(combined)) {
      rules.push(cssRule)
    }
  }
  return rules
}

/** Rewrite one Element Plus official SFC example into a `@veyra-ui/theme-<theme>` SFC. */
export function transformOfficialExample(original, slug, theme, anchorLocaleJson = DEFAULT_ANCHOR_LOCALE_JSON) {
  const isTsx = /<script\b[^>]*lang=["']tsx["'][^>]*>/i.test(original)

  const normalizedOriginal = original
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
    code = code.replace(/(<template>[\s\S]*?<\/template>)/, t => t.replace(/(?<!<\/?)(\bv-popover\b)/g, 'v-popover-directive'))
    importedVSet.add('VPopoverDirective as vPopoverDirective')
  }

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

    body = body.replace(/\bEl(Button|Checkbox|Divider|Icon|Input|Link|Loading|Message|MessageBox|Notification|Popover|Switch|Tag|Tooltip)\b/g, m => {
      const vName = toVName(m)
      if (![...importedVSet].some(s => s.startsWith(vName + ' as '))) importedVSet.add(vName)
      return vName
    })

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

    if (body.includes('../../.vitepress/i18n/component/anchor.json')) {
      body = body.replace(
        /import\s+anchorLocale\s+from\s*['"]\.\.\/\.\.\/\.vitepress\/i18n\/component\/anchor\.json['"]/,
        `const anchorLocale: Record<string, Record<string, string>> = {\n  'en-US': ${anchorLocaleJson},\n}`,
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
    body = '\n' + vImport + body.replace(/^\n+/, '')
    scriptBody = body
    code = code.replace(scriptMatch[0], `${openTag}${body}${closeTag}`)
  } else {
    const vList = [...importedVSet].sort()
    const vImport = vList.length > 0 ? `import { ${vList.join(', ')} } from '${themePkg}'\n` : ''
    code += `\n<script setup lang="ts">\n${vImport}</script>\n`
  }

  const deepClasses = collectScriptDeepClasses(scriptBody)
  code = code.replace(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g, full => {
    const tagHeader = full.slice(0, full.indexOf('>') + 1)
    if (/\bscoped\b/.test(tagHeader)) return full
    const inner = full.slice(tagHeader.length, -'</style>'.length)
    return `<style scoped>\n${scopeCssText(inner.trim(), { deepClasses })}\n</style>`
  })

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
