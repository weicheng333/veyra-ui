import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { themeSectionPreload } from '../apps/showcase/build/theme-section-preload.mjs'

const plugin = themeSectionPreload()
const files = ['FlatGlassFoundations', 'FlatGlassMaterials', 'SoftReliefFoundations', 'ThemeQuickStart']
const bundle = Object.fromEntries(files.map(name => [name, {
  type: 'chunk',
  facadeModuleId: '/workspace/src/components/' + name + '.vue',
  fileName: 'assets/' + name + '-hash.js',
}]))

test('the built HTML hints only the selected tab without evaluating it', () => {
  const [tag] = plugin.transformIndexHtml.handler('', { bundle })
  assert.equal(tag.tag, 'script')
  assert.equal(tag.injectTo, 'head-prepend')

  function hints(path) {
    const links = []
    runInNewContext(tag.children, {
      location: new URL(path, 'https://example.test'),
      URLSearchParams,
      document: { createElement: () => ({}), head: { append: link => links.push(link) } },
    })
    return links.map(link => [link.rel, link.href, link.crossOrigin])
  }

  for (const [route, filename] of [
    ['/themes/flat-glass/components?section=foundations', files[0]],
    ['/themes/flat-glass/components?section=materials', files[1]],
    ['/themes/soft-relief/components?section=foundations', files[2]],
    ['/themes/flat-glass/components?section=quick-start', files[3]],
    ['/themes/soft-relief/components?section=quick-start', files[3]],
  ]) assert.deepEqual(hints(route), [['modulepreload', '/assets/' + filename + '-hash.js', '']])

  for (const route of [
    '/', '/themes/flat-glass/components', '/themes/flat-glass/components?section=components',
    '/themes/soft-relief/components?section=materials', '/themes/flat-glass/components?section=__proto__',
    '/themes/flat-glass/components?section=quick-start#foundation-color',
  ]) assert.deepEqual(hints(route), [])
})

test('missing critical section assets fail the build rather than emitting stale URLs', () => {
  assert.throws(() => plugin.transformIndexHtml.handler('', { bundle: {} }), /Missing Showcase section chunk/)
})
