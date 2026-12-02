#!/usr/bin/env node
/**
 * Veyra UI Consumer Usage Guard
 * Run via: node scripts/check-veyra-usage.mjs
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const ALLOWED_THEME = process.env.VEYRA_THEME || detectInstalledTheme()
const SRC_DIR = join(process.cwd(), 'src')

function detectInstalledTheme() {
  const pkgPath = join(process.cwd(), 'package.json')
  if (!existsSync(pkgPath)) return '@veyra-ui/theme-soft-relief'
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  const allDeps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }
  const themes = Object.keys(allDeps).filter((name) => name.startsWith('@veyra-ui/theme-'))
  return themes[0] || '@veyra-ui/theme-soft-relief'
}

function walk(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (['node_modules', 'dist', '.git'].includes(entry.name)) return []
    return entry.isDirectory() ? walk(full) : [full]
  })
}

const violations = []

// 0. Check package.json for duplicate theme packages or direct element-plus drift
const pkgPath = join(process.cwd(), 'package.json')
if (existsSync(pkgPath)) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }
  const installedThemes = Object.keys(deps).filter((name) => name.startsWith('@veyra-ui/theme-'))
  if (installedThemes.length > 1) {
    violations.push(`package.json: 同时安装了多个 Veyra 主题包 (${installedThemes.join(', ')})，请仅保留 ${ALLOWED_THEME}`)
  }
  if (deps['element-plus']) {
    violations.push(`package.json: 无需单独安装 element-plus（${ALLOWED_THEME} 已锁定兼容版本），请移除以避免版本冲突`)
  }
}

const themeImportRe = /(?:'|")(@veyra-ui\/theme-[a-z0-9-]+)(?:\/[^'"]*)?(?:'|")/g

for (const file of walk(SRC_DIR)) {
  if (!/\.(vue|ts|tsx|js|jsx|css)$/.test(file)) continue
  const rel = relative(process.cwd(), file)
  const content = readFileSync(file, 'utf8')

  // 1. Disallow importing non-selected @veyra-ui/theme-* packages
  for (const [, pkg] of content.matchAll(themeImportRe)) {
    if (pkg !== ALLOWED_THEME) {
      violations.push(`${rel}: 禁止混用非指定主题包 ${pkg}（本项目锁定 ${ALLOWED_THEME}）`)
    }
  }

  // 2. Disallow direct element-plus component imports (bypassing V* wrappers)
  if (/from\s+(?:'|")element-plus(?:\/es\/components\/[^'"]*)?(?:'|")/.test(content)) {
    violations.push(`${rel}: 请从 ${ALLOWED_THEME} 导入 V* 组件，禁止直接从 element-plus 导入裸组件`)
  }

  // 3. Disallow raw <el-*> tags in Vue templates
  if (file.endsWith('.vue') && /<el-[a-z0-9-]+[\s/>]/i.test(content)) {
    violations.push(`${rel}: 模板中发现 <el-*> 裸标签，请替换为 ${ALLOWED_THEME} 的 <V*> 组件`)
  }

  // 4. Flat Glass visual lock: forbid backdrop-filter
  if (ALLOWED_THEME === '@veyra-ui/theme-flat-glass' && /backdrop-filter\s*:/i.test(content)) {
    violations.push(`${rel}: Flat Glass 视觉锁禁止使用 backdrop-filter`)
  }
}

if (violations.length > 0) {
  console.error('Veyra UI 规范检查未通过：\n' + violations.map((v) => `  - ${v}`).join('\n'))
  process.exit(1)
}

console.log(`Veyra UI 规范检查通过（锁定主题：${ALLOWED_THEME}）`)
