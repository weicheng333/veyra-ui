import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const json = path => JSON.parse(readFileSync(path, 'utf8'))
test('background category owns the field while burst remains a particle effect', () => {
  const taxonomy = json('packages/core/taxonomy/ui-theme-taxonomy.json')
  const subcategories = taxonomy.categories.find(c => c.id === 'interaction-motion').subcategories
  assert.equal(subcategories.filter(s => s.id === 'background-effects').length, 1)
  const caps = json('packages/effects/registry.json').capabilities
  const field = caps.find(c => c.id === 'interaction-motion.particle.particle-field')
  assert.equal(field.subcategoryId, 'background-effects')
  assert.deepEqual(field.applicableCarriers, ['Background'])
  assert.equal(caps.find(c => c.id.endsWith('particle-burst')).subcategoryId, 'particle-effects')
})
test('background preview has a bare frame and uses the pause configuration', () => {
  const stage = readFileSync('apps/showcase/src/components/capabilities/CapabilityPreviewStage.vue', 'utf8')
  assert.match(stage, /v-if="isBackground" ref="targetEl" class="preview-background-frame"/)
  assert.match(stage, /v-else-if="isSpring"/)
  assert.match(stage, /updateConfig\?\.\(\{ paused: paused.value \}\)/)
  assert.match(stage, /v-if="!isBackground"[^>]*data-stage-action="trigger"/)
})
