import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read = path => fs.readFileSync(path, 'utf8')
test('official cases defer component resolution until near the viewport and split loaders by theme', () => {
  const runner = read('apps/showcase/src/components/official/OfficialExamples.vue')
  assert.doesNotMatch(runner, /Promise\.all|batchLoading|eager:\s*true|manifest\.json/)
  assert.match(runner, /defineAsyncComponent\(/)
  assert.match(runner, /import\('\.\/loaders-soft-relief'\)/)
  assert.match(runner, /import\('\.\/loaders-flat-glass'\)/)
  assert.match(runner, /import\('\.\/sources-soft-relief'\)/)
  assert.match(runner, /import\('\.\/sources-flat-glass'\)/)
  assert.match(runner, /<DeferredPreview>/)
  const deferred = read('apps/showcase/src/components/official/DeferredPreview.vue')
  assert.match(deferred, /IntersectionObserver/)
  assert.match(deferred, /onBeforeUnmount/)
  assert.match(deferred, /<Suspense v-if="ready"/)
})
test('source panel mounts on first open and retains state for collapse animation', () => {
  const example = read('apps/showcase/src/components/ShowcaseExample.vue')
  assert.match(example, /const sourceMounted = ref\(false\)/)
  assert.match(example, /sourceMounted.value = true/)
  assert.match(example, /<slot v-if="sourceMounted" name="source"/)
  assert.match(example, /:inert="!expanded"/)
})
