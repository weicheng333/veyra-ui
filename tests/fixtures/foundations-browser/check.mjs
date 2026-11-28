import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { componentBehaviors } from './component-behaviors.mjs'
import { foundationModules, foundationTokens } from '../foundations-registry.mjs'

const showcase = new URL('../../../apps/showcase/', import.meta.url)
const requireFromShowcase = createRequire(new URL('package.json', showcase))
const vitePackage = requireFromShowcase.resolve('vite/package.json')
const viteEntry = requireFromShowcase(vitePackage).main
const { preview } = await import(new URL(viteEntry, pathToFileURL(vitePackage)))
const require = createRequire(import.meta.url)
const playwrightDir = process.env.VEYRA_PLAYWRIGHT_DIR
let chromium
try {
  ({ chromium } = require(playwrightDir ? resolve(playwrightDir) : 'playwright'))
} catch (error) {
  throw new Error('Install Playwright or set VEYRA_PLAYWRIGHT_DIR to an existing Playwright package. See tests/fixtures/visual-baseline.md.', { cause: error })
}
const output = resolve(process.argv[2] ?? fileURLToPath(new URL('../../../coverage/foundations', import.meta.url)))
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
let server
const errors = []
const glassByPalette = new Set()
const modules = foundationModules.map(([id]) => id)
async function start(context, url) {
  const page = await context.newPage()
  page.setDefaultTimeout(6500)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (['error', 'warning'].includes(message.type())) errors.push(message.text())
  })
  await page.goto(url)
  await page.locator('.foundation-kit').waitFor()
  await page.waitForFunction(() => document.querySelector('[data-contrast-result="primary"]')?.textContent.includes(':1'))
  await page.evaluate(() => document.fonts.ready)
  return page
}
async function frame(page, module, name) {
  await page.locator('#foundation-title-' + module).evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + scrollY - 100))
  await page.screenshot({ path: join(output, name + '.png'), animations: 'disabled' })
}
async function visible(locator) {
  await locator.waitFor({ state: 'visible' })
}
try {
  server = await preview({
    root: fileURLToPath(showcase),
    configFile: false,
    preview: { host: '127.0.0.1', port: 0 },
  })
  const origin = new URL(server.resolvedUrls.local[0]).origin
  const catalogPage = await browser.newPage()
  await catalogPage.goto(origin + '/themes')
  await visible(catalogPage.getByRole('heading', { name: 'Dark Minimal Glass', exact: true }))
  assert.match(await catalogPage.locator('.featured-theme a').getAttribute('href'), /\/themes\/flat-glass\/components$/)
  await catalogPage.evaluate(() => localStorage.setItem('veyra:palette', 'rose'))
  await catalogPage.locator('.featured-theme a').click()
  await visible(catalogPage.getByRole('heading', { name: 'Dark Minimal Glass UI Kit', exact: true }))
  await catalogPage.waitForFunction(() => document.documentElement.dataset.palette === 'rose')
  await catalogPage.locator('.kit-hero').screenshot({ path: join(output, 'desktop-dark-minimal-glass.png'), animations: 'disabled' })
  await catalogPage.close()
  const base = origin + '/themes/flat-glass/components?section=foundations'
  console.log('Chrome ' + browser.version() + ' | ' + origin)
  const viewports = [[320, 740], [390, 844], [820, 900], [821, 900], [1280, 900], [1920, 1080]]
  const palettes = ['smoked', 'rose', 'polar-lavender']
  for (const [width, height] of viewports) {
    const context = await browser.newContext({ viewport: { width, height } })
    await context.addInitScript(() => localStorage.setItem('veyra:locale', 'en-US'))
    for (const palette of palettes) {
      const page = await start(context, base + '&palette=' + palette)
      assert.equal(await page.locator('h1').textContent(), 'Dark Minimal Glass UI Kit')
      if (width === 320 && palette === 'smoked') await page.locator('.kit-hero').screenshot({ path: join(output, 'mobile-dark-minimal-glass.png'), animations: 'disabled' })
      assert.equal(await page.locator('vite-error-overlay').count(), 0)
      assert.deepEqual(await page.locator('.fnd-section').evaluateAll(nodes => nodes.map(node => node.id.replace('foundation-', ''))), modules)
      assert.equal(await page.locator('.fnd-section > .material-controls [data-material-action="spec"]').count(), 1)
      for (const [id, groups] of Object.entries({
        colors: ['accent', 'semantic', 'surface', 'text'],
        typography: ['family', 'scale'],
        icons: ['actions', 'status'],
        spacing: ['scale', 'controls'],
        borders: ['borders', 'shadows'],
        effects: ['gradient', 'tint', 'glow', 'opacity', 'mask'],
        grid: ['grid'],
        motion: ['interaction', 'overlay', 'loading'],
      })) {
        const children = page.locator('#foundation-' + id + ' [data-spec-group]')
        assert.deepEqual(await children.evaluateAll(nodes => nodes.map(node => node.dataset.specGroup)), groups)
        assert.equal(await children.locator(':scope > .material-controls [data-material-action="spec"]').count(), groups.length)
      }
      assert.equal(await page.locator('.material-detail-panel:visible').count(), 0)
      assert.equal(await page.locator('.fnd-swatches [data-color-value]:visible').count(), 22)
      assert.equal(await page.locator('.fnd-color-group [data-material-action="usage"]').count(), 4)
      assert.deepEqual((await page.locator('.fnd-motion-specs dd').allTextContents()).slice(0, 2), ['120ms', '180ms'])
      const info = await page.evaluate(requiredTokens => {
        const theme = getComputedStyle(document.documentElement)
        const type = [...document.querySelectorAll('[data-type-role]')].map(row => {
          const style = getComputedStyle(row.querySelector('span'))
          const key = row.dataset.typeRole
          const tokens = ['size', 'weight', 'leading'].map(part => theme.getPropertyValue('--uds-type-' + key + '-' + part).trim())
          const specimen = document.createRange()
          specimen.selectNodeContents(row.querySelector('span'))
          const overlap = specimen.getBoundingClientRect().right - row.querySelector('code').getBoundingClientRect().left
          return { key, overlap, css: [style.fontSize, style.fontWeight, Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize)], tokens, label: row.querySelector('code').textContent.trim() }
        })
        const fontElements = [...document.querySelectorAll('.fnd-type-usage :is(.el-button, .el-input__inner, .el-table)')]
        const radii = [...document.querySelectorAll('.fnd-radius-shape:not(.fnd-radius-circle)')].map(node => {
          const token = node.parentElement.dataset.radiusToken
          const expected = theme.getPropertyValue(token).trim()
          return { token, expected, radius: getComputedStyle(node).borderRadius, label: node.parentElement.querySelector('strong').textContent }
        })
        const sizing = [...document.querySelectorAll('.fnd-density-line')].map(node => {
          const controls = [...node.querySelectorAll('[data-height]')]
          const measured = controls.map(control => Number(control.getBoundingClientRect().height.toFixed(2)) + 'px').join(' / ')
          return { label: node.querySelector('code').textContent, measured }
        })
        const borders = [...document.querySelectorAll('.fnd-boundary')].map(node => {
          const sample = node.classList.contains('fnd-boundary-divider') ? '::after' : null
          return { width: getComputedStyle(node, sample).borderTopWidth, style: getComputedStyle(node, sample).borderTopStyle }
        })
        const effects = [...document.querySelectorAll('#foundation-effects .fnd-effect-preview')].map(node => {
          const style = getComputedStyle(node)
          const inner = getComputedStyle(node.firstElementChild)
          return [style.backgroundImage, inner.backgroundColor, inner.opacity]
        })
        const bars = [...document.querySelectorAll('.fnd-spacing-bar')].map(node => [node.getBoundingClientRect().width, parseFloat(node.parentNode.querySelector('strong').textContent)])
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const context = canvas.getContext('2d', { willReadFrequently: true })
        const paint = color => {
          context.fillStyle = color
          context.fillRect(0, 0, 1, 1)
        }
        const luminance = () => {
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
            .map(channel => channel / 255)
            .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const swatches = [...document.querySelectorAll('.fnd-swatches > li')].map(node => {
          const label = node.dataset.swatchToken
          const tokenValue = theme.getPropertyValue(label).trim()
          const specimen = node.querySelector('.fnd-swatch-fill')
          const style = getComputedStyle(specimen)
          const probe = document.createElement('span')
          probe.style.backgroundColor = tokenValue
          document.body.append(probe)
          const expectedPaint = getComputedStyle(probe).backgroundColor
          probe.remove()
          const value = specimen.querySelector('[data-color-value]')
          const token = specimen.querySelector('.fnd-swatch-token')
          const icon = specimen.querySelector('.el-icon svg')
          const bounds = specimen.getBoundingClientRect()
          const textBounds = [value, token].flatMap(element => {
            const range = document.createRange()
            range.selectNodeContents(element)
            return [...range.getClientRects()]
          })
          const contentsFit = [...textBounds, icon.getBoundingClientRect()].every(rect => rect.left >= bounds.left
            && rect.right <= bounds.right && rect.top >= bounds.top && rect.bottom <= bounds.bottom)
          paint(getComputedStyle(specimen.parentElement).backgroundColor)
          paint(style.backgroundColor)
          const background = luminance()
          paint(style.color)
          const foreground = luminance()
          const contrast = (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05)
          return {
            label, tokenValue, paint: style.backgroundColor, expectedPaint, displayed: value.textContent.trim(), contrast,
            displayedToken: token.textContent.trim(), contentsFit,
            separateName: node.children.length === 2 && node.lastElementChild.matches('strong') && !!node.lastElementChild.textContent.trim(),
            describedByToken: specimen.parentElement.getAttribute('aria-describedby') === token.id,
          }
        })
        const ratios = [...document.querySelectorAll('[data-contrast-result]')].map(node => {
          const role = node.dataset.contrastResult
          const style = getComputedStyle(document.querySelector('[data-contrast="' + role + '"]'))
          paint(theme.getPropertyValue('--fg-canvas').trim())
          paint(style.backgroundColor)
          const background = luminance()
          paint(style.color)
          const foreground = luminance()
          return {
            role,
            value: parseFloat(node.querySelector('strong')?.textContent),
            label: node.querySelector('small')?.textContent,
            measured: (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05),
          }
        })
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          type, family: fontElements.map(node => getComputedStyle(node).fontFamily),
          typeWidth: document.querySelector('.fnd-type').getBoundingClientRect().width, radii, bars, swatches, sizing, borders, effects,
          ratios, disabledOpacity: theme.getPropertyValue('--uds-state-disabled-opacity').trim(),
          missingTokens: requiredTokens.filter(token => !theme.getPropertyValue(token).trim()),
          columns: getComputedStyle(document.querySelector('.fnd-layout-grid')).gridTemplateColumns.split(/\s+/).length,
          padding: getComputedStyle(document.querySelector('.fnd-layout-container')).paddingInlineStart,
          palette: document.documentElement.dataset.palette ?? 'smoked',
        }
      }, foundationTokens)
      assert.equal(info.overflow, 0, JSON.stringify({ width, palette, overflow: info.overflow }))
      assert.equal(info.type.length, 8)
      for (const { css, tokens, label, overlap, key } of info.type) {
        assert.deepEqual(css.slice(0, 2), tokens.slice(0, 2))
        assert.ok(Math.abs(css[2] - Number(tokens[2])) < 0.001)
        assert.equal(label, tokens.join(' / '))
        assert.ok(overlap <= 0, key + ' overlaps its metrics by ' + overlap + 'px at ' + width)
      }
      assert.equal(info.family.length, 3)
      for (const stack of info.family) assert.match(stack, /^Inter,/)
      assert.ok(info.typeWidth <= 544)
      for (const [bar, spec] of info.bars) assert.equal(bar, spec)
      assert.equal(info.bars.length, 8)
      assert.deepEqual(info.missingTokens, [])
      assert.deepEqual(await page.locator('.fnd-color-group h4').allTextContents(), ['Brand / Accent', 'Semantic Colors', 'Surface Colors', 'Text & Border'])
      assert.equal(info.swatches.length, 22)
      assert.equal(new Set(info.swatches.map(({ label }) => label)).size, info.swatches.length)
      for (const { label, tokenValue, paint, expectedPaint, displayed, contrast, displayedToken, contentsFit, separateName, describedByToken } of info.swatches) {
        assert.ok(tokenValue, label)
        assert.equal(paint, expectedPaint, label)
        assert.equal(displayedToken, label)
        assert.ok(contentsFit, label + ' content overflows at ' + width)
        assert.ok(separateName, label)
        assert.ok(describedByToken, label)
        if (tokenValue.startsWith('#')) assert.equal(displayed, tokenValue, label)
        else assert.match(displayed, /^#[0-9a-f]{8}$/, label)
        assert.ok(contrast >= 4.5, label + ' text contrast ' + contrast)
      }
      const icons = page.locator('.fnd-icon-grid .el-icon svg')
      assert.equal(await icons.count(), 7)
      assert.deepEqual(await icons.evaluateAll(nodes => [...new Set(nodes.map(node => node.getBoundingClientRect().width))].sort()), [16, 20, 24])
      assert.equal(info.radii.length, 5)
      for (const { token, expected, radius, label } of info.radii) {
        assert.equal(radius, expected, token)
        assert.ok(label.endsWith(expected), token)
      }
      assert.equal(info.sizing.length, 6)
      for (const { label, measured } of info.sizing) assert.equal(label, measured)
      assert.deepEqual(info.borders, Array.from({ length: 4 }, () => ({ width: '1px', style: 'solid' })))
      assert.equal(await page.locator('.fnd-depth').count(), 1)
      assert.equal(info.effects.length, 5)
      assert.match(info.effects[0][0], /linear-gradient/)
      assert.notEqual(info.effects[1][1], 'rgba(0, 0, 0, 0)')
      assert.match(info.effects[2][0], /radial-gradient/)
      assert.equal(Number(info.effects[3][2]), Number(info.disabledOpacity))
      assert.notEqual(info.effects[4][1], 'rgba(0, 0, 0, 0)')
      assert.equal(info.columns, width <= 820 ? 1 : 3)
      assert.equal(info.padding, width <= 820 ? '20px' : '48px')
      assert.equal(info.palette, palette)
      assert.deepEqual(info.ratios.map(({ role }) => role), ['action', 'primary', 'secondary', 'muted'])
      for (const { role, value, label, measured } of info.ratios) {
        const knownException = palette === 'smoked' && role === 'muted'
        const minimum = knownException ? 3.95 : 4.5
        assert.ok(Math.abs(value - measured) <= 0.02, palette + ' ' + role + ' reported ' + value + ', measured ' + measured)
        assert.ok(value >= minimum && value <= 21, palette + ' ' + role + ' contrast ' + value)
        assert.equal(label, value >= 4.5 ? 'Meets target' : 'Below target', palette + ' ' + role)
      }
      if (width === 1280) {
        console.log(palette + ' contrast | ' + info.ratios.map(({ role, value }) => role + ' ' + value + ':1').join(', '))
        if (palette === 'smoked') {
          for (const module of modules) await frame(page, module, 'desktop-' + module)
        } else {
          await frame(page, 'effects', 'desktop-effects-' + palette)
        }
      }
      if (width === 390 && palette === 'smoked') await frame(page, 'colors', 'mobile-colors')
      if (width === 320) {
        if (palette === 'smoked') await frame(page, 'colors', 'mobile-colors-320')
        for (const action of await page.locator('.fnd-section [data-material-action="spec"]').all()) await action.evaluate(node => node.click())
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      }
      await page.close()
    }
    await context.close()
  }
  console.log('Passed ' + (viewports.length * palettes.length) + ' viewport/palette combinations')

  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
  await context.addInitScript(() => localStorage.setItem('veyra:locale', 'en-US'))
  const page = await start(context, base)
  const palette = page.locator('.palette-toggle button')
  await palette.nth(2).click()
  await page.waitForFunction(() => document.documentElement.dataset.palette === 'polar-lavender')
  await page.locator('.kit-directory-list a[href="#foundation-colors"]').click()
  assert.ok(page.url().endsWith('#foundation-colors'))
  const color = page.locator('#foundation-colors')
  const accentSwatch = color.getByRole('button', { name: /^Copy color value Accent / })
  const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fg-accent-primary').trim())
  assert.equal(await accentSwatch.locator('[data-color-value]').textContent(), accent)
  await accentSwatch.focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(expected => navigator.clipboard.readText().then(value => value === expected), accent)

  const overlay = color.getByRole('button', { name: /^Copy color value Overlay mask / })
  const overlayHex = await overlay.locator('[data-color-value]').textContent()
  assert.match(overlayHex, /^#[0-9a-f]{8}$/)
  await overlay.locator('.el-icon').click()
  await page.waitForFunction(expected => navigator.clipboard.readText().then(value => value === expected), overlayHex)
  assert.equal(await overlay.getAttribute('aria-expanded'), null)
  assert.equal(await color.locator('.material-detail-panel:visible').count(), 0)

  const accentGroup = color.locator('[data-color-group="accent"]')
  await accentGroup.locator('[data-material-action="usage"]').click()
  await visible(accentGroup.getByRole('button', { name: 'Mark preferred' }))
  await accentGroup.locator('[data-material-action="usage"]').click()

  async function openPanel(root, key) {
    const trigger = root.locator(':scope > .material-controls [data-material-action="' + key + '"]')
    await trigger.click()
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
    const panel = root.locator(':scope > .material-controls [data-material-panel="' + key + '"]')
    await visible(panel)
    return panel
  }
  async function copyCode(panel) {
    const text = await panel.locator('pre code').textContent()
    assert.ok(text.trim())
    await panel.locator('.fg-code-copy').click()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), text)
    return text
  }
  const colorGroups = [
    ['accent', 'Brand / Accent', ['action']],
    ['semantic', 'Semantic Colors', []],
    ['surface', 'Surface Colors', []],
    ['text', 'Text & Border', ['primary', 'secondary', 'muted']],
  ]
  for (const [id, title, contrast] of colorGroups) {
    const group = color.locator('[data-color-group="' + id + '"]')
    const mapping = await openPanel(group, 'spec')
    assert.equal(await mapping.locator('.fg-code-title').textContent(), title + ' CSS mapping')
    const code = await copyCode(mapping)
    const swatches = await group.locator('[data-swatch-token]').evaluateAll(nodes => nodes.map(node => node.dataset.swatchToken))
    assert.deepEqual(code.split('\n').map(line => line.split(':')[0]), swatches)
    assert.deepEqual(await mapping.locator('[data-contrast-result]').evaluateAll(nodes => nodes.map(node => node.dataset.contrastResult)), contrast)
  }
  assert.equal(await color.locator('[data-material-panel="spec"]:visible').count(), 4)
  await color.locator('[data-color-group="text"]').screenshot({ path: join(output, 'desktop-color-group-spec.png'), animations: 'disabled' })

  for (const [id, group, title] of [
    ['typography', 'family', 'Font family CSS mapping'],
    ['typography', 'scale', 'Type scale CSS mapping'],
    ['spacing', 'scale', 'Spacing CSS mapping'],
    ['spacing', 'controls', 'Control sizing CSS mapping'],
    ['borders', 'borders', 'Border CSS mapping'],
    ['borders', 'shadows', 'Shadow CSS mapping'],
    ['effects', 'gradient', 'Accent gradient CSS mapping'],
    ['effects', 'mask', 'Overlay mask CSS mapping'],
    ['motion', 'interaction', 'Fast feedback CSS mapping'],
    ['motion', 'overlay', 'Overlay transition CSS mapping'],
  ]) {
    const section = page.locator('#foundation-' + id + ' [data-spec-group="' + group + '"]')
    const panel = await openPanel(section, 'spec')
    assert.equal(await panel.locator('.fg-code-title').textContent(), title)
    await section.locator('[data-material-action="spec"]').click()
  }
  await openPanel(page.locator('#foundation-typography'), 'usage')

  await page.getByRole('textbox', { name: 'Filter workspaces' }).fill('xxxxx')
  assert.equal(await page.locator('.fnd-type-usage .el-table__row').count(), 0)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  assert.equal(await page.locator('.fnd-type-usage .el-table__row').count(), 1)
  const icons = page.locator('#foundation-icons')
  const actionIcons = icons.locator('[data-spec-group="actions"]')
  const actionsSpec = await openPanel(actionIcons, 'spec')
  await visible(actionsSpec.getByText('Search 16px'))
  await actionIcons.locator('[data-material-action="spec"]').click()
  const iconCode = await openPanel(icons, 'code')
  assert.equal(await iconCode.locator('.fg-code-title').textContent(), 'Icon example code')
  assert.equal(await icons.locator('[data-material-panel="spec"]:visible').count(), 0)
  assert.match(await copyCode(iconCode), /@element-plus\/icons-vue/)
  await icons.locator('[data-material-action="code"]').click()
  assert.equal(await icons.locator('.material-detail-panel:visible').count(), 0)
  await openPanel(icons, 'usage')
  const settings = page.getByRole('button', { name: 'Toggle settings' })
  await settings.focus()
  await page.keyboard.press('Enter')
  assert.equal(await settings.getAttribute('aria-pressed'), 'true')

  const radius = page.locator('#foundation-radius')
  const radiusMapping = await openPanel(radius, 'spec')
  assert.equal(await radiusMapping.locator('.fg-code-title').textContent(), 'Radius CSS mapping')
  assert.match(await copyCode(radiusMapping), /^--fg-radius-compact: /)
  await radiusMapping.screenshot({ path: join(output, 'desktop-radius-mapping.png'), animations: 'disabled' })
  const radiusExample = await openPanel(radius, 'code')
  assert.equal(await radiusExample.locator('.fg-code-title').textContent(), 'Radius scale example code')
  const radiusCode = await copyCode(radiusExample)
  const specimenRadii = await radius.locator('.fnd-radius-shape').evaluateAll(nodes => nodes.map(node => node.style.borderRadius))
  const snippetRadii = await page.evaluate(source => {
    const snippet = new DOMParser().parseFromString(source, 'text/html')
    return [...snippet.querySelectorAll('.radius-shape')].map(node => node.style.borderRadius)
  }, radiusCode)
  assert.deepEqual(snippetRadii, specimenRadii)
  await openPanel(radius, 'usage')
  await page.getByRole('button', { name: 'Open dialog' }).click()
  const radiusDialog = page.getByRole('dialog', { name: 'Dialog radius' })
  await visible(radiusDialog)
  assert.equal(await radiusDialog.evaluate(node => getComputedStyle(node.querySelector('.el-dialog') ?? node).borderRadius), '22px')
  await page.keyboard.press('Escape')
  await radiusDialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Open dialog')
  const borders = page.locator('#foundation-borders')
  await openPanel(borders, 'usage')
  const focus = page.getByRole('textbox', { name: 'Keyboard focus example' })
  const unfocusedShadow = await focus.evaluate(node => getComputedStyle(node.parentElement).boxShadow)
  await borders.locator('[data-material-action="usage"]').focus()
  await page.keyboard.press('Tab')
  assert.equal(await focus.evaluate(node => node === document.activeElement), true)
  assert.notEqual(await focus.evaluate(node => getComputedStyle(node.parentElement).boxShadow), unfocusedShadow)
  await page.getByRole('button', { name: 'Compare popper shadow' }).click()
  await visible(page.getByText('A short popper uses one shadow and a clear boundary.'))

  await openPanel(page.locator('#foundation-effects'), 'usage')
  await page.getByRole('button', { name: 'Open overlay demo' }).click()
  const glassDialog = page.getByRole('dialog', { name: 'Mask and foreground' })
  await visible(glassDialog)
  assert.match(await glassDialog.evaluate(node => getComputedStyle(node.querySelector('.el-dialog') ?? node).backgroundImage), /radial-gradient/)
  await page.getByRole('button', { name: 'Close overlay demo' }).click()
  await glassDialog.waitFor({ state: 'hidden' })
  const grid = page.locator('#foundation-grid [data-spec-group]')
  const gridSpec = await openPanel(grid, 'spec')
  assert.equal(await gridSpec.locator('.fg-code-title').textContent(), 'Three-column grid CSS mapping')
  await page.getByText('List / detail', { exact: true }).click()
  assert.equal(await gridSpec.locator('.fg-code-title').textContent(), 'List and detail CSS mapping')
  await visible(page.getByText('Layout review details', { exact: true }))
  assert.equal(await page.locator('.fnd-layout-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(/\s+/).length), 2)
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.locator('.fnd-layout-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(/\s+/).length), 1)

  await page.getByRole('button', { name: 'Select workspace' }).click()
  await visible(page.getByRole('button', { name: 'Selected' }))
  const motion = page.getByRole('button', { name: 'Update details' })
  await motion.click()
  const motionContents = page.getByText('The list is up to date.')
  await visible(motionContents)
  await motion.click()
  await motionContents.waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: 'Simulate refresh' }).click()
  assert.equal(await page.locator('.fnd-loading-state').getAttribute('aria-busy'), 'true')
  await visible(page.locator('.fnd-loading-state .el-skeleton.is-animated'))
  await visible(page.getByText('Refresh complete'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visible(page.getByText(/Reduced motion is enabled/))
  await page.getByRole('button', { name: 'Simulate refresh' }).click()
  await visible(page.locator('.fnd-loading-state .el-skeleton:not(.is-animated)'))
  assert.equal(await page.locator('.fnd-motion-button').evaluate(node => getComputedStyle(node).transitionDuration), '0s')
  await visible(page.getByText('Refresh complete'))
  await frame(page, 'motion', 'mobile-motion-reduced')

  await page.getByRole('link', { name: 'View scan and material specs' }).click()
  assert.match(page.url(), /section=materials/)
  const materials = page.locator('.kit-materials > .material-showcase')
  assert.equal(await materials.count(), 2)
  await visible(materials.getByText('B · Solid', { exact: true }))
  await visible(materials.getByRole('button', { name: 'Solid action', exact: true }))
  assert.equal(await materials.getByText('Flat action', { exact: true }).count(), 0)
  assert.equal(await page.locator('.kit-materials .material-detail-panel:visible').count(), 0)
  const surface = page.locator('#component-surface')
  assert.equal(await surface.locator('.kit-glass-example').evaluate(node => getComputedStyle(node).backgroundImage.match(/gradient\(/g).length), 7)
  await surface.locator('.el-switch').click()
  await visible(surface.locator('.kit-light-stage').first())
  await surface.evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + scrollY - 85))
  await page.screenshot({ path: join(output, 'mobile-v12-materials.png'), animations: 'disabled' })
  for (const [group, token] of [
    ['glass', '--fg-glass-background'],
    ['quiet', '--fg-popper-shadow'],
    ['inset', '--fg-focus-halo'],
    ['depth', '--fg-edge-inner'],
  ]) {
    const material = surface.locator('[data-spec-group="' + group + '"]')
    const spec = await openPanel(material, 'spec')
    assert.equal(await spec.locator('.kit-layer-list > li').count(), group === 'glass' ? 7 : 0)
    const code = await openPanel(material, 'code')
    assert.ok((await code.locator('.fg-code pre code').allTextContents()).some(text => text.includes(token)))
    assert.equal(await spec.isVisible(), false)
    await material.locator('[data-material-action="code"]').click()
  }
  const glassSurface = surface.locator('[data-spec-group="glass"]')
  const surfaceCode = await openPanel(glassSurface, 'code')
  const glassMarkup = surfaceCode.locator('.fg-code').first()
  assert.match(await copyCode(glassMarkup), /class="fg-card"/)
  await glassSurface.locator('[data-material-action="code"]').click()
  assert.equal(await surfaceCode.isVisible(), false)

  await openPanel(glassSurface, 'usage')
  assert.equal(await surface.locator('.kit-glass-fallback').evaluate(node => getComputedStyle(node).backgroundImage.match(/linear-gradient\(/g).length), 1)
  assert.match(await page.locator('#component-metallic .fg-metallic-highlight').evaluate(node => getComputedStyle(node).backgroundImage), /linear-gradient/)

  // Verify Interaction & Motion section (reclassified scan-light & laser-glow + shared magnetic & pointer-glow)
  await page.goto(origin + '/themes/flat-glass/components?section=interaction-motion&palette=polar-lavender')
  const interactions = page.locator('.theme-im-section [data-capability-id]')
  assert.equal(await interactions.count(), 4)
  assert.equal(await page.locator('#component-scan :is(.fg-scan, .fg-scan--horizontal)').count(), 2)
  assert.equal(await page.locator('#component-scan .fg-credit-card').count(), 0)
  for (const [direction, className, animation] of [
    ['vertical', '.fg-scan', 'fg-scan-sweep'],
    ['horizontal', '.fg-scan.fg-scan--horizontal', 'fg-scan-horizontal'],
  ]) {
    const scan = page.locator('#component-scan [data-spec-group="' + direction + '"]')
    await openPanel(scan, 'spec')
    const code = await openPanel(scan, 'code')
    assert.equal(await code.locator('.fg-code pre code').first().textContent(), '<div class="fg-card ' + className.slice(1).replaceAll('.', ' ') + '">Scan Light</div>')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const effect = await scan.locator(className).evaluate(node => {
      const style = getComputedStyle(node, '::after')
      return { name: style.animationName, content: style.content }
    })
    assert.equal(effect.name, animation)
    assert.notEqual(effect.content, 'none')
  }
  const laser = page.locator('#component-laser').getByRole('img', { name: 'Laser highlight specimen' })
  await page.keyboard.press('Tab')
  await laser.focus()
  assert.equal(await laser.evaluate(node => getComputedStyle(node, '::after').animationName), 'fg-laser-sweep')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await laser.evaluate(node => getComputedStyle(node, '::after').animationName), 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const magneticBtn = page.locator('#component-magnetic [data-veyra-magnetic]').first()
  await visible(magneticBtn)
  await magneticBtn.click()
  assert.equal(await page.locator('#component-magnetic [data-telemetry-triggers]').textContent(), '1')
  await visible(page.locator('#component-pointer-glow [data-veyra-pointer-glow]'))
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.screenshot({ path: join(output, 'desktop-v20-interaction-motion.png'), animations: 'disabled' })
  for (const palette of palettes) {
    await page.goto(origin + '/themes/flat-glass/components?section=materials&palette=' + palette)
    await visible(surface.locator('.kit-glass-example'))
    const glass = await surface.locator('.kit-glass-example').evaluate(node => {
      const css = getComputedStyle(node)
      return { background: css.backgroundImage, blur: css.backdropFilter }
    })
    assert.equal(glass.background.match(/(?:radial|linear)-gradient\(/g).length, 7)
    assert.equal(glass.blur, 'none')
    glassByPalette.add(glass.background)
  }
  assert.equal(glassByPalette.size, palettes.length)
  await page.screenshot({ path: join(output, 'desktop-v12-materials.png'), animations: 'disabled' })
  const metallicUsage = await openPanel(page.locator('#component-metallic'), 'usage')
  await metallicUsage.getByRole('link', { name: 'Payment card block example' }).click()
  await visible(page.locator('#component-payment-card .fg-metallic-highlight'))

  // Verify Liquid Glass second theme route & independent shared capability config
  await page.goto(origin + '/themes/liquid-glass/components?section=interaction-motion')
  assert.equal(await page.locator('.lg-nav a').count(), 4)
  await visible(page.locator('#component-magnetic [data-veyra-magnetic]'))
  await visible(page.locator('#component-pointer-glow [data-veyra-pointer-glow]'))
  await page.screenshot({ path: join(output, 'desktop-v20-liquid-glass.png'), animations: 'disabled' })

  await page.goto(origin + '/themes/flat-glass/components?section=extended&palette=polar-lavender')
  const examples = page.locator('.kit-patterns > .material-showcase')
  assert.equal(await examples.count(), 5)
  assert.equal(await page.locator('.kit-patterns [data-material-action="usage"]').count(), 0)
  for (const [group, recipe] of [['glass-card', '.fg-card'], ['glass-panel', '.fg-panel']]) {
    const spec = await openPanel(examples.locator('[data-spec-group="' + group + '"]'), 'spec')
    assert.ok((await spec.textContent()).includes(recipe))
  }
  const filter = examples.filter({ has: page.getByRole('heading', { name: 'Device filter panel' }) })
  await filter.getByRole('textbox', { name: 'Filter devices' }).fill('Desk')
  await filter.getByText('Desk lamp', { exact: true }).click()
  await filter.getByRole('button', { name: 'Save selection' }).click()
  await visible(filter.getByText('Saved Desk lamp'))
  const filterCode = await openPanel(filter, 'code')
  const file = new URL('../../../apps/showcase/src/components/DeviceFilterShowcase.vue', import.meta.url)
  assert.equal((await copyCode(filterCode)).trim(), (await readFile(file, 'utf8')).trim())
  const navigation = page.locator('#component-elements')
  await navigation.getByText('Activity', { exact: true }).click()
  await visible(navigation.getByText('Latest activity: settings synced', { exact: true }))
  const navigationSpec = await openPanel(navigation.locator('[data-spec-group="navigation"]'), 'spec')
  await visible(navigationSpec.getByText(/Element Plus Segmented provides/))
  assert.equal(await examples.locator('.fg-dot, [data-spec-group="status-indicators"]').count(), 0)
  await visible(page.locator('#component-device-status').getByText('Connected', { exact: true }))
  for (const group of ['muted-text', 'device-icon']) {
    await openPanel(navigation.locator('[data-spec-group="' + group + '"]'), 'spec')
  }
  const navigationCode = await openPanel(navigation, 'code')
  await navigationCode.getByRole('tab').first().focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await navigationCode.getByRole('tab').nth(1).getAttribute('aria-selected'), 'true')
  assert.match(await copyCode(navigationCode), /import \{ House \}/)
  await page.screenshot({ path: join(output, 'desktop-v12-patterns.png'), animations: 'disabled' })
  await page.goto(origin + '/themes/flat-glass/components')
  await visible(page.locator('#components .kit-directory-heading'))
  assert.equal(await page.locator('.sample-grid > .material-showcase').count(), 78)
  assert.equal(await page.locator('.kit-derived > .material-showcase').count(), 2)
  const devicePanel = page.locator('#component-device-control-panel')
  await visible(devicePanel.locator('[data-veyra-pointer-glow]'))
  await devicePanel.getByRole('button', { name: 'Sync scene' }).click()
  await visible(devicePanel.getByText('Synced: 1'))
  await devicePanel.screenshot({ path: join(output, 'desktop-v20-derived-device-panel.png'), animations: 'disabled' })
  assert.equal(await page.locator('.sample-grid .material-detail-panel:visible').count(), 0)
  assert.equal(await page.locator('.sample-grid [data-material-action="code"]').count(), 78)
  assert.equal(await page.locator('.sample-grid .kit-appearance .el-segmented').count(), 2)
  const button = page.locator('#component-button')
  const nativeButton = button.getByRole('button', { name: 'Standalone action' })
  assert.match(await nativeButton.getAttribute('class'), /fg-button--flat/)
  await nativeButton.click()
  await button.locator('.kit-appearance').getByText('Glass', { exact: true }).click()
  assert.match(await nativeButton.getAttribute('class'), /fg-button--v5/)
  assert.match(await nativeButton.evaluate(node => getComputedStyle(node).backgroundImage), /radial-gradient/)
  await visible(button.getByText('Clicks 1', { exact: true }))
  await button.screenshot({ path: join(output, 'desktop-v12-button-glass.png'), animations: 'disabled' })
  await openPanel(button, 'usage')
  const buttonCode = await openPanel(button, 'code')
  assert.match(await copyCode(buttonCode), /<el-button/)
  await buttonCode.getByRole('tab').nth(1).click()
  assert.match(await copyCode(buttonCode), /fg-button/)
  const elementPlusSpec = await openPanel(button.locator('[data-spec-group="element-plus"]'), 'spec')
  await visible(elementPlusSpec.getByText(/Element Plus · Button/).first())
  const nativeSpec = await openPanel(button.locator('[data-spec-group="glass"]'), 'spec')
  await visible(nativeSpec.getByText('.fg-button.fg-button--v5', { exact: true }))
  assert.equal(await buttonCode.isVisible(), true)
  const gallerySearch = page.locator('.kit-sidebar').getByRole('searchbox')
  await gallerySearch.fill('card')
  const card = page.locator('#component-card')
  const elCard = card.locator('.el-card').first()
  const cardText = await elCard.innerText()
  assert.match(await elCard.evaluate(node => getComputedStyle(node).backgroundImage), /radial-gradient/)
  const cardAppearance = card.locator('[data-spec-group]')
  const cardSpec = await openPanel(cardAppearance, 'spec')
  await visible(cardSpec.getByText('ElCard · Glass', { exact: false }))
  await card.locator('.kit-appearance').getByText('Solid', { exact: true }).click()
  assert.equal(await cardAppearance.getAttribute('data-spec-group'), 'solid')
  await visible(cardSpec.getByText('fg-appearance--flat', { exact: true }))
  assert.equal(await elCard.evaluate(node => getComputedStyle(node).backgroundImage), 'none')
  assert.equal(await elCard.innerText(), cardText)
  await card.screenshot({ path: join(output, 'desktop-v12-card-flat.png'), animations: 'disabled' })
  const cardCode = await openPanel(card, 'code')
  assert.match(await copyCode(cardCode), /<el-card class="fg-appearance--flat"/)
  const entries = JSON.parse(await readFile(new URL('src/data/flatGlassShowcase.json', showcase), 'utf8'))
  for (const entry of entries.filter(item => item.foundationDependency)) {
    const behavior = componentBehaviors.get(entry.id)
    assert.ok(behavior, entry.id + ': missing browser behavior test')
    await gallerySearch.fill(entry.name)
    const sample = page.locator('#component-' + entry.id)
    const spec = await openPanel(sample, 'spec')
    await visible(spec.locator('a[href$="#foundation-' + entry.foundationDependency + '"]'))
    await behavior.verify(sample, spec)
    // Keep the existing Grid baseline filename for visual comparisons.
    const name = entry.id === 'layout' ? 'grid' : entry.id
    await sample.screenshot({ path: join(output, 'ownership-' + name + '.png'), animations: 'disabled' })
  }
  await gallerySearch.fill('color picker')
  await visible(page.locator('#component-color-picker .el-color-picker'))
  const verifyAppearance = async (search, id, label, detail) => {
    await gallerySearch.fill(search)
    const sample = page.locator('#component-' + id)
    assert.equal(await sample.locator('.kit-appearance .el-segmented').count(), 0)
    const spec = await openPanel(sample, 'spec')
    await visible(spec.getByText(label, { exact: true }))
    if (detail) await visible(spec.getByText(detail))
    return sample
  }
  await verifyAppearance('checkbox', 'checkbox', 'Single Appearance', /Excluded Glass/)
  const picker = await verifyAppearance('date picker', 'date-picker', 'Single Appearance', /trigger \/ calendar popper/)
  await picker.getByPlaceholder('Choose a date', { exact: true }).click()
  const calendar = page.locator('.el-popper:has(.el-date-picker):visible')
  await visible(calendar)
  const calendarStyle = await calendar.evaluate(node => {
    const style = getComputedStyle(node)
    return [style.backgroundImage, style.backgroundColor]
  })
  assert.equal(calendarStyle[0], 'none')
  assert.notEqual(calendarStyle[1], 'rgba(0, 0, 0, 0)')
  await page.keyboard.press('Escape')
  await calendar.waitFor({ state: 'hidden' })
  await gallerySearch.fill('color picker')
  await page.locator('#component-color-picker .el-color-picker__trigger').click()
  const colorPopup = page.locator('.el-popper:visible').filter({ has: page.locator('.el-color-picker-panel') })
  await visible(colorPopup)
  assert.ok(await colorPopup.evaluate(node => parseFloat(getComputedStyle(node).borderRadius) > 0))
  assert.equal(await colorPopup.locator('.el-color-picker-panel').evaluate(node => getComputedStyle(node).backgroundColor), 'rgba(0, 0, 0, 0)')
  await colorPopup.screenshot({ path: join(output, 'color-picker-rounded.png'), animations: 'disabled' })
  await page.keyboard.press('Escape')
  await colorPopup.waitFor({ state: 'hidden' })

  const dialogSample = await verifyAppearance('dialog', 'dialog', 'Partial Appearance', /Glass · dialog panel/)
  await dialogSample.getByRole('button', { name: 'Open dialog', exact: true }).click()
  const overlayDialog = page.getByRole('dialog', { name: 'Device settings' })
  await visible(overlayDialog)
  assert.match(await overlayDialog.evaluate(node => getComputedStyle(node.querySelector('.el-dialog') ?? node).backgroundImage), /radial-gradient/)
  await page.keyboard.press('Escape')
  await overlayDialog.waitFor({ state: 'hidden' })
  await verifyAppearance('anchor', 'anchor', 'Not Applicable', /^The host owns the surface/)
  await gallerySearch.fill('select')
  assert.equal(await page.locator('#component-select .kit-appearance').count(), 0)
  const select = page.locator('#component-select').getByRole('combobox').first()
  await select.focus()
  await page.keyboard.press('ArrowDown')
  const studio = page.getByRole('option', { name: 'Studio', exact: true })
  await visible(studio)
  assert.ok(await studio.evaluate(node => !node.closest('#main-content')))
  assert.notEqual(await studio.evaluate(node => getComputedStyle(node.closest('.el-popper')).backgroundColor), 'rgba(0, 0, 0, 0)')
  await studio.click()
  await studio.waitFor({ state: 'hidden' })
  assert.equal(await select.getAttribute('aria-expanded'), 'false')
  await visible(page.locator('#component-select .el-select').first().getByText('Studio', { exact: true }))
  await page.locator('.kit-sidebar').getByRole('searchbox').fill('drawer')
  const openDrawer = page.locator('#component-drawer').getByRole('button', { name: 'Open inspector' })
  await openDrawer.click()
  await visible(page.locator('.el-drawer'))
  assert.match(await page.locator('.el-drawer').evaluate(node => getComputedStyle(node).backgroundImage), /radial-gradient/)
  await page.keyboard.press('Escape')
  await page.locator('.el-drawer').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Open inspector')
  await context.close()

  const navigationContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await navigationContext.addInitScript(() => localStorage.setItem('veyra:locale', 'en-US'))
  const navPage = await navigationContext.newPage()
  const kitUrl = origin + '/themes/flat-glass/components'
  await navPage.goto(kitUrl)
  const sidebar = navPage.locator('.kit-sidebar')
  const index = sidebar.locator('.kit-directory-list')
  await visible(index.getByRole('link', { name: 'Button', exact: true }))
  assert.equal(await index.locator('.kit-directory-group').count(), 11)
  assert.equal(await index.locator('.kit-directory-label').first().evaluate(node => getComputedStyle(node).fontSize), '11.5px')
  assert.equal(await index.getByRole('link', { name: 'Button', exact: true }).evaluate(node => getComputedStyle(node).fontSize), '12.5px')
  const filterInput = sidebar.getByRole('searchbox')
  await filterInput.fill('下拉框')
  await visible(index.locator('[href="#component-select"]'))
  await filterInput.fill('zz-empty')
  await visible(index.getByText('No matching components.'))
  await filterInput.clear()
  const layout = index.getByRole('button', { name: 'Layout', exact: true })
  await layout.click()
  assert.equal(await layout.getAttribute('aria-expanded'), 'false')
  await layout.click()
  await index.locator('[href="#component-drawer"]').click()
  await visible(index.locator('[href="#component-drawer"][aria-current="location"]'))
  assert.ok(await navPage.locator('#component-drawer').evaluate(node =>
    node.getBoundingClientRect().top >= document.querySelector('.kit-toolbar').getBoundingClientRect().bottom))
  await navPage.locator('#component-alert').evaluate(node => node.scrollIntoView({ block: 'start' }))
  await visible(index.locator('[href="#component-alert"][aria-current="location"]'))
  await navPage.screenshot({ path: join(output, 'desktop-ui-kit-navigation.png'), animations: 'disabled' })
  const collapse = sidebar.locator('.kit-collapse')
  await collapse.click()
  assert.equal(await index.isVisible(), false)
  await collapse.click()
  for (const [section, count] of [['foundations', 9], ['materials', 2], ['interaction-motion', 4], ['layouts-blocks', 5]]) {
    await navPage.goto(kitUrl + '?section=' + section)
    await index.locator('a').first().waitFor()
    assert.equal(await index.locator('a').count(), count)
  }
  await navPage.setViewportSize({ width: 390, height: 844 })
  await navPage.goto(kitUrl)
  const mobileIndex = sidebar.locator('.kit-mobile-toggle')
  await mobileIndex.click()
  await filterInput.fill('select')
  await navPage.screenshot({ path: join(output, 'mobile-ui-kit-navigation.png'), animations: 'disabled' })
  await index.locator('[href="#component-select"]').click()
  assert.equal(await mobileIndex.getAttribute('aria-expanded'), 'false')
  assert.equal(await navPage.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  await navigationContext.close()

  const zhContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const zhPage = await start(zhContext, origin + '/themes/flat-glass/components#component-border')
  const heading = zhPage.locator('#foundation-title-borders')
  assert.equal(await heading.textContent(), '边框与阴影')
  await zhPage.waitForFunction(() => {
    const title = document.querySelector('#foundation-title-borders').getBoundingClientRect()
    return title.top >= document.querySelector('.topbar').getBoundingClientRect().bottom && title.top < 290
  })
  await frame(zhPage, 'colors', 'mobile-colors-zh')
  const zhGroup = zhPage.locator('[data-color-group="text"]')
  const zhGroupSpec = await openPanel(zhGroup, 'spec')
  assert.equal(await zhGroupSpec.locator('.fg-code-title').textContent(), '文字与边界 CSS 映射')
  await zhGroupSpec.screenshot({ path: join(output, 'mobile-color-group-spec-zh.png'), animations: 'disabled' })
  const zhRadiusMapping = await openPanel(zhPage.locator('#foundation-radius'), 'spec')
  assert.equal(await zhRadiusMapping.locator('.fg-code-title').textContent(), '圆角 CSS 映射')
  assert.match(await zhRadiusMapping.locator('.fg-code pre code').textContent(), /^--fg-radius-compact: /)
  await zhRadiusMapping.screenshot({ path: join(output, 'mobile-radius-mapping-zh.png'), animations: 'disabled' })
  await zhContext.close()
  console.log('Interactive verification passed')
  assert.deepEqual(errors, [])
  console.log('No browser warnings or errors')
  console.log('Screenshots: ' + output)
} finally {
  await browser.close()
  await server?.close()
}
