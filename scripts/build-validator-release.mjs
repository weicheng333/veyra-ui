import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { build as bundle } from 'esbuild'
import { registry } from './shared-contracts.mjs'
import { ruleFiles } from '../validator/fingerprint.mjs'

const root = new URL('../', import.meta.url)
const path = name => new URL(name, root)
const readJson = name => JSON.parse(readFileSync(path(name), 'utf8'))
const pkg = 'packages/theme-flat-glass/'
const components = pkg + 'components/'
const builder = name => fileURLToPath(path(`scripts/${name}.mjs`))
execFileSync(process.execPath, [builder('build-theme-metadata')])
execFileSync(process.execPath, [builder('build-composition-validator')])
const build = readJson('validator/build-info.json')
const assets = {
  build,
  sha256: build.sha256,
  metadata: readJson(components + 'metadata.json'),
  profile: readJson('validator/theme-profile.json'),
  ruleData: ruleFiles.map(file => readJson(components + file)),
}
const shared = fileURLToPath(path('scripts/shared-contracts.mjs'))
const assetModule = fileURLToPath(path('validator/assets.mjs'))
const artifact = await bundle({
  entryPoints: [fileURLToPath(path('validator/composition.mjs'))],
  absWorkingDir: fileURLToPath(root),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  minify: true,
  metafile: true,
  legalComments: 'inline',
  write: false,
  plugins: [{
    name: 'offline-validator-data',
    setup(plugin) {
      plugin.onLoad({ filter: /assets\.mjs$/ }, ({ path: input }) => {
        if (input !== assetModule) return
        return { contents: Object.entries(assets).map(([key, value]) =>
          `export const ${key} = ${JSON.stringify(value)};`).join('\n') }
      })
      plugin.onLoad({ filter: /shared-contracts\.mjs$/ }, ({ path: input }) => {
        if (input !== shared) return
        const source = readFileSync(path('scripts/shared-contracts.mjs'), 'utf8')
        const start = source.indexOf('const schemaUrl =')
        const end = source.indexOf('// The registry')
        if (start < 0 || end <= start) throw new Error('Cannot embed the approved registry')
        const contents = source.slice(0, start).replace("import { readFileSync } from 'node:fs'\n", '') +
          `export const registry = ${JSON.stringify(registry)};\n` + source.slice(end)
        return { contents }
      })
    },
  }],
})
const notices = new Map()
for (const input of Object.keys(artifact.metafile.inputs).filter(name => name.startsWith('node_modules/'))) {
  let directory = dirname(resolve(fileURLToPath(root), input))
  while (!existsSync(resolve(directory, 'package.json'))) directory = dirname(directory)
  const info = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8'))
  const name = `${info.name}@${info.version}`
  if (notices.has(name)) continue
  const licenses = readdirSync(directory).filter(file => /^(licen[cs]e|copying|notice)([.-].*)?$/i.test(file))
  if (licenses.length === 0) throw new Error(`Missing bundled dependency license: ${name}`)
  notices.set(name, licenses.map(file => readFileSync(resolve(directory, file), 'utf8').trim()).join('\n\n'))
}
const bytes = artifact.outputFiles[0].contents
mkdirSync(path(pkg + 'dist/'), { recursive: true })
writeFileSync(path(pkg + 'dist/composition-validator.mjs'), bytes)
writeFileSync(path(pkg + 'dist/validator-LICENSES.txt'), [...notices.entries()].sort().map(([name, license]) =>
  `${name}\n${license}`).join('\n\n') + '\n')
const manifest = { ...build, artifactSha256: createHash('sha256').update(bytes).digest('hex') }
writeFileSync(path(pkg + 'validator/release.json'), JSON.stringify(manifest, null, 2) + '\n')
