import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { definitionNames, operationNames } from '../src/contracts.mjs'
import { openLocalEngine } from '../src/api/local.mjs'
import { openSnapshotStore } from '../src/snapshot-store.mjs'
import '../src/api/http.mjs'
import '../src/cli/main.mjs'

openSnapshotStore(':memory:').close()
const directory = mkdtempSync(join(tmpdir(), 'veyra-build-'))
try {
  openLocalEngine(join(directory, 'engine.sqlite'), { ownerId: 'build-only' }).close()
} finally {
  rmSync(directory, { recursive: true, force: true })
}
console.log(`Compiled ${definitionNames.length} contracts for ${operationNames.length} operations and initialized local Engine schemas`)
