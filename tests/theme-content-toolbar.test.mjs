import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const root = process.env.VEYRA_TEST_ROOT || process.cwd()
const read = path => readFileSync(resolve(root,path),'utf8')
test('theme navigation and AI entry live inside main, without a hero header', () => {
  for (const file of ['SoftReliefKit.vue','ThemeComponents.vue']) {
    const source = read('apps/showcase/src/views/'+file)
    const main = source.indexOf('<main id="main-content"')
    const script = source.indexOf('</main>',main)
    const content = source.slice(main,script)
    assert.ok(content.includes('kit-content-toolbar'))
    assert.ok(content.includes('<nav '))
    assert.match(content,/class="[^"]*ai-rules-btn"/)
    assert.doesNotMatch(content,/<header[^>]*class="(?:mg-hero|kit-hero)"/)
    assert.ok(source.indexOf('<nav ') > main)
  }
})
test('featured compound search uses VInput append and VButton, keeps caret glow', () => {
  const source = read('apps/showcase/src/components/examples/soft-relief/SubmitSearch.vue')
  assert.match(source,/<VInput/)
  assert.match(source,/<template #append><VButton native-type="submit"/)
  assert.match(source,/:caret-glow="true"/)
  assert.doesNotMatch(source,/<input\s|<button\s/)
  const kit = read('apps/showcase/src/views/SoftReliefKit.vue')
  const start = kit.indexOf('<section class="mg-search-examples"')
  const end = kit.indexOf('</section>',start)
  assert.doesNotMatch(kit.slice(start,end),/Basic usage|基础用法/)
})
test('both adapters square internal joints and remove negative search-button margin', () => {
  for (const theme of ['soft-relief','flat-glass']) {
    const source = read('packages/theme-'+theme+'/adapters/element-plus/index.css')
    assert.match(source,/border-start-start-radius: 0 !important/)
    assert.match(source,/border-start-end-radius: 0 !important/)
    assert.match(source,/min-height: 100%; margin: 0/)
    assert.match(source,/justify-content: center; line-height: 1/)
  }
})
