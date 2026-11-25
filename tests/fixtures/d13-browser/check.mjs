import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const [url, output] = process.argv.slice(2)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  console.log(`Chrome ${browser.version()}`)
  const errors = []
  const backgrounds = new Set()
  for (const [label, viewport] of Object.entries({ desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } })) {
    for (const palette of ['smoked', 'rose', 'polar-lavender']) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      await page.goto(url)
      assert.equal(await page.title(), 'Flat Glass Consumer Baseline')
      await page.getByRole('heading', { name: 'Flat Glass Consumer Baseline' }).waitFor()
      await page.evaluate(palette => { document.documentElement.dataset.palette = palette }, palette)
      const layers = await page.getByTestId('carrier').evaluate(node => {
        const css = getComputedStyle(node)
        const corner = name => css.getPropertyValue(`--fg-edge-${name}`).trim()
        return { image: css.backgroundImage, backdrop: css.backdropFilter,
          corners: ['top-left', 'bottom-right', 'top-right', 'bottom-left'].map(corner) }
      })
      backgrounds.add(layers.image)
      assert.equal(layers.image.match(/(?:radial|linear)-gradient\(/g).length, 7)
      assert.deepEqual([...layers.image.matchAll(/at (0%|100%) (0%|100%)/g)].map(m => [m[1], m[2]]), [
        ['100%', '100%'], ['0%', '0%'], ['100%', '100%'], ['100%', '0%'], ['0%', '100%'],
      ])
      assert.equal(layers.backdrop, 'none')
      assert.ok(layers.corners.every(Boolean))
      if (palette === 'smoked') {
        const red = layers.corners.map(value => Number(value.match(/rgba\((\d+),/)?.[1]))
        assert.ok(red.slice(0, 2).every(value => value >= 180))
        assert.ok(red.slice(2).every(value => value <= 35))
      }
      assert.equal(await page.getByTestId('nested').evaluate(node => getComputedStyle(node).backgroundImage), 'none')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      const native = page.getByRole('button', { name: 'Native action 0' })
      await page.keyboard.press('Tab')
      assert.equal(await native.evaluate(node => node === document.activeElement && node.matches(':focus-visible')), true)
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Native action 1' }).waitFor()
      const select = page.getByRole('combobox', { name: 'Device' })
      await select.focus()
      await page.keyboard.press('ArrowDown')
      const option = page.getByRole('option', { name: 'Keyboard' })
      await option.waitFor()
      assert.ok(await option.evaluate(node => !node.closest('main')))
      const popper = await option.evaluate(node => getComputedStyle(node.closest('.el-popper')).backgroundColor)
      assert.notEqual(popper, 'rgba(0, 0, 0, 0)')
      await page.waitForFunction(() => {
        const menu = document.querySelector('.el-select__popper')
        return menu && getComputedStyle(menu).opacity === '1' && !menu.className.includes('-enter-')
      })
      if (label === 'desktop') await page.screenshot({ animations: 'disabled', path: join(output, `${palette}-select.png`) })
      await option.click()
      assert.equal(await select.getAttribute('aria-expanded'), 'false')
      await option.waitFor({ state: 'hidden' })
      await page.getByText('Keyboard', { exact: true }).filter({ visible: true }).first().waitFor()
      await page.getByRole('button', { name: 'Open drawer' }).click()
      const drawer = page.getByRole('dialog', { name: 'Equipment details' })
      await drawer.waitFor()
      await page.waitForFunction(() => {
        const drawer = document.querySelector('.el-drawer')
        if (!drawer) return false
        const box = drawer.getBoundingClientRect()
        return box.width > 0 && box.left >= -1 && box.right <= innerWidth + 1
      })
      assert.ok(await drawer.evaluate(node => !node.closest('main')))
      assert.deepEqual(await drawer.evaluate(node => {
        const css = getComputedStyle(node)
        return [css.backgroundImage.match(/(?:radial|linear)-gradient\(/g)?.length, css.backdropFilter]
      }), [7, 'none'])
      await page.screenshot({ animations: 'disabled', path: join(output, `${palette}-${label}-drawer.png`) })
      await page.keyboard.press('Escape')
      await drawer.waitFor({ state: 'hidden' })
      await page.waitForFunction(() => document.activeElement?.textContent === 'Open drawer')
      console.log(`${palette} ${label} | palette, V5, nested surface, native keyboard, Select, Drawer, Escape and focus restore pass`)
      await page.close()
    }
  }
  assert.equal(backgrounds.size, 3)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
