/**
 * Single source of truth for component-level `motionEffect` compatibility,
 * mutual exclusion, and lazy-loading orchestration across Veyra themes.
 */

export const MOTION_EFFECT_CATALOG = Object.freeze({
  auto: {
    id: 'auto',
    label: { zh: '主题默认', en: 'Theme Default' },
    description: { zh: '跟随当前主题组件默认签名动效或保持静默', en: 'Follow the active theme component signature' },
  },
  none: {
    id: 'none',
    label: { zh: '无特效', en: 'None' },
    description: { zh: '关闭光影与物理增强，保持纯静态高频操作表面', en: 'Disable lighting/physics overlays for dense UI' },
  },
  'lumen-rim': {
    id: 'lumen-rim',
    label: { zh: '交互轮廓流光', en: 'Lumen Rim' },
    description: { zh: 'Canvas 物理弹簧追随边缘细丝流光', en: 'Spring-damped Canvas contour filament along perimeter' },
  },
  'caret-glow': {
    id: 'caret-glow',
    label: { zh: '焦点光标追光', en: 'Caret Glow' },
    description: { zh: '跟随输入框文本光标实时移动的柔光边缘轨迹', en: 'Focus rim glow tracking text caret position inside input' },
  },
  'border-beam': {
    id: 'border-beam',
    label: { zh: '环绕光束', en: 'Border Beam' },
    description: { zh: '自主沿边框四周轨道巡航的高亮彗星光束', en: 'Autonomous luminous comet orbiting perimeter' },
  },
  'scan-light': {
    id: 'scan-light',
    label: { zh: '表面扫光', en: 'Scan Light' },
    description: { zh: '持续周期性纵向激光扫过表面（遥测/计算感）', en: 'Continuous periodic scan line across surface' },
  },
  'laser-glow': {
    id: 'laser-glow',
    label: { zh: '对角激光扫光', en: 'Laser Glow' },
    description: { zh: '悬停、聚焦或触发时斜切掠过的高能斜角扫光', en: 'Single-pass diagonal sheen on hover, focus, or trigger' },
  },
  'pointer-glow': {
    id: 'pointer-glow',
    label: { zh: '指针跟随聚光', en: 'Pointer Glow' },
    description: { zh: '跟随鼠标移动的柔光探照光晕', en: 'Radial cursor-following surface spotlight' },
  },
  'press-ripple': {
    id: 'press-ripple',
    label: { zh: '按压涟漪微弹', en: 'Press Ripple' },
    description: { zh: '按压微缩回弹配合点击原点扩散波纹', en: 'Tactile press scale rebound with pointer-origin ripple' },
  },
  magnetic: {
    id: 'magnetic',
    label: { zh: '磁吸跟随', en: 'Magnetic' },
    description: { zh: '光标接近时轻柔吸附位移，按压保持独立缩放', en: 'Proximity cursor attraction independent of press scale' },
  },
})

/**
 * Authoritative component -> allowed `motionEffect` compatibility matrix.
 * Shared by component enhancers, Showcase switchers, and validation tests.
 */
export const COMPONENT_MOTION_MATRIX = Object.freeze({
  VButton: Object.freeze({
    catalogEntryId: 'button',
    effects: Object.freeze(['auto', 'none', 'lumen-rim', 'border-beam', 'scan-light', 'laser-glow', 'pointer-glow', 'press-ripple', 'magnetic']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'lumen-rim', 'flat-glass': 'magnetic' }),
  }),
  VCard: Object.freeze({
    catalogEntryId: 'card',
    effects: Object.freeze(['auto', 'none', 'lumen-rim', 'border-beam', 'scan-light', 'laser-glow', 'pointer-glow']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'lumen-rim', 'flat-glass': 'pointer-glow' }),
  }),
  VInput: Object.freeze({
    catalogEntryId: 'input',
    effects: Object.freeze(['auto', 'none', 'caret-glow', 'lumen-rim', 'border-beam', 'laser-glow', 'pointer-glow']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'caret-glow', 'flat-glass': 'none' }),
  }),
  VTag: Object.freeze({
    catalogEntryId: 'tag',
    effects: Object.freeze(['auto', 'none', 'lumen-rim', 'border-beam', 'scan-light', 'laser-glow']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'none', 'flat-glass': 'none' }),
  }),
  VCheckTag: Object.freeze({
    catalogEntryId: 'check-tag',
    effects: Object.freeze(['auto', 'none', 'lumen-rim', 'border-beam', 'laser-glow']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'none', 'flat-glass': 'none' }),
  }),
  VAlert: Object.freeze({
    catalogEntryId: 'alert',
    effects: Object.freeze(['auto', 'none', 'lumen-rim', 'border-beam', 'scan-light', 'laser-glow', 'pointer-glow']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'none', 'flat-glass': 'none' }),
  }),
  VSegmented: Object.freeze({
    catalogEntryId: 'segmented',
    effects: Object.freeze(['auto', 'none']),
    defaultByTheme: Object.freeze({ 'soft-relief': 'lumen-rim', 'flat-glass': 'goo-indicator' }),
  }),
})

export const MOTION_EFFECT_PROP_DEF = {
  type: String,
  default: 'auto',
}

export function getComponentMotionSpec(publicName) {
  return COMPONENT_MOTION_MATRIX[publicName] ?? null
}

export function normalizeMotionEffectInput(value) {
  if (value === false || value === 'false') return 'none'
  if (typeof value !== 'string') return 'auto'
  const trimmed = value.trim()
  return trimmed || 'auto'
}

export function resolveComponentMotionEffect(publicName, requested, themeId) {
  const spec = COMPONENT_MOTION_MATRIX[publicName]
  const raw = normalizeMotionEffectInput(requested)
  if (raw === 'none') return 'none'
  if (!spec) return 'none'
  if (raw === 'auto') {
    return spec.defaultByTheme[themeId] ?? 'none'
  }
  return spec.effects.includes(raw) ? raw : 'none'
}

function invokeCleanup(handle) {
  if (!handle) return
  if (typeof handle === 'function') handle()
  else if (typeof handle.unmount === 'function') handle.unmount()
}

/**
 * Create a reactive, mutually exclusive `motionEffect` enhancer for one V* component.
 * Synchronous signature engines mount immediately with zero extra chunk cost, while
 * optional effects lazy-load both JS and CSS subpaths on first demand.
 */
export function createComponentMotionEnhancer(options) {
  const {
    themeId,
    componentName,
    extraProps = {},
    syncHandlers = {},
    asyncLoaders = {},
    resolveTarget = el => el,
    isInactive = () => false,
    observeAttributes = ['class', 'disabled', 'aria-disabled'],
    observeTheme,
    onEffectChange,
  } = options

  return {
    props: {
      ...extraProps,
      motionEffect: MOTION_EFFECT_PROP_DEF,
    },
    mount(el, initialCtx) {
      let currentCtx = initialCtx
      let unmounted = false
      let loadGen = 0
      let activeEffect = null
      let activeTarget = null
      let activeHandle = null
      let pendingEffect = null
      let stopThemeObserver = null
      let observer = null

      const syncObserver = (shouldObserve) => {
        if (shouldObserve && !observer && typeof MutationObserver === 'function' && observeAttributes.length > 0) {
          observer = new MutationObserver(() => sync(currentCtx))
          observer.observe(el, {
            attributes: true,
            attributeFilter: observeAttributes,
          })
        } else if (!shouldObserve && observer) {
          observer.disconnect()
          observer = null
        }
      }

      const teardownActive = () => {
        loadGen += 1
        pendingEffect = null
        stopThemeObserver?.()
        stopThemeObserver = null
        const prev = activeHandle
        const prevEl = activeTarget
        activeHandle = null
        activeEffect = null
        activeTarget = null
        if (prevEl) delete prevEl.dataset.veyraActiveMotionEffect
        invokeCleanup(prev)
      }

      const mountResolved = (effectId, target) => {
        const applySync = syncHandlers[effectId]
        if (applySync) {
          activeEffect = effectId
          activeTarget = target
          target.dataset.veyraActiveMotionEffect = effectId
          const res = applySync(target, el, currentCtx)
          if (typeof res === 'function' || (res && typeof res === 'object')) {
            activeHandle = res
            if (typeof observeTheme === 'function') {
              stopThemeObserver = observeTheme(el, target, effectId, res) ?? null
            }
          }
          onEffectChange?.(el, target, effectId, currentCtx)
          return
        }

        const loader = asyncLoaders[effectId]
        if (!loader) {
          el.dataset.veyraMotionEffect = 'none'
          onEffectChange?.(el, target, 'none', currentCtx)
          return
        }

        const token = ++loadGen
        pendingEffect = effectId
        Promise.resolve(loader())
          .then(attachFn => {
            if (unmounted || token !== loadGen || !target.isConnected) return
            if (isInactive(el, currentCtx, effectId)) return
            pendingEffect = null
            activeEffect = effectId
            activeTarget = target
            target.dataset.veyraActiveMotionEffect = effectId
            const res = attachFn(target, el, currentCtx)
            if (typeof res === 'function' || (res && typeof res === 'object')) {
              activeHandle = res
              if (typeof observeTheme === 'function') {
                stopThemeObserver = observeTheme(el, target, effectId, res) ?? null
              }
            }
            onEffectChange?.(el, target, effectId, currentCtx)
          })
          .catch(() => {
            if (token === loadGen) pendingEffect = null
          })
      }

      const sync = (ctx) => {
        currentCtx = ctx
        if (unmounted) return
        const requested = ctx.props?.motionEffect ?? ctx.attrs?.['motion-effect'] ?? ctx.attrs?.motionEffect
        const resolved = resolveComponentMotionEffect(componentName, requested, themeId)
        el.dataset.veyraMotionEffect = resolved

        const wantsEffect = resolved !== 'none'
        syncObserver(wantsEffect)

        const inactive = isInactive(el, ctx, resolved)
        const target = !inactive && wantsEffect ? resolveTarget(el, ctx, resolved) : null

        if (!target || !wantsEffect || inactive) {
          teardownActive()
          onEffectChange?.(el, target, 'none', ctx)
          return
        }

        const runningOrPending = activeEffect ?? pendingEffect
        if (runningOrPending === resolved && activeTarget === target) {
          if (activeHandle && typeof activeHandle === 'object' && typeof activeHandle.update === 'function') {
            activeHandle.update(ctx)
          }
          onEffectChange?.(el, target, resolved, ctx)
          return
        }

        teardownActive()
        mountResolved(resolved, target)
      }

      sync(initialCtx)

      return {
        update(nextCtx) {
          sync(nextCtx)
        },
        unmount() {
          unmounted = true
          syncObserver(false)
          teardownActive()
          delete el.dataset.veyraMotionEffect
        },
      }
    },
  }
}
