import { writeSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { createProjectService } from '../../src/projects/lifecycle.mjs'

const [filename, mode, payload] = process.argv.slice(2)
const { operation, input, context, options } = JSON.parse(payload)
const db = new DatabaseSync(filename)
const service = createProjectService(db)
if (mode === 'interrupt-definitions') {
  db.function('pause_e21_writer', () => {
    writeSync(1, 'inserted before commit\n')
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0)
  })
  db.exec(`CREATE TEMP TRIGGER pause_e21 AFTER INSERT ON e21_definition_snapshots
    BEGIN SELECT pause_e21_writer(); END;`)
}
try {
  process.stdout.write(JSON.stringify(service.execute(operation, input, context, options)))
} catch (error) {
  if (error.code !== 'conflict') throw error
  process.stdout.write(JSON.stringify(error.toJSON()))
} finally {
  db.close()
}
