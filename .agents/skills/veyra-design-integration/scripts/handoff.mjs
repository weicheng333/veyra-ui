import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { join, resolve, dirname, relative, isAbsolute, sep } from 'node:path'
import { createHash } from 'node:crypto'

const read = p => readFileSync(p, 'utf8')
const json = p => JSON.parse(read(p))
function profile() {
  const app = 'apps/showcase'
  const pkg = json(app + '/package.json')
  const installed = {}
  for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
    installed[name] = json(join(app, 'node_modules', name, 'package.json')).version
  }
  const themes = {}
  for (const dir of readdirSync('packages').filter(x => x.startsWith('theme-'))) {
    const base = join('packages', dir)
    const manifest = json(join(base, 'package.json'))
    const coverage = manifest.exports?.['./coverage']
    themes[manifest.name] = {
      version: manifest.version, exports: Object.keys(manifest.exports ?? {}),
      palettes: manifest.exports?.['./tokens/palettes/*.json'] ? readdirSync(join(base, 'tokens/palettes')) : [],
      appearanceFingerprint: coverage ? json(join(base, coverage)).appearanceCapabilities?.sourceFingerprint : null,
    }
  }
  const components = readdirSync(app + '/src/components', { recursive: true }).filter(x => x.endsWith('.vue')).sort()
  return { installed, themes, components, checks: Object.keys(json('package.json').scripts).filter(x => /^(check:|build$|typecheck$)/.test(x)) }
}

const sections = ['identity','sources','artifacts','decisions','tokens','materials','components','applicability','baseline','locks','verification','gaps']
function exportProfile() {
  const inventory = profile()
  const template = read('docs/guides/DESIGN_PROJECT_PROFILE.md').split('**Codex 维护方式')[0]
  const theme = inventory.themes['@veyra-ui/theme-flat-glass']
  const reviewed = [theme.appearanceFingerprint, theme.version, ...['vue','typescript','vite','element-plus','@element-plus/icons-vue'].map(name => inventory.installed[name])]
  if (reviewed.some(value => !value || !template.includes(value))) {
    throw Error('Profile snapshot has drifted. Review the changed capabilities and revise the export copy before delivering it.')
  }
  const offline = text => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1')
  return offline(template) + '\n## 当前已安装能力与发现的封装\n\n```json\n' + JSON.stringify(inventory,null,2)
    + '\n```\n\n' + offline(read('docs/design-system/UI_KIT_SHOWCASE.md'))
}

function inside(root, path) {
  const rel = relative(root, path)
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel)
}

function inspect(file, rootArg) {
  if (!file || !statSync(file).isFile()) throw Error('Supply a Markdown or JSON handoff manifest')
  const issues = [], review = []
  const root = realpathSync(rootArg ?? dirname(resolve(file)))
  if (!inside(root, realpathSync(file))) throw Error('Manifest outside the supplied package root')
  const raw = read(file)
  function attachment(target) {
    if (!target || /^(https?:|#)/i.test(target)) return
    const path = resolve(dirname(realpathSync(file)), target.split('#')[0])
    if (isAbsolute(target) || !inside(root, path)) {
      issues.push('Outside package; request attachment: ' + target)
      return
    }
    try {
      const actual = realpathSync(path)
      if (!inside(root, actual) || !statSync(actual).isFile()) throw Error()
    } catch { issues.push('Unavailable package attachment: ' + target) }
  }
  let version, status
  if (file.toLowerCase().endsWith('.json')) {
    const data = JSON.parse(raw)
    for (const key of sections) if (data?.[key] == null) issues.push('Review missing section: ' + key)
    version = data?.identity?.contractVersion
    status = data?.baseline?.status
    for (const key of ['handoffId','revision','profileId','profileRevision']) {
      if (!data?.identity?.[key]) issues.push('Missing identity.' + key)
    }
    for (const group of ['sources','artifacts']) {
      for (const item of Object.values(data?.[group] ?? {})) {
        if (typeof item?.path !== 'string') continue
        attachment(item.path)
      }
    }
    for (const item of Object.values(data?.locks ?? {})) {
      if (item?.status === 'Approved' && status !== 'Approved') review.push('Resolve approved lock against baseline revision and any prior approval')
      if (item?.status === 'Approved') review.push('Authenticate approval, scope and exact value for ' + (item.id ?? 'lock'))
    }
  } else if (/\.md$/i.test(file)) {
    // Free-form Markdown and embedded samples require semantic review.
    for (const key of sections) if (!new RegExp('\\b' + key + '\\b','i').test(raw)) review.push('Locate ' + key + ' or document its gap')
    version = raw.match(/\bcontractVersion[\s`*:=：|]+(\d+(?:\.\d+)*)/i)?.[1]
    status = raw.match(/\*\*baseline[^\n]*?\b(Draft|Calibrating|Approved|Superseded)\b/i)?.[1]
    for (const [, target] of raw.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|#)/i.test(target)) continue
      attachment(target)
    }
  } else throw Error('Expected Markdown or JSON')
  if (version == null) review.push('Locate contract version before proceeding')
  else if (!/^1(?:\.\d+)*$/.test(String(version))) issues.push('Unsupported contractVersion: ' + version)
  if (!['Draft','Calibrating','Approved','Superseded'].includes(status)) review.push('Resolve baseline state')
  if (status === 'Approved') review.push('Approval is a claim: require independently traceable user confirmation bound to the visual revision and scope')
  return { manifestDigest: createHash('sha256').update(raw).digest('hex'), baselineClaim: status ?? null,
    productionAuthorized: false, issues, review: [...review,'Verify referenced artifacts, matrix, source decisions and scoped user evidence'] }
}
try {
  const [mode, file, root] = process.argv.slice(2)
  if (!['inspect','profile','inventory'].includes(mode)) throw Error('Usage: handoff.mjs profile | inspect MANIFEST')
  if (mode === 'inventory') { console.log(JSON.stringify(profile(), null, 2)); process.exit(0) }
  if (mode === 'profile') { console.log(exportProfile()); process.exit(0) }
  const result = inspect(file, root)
  console.log(JSON.stringify(result,null,2))
  if (result.issues?.length) process.exitCode = 1
} catch (error) { console.error(error.message); process.exitCode = 1 }
