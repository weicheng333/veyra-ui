import assert from 'node:assert/strict'

// Each case demonstrates what the component adds to its upstream Foundation.
export const componentBehaviors = new Map([
  ['text', {
    foundation: 'typography', category: 'components',
    async verify(sample) {
      const text = sample.locator('.el-text')
      assert.ok(await text.evaluate(node => node.scrollWidth > node.clientWidth))
      await sample.getByText('Truncate to one line', { exact: true }).click()
      assert.equal(await text.evaluate(node => getComputedStyle(node).whiteSpace), 'normal')
      assert.ok(await text.evaluate(node => node.scrollWidth <= node.clientWidth))
    },
  }],
  ['layout', {
    foundation: 'grid', category: 'layout',
    async verify(sample, spec) {
      const column = sample.locator('.el-col')
      const left = () => column.evaluate(node => node.getBoundingClientRect().left)
      const initial = await left()
      await sample.getByText('Offset by six columns', { exact: true }).click()
      assert.ok(await left() > initial)
      assert.doesNotMatch(await spec.innerText(), /--fg-grid-|--fg-container-max|820px/)
    },
  }],
  ['layout-container', {
    foundation: 'grid', category: 'layout',
    async verify(sample) {
      const container = sample.locator('.el-container')
      await container.locator('.el-header').waitFor({ state: 'visible' })
      await container.locator('.el-footer').waitFor({ state: 'visible' })
    },
  }],
  ['space', {
    foundation: 'spacing', category: 'layout',
    async verify(sample) {
      const direction = () => sample.locator('.el-space').evaluate(node => getComputedStyle(node).flexDirection)
      assert.equal(await direction(), 'row')
      await sample.getByText('Stack items vertically', { exact: true }).click()
      assert.equal(await direction(), 'column')
    },
  }],
  ['divider', {
    foundation: 'borders', category: 'layout',
    async verify(sample) {
      await sample.locator('.el-divider__text.is-left').getByText('Recent activity').waitFor({ state: 'visible' })
    },
  }],
])
