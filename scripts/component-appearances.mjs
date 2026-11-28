const reasons = {
  none: ['功能、文本或布局由上层承载。组件没有需独立分配材质的表面。', 'The host owns the surface. This text, layout or behavior has no independent material surface.'],
  media: ['媒体或自定义内容保留原样。只有占位、控件或反馈区域沿用 Solid。', 'Media and user content keep their appearance. Only controls, placeholders or feedback use Solid.'],
  form: ['常规控件用 Solid 或 Inset 保证密度、边界和状态清晰。', 'Solid or Inset keeps routine controls compact and their boundaries and states clear.'],
  picker: ['输入触发器保留 Inset，短暂浮层使用不透明 Solid。选项和日期保留原有状态样式。', 'The trigger keeps its inset treatment and the short-lived popper uses opaque Solid. Options and days keep their original state styles.'],
  short: ['短暂浮层需要清晰、稳定的边界，使用 Solid 和轻阴影。', 'Short overlays need a stable, readable boundary and use Solid with light depth.'],
  collection: ['重复的数据、导航与状态表面使用 Solid，以便连续扫描和识别状态。', 'Repeated data, navigation and status surfaces use Solid for scanning and state recognition.'],
  large: ['Glass 仅应用于独立面板。遮罩、触发器与内容控件由各自规则管理。', 'Glass belongs to the independent panel. The mask, trigger and content controls keep their own treatment.'],
  card: ['独立 Card 可以承担 Glass，嵌套内容或低强调场景使用 Solid。', 'An independent card can take Glass, while nested and low-emphasis content uses Solid.'],
  nativeButton: ['常规操作使用 Solid，独立强调操作可选 Glass。', 'Use Solid for routine actions and Glass for a standalone emphasized action.'],
  future: ['适用区域由当前主题策略推导，配方和浏览器结果待核对。', 'The theme policy supplies the candidate; recipe and browser validation are pending.'],
}

const glassExcluded = {
  form: ['Glass 对常规控件缺乏层级价值，并会干扰边界和选中态识别。', 'Glass adds no useful hierarchy to routine controls and competes with boundaries and selection cues.'],
  picker: ['当前主题规定短暂选择浮层使用不透明 Solid，日期和选项需要清晰的状态区分。', 'The policy uses opaque Solid for transient pickers, where options and days need clear states.'],
  short: ['短反馈浮层使用 Solid 保持稳定可读的边界。', 'Short feedback overlays use Solid for a stable readable boundary.'],
  media: ['完整玻璃会改变使用方提供的媒体层级，局部控件或占位已使用 Solid。', 'Full glass would compete with user-supplied media; Solid covers controls or placeholders.'],
  collection: ['重复内容表面使用 Glass 会提高视觉噪音并弱化信息层级。', 'Repeated glass surfaces would add visual noise and weaken information hierarchy.'],
}

const noSurface = new Set([
  'affix', 'anchor', 'breadcrumb', 'config-provider', 'divider', 'empty', 'infinite-scroll',
  'layout', 'layout-container', 'link', 'page-header', 'result', 'scrollbar', 'space', 'splitter',
  'statistic', 'steps', 'text', 'timeline', 'watermark',
])
const pickers = new Set([
  'auto-complete', 'cascader', 'color-picker', 'date-picker', 'datetime-picker', 'mention',
  'select', 'time-picker', 'time-select', 'tree-select', 'virtualized-select',
])
const shortOverlays = new Map([
  ['alert', 'alert surface'], ['dropdown', 'menu popper'], ['message', 'message surface'],
  ['notification', 'notification surface'], ['popconfirm', 'confirmation popper'],
  ['popover', 'popover surface'], ['tooltip', 'tooltip surface'],
])
const media = new Map([['carousel', 'navigation controls'], ['image', 'loading and error placeholders']])
const independentOverlays = {
  dialog: ['dialog', 'dialog panel', '.el-dialog'],
  drawer: ['floating-panels', 'drawer panel', '.el-drawer'],
  'message-box': ['dialog', 'message box panel', '.el-message-box'],
  tour: ['floating-panels', 'tour step panel', '.el-tour__content'],
}

function describeAnatomy(entry) {
  const id = entry.id
  if (entry.foundation || noSurface.has(id)) return { family: 'none', scopes: [] }
  if (id === 'card') return { family: 'card', region: 'content-cards', scopes: ['independent card surface'] }
  if (id === 'loading') return { family: 'short', region: 'floating-panels', scopes: ['loading mask'] }
  if (id in independentOverlays) {
    const [region, scope] = independentOverlays[id]
    return { family: 'large', region, scopes: [scope] }
  }
  if (shortOverlays.has(id)) return { family: 'short', region: 'floating-panels', scopes: [shortOverlays.get(id)] }
  if (pickers.has(id)) return { family: 'picker', region: 'form-controls', scopes: ['trigger', id.includes('date') ? 'calendar popper' : 'options popper'] }
  if (media.has(id)) return { family: 'media', region: 'content-cards', scopes: [media.get(id)] }
  if (['input', 'selection', 'form'].includes(entry.category) || id === 'button') {
    const scope = ['checkbox', 'radio', 'switch', 'slider', 'rate'].includes(id) ? 'interactive indicator'
      : id.endsWith('-panel') ? 'inline picker panel' : 'interactive control surface'
    return { family: 'form', region: 'form-controls', scopes: [scope] }
  }
  return { family: 'collection', region: entry.category === 'navigation' ? 'navigation' : 'content-cards', scopes: ['content or navigation surface'] }
}

function variant(id, scopes, materials, evidence, css, preview) {
  const implemented = evidence.length > 0 && evidence.every(selector => css.includes(selector))
  return {
    id, scopes, styleMaterials: materials, evidence,
    implementationStatus: implemented ? 'implemented' : 'pending',
    validationStatus: implemented ? (preview?.verifiedBy ? 'browser-verified' : 'static-verified') : 'pending',
    ...(preview?.previewClass === undefined ? {} : { previewClass: preview.previewClass }),
    ...(preview?.scopeKind ? { scopeKind: preview.scopeKind } : {}),
    ...(preview?.policyRegion ? { policyRegion: preview.policyRegion } : {}),
    ...(preview?.verifiedBy ? { verifiedBy: preview.verifiedBy } : {}),
    ...(preview?.tokens?.length ? { tokens: preview.tokens } : {}),
  }
}

function decision(entry, baseComponent, profile, appearances, defaultId, candidates, native) {
  const { family, scopes } = profile
  const supported = new Set(appearances.map(({ id }) => id))
  const localScopes = appearances.filter(variant => variant.scopeKind === 'region').flatMap(variant => variant.scopes)
  const classification = !appearances.length ? 'not-applicable'
    : family === 'large' || localScopes.length ? 'partial'
    : appearances.length > 1 ? 'multi' : 'single'
  return {
    componentName: entry.name,
    baseComponent,
    anatomy: entry.anatomy,
    classification,
    defaultAppearance: supported.has(defaultId) ? defaultId : (appearances[0]?.id ?? null),
    appearances,
    unsupportedAppearances: Object.fromEntries(candidates.filter(id => !supported.has(id)).map(id => [
      id, family === 'none' ? reasons.none : id === 'glass' && glassExcluded[family] ? glassExcluded[family]
        : ['当前区域策略及适配范围未提供此配方。', 'The region policy and adapter scope do not provide this recipe.'],
    ])),
    decisionReason: reasons[family],
    ...(classification === 'partial' ? { partialMaterialRegions: [...new Set(localScopes.length ? localScopes : scopes)] } : {}),
    ...(native ? { native } : {}),
  }
}

export function buildAppearanceCapabilities({ theme, entries, baseline, nativeCss, adapterCss, sourceFingerprint, recipes = {} }) {
  const { themeDesign } = theme
  const candidates = Object.keys(themeDesign.surfaceAppearances)
  const materials = themeDesign.dependencies.styleMaterials
  const surface = materials.includes('surface') ? ['surface'] : []
  const isDarkMinimalGlass = theme.meta.id === 'flat-glass'
  const components = entries.map(entry => {
    const profile = describeAnatomy(entry)
    const { family, region, scopes } = profile
    const policy = region ? themeDesign.materialApplicationPolicy[region] : undefined
    const recipe = recipes[entry.id]
    const mapRecipes = (source, css) => {
      const ids = new Set()
      return source.map(record => {
        if (ids.has(record.appearance) || !candidates.includes(record.appearance) ||
            record.styleMaterials.some(material => !materials.includes(material))) {
          throw new Error(`Invalid appearance recipe: ${theme.meta.id} / ${entry.id} / ${record.appearance}`)
        }
        ids.add(record.appearance)
        return variant(record.appearance, record.scopes, record.styleMaterials, record.evidence, css, record)
      })
    }
    let appearances = []
    let native
    if (region && recipe?.elementPlus) {
      appearances = mapRecipes(recipe.elementPlus, adapterCss)
    } else if (isDarkMinimalGlass && region) {
      if (family === 'large') {
        appearances = [variant('glass', scopes, surface, [independentOverlays[entry.id][2], 'var(--fg-glass-background)'], adapterCss)]
      } else {
        const evidence = entry.id === 'loading' ? ['.el-loading-mask', 'var(--fg-overlay-mask)']
          : entry.selectors?.length ? entry.selectors
          : ['--el-bg-color:', '--el-fill-color:']
        appearances = [variant('solid', scopes, entry.id === 'loading' ? [] : surface, evidence, adapterCss)]
      }
    } else if (region && policy) {
      // A new theme gets a decision inventory before it has verified CSS mappings.
      const possible = family === 'card' ? policy.availableAppearances : [policy.defaultAppearance]
      appearances = possible.map(id => variant(id, scopes, [], [], adapterCss))
    }
    if (recipe?.native) {
      const options = mapRecipes(recipe.native, nativeCss)
      const nativeProfile = entry.id === 'button' ? { family: 'nativeButton', scopes } : profile
      native = decision(entry, entry.id === 'button' ? 'Native HTML button' : 'Native CSS ' + entry.name,
        nativeProfile, options, policy?.defaultAppearance, candidates)
    }
    appearances = appearances.filter(({ id, policyRegion }) => candidates.includes(id)
      && (policyRegion ? themeDesign.materialApplicationPolicy[policyRegion] : policy)?.availableAppearances.includes(id))
    const result = decision(entry, entry.foundation ? 'Foundations / ' + entry.foundation : entry.id === 'card' ? 'ElCard' : 'Element Plus ' + entry.name,
      profile, appearances, policy?.defaultAppearance, candidates, native)
    if (!isDarkMinimalGlass && !recipe?.elementPlus && appearances.length) result.decisionReason = reasons.future
    return [entry.id, result]
  })
  return { themeId: theme.meta.id, elementPlusVersion: baseline, sourceFingerprint, components: Object.fromEntries(components) }
}
