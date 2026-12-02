import { DatabaseSync } from 'node:sqlite'
import { registryId, registrySha256, validateContract } from './contracts.mjs'

const storedKinds = new Set(['Workspace', 'Project'])
// proposal-2 changes only the composition rules contract. Stored Workspace,
// Project and Ref snapshots are compatible with the original E20 registry.
const compatibleDigests = new Set([
  registrySha256,
  '6ffb218ba20262ec208e57cecedf287f22afdca37f4551ef710157fe85f9f997',
])

export class StorageError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'StorageError'
    this.code = code
  }
}

function assertStoredKind(kind) {
  if (!storedKinds.has(kind)) {
    throw new StorageError('UNSUPPORTED_KIND', `Unsupported prototype snapshot type ${kind}`)
  }
}

function transaction(db, write) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = write()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function prepareDatabase(db) {
  db.exec('PRAGMA busy_timeout = 5000')
  transaction(db, () => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS contract_meta (
        singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
        registry_id TEXT NOT NULL,
        sha256 TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS snapshots (
        kind TEXT NOT NULL CHECK (kind IN ('Workspace', 'Project')),
        id TEXT NOT NULL,
        revision INTEGER NOT NULL CHECK (revision > 0),
        body TEXT NOT NULL CHECK (json_valid(body)),
        PRIMARY KEY (kind, id, revision)
      ) STRICT;
    `)
    db.prepare('INSERT OR IGNORE INTO contract_meta VALUES (1, ?, ?)').run(registryId, registrySha256)
    const meta = db.prepare('SELECT registry_id, sha256 FROM contract_meta WHERE singleton = 1').get()
    if (meta.registry_id !== registryId || !compatibleDigests.has(meta.sha256)) {
      throw new StorageError('UNSUPPORTED_REGISTRY', 'Database uses a different contract registry')
    }
  })
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL')
}

export function openSnapshotStore(filename) {
  const db = new DatabaseSync(filename)
  try {
    prepareDatabase(db)
    const head = db.prepare('SELECT max(revision) AS revision FROM snapshots WHERE kind = ? AND id = ?')
    const insert = db.prepare('INSERT INTO snapshots (kind, id, revision, body) VALUES (?, ?, ?, ?)')
    const select = db.prepare('SELECT body FROM snapshots WHERE kind = ? AND id = ? AND revision = ?')
    const history = db.prepare('SELECT body FROM snapshots WHERE kind = ? AND id = ? ORDER BY revision')

    return {
      appendBatch(entries) {
        if (!Array.isArray(entries) || entries.length === 0) {
          throw new StorageError('INVALID_BATCH', 'At least one snapshot is required')
        }
        const batch = Array.from(entries, ({ kind, snapshot, expectedRevision }) => {
          assertStoredKind(kind)
          const body = JSON.stringify(snapshot)
          const { id, revision } = validateContract(kind, body === undefined ? undefined : JSON.parse(body))
          if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0 ||
              !Number.isSafeInteger(revision) || revision !== expectedRevision + 1) {
            throw new StorageError('INVALID_REVISION', 'Snapshot revision must advance expected revision by one')
          }
          return { kind, id, revision, expectedRevision, body }
        })

        return transaction(db, () => batch.map(({ kind, id, revision, expectedRevision, body }) => {
          const current = head.get(kind, id).revision ?? 0
          if (current !== expectedRevision) {
            throw new StorageError('REVISION_CONFLICT', `${kind} ${id}: expected ${expectedRevision}, found ${current}`)
          }
          insert.run(kind, id, revision, body)
          return { id, revision }
        }))
      },
      get(kind, ref) {
        assertStoredKind(kind)
        const { id, revision } = validateContract('Ref', ref)
        const row = select.get(kind, id, revision)
        return row ? validateContract(kind, JSON.parse(String(row.body))) : null
      },
      listHistory(kind, id) {
        assertStoredKind(kind)
        validateContract('Ref', { id, revision: 1 })
        return history.all(kind, id).map(row => validateContract(kind, JSON.parse(String(row.body))))
      },
      close() {
        db.close()
      },
    }
  } catch (error) {
    db.close()
    throw error
  }
}
