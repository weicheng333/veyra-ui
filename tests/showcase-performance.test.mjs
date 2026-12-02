import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read = path => fs.readFileSync(path, 'utf8')
test('official cases defer component resolution until near the viewport', () => {
  const runner = read('apps/showcase/src/components/official/OfficialExamples.vue')
  assert.doesNotMatch(runner, /Promise\.all|batchLoading|eager:\s*true/)
  assert.match(runner, /defineAsyncComponent\(loaders\[key\]\)/)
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
