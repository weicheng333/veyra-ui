import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import * as ep from '../packages/theme-flat-glass/node_modules/element-plus/es/index.mjs'
import * as flatGlass from '../packages/theme-flat-glass/dist/components/index.js'
import * as softRelief from '../packages/theme-soft-relief/dist/components/index.js'
import {
  COMPONENT_MOTION_MATRIX,
  MOTION_EFFECT_PROP_DEF,
  resolveComponentMotionEffect,
  themeComponent,
} from '../packages/core/src/vue-wrap.mjs'
import * as coreMotion from '../packages/core/src/motion-effects.mjs'
import * as caretGlowPkg from '../packages/effects/src/caret-glow.mjs'

const require = createRequire(new URL('../packages/theme-flat-glass/package.json', import.meta.url))
const { createRenderer, createSSRApp, h, nextTick, ref } = require('vue')
const { renderToString } = require('vue/server-renderer')
const themes = [
  ['flat-glass', flatGlass],
  ['soft-relief', softRelief],
]

test('directory subpaths reuse the theme root component instances', async () => {
  const resolveShowcase = createRequire(new URL('../apps/showcase/package.json', import.meta.url)).resolve
  const load = (entry) => import(pathToFileURL(resolveShowcase('@veyra-ui/' + entry)).href)
  assert.equal((await load('theme-flat-glass/input')).VInput, flatGlass.VInput)
  assert.equal((await load('theme-flat-glass/icon')).VIcon, flatGlass.VIcon)
  assert.equal((await load('theme-flat-glass/button')).VButton, flatGlass.VButton)
  assert.equal((await load('theme-flat-glass/switch')).VSwitch, flatGlass.VSwitch)
  assert.equal((await load('theme-flat-glass/tooltip')).VTooltip, flatGlass.VTooltip)
  assert.equal((await load('theme-soft-relief/input')).VInput, softRelief.VInput)
  const formControls = await load('theme-soft-relief/form-controls')
  for (const key of ['VColorPicker', 'VInputNumber', 'VOption', 'VOptionGroup', 'VSegmented', 'VSelect', 'VSlider', 'VSwitch']) {
    assert.equal(formControls[key], softRelief[key], key)
  }
  assert.equal(
    (await load('theme-soft-relief/collapse-transition')).VCollapseTransition,
    softRelief.VCollapseTransition,
  )
})

function renderWithIdProvider(vnodeFactory) {
  const app = createSSRApp({ render: vnodeFactory })
  app.provide(ep.ID_INJECTION_KEY, { prefix: 100, current: 0 })
  app.provide(ep.ZINDEX_INJECTION_KEY, { current: 0 })
  return renderToString(app)
}

test('both themes extend all installed Vue definitions independently while retaining props and events', () => {
  const upstream = Object.entries(ep).filter(([key, value]) =>
    /^El[A-Z]/.test(key) && (value.setup || value.render || value.template || value.__vccOpts || key === 'ElDescriptionsItem'),
  )
  assert.ok(upstream.length > 100)
  for (const [themeId, themeKit] of themes) {
    for (const [key, original] of upstream) {
      const publicName = `V${key.slice(2)}`
      const wrapped = themeKit[publicName]
      assert.ok(wrapped, `${themeId}: ${key}`)
      assert.notEqual(wrapped, original, `${themeId}: ${key}`)
      if (publicName in COMPONENT_MOTION_MATRIX) {
        for (const propKey of Object.keys(original.props ?? {})) {
          assert.equal(wrapped.props[propKey], original.props[propKey], `${themeId}: ${key}.${propKey}`)
        }
        assert.deepEqual(wrapped.props.motionEffect, MOTION_EFFECT_PROP_DEF, `${themeId}: ${key}.motionEffect`)
        if (themeId === 'soft-relief' && key === 'ElInput') {
          assert.deepEqual(wrapped.props.caretGlow, { type: Boolean, default: true })
        }
      } else {
        assert.equal(wrapped.props, original.props, `${themeId}: ${key}`)
      }
      assert.equal(wrapped.emits, original.emits, `${themeId}: ${key}`)
      assert.equal(wrapped.name, original.name, `${themeId}: ${key}`)
    }
    assert.equal(themeKit.VMessage, ep.ElMessage)
    assert.equal(themeKit.VLoadingDirective, ep.ElLoadingDirective)
  }
  assert.notEqual(flatGlass.VButton, softRelief.VButton)
  assert.notEqual(flatGlass.VInput, softRelief.VInput)
  assert.notEqual(flatGlass.VSegmented, softRelief.VSegmented)
})

test('VButton SSR preserves default slots, attrs and the stable class across both themes', async () => {
  for (const [themeId, themeKit] of themes) {
    const html = await renderToString(h(themeKit.VButton, { type: 'primary', id: `test-button-${themeId}` }, () => 'Save'))
    assert.match(html, /v-button/)
    assert.match(html, /el-button--primary/)
    assert.match(html, new RegExp(`id="test-button-${themeId}"`))
    assert.match(html, /Save/)
  }
})

test('definition extension preserves mounted model events, attrs, slot and expose', async () => {
  const renderer = createRenderer({
    createElement: (tag) => ({tag, children: [], props: {}}),
    createText: (text) => ({text}), createComment: (text) => ({text}),
    insert(node, parent) { node.parent = parent; parent.children.push(node) },
    remove() {},
    parentNode: node => node.parent,
    nextSibling: () => null,
    setText(node,text) { node.text = text },
    setElementText(node,text) { node.text = text },
    patchProp(node,key,_,value) { node.props[key] = value },
  })
  const model = ref('initial')
  const publicRef = ref()
  const original = {
    name: 'ElContractFixture', props: ['modelValue'], emits: ['update:modelValue'],
    setup(props, { slots, emit, expose }) {
      expose({ current: () => props.modelValue })
      return () => h('button', { onClick: () => emit('update:modelValue', 'updated') }, slots.default?.())
    },
  }
  const Wrapped = themeComponent(original, 'VContractFixture')
  const root = { children: [] }
  renderer.createApp({
    render: () => h(Wrapped, {
      ref: publicRef, id: 'contract', modelValue: model.value,
      'onUpdate:modelValue': value => { model.value = value },
    }, () => 'slot content'),
  }).mount(root)
  assert.equal(root.children.length, 1)
  const button = root.children[0]
  assert.equal(button.props.id, 'contract')
  assert.match(button.props.class, /v-contract-fixture/)
  assert.equal(button.children[0].text, 'slot content')
  button.props.onClick()
  await nextTick()
  assert.equal(publicRef.value.current(), 'updated')
})


test('floating wrapper retains custom class and explicit teleport target with a stable marker', async () => {
  const original = {
    name: 'ElPopoverContract',
    props: ['popperClass', 'appendTo'],
    setup(props) {
      return () => h('aside', { class: props.popperClass, 'data-target': props.appendTo })
    },
  }
  const Wrapped = themeComponent(original, 'VPopover')
  const html = await renderToString(h(Wrapped, { popperClass: ['user-class', { 'another-class': true }], appendTo: '#custom-host' }))
  assert.match(html, /user-class another-class v-popover v-overlay/)
  assert.match(html, /data-target="#custom-host"/)
})

test('VTable and VTableColumn SSR preserves classes, upstream component metadata and row shell', async () => {
  for (const [, veyra] of themes) {
    assert.equal(veyra.VTable.name, 'ElTable')
    assert.equal(veyra.VTableColumn.name, 'ElTableColumn')
    assert.equal(veyra.VTable.props, ep.ElTable.props)
    assert.equal(veyra.VTableColumn.props, ep.ElTableColumn.props)

    const rows = [{ id: 'FG-01', name: 'Gateway' }]
    const html = await renderWithIdProvider(() => h(
      veyra.VTable,
      { data: rows, class: 'custom-table' },
      {
        default: () => [
          h(veyra.VTableColumn, { prop: 'id', label: 'ID' }),
          h(veyra.VTableColumn, { prop: 'name', label: 'Device' }, {
            default: ({ row }) => h('span', { class: 'slot-cell' }, `Row:${row.name}`),
          }),
        ],
      },
    ))
    assert.match(html, /v-component/)
    assert.match(html, /v-table/)
    assert.match(html, /custom-table/)
    assert.match(html, /el-table__row/)
  }
})

test('VForm, VFormItem and VInput SSR preserves model, labels, validation state and classes', async () => {
  for (const [, veyra] of themes) {
    assert.equal(veyra.VForm.name, 'ElForm')
    assert.equal(veyra.VFormItem.name, 'ElFormItem')

    const html = await renderWithIdProvider(() => h(
      veyra.VForm,
      { model: { device: 'Gateway' }, labelPosition: 'top', class: 'custom-form' },
      {
        default: () => h(
          veyra.VFormItem,
          { label: 'Device Name', error: 'Required field', prop: 'device', class: 'custom-form-item' },
          {
            default: () => h(veyra.VInput, { modelValue: 'Gateway', class: 'custom-input' }),
          },
        ),
      },
    ))
    assert.match(html, /v-form/)
    assert.match(html, /custom-form/)
    assert.match(html, /v-form-item/)
    assert.match(html, /custom-form-item/)
    assert.match(html, /is-error/)
    assert.match(html, /Device Name/)
    assert.match(html, /v-input/)
    assert.match(html, /custom-input/)
    assert.match(html, /el-input__inner/)
  }
})

test('VSelect, VOption, VSegmented and VDialog preserve compound names, popper/modal classes and appendTo', async () => {
  for (const [, veyra] of themes) {
    assert.equal(veyra.VSelect.name, 'ElSelect')
    assert.equal(veyra.VOption.name, 'ElOption')
    assert.equal(veyra.VDialog.name, 'ElDialog')
    assert.equal(veyra.VSegmented.name, 'ElSegmented')

    const selectHtml = await renderWithIdProvider(() => h(
      veyra.VSelect,
      { modelValue: 'admin', class: 'custom-select', popperClass: 'user-select-popper', appendTo: '#select-host' },
      {
        default: () => [
          h(veyra.VOption, { label: 'Administrator', value: 'admin' }),
          h(veyra.VOption, { label: 'Viewer', value: 'viewer', disabled: true }),
        ],
      },
    ))
    assert.match(selectHtml, /v-select/)
    assert.match(selectHtml, /custom-select/)
    assert.match(selectHtml, /el-select/)

    const segmentedHtml = await renderWithIdProvider(() => h(
      veyra.VSegmented,
      { modelValue: 'monthly', options: [{ label: 'Monthly', value: 'monthly' }, { label: 'Yearly', value: 'yearly' }] },
    ))
    assert.match(segmentedHtml, /v-segmented/)
    assert.match(segmentedHtml, /Monthly/)
    assert.match(segmentedHtml, /Yearly/)
  }

  const SelectRenderContract = themeComponent({
    name: 'ElSelectRenderContract',
    props: ['modelValue', 'popperClass', 'appendTo'],
    setup() {
      return { roleTag: 'combobox' }
    },
    render(_ctx) {
      return h('div', { class: _ctx.popperClass, 'data-role': _ctx.roleTag, 'data-target': _ctx.appendTo })
    },
  }, 'VSelect')
  const selectRenderHtml = await renderToString(h(
    SelectRenderContract,
    { modelValue: 'admin', popperClass: 'caller-render-popper', appendTo: '#render-host' },
  ))
  assert.match(selectRenderHtml, /caller-render-popper v-select v-overlay/)
  assert.match(selectRenderHtml, /data-role="combobox"/)
  assert.match(selectRenderHtml, /data-target="#render-host"/)

  const SelectContract = themeComponent({
    name: 'ElSelectContract',
    props: ['modelValue', 'popperClass', 'appendTo'],
    emits: ['update:modelValue'],
    setup(props, { slots }) {
      return () => h('div', { class: props.popperClass, 'data-target': props.appendTo, 'data-val': props.modelValue }, slots.default?.())
    },
  }, 'VSelect')
  const selectOverlayHtml = await renderToString(h(
    SelectContract,
    { modelValue: 'admin', popperClass: 'caller-select-popper', appendTo: '#select-host' },
    () => h('span', 'Option slot'),
  ))
  assert.match(selectOverlayHtml, /caller-select-popper v-select v-overlay/)
  assert.match(selectOverlayHtml, /data-target="#select-host"/)
  assert.match(selectOverlayHtml, /Option slot/)

  const DialogContract = themeComponent({
    name: 'ElDialogContract',
    props: ['modelValue', 'modalClass', 'appendTo'],
    emits: ['update:modelValue'],
    setup(props, { slots, expose }) {
      expose({ visible: props.modelValue })
      return () => h('div', { class: props.modalClass, 'data-target': props.appendTo }, [slots.header?.(), slots.default?.()])
    },
  }, 'VDialog')
  const dialogOverlayHtml = await renderToString(h(
    DialogContract,
    { modelValue: true, modalClass: ['caller-modal', { active: true }], appendTo: '#modal-host' },
    {
      header: () => h('header', 'Dialog Header'),
      default: () => h('p', 'Dialog Body'),
    },
  ))
  assert.match(dialogOverlayHtml, /caller-modal active v-dialog v-overlay/)
  assert.match(dialogOverlayHtml, /data-target="#modal-host"/)
  assert.match(dialogOverlayHtml, /Dialog Header/)
  assert.match(dialogOverlayHtml, /Dialog Body/)
})

test('themeComponent enhancer attaches on mount and skips or cleans up when motion is disabled', async () => {
  let attached = 0
  let cleaned = 0
  const renderer = createRenderer({
    createElement: tag => ({ tag, nodeType: 1, children: [], props: {}, dataset: {} }),
    createText: text => ({ text, nodeType: 3 }),
    createComment: text => ({ text, nodeType: 8 }),
    insert(node, parent) { node.parent = parent; parent.children.push(node) },
    remove() {},
    parentNode: node => node.parent,
    nextSibling: () => null,
    setText(node, text) { node.text = text },
    setElementText(node, text) { node.text = text },
    patchProp(node, key, _, value) { node.props[key] = value },
  })
  const prevWindow = globalThis.window
  globalThis.window = {}
  try {
    const MotionButton = themeComponent({
      name: 'ElMotionFixture',
      props: ['label'],
      setup(props) {
        return () => h('button', props.label)
      },
    }, 'VButton', () => {
      attached += 1
      return () => { cleaned += 1 }
    })

    const root = { children: [] }
    const motion = ref(true)
    const app = renderer.createApp({
      render: () => h(MotionButton, { label: 'Go', motion: motion.value }),
    })
    app.mount(root)
    assert.equal(attached, 1)
    assert.equal(cleaned, 0)

    motion.value = false
    await nextTick()
    assert.equal(cleaned, 1)

    motion.value = true
    await nextTick()
    assert.equal(attached, 2)

    app.unmount()
    assert.equal(cleaned, 2)
  } finally {
    if (prevWindow === undefined) delete globalThis.window
    else globalThis.window = prevWindow
  }
})

test('themeComponent enhancer config supports reactive extra props for independent toggles like caretGlow', async () => {
  const events = []
  const renderer = createRenderer({
    createElement: tag => ({ tag, nodeType: 1, children: [], props: {}, dataset: {} }),
    createText: text => ({ text, nodeType: 3 }),
    createComment: text => ({ text, nodeType: 8 }),
    insert(node, parent) { node.parent = parent; parent.children.push(node) },
    remove() {},
    parentNode: node => node.parent,
    nextSibling: () => null,
    setText(node, text) { node.text = text },
    setElementText(node, text) { node.text = text },
    patchProp(node, key, _, value) { node.props[key] = value },
  })
  const prevWindow = globalThis.window
  globalThis.window = {}
  try {
    const CaretFixture = themeComponent({
      name: 'ElCaretFixture',
      props: { modelValue: String },
      setup(props) {
        return () => h('div', { 'data-value': props.modelValue })
      },
    }, 'VInput', {
      props: { caretGlow: { type: Boolean, default: true } },
      mount(_el, ctx) {
        events.push(`mount:${ctx.props.caretGlow}`)
        return {
          update(nextCtx) { events.push(`update:${nextCtx.props.caretGlow}`) },
          unmount() { events.push('unmount') },
        }
      },
    })

    assert.deepEqual(CaretFixture.props.caretGlow, { type: Boolean, default: true })
    const root = { children: [] }
    const caretGlow = ref(true)
    const app = renderer.createApp({
      render: () => h(CaretFixture, { modelValue: 'hello', caretGlow: caretGlow.value }),
    })
    app.mount(root)
    assert.deepEqual(events, ['mount:true'])
    assert.equal(root.children[0].props.caretGlow, undefined)

    caretGlow.value = false
    await nextTick()
    assert.deepEqual(events, ['mount:true', 'update:false'])

    caretGlow.value = true
    await nextTick()
    assert.deepEqual(events, ['mount:true', 'update:false', 'update:true'])

    app.unmount()
    assert.deepEqual(events, ['mount:true', 'update:false', 'update:true', 'unmount'])
  } finally {
    if (prevWindow === undefined) delete globalThis.window
    else globalThis.window = prevWindow
  }
})

test('VPopover preserves exposed hide and popperRef across both themes', async () => {
  const renderer = createRenderer({
    createElement: tag => ({ tag, children: [], props: {}, style: {}, addEventListener() {}, removeEventListener() {}, setAttribute() {} }),
    createText: text => ({ text }),
    createComment: text => ({ text }),
    insert(node, parent) { if (node && parent?.children) { node.parent = parent; parent.children.push(node) } },
    remove() {},
    parentNode: node => node?.parent ?? null,
    nextSibling: () => null,
    setText(node, text) { node.text = text },
    setElementText(node, text) { node.text = text },
    patchProp(node, key, _, value) { node.props[key] = value },
  })
  const prevWindow = globalThis.window
  const prevDocument = globalThis.document
  globalThis.document = {
    querySelector: () => null,
    body: { appendChild() {}, removeChild() {} },
    addEventListener() {},
    removeEventListener() {},
  }
  globalThis.window = globalThis
  try {
    for (const [themeId, themeKit] of themes) {
      const popRef = ref()
      const root = { children: [], props: {} }
      const app = renderer.createApp({
        render: () => h(themeKit.VPopover, { ref: popRef, trigger: 'click', title: 'Test', virtualTriggering: true, teleported: false }, () => h('span', 'Body')),
      })
      app.provide(ep.ID_INJECTION_KEY, { prefix: 100, current: 0 })
      app.provide(ep.ZINDEX_INJECTION_KEY, { current: 0 })
      app.mount(root)
      await nextTick()
      assert.equal(typeof popRef.value?.hide, 'function', `${themeId}: VPopover.hide()`)
      assert.ok('popperRef' in popRef.value, `${themeId}: VPopover.popperRef`)
    }
  } finally {
    if (prevWindow === undefined) delete globalThis.window
    else globalThis.window = prevWindow
    if (prevDocument === undefined) delete globalThis.document
    else globalThis.document = prevDocument
  }
})

test('VNavTabs renders native page links and registers under the same public name in both themes', async () => {
  for (const [theme, kit] of themes) {
    const app = createSSRApp({
      render: () => h(kit.VNavTabs, {
        label: 'Primary',
        activeId: 'themes',
        items: [
          { id: 'themes', href: '/themes', label: 'Themes' },
          { id: 'platforms', href: '/guides/integration', label: 'Platforms' },
        ],
      }),
    })
    app.use(kit.default)
    assert.equal(app.component('VNavTabs'), kit.VNavTabs, theme)
    const html = await renderToString(app)
    assert.match(html, /<nav[^>]*aria-label="Primary"/)
    assert.match(html, new RegExp(`v-nav-tabs--${theme}`))
    assert.match(html, /href="\/themes" aria-current="page">Themes<\/a>/)
    assert.match(html, /href="\/guides\/integration">Platforms<\/a>/)
    assert.doesNotMatch(html, /role="tab(?:list)?"/)
  }
})

test('VCatalogFilter renders flat filter and VCollapse-backed accordion modes in both themes', async () => {
  for (const [theme, kit] of themes) {
    const flatApp = createSSRApp({
      render: () => h(kit.VCatalogFilter, {
        mode: 'flat',
        modelValue: 'ui',
        title: 'Category',
        ariaLabel: 'Filter sidebar',
        itemDataAttr: 'data-subcat-id',
        items: [
          { id: 'all', label: 'All', count: 12 },
          { id: 'ui', label: 'UI', count: 5 },
        ],
      }),
    })
    flatApp.use(kit.default)
    assert.equal(flatApp.component('VCatalogFilter'), kit.VCatalogFilter, `${theme}: plugin registration`)
    const flatHtml = await renderToString(flatApp)
    assert.match(flatHtml, new RegExp(`v-catalog-filter--${theme}`))
    assert.match(flatHtml, /is-flat/)
    assert.match(flatHtml, /data-subcat-id="ui"/)
    assert.match(flatHtml, /aria-pressed="true"/)
    assert.match(flatHtml, /<span class="v-catalog-filter__count">5<\/span>/)

    const accordionApp = createSSRApp({
      render: () => h(kit.VCatalogFilter, {
        mode: 'accordion',
        accordion: true,
        modelValue: 'button',
        ariaLabel: 'Component directory',
        groups: [
          { id: 'basic', label: 'Basic', items: [{ id: 'button', label: 'Button' }] },
          { id: 'form', label: 'Form', items: [{ id: 'input', label: 'Input' }] },
        ],
      }),
    })
    accordionApp.use(kit.default)
    const accordionHtml = await renderToString(accordionApp)
    assert.match(accordionHtml, new RegExp(`v-catalog-filter--${theme}`))
    assert.match(accordionHtml, /is-accordion/)
    assert.match(accordionHtml, /v-collapse/)
    assert.match(accordionHtml, /aria-current="true"/)
    assert.match(accordionHtml, />Button<\/span>/)
  }
})

test('COMPONENT_MOTION_MATRIX enforces non-conflicting motionEffect resolution and preserves native EP effect prop', async () => {
  assert.equal(resolveComponentMotionEffect('VButton', 'auto', 'soft-relief'), 'lumen-rim')
  assert.equal(resolveComponentMotionEffect('VButton', 'auto', 'flat-glass'), 'magnetic')
  assert.equal(resolveComponentMotionEffect('VInput', 'auto', 'soft-relief'), 'caret-glow')
  assert.equal(resolveComponentMotionEffect('VInput', 'auto', 'flat-glass'), 'none')
  assert.equal(resolveComponentMotionEffect('VInput', 'caret-glow', 'flat-glass'), 'caret-glow')
  assert.equal(resolveComponentMotionEffect('VTag', 'pointer-glow', 'soft-relief'), 'none')
  assert.equal(resolveComponentMotionEffect('VSegmented', 'border-beam', 'flat-glass'), 'none')
  assert.equal(resolveComponentMotionEffect('VAlert', false, 'soft-relief'), 'none')

  // Orthogonal native EP `effect` prop stays intact on VTag and VAlert across both themes
  for (const [themeId, kit] of themes) {
    assert.equal(kit.VTag.props.effect, ep.ElTag.props.effect, `${themeId}: VTag preserves EP effect`)
    assert.equal(kit.VAlert.props.effect, ep.ElAlert.props.effect, `${themeId}: VAlert preserves EP effect`)
    const tagHtml = await renderWithIdProvider(() => h(kit.VTag, { effect: 'plain', motionEffect: 'border-beam' }, () => 'Tag'))
    assert.match(tagHtml, /el-tag--plain/)
  }

  // @veyra-ui/effects/caret-glow is SSR-safe and noop when window is unavailable
  assert.equal(typeof caretGlowPkg.attachCaretGlow, 'function')
  const noop = caretGlowPkg.attachCaretGlow(null)
  assert.equal(typeof noop, 'function')
  assert.equal(typeof noop.updateConfig, 'function')
  assert.equal(typeof coreMotion.createComponentMotionEnhancer, 'function')
})

test('createComponentMotionEnhancer switches motionEffect presets mutually exclusively without overlap', async () => {
  const events = []
  const renderer = createRenderer({
    createElement: tag => ({ tag, nodeType: 1, children: [], props: {}, dataset: {}, isConnected: true }),
    createText: text => ({ text, nodeType: 3 }),
    createComment: text => ({ text, nodeType: 8 }),
    insert(node, parent) { node.parent = parent; parent.children.push(node) },
    remove() {},
    parentNode: node => node.parent,
    nextSibling: () => null,
    setText(node, text) { node.text = text },
    setElementText(node, text) { node.text = text },
    patchProp(node, key, _, value) { node.props[key] = value },
  })
  const prevWindow = globalThis.window
  globalThis.window = {}
  try {
    const enhancer = coreMotion.createComponentMotionEnhancer({
      themeId: 'soft-relief',
      componentName: 'VButton',
      observeAttributes: [],
      syncHandlers: {
        'lumen-rim': () => {
          events.push('mount:lumen-rim')
          return () => events.push('unmount:lumen-rim')
        },
        'border-beam': () => {
          events.push('mount:border-beam')
          return () => events.push('unmount:border-beam')
        },
      },
    })
    const MotionTestButton = themeComponent({
      name: 'ElMotionSwitchFixture',
      props: { type: String },
      setup() { return () => h('button', 'Run') },
    }, 'VButton', enhancer)

    const root = { children: [] }
    const effect = ref('auto')
    const app = renderer.createApp({
      render: () => h(MotionTestButton, { motionEffect: effect.value }),
    })
    app.mount(root)
    assert.deepEqual(events, ['mount:lumen-rim'])
    assert.equal(root.children[0].dataset.veyraMotionEffect, 'lumen-rim')

    effect.value = 'border-beam'
    await nextTick()
    assert.deepEqual(events, ['mount:lumen-rim', 'unmount:lumen-rim', 'mount:border-beam'])
    assert.equal(root.children[0].dataset.veyraMotionEffect, 'border-beam')

    effect.value = 'none'
    await nextTick()
    assert.deepEqual(events, ['mount:lumen-rim', 'unmount:lumen-rim', 'mount:border-beam', 'unmount:border-beam'])
    assert.equal(root.children[0].dataset.veyraMotionEffect, 'none')

    app.unmount()
  } finally {
    if (prevWindow === undefined) delete globalThis.window
    else globalThis.window = prevWindow
  }
})

test('Soft Relief global lumen engine yields to V* components and none/press-ripple/magnetic states cleanly', () => {
  const engineSrc = readFileSync(new URL('../packages/theme-soft-relief/src/lumen-engine.mjs', import.meta.url), 'utf8')
  const srEnhancersSrc = readFileSync(new URL('../packages/theme-soft-relief/src/enhancers.ts', import.meta.url), 'utf8')
  const srCss = readFileSync(new URL('../packages/theme-soft-relief/adapters/element-plus/index.css', import.meta.url), 'utf8')
  const srButtonCss = readFileSync(new URL('../packages/theme-soft-relief/adapters/element-plus/button.css', import.meta.url), 'utf8')

  assert.match(engineSrc, /\[data-sr-lumen="component"\],\s*\[data-veyra-motion-effect\]/)
  assert.match(engineSrc, /el\.hasAttribute\?\.\('data-veyra-motion-effect'\)/)
  assert.match(srEnhancersSrc, /host\.dataset\.srLumen = 'component'/)
  assert.match(srEnhancersSrc, /el\.classList\.toggle\('mg-lumen-segmented', !disabled\)/)
  assert.match(srCss, /\.el-segmented\[data-veyra-motion-effect="none"\] \.el-segmented__item\.is-selected:not\(\.is-disabled\)::after/)
  assert.match(srButtonCss, /:not\([^\)]*\[data-veyra-press-ripple\],\s*\[data-veyra-magnetic\][^\)]*\):active/)

  const srLumenCss = readFileSync(new URL('../packages/theme-soft-relief/css/source/lumen.css', import.meta.url), 'utf8')
  const consumerSkill = readFileSync(new URL('../packages/core/skills/veyra-ui-consumer/SKILL.md', import.meta.url), 'utf8')
  const switcherGuide = readFileSync(new URL('../packages/core/skills/veyra-ui-consumer/references/theme-mode-switcher.md', import.meta.url), 'utf8')
  const signatureGuide = readFileSync(new URL('../packages/core/skills/veyra-ui-consumer/references/signature-components.md', import.meta.url), 'utf8')
  const compSpec = readFileSync(new URL('../docs/specs/COMPONENTS_AND_THEME_CSS.md', import.meta.url), 'utf8')
  assert.match(srLumenCss, /html\[data-veyra-theme="soft-relief"\][^}]*\.lk-switch/)
  assert.match(engineSrc, /root\.hasAttribute\('data-theme'\) \? root : document\.documentElement/)
  assert.match(consumerSkill, /theme-mode-switcher\.md/)
  assert.match(consumerSkill, /signature-components\.md/)
  assert.match(consumerSkill, /MUST.*read.*references\/motion/i)
  assert.match(switcherGuide, /data-theme-toggle/)
  assert.match(signatureGuide, /\.capability/)
  assert.match(signatureGuide, /\.fg-credit-card/)
  assert.match(compSpec, /COMPONENT_MOTION_MATRIX/)
  assert.match(compSpec, /sync-consumer-skill\.mjs/)
})
