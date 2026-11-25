import { readFileSync } from 'node:fs'
import { transformSync } from 'esbuild'

const source = new URL('../../apps/showcase/src/data/flatGlassFoundations.ts', import.meta.url)
const { code } = transformSync(readFileSync(source, 'utf8'), { loader: 'ts', format: 'esm' })
export const { foundationModules, foundationTokens } = await import('data:text/javascript,' + encodeURIComponent(code))
