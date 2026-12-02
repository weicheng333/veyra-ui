import { writeSync } from 'node:fs'
import { StatementSync } from 'node:sqlite'
import { openSnapshotStore } from '../../src/snapshot-store.mjs'

const [filename, mode, payload = 'null'] = process.argv.slice(2)
const value = JSON.parse(payload)

if (mode === 'kill-during-batch') {
  const run = StatementSync.prototype.run
  StatementSync.prototype.run = function (...args) {
    const result = run.apply(this, args)
    if (args[0] === value[0].kind && args[1] === value[0].snapshot.id && args[2] === value[0].snapshot.revision) {
      writeSync(process.stdout.fd, 'inserted without commit\n')
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0)
    }
    return result
  }
}

const store = openSnapshotStore(filename)
if (mode === 'compete') {
  const result = await new Promise(resolve => process.once('message', resolve))
  if (result !== 'go') throw new Error('Unexpected signal to start write')
}
try {
  if (mode === 'read') {
    writeSync(process.stdout.fd, JSON.stringify(value.map(entry => store.listHistory(entry.kind, entry.id))))
  } else {
    writeSync(process.stdout.fd, JSON.stringify(store.appendBatch(value)))
  }
} catch (error) {
  if (error.code !== 'REVISION_CONFLICT') throw error
  writeSync(process.stdout.fd, error.code)
} finally {
  store.close()
}
