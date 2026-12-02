// Generate a self-contained browser comparison without loading either site's network assets.
// Usage: node scripts/verify-margin-motion.mjs /path/to/margin /tmp/margin-motion.html
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'esbuild'

const [reference, output] = process.argv.slice(2)
if (!reference || !output) throw new Error('Expected Margin directory and output HTML path')
const original = await readFile(resolve(reference, 'src/engine/lumen-engine.js'), 'utf8')
const local = await build({
  entryPoints: ['packages/theme-soft-relief/src/lumen-engine.mjs'],
  bundle: true, format: 'iife', globalName: 'SoftRelief', write: false,
})

function installClock() {
  let time = 1000
  let id = 0
  const frames = new Map()
  window.requestAnimationFrame = callback => { frames.set(++id, callback); return id }
  window.cancelAnimationFrame = id => frames.delete(id)
  window.step = count => {
    for (let n = 0; n < count; n++) {
      time += 16
      const batch = [...frames.values()]
      frames.clear()
      for (const callback of batch) callback(time)
    }
  }
}

async function compare(original, local) {
  const results = document.querySelector('pre')
  let count = 0
  async function replay(engine, theme, control) {
    const frame = document.createElement('iframe')
    const field = control === 'search'
    const html = field ? '<label class="input-search"><input type="search"></label>'
      : '<div class="billing-toggle"><button class="' + control + '">Option</button></div>'
    frame.srcdoc = '<html class="lk mg-scope" data-theme="' + theme + '"><style>button,label{position:relative;display:block;isolation:isolate;width:224px;height:40px;border:0;border-radius:11px}canvas{position:absolute;pointer-events:none}label{width:360px;border-radius:16px}input{margin-left:42px}</style>' + html
    const loaded = new Promise(resolve => { frame.onload = resolve })
    document.body.append(frame)
    await loaded
    try {
      const w = frame.contentWindow
      const d = w.document
      const script = d.createElement('script')
      script.textContent = '(' + installClock.toString() + ')();\n' + engine
      d.body.append(script)
      const host = d.querySelector(field ? 'label' : 'button')
      const states = []
      function sample(name, frames) {
        w.step(frames)
        const canvas = host.querySelector('canvas')
        states.push([name, canvas?.toDataURL() ?? null])
      }
      function send(type, x = 1, y = 1) {
        const rect = host.getBoundingClientRect()
        host.dispatchEvent(new w.PointerEvent(type, {
          bubbles: true, pointerType: 'mouse', clientX: rect.left + x, clientY: rect.top + y,
        }))
      }
      sample('initial', 2)
      send('pointerover')
      sample('enter', 1)
      sample('settled', 120)
      if (field) {
        const input = host.querySelector('input')
        input.focus()
        sample('focus', 90)
        input.value = 'search field'
        input.dispatchEvent(new w.Event('input', { bubbles: true }))
        sample('typing', 5)
        input.setSelectionRange(0, 0)
        input.dispatchEvent(new w.Event('select'))
        sample('left corner', 90)
        input.blur()
      } else {
        send('pointermove', 222, 39)
        sample('reverse', 4)
        send('pointerdown')
        sample('pressed', 3)
        send('pointerup')
        host.click()
        sample('click', 2)
      }
      send('pointerleave')
      sample('decay', 6)
      send('pointerover', 42, 4)
      send('pointermove', 42, 4)
      sample('re-entry', 3)
      send('pointerleave')
      sample('released', 170)
      if (states[0][1] || !states[2][1] || states.at(-1)[1]) throw new Error(control + ': canvas lifecycle')
      if (states[1][1] === states[2][1]) throw new Error(control + ': no visible evolution')
      return states
    } finally {
      frame.remove()
    }
  }
  for (const theme of ['light', 'dark']) {
    for (const control of ['filter', 'active', 'search']) {
      const a = await replay(original, theme, control)
      const b = await replay(local, theme, control)
      for (let i = 0; i < a.length; i++) {
        if (a[i][1] !== b[i][1]) throw new Error([theme, control, a[i][0]].join(' / '))
        count++
      }
      results.textContent += theme + ' / ' + control + ' passed\n'
    }
  }
  results.textContent += count + ' identical canvas checkpoints'
}

const script = [installClock.toString(), compare.toString(),
  'compare(' + JSON.stringify(original) + ',' + JSON.stringify(local.outputFiles[0].text +
    '\nSoftRelief.mountSoftReliefLumen(document.documentElement)') +
  ').catch(error => document.querySelector("pre").textContent += "FAILED: " + error.message)'].join('\n')
await writeFile(output, '<!doctype html><meta charset="utf-8"><title>Margin motion comparison</title><pre></pre><script>' +
  script.replaceAll('</script', '<\\/script') + '</script>')
