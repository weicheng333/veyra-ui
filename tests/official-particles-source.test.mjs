import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const source = readFileSync('docs/reference/vue-bits/Particles.vue', 'utf8')
const metadata = JSON.parse(readFileSync('docs/reference/vue-bits/Particles.source.json', 'utf8'))
test('Particle Field shaders exactly match the verified official Code source', () => {
  assert.equal(createHash('sha256').update(source).digest('hex'), metadata.sha256)
  const engine = readFileSync(metadata.runtime, 'utf8')
  for (const key of ['PARTICLE_VERTEX', 'PARTICLE_FRAGMENT', 'LINE_VERTEX', 'LINE_FRAGMENT']) {
    const regex = new RegExp('const ' + key + ' = (`[\\s\\S]*?`);')
    assert.equal(engine.match(regex)?.[1], source.match(regex)?.[1], key)
    assert.ok(source.match(regex), key)
  }
})
test('Homepage uses official Classic visuals instead of the former subdued preset', () => {
  const page = readFileSync('apps/showcase/src/components/LandingParticles.vue', 'utf8')
  for (const entry of ['particleCount: 200', 'particleBaseSize: 100', 'speed: 0.1', 'glow: 0.5', 'twinkle: 0.3', 'opacity: 1', 'intro: true', 'clickBurst: true']) assert.ok(page.includes(entry), entry)
  assert.doesNotMatch(page, /pixelRatio:|60 : 120|#c0b9ff/)
})
