import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { attachParticleField } from '../packages/effects/src/particle-field.mjs'
test('particle field degrades without WebGL and cleanup/update are idempotent', () => {
  const original = globalThis.document
  let removed = 0
  const canvas = { style: {}, setAttribute() {}, getContext: () => null, remove() { removed++ } }
  globalThis.document = { createElement: () => canvas }
  try {
    const handle = attachParticleField({ append(el) { assert.equal(el, canvas) } })
    assert.equal(typeof handle, 'function')
    handle.updateConfig({ paused: true })
    handle(); handle(); handle.updateConfig({ opacity: 0 })
    assert.equal(removed, 1)
  } finally { globalThis.document = original }
})
test('background renderer stays independent, cancels on exit and does not animate reduced motion continuously', () => {
  const code = fs.readFileSync('packages/effects/src/particle-field.mjs', 'utf8')
  assert.doesNotMatch(code, /from ['"]vue|defineProps|onMounted/)
  assert.match(code, /if \(!reduce\) raf = requestAnimationFrame/)
  assert.match(code, /resizeObserver.disconnect/)
  assert.match(code, /intersection.disconnect/)
  assert.match(code, /gl.deleteProgram/)
  assert.match(code, /document.removeEventListener\("visibilitychange"/)
})
