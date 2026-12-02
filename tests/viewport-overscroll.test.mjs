import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
test('viewport disables vertical rubber-banding without locking normal scroll or nested scrollers', () => {
  const root=process.env.VEYRA_TEST_ROOT || process.cwd()
  const css=readFileSync(resolve(root,'apps/showcase/src/styles/main.css'),'utf8')
  assert.match(css,/html,\s*body\s*\{\s*overscroll-behavior-y:\s*none\s*;/)
  const rule=css.match(/html,\s*body\s*\{([^}]+)\}/)?.[1]
  assert.doesNotMatch(rule,/overflow:\s*hidden|touch-action:\s*none|position:\s*fixed/)
})
