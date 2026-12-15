import { attachSegmentedOverflow } from './segmented-overflow.mjs'
import { cloneVNode, h, getCurrentInstance, isVNode, normalizeClass, onBeforeUnmount, onMounted, onUpdated } from 'vue'

const OVERLAY_PROPS = Object.freeze({
  VDialog: 'modalClass',
  VDrawer: 'modalClass',
  VPopover: 'popperClass',
  VTooltip: 'popperClass',
  VPopconfirm: 'popperClass',
  VDropdown: 'popperClass',
  VSelect: 'popperClass',
  VSelectV2: 'popperClass',
  VAutocomplete: 'popperClass',
  VCascader: 'popperClass',
  VTreeSelect: 'popperClass',
  VDatePicker: 'popperClass',
  VTimePicker: 'popperClass',
  VTimeSelect: 'popperClass',
  VColorPicker: 'popperClass',
  VMention: 'popperClass',
  VSlider: 'tooltipClass',
})

function normalizeEnhancer(enhancer) {
  if (!enhancer) return null
  if (typeof enhancer === 'function') return { props: undefined, mount: enhancer }
  return { props: enhancer.props, mount: enhancer.mount }
}

/**
 * Extend an Element Plus component definition in-place on a shallow clone instead
 * of wrapping it in a shell component, preserving parent-child relationships,
 * props, emits, slots, ref expose, and compound component names, while optionally
 * attaching a per-theme DOM lifecycle enhancer (motion / lumen logic).
 */
export function themeComponent(definition, publicName, enhancer) {
  const { install: _install, ...rest } = definition
  const options = rest
  const normalized = normalizeEnhancer(enhancer)
  if (normalized?.props) {
    options.props = definition.props ? { ...definition.props, ...normalized.props } : { ...normalized.props }
  }

  const cssName = publicName.slice(1).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  const marker = `v-${cssName}`
  const overlayProp = OVERLAY_PROPS[publicName]
  const overlayMarker = `${marker} v-overlay`

  function mergeOverlayClass(value) {
    const baseClass = normalizeClass(value)
    return baseClass.split(/\s+/).includes(marker) ? baseClass : normalizeClass([baseClass, overlayMarker])
  }

  function scopeProxy(target) {
    return new Proxy(target, {
      get(obj, key) {
        const value = Reflect.get(obj, key, obj)
        return key === overlayProp ? mergeOverlayClass(value) : value
      },
    })
  }

  function mark(root) {
    // Fragment and Teleport roots do not accept DOM classes.
    if (!isVNode(root) || (typeof root.type !== 'string' && typeof root.type !== 'object')) return root
    const extra = root.props && 'motion' in root.props
      ? { class: ['v-component', marker], motion: undefined }
      : { class: ['v-component', marker] }
    const marked = cloneVNode(root, extra)
    if (publicName === 'VSegmented' && typeof root.type === 'string'
      && !normalizeClass(root.props?.class).split(/\s+/).includes('el-segmented--vertical')
      && Array.isArray(root.children)
      && !root.children.some(child => isVNode(child) && normalizeClass(child.props?.class).split(/\s+/).includes('el-segmented--vertical'))) {
      marked.children = root.children.map(child => isVNode(child)
        && normalizeClass(child.props?.class).split(/\s+/).includes('el-segmented__group')
        ? h('div', { class: 'v-segmented__viewport' }, [child]) : child)
      // The additional Vue-owned layout node must participate in normal diffing.
      marked.dynamicChildren = null
      marked.patchFlag = 0
    }
    return marked
  }

  function registerSegmentedLayout() {
    if (publicName !== 'VSegmented' || typeof window === 'undefined') return
    const instance = getCurrentInstance()
    let activeEl = null
    let stop = null
    let viewport = null
    const sync = () => {
      const el = instance?.vnode?.el
      const nextViewport = el?.nodeType === 1 ? el.querySelector(':scope > .v-segmented__viewport') : null
      if (el === activeEl && viewport === nextViewport) return
      stop?.()
      activeEl = el
      viewport = nextViewport
      stop = nextViewport ? attachSegmentedOverflow(el) : null
    }
    onMounted(sync)
    onUpdated(sync)
    onBeforeUnmount(() => stop?.())
  }

  function registerEnhancerHooks(context, getProps) {
    if (!normalized?.mount || typeof window === 'undefined') return
    const instance = getCurrentInstance()
    let lifecycle = null
    let activeEl = null
    let activeGroup = null

    const teardown = () => {
      if (!lifecycle) return
      if (typeof lifecycle === 'function') lifecycle()
      else lifecycle.unmount?.()
      lifecycle = null
      activeEl = null
      activeGroup = null
    }

    const sync = () => {
      const node = instance?.vnode?.el
      const el = node && node.nodeType === 1 ? node : null
      const attrs = context?.attrs ?? {}
      const props = getProps()
      const disabled = attrs.motion === false
        || attrs.motion === 'false'
        || attrs['data-veyra-motion'] === 'off'
        || el?.dataset?.veyraMotion === 'off'

      if (!el || disabled) {
        teardown()
        return
      }
      const group = publicName === 'VSegmented' ? el.querySelector('.el-segmented__group') : null
      if (el !== activeEl || group !== activeGroup) {
        teardown()
        activeEl = el
        activeGroup = group
        const res = normalized.mount(el, { name: publicName, props, attrs })
        lifecycle = res ?? null
      } else if (lifecycle && typeof lifecycle === 'object') {
        lifecycle.update?.({ name: publicName, props, attrs })
      }
    }

    onMounted(sync)
    onUpdated(sync)
    onBeforeUnmount(teardown)
  }

  if (definition.setup) {
    const baseSetup = definition.setup
    options.setup = function (props, context) {
      const scopedProps = overlayProp && props && typeof props === 'object' ? scopeProxy(props) : props
      const result = baseSetup(scopedProps, context)
      registerSegmentedLayout()
      if (normalized) registerEnhancerHooks(context, () => scopedProps)
      return typeof result === 'function'
        ? function (...renderArgs) { return mark(result.apply(this, renderArgs)) }
        : result
    }
  } else if (normalized) {
    options.setup = function (props, context) {
      registerEnhancerHooks(context, () => props)
      return undefined
    }
  }

  if (definition.render) {
    const baseRender = definition.render
    options.render = function (...args) {
      if (!overlayProp) return mark(baseRender.apply(this, args))
      const scopedCtx = args[0] && typeof args[0] === 'object' ? scopeProxy(args[0]) : args[0]
      const nextThis = this === args[0] ? scopedCtx : this
      const nextProps = args[2] && typeof args[2] === 'object' ? scopeProxy(args[2]) : args[2]
      const nextArgs = [scopedCtx, args[1], nextProps, ...args.slice(3)]
      return mark(baseRender.apply(nextThis, nextArgs))
    }
  }

  if (definition.install) {
    options.install = (app) => { app.component(publicName, options) }
  }

  return options
}

export function createThemePlugin(components, directives = {}) {
  return {
    install(app) {
      for (const [name, component] of Object.entries(components)) {
        app.component(name, component)
      }
      for (const [name, directive] of Object.entries(directives)) {
        app.directive(name, directive)
      }
    },
  }
}

export { createNavTabs } from './nav-tabs.mjs'
export { createCatalogFilter } from './catalog-filter.mjs'
export {
  COMPONENT_MOTION_MATRIX,
  MOTION_EFFECT_CATALOG,
  MOTION_EFFECT_PROP_DEF,
  createComponentMotionEnhancer,
  getComponentMotionSpec,
  normalizeMotionEffectInput,
  resolveComponentMotionEffect,
} from './motion-effects.mjs'
