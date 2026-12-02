import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { attachSegmentedOverflow } from '../packages/core/src/segmented-overflow.mjs'
import { themeComponent } from '../packages/core/src/vue-wrap.mjs'
const require = createRequire(new URL('../packages/theme-flat-glass/package.json', import.meta.url))
const { createSSRApp, h } = require('vue')
const { renderToString } = require('vue/server-renderer')
const { ElSegmented, ID_INJECTION_KEY } = await import('../packages/theme-flat-glass/node_modules/element-plus/es/index.mjs')
const VSegmented = themeComponent(ElSegmented, 'VSegmented')
async function render(props) {
  const app = createSSRApp({ render: () => h(VSegmented, props) })
  app.provide(ID_INJECTION_KEY, { prefix: 100, current: 0 })
  return renderToString(app)
}
test('VSegmented owns a scroll viewport without changing its native radio API', async () => {
  const html = await render({ options: ['位移浮现', '完整的超长标签'], modelValue: '位移浮现', block: true, name: 'motion-kind', disabled: true })
  assert.equal((html.match(/class="v-segmented__viewport"/g) || []).length, 1)
  assert.match(html, /完整的超长标签/)
  assert.match(html, /name="motion-kind"/)
  assert.match(html, /disabled/)
  assert.equal(VSegmented.props, ElSegmented.props)
  assert.equal(VSegmented.emits, ElSegmented.emits)
})
test('vertical and empty segmented controls do not acquire a horizontal viewport', async () => {
  assert.doesNotMatch(await render({ options: ['A', 'B'], direction: 'vertical' }), /v-segmented__viewport/)
  assert.doesNotMatch(await render({ options: [] }), /v-segmented__viewport/)
})
test('overflow reveal only scrolls the local viewport and cleans observers/listeners', () => {
  const names = ['requestAnimationFrame', 'cancelAnimationFrame', 'ResizeObserver', 'MutationObserver', 'matchMedia']
  const saved = Object.fromEntries(names.map(k => [k, globalThis[k]]))
  let pending, disconnected = 0, listened = false
  const calls = []
  const item = { getBoundingClientRect: () => ({ left: 250, right: 350 }) }
  const viewport = {
    querySelector: s => s.includes('is-selected') ? item : {},
    getBoundingClientRect: () => ({ left: 0, right: 200 }),
    scrollBy: x => calls.push(x),
    addEventListener() { listened = true }, removeEventListener() { listened = false },
  }
  globalThis.requestAnimationFrame = fn => { pending = fn; return 1 }
  globalThis.cancelAnimationFrame = () => { pending = null }
  globalThis.matchMedia = () => ({ matches: true })
  globalThis.ResizeObserver = globalThis.MutationObserver = class { observe() {} disconnect() { disconnected++ } }
  try {
    const stop = attachSegmentedOverflow({ querySelector: () => viewport })
    pending()
    assert.deepEqual(calls, [{ left: 150, behavior: 'auto' }])
    stop()
    assert.equal(listened, false)
    assert.equal(disconnected, 2)
    assert.equal(pending, null)
  } finally { for (const k of names) globalThis[k] = saved[k] }
})

test('both published theme CSS entries hide bars without disabling horizontal scrolling', async () => {
  const { readFileSync } = await import('node:fs')
  for (const theme of ['flat-glass', 'soft-relief']) {
    const base = `packages/theme-${theme}/adapters/element-plus/`
    const css = readFileSync(base + 'segmented-overflow.css', 'utf8')
    assert.match(readFileSync(base + 'index.css', 'utf8'), /@import '.\/segmented-overflow.css'/)
    assert.match(css, /overflow-x: auto/)
    assert.match(css, /scrollbar-width: none/)
    assert.match(css, /::-webkit-scrollbar \{ display: none/)
    assert.match(css, /flex: 1 0 auto/)
  }
})
