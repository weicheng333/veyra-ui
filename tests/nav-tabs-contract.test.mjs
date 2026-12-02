import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.VEYRA_TEST_ROOT || process.cwd()
const read = file => readFileSync(join(root, file), 'utf8')
const json = file => JSON.parse(read(file))
test('all themes publish the mandatory VNavTabs interaction pattern with a Showcase example', () => {
  const group = json('packages/core/taxonomy/ui-theme-taxonomy.json').categories
    .find(group => group.id === 'components').subcategories.find(group => group.id === 'interaction-patterns')
  assert.equal(group.entries.find(entry => entry.id === 'nav-tabs')?.requiredThemeExport, 'VNavTabs')
  for (const name of readdirSync('packages').filter(id => id.startsWith('theme-'))) {
    const theme = name.slice(6)
    const assets = json(`packages/${name}/theme-manifest.json`).assets
      .filter(asset => asset.catalogEntryId === 'nav-tabs')
    assert.equal(assets.length, 1, name)
    assert.equal(assets[0].subcategoryId, 'interaction-patterns')
    assert.equal(assets[0].semanticId, 'ui.component.nav-tabs')
    const entry = read(`packages/${name}/src/index.ts`)
    assert.match(entry, /export const VNavTabs\b/)
    assert.match(entry, /^\s+VNavTabs,\s*$/m, `${name}: plugin registration`)
    assert.ok(assets[0].implementationRefs.some(ref => ref.endsWith('.vue')))
    assert.match(read(assets[0].implementationRefs.find(ref => ref.endsWith('.vue'))), new RegExp(`from ['"]@veyra-ui/theme-${theme}['"]`))
  }
})
