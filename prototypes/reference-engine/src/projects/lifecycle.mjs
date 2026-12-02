import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { validateOperationInput, validateOperationOutput } from '../contracts.mjs'
import { checkSnapshot, prepareDefinitionStore } from './definitions.mjs'

const lifecycleSchema = readFileSync(new URL('../../storage/001-projects.sql', import.meta.url), 'utf8')
const definitionsSchema = readFileSync(new URL('../../storage/definitions.sql', import.meta.url), 'utf8')
const readOperations = new Set(['workspace_get', 'workspace_list', 'project_get', 'project_list', 'definitions_get'])
const transitions = {
  workspace_archive: ['active', 'archived'],
  workspace_restore: ['archived', 'active'],
  workspace_delete: ['archived', 'deleted'],
  project_archive: ['active', 'archived'],
  project_delete: ['archived', 'deleted'],
}
const deleting = new Set(['workspace_delete', 'project_delete'])

export class ProjectServiceError extends Error {
  constructor(code, message, requestId) {
    super(message)
    this.name = 'ProjectServiceError'
    this.code = code
    this.retryable = false
    this.requestId = requestId
  }

  toJSON() {
    return { code: this.code, message: this.message, retryable: this.retryable, requestId: this.requestId }
  }
}

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']'
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).filter(key => value[key] !== undefined).sort()
      .map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}'
  }
  return JSON.stringify(value)
}

function digest(value) {
  return createHash('sha256').update(canonicalJson(value)).digest('hex')
}

function transact(db, write, execute) {
  db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
  try {
    const result = execute()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

/** @param {Record<string, import('node:sqlite').SQLOutputValue>} row */
function workspaceValue(row) {
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    name: String(row.name),
    status: String(row.status),
    revision: Number(row.revision),
  }
}

/** @param {Record<string, import('node:sqlite').SQLOutputValue>} row */
function projectValue(row) {
  return { ...workspaceValue(row), workspaceId: String(row.workspace_id) }
}

function authorizeWrite(record, fail) {
  if (record.status !== 'active') fail('conflict', 'Archived scope is read only')
}

/**
 * @typedef {{
 *   action: string,
 *   ownerId: string,
 *   workspaceId: string,
 *   projectId: string | undefined,
 *   target: {id: string, revision: number},
 *   requestDigest: string,
 *   confirmation: string
 * }} DeletionBinding
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{consumeConfirmation?: (db: import('node:sqlite').DatabaseSync, binding: DeletionBinding) => boolean}} [options]
 */
export function createProjectService(db, { consumeConfirmation } = {}) {
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000')
  transact(db, true, () => db.exec(lifecycleSchema + definitionsSchema))
  const definitions = prepareDefinitionStore(db)

  const workspace = db.prepare('SELECT * FROM e21_workspaces WHERE id = ? AND owner_id = ?')
  const workspaces = db.prepare(`
    SELECT * FROM e21_workspaces
    WHERE owner_id = ? AND status <> 'deleted' ORDER BY id
  `)
  const project = db.prepare(`
    SELECT p.*, w.owner_id, w.status AS workspace_status
    FROM e21_projects p JOIN e21_workspaces w ON w.id = p.workspace_id
    WHERE p.workspace_id = ? AND p.id = ? AND w.owner_id = ?
  `)
  const projects = db.prepare(`
    SELECT p.*, w.owner_id FROM e21_projects p JOIN e21_workspaces w ON w.id = p.workspace_id
    WHERE p.workspace_id = ? AND p.status <> 'deleted' AND (? IS NULL OR p.status = ?) ORDER BY p.id
  `)
  const insertWorkspace = db.prepare(`
    INSERT INTO e21_workspaces (id, owner_id, name, revision, status)
    VALUES (?, ?, ?, 1, 'active')
  `)
  const insertProject = db.prepare(`
    INSERT INTO e21_projects (workspace_id, id, name, revision, status)
    VALUES (?, ?, ?, 1, 'active')
  `)
  const updateWorkspace = db.prepare(`
    UPDATE e21_workspaces SET status = ?, revision = revision + 1 WHERE id = ? AND revision = ?
  `)
  const updateProject = db.prepare(`
    UPDATE e21_projects SET status = ?, revision = revision + 1
    WHERE workspace_id = ? AND id = ? AND revision = ?
  `)
  const insertCleanup = db.prepare('INSERT INTO e21_cleanup_intents VALUES (?, ?, ?)')
  const selectCleanup = db.prepare(`
    SELECT * FROM e21_cleanup_intents ORDER BY workspace_id, project_id
  `)
  const readReceipt = db.prepare(`
    SELECT request_digest, response FROM e21_operation_receipts
    WHERE owner_id = ? AND workspace_id = ? AND project_id = ? AND operation = ? AND idempotency_key = ?
  `)
  const saveReceipt = db.prepare('INSERT INTO e21_operation_receipts VALUES (?, ?, ?, ?, ?, ?, ?)')

  function requireWorkspace(ownerId, workspaceId, fail, includeDeleted = false) {
    const row = workspace.get(workspaceId, ownerId)
    if (!row || (!includeDeleted && row.status === 'deleted')) fail('not_found', 'Workspace not found')
    return workspaceValue(row)
  }

  function requireProject(ownerId, workspaceId, projectId, fail, includeDeleted = false) {
    const row = project.get(workspaceId, projectId, ownerId)
    if (!row || (!includeDeleted && row.status === 'deleted')) fail('not_found', 'Project not found')
    return projectValue(row)
  }

  function requireSelectedProject(context, fail, write = false) {
    const { ownerId, workspaceId, projectId } = context
    if (typeof workspaceId !== 'string' || !workspaceId || typeof projectId !== 'string' || !projectId) {
      fail('not_found', 'Selected project not found')
    }
    const row = project.get(workspaceId, projectId, ownerId)
    if (!row || row.workspace_status === 'deleted' || row.status === 'deleted') {
      fail('not_found', 'Selected project not found')
    }
    if (write && (row.workspace_status !== 'active' || row.status !== 'active')) {
      fail('conflict', 'Archived scope is read only')
    }
    return projectValue(row)
  }

  function confirmDeletion(operation, record, workspaceId, request, context, fail) {
    const { confirmation, ...args } = request
    const target = { id: record.id, revision: record.revision }
    const projectId = record.workspaceId === undefined ? undefined : record.id
    const binding = {
      action: operation, ownerId: context.ownerId, workspaceId, projectId, target,
      requestDigest: digest({ operation, args, ownerId: context.ownerId, workspaceId, projectId }),
      confirmation,
    }
    // The E25 port must consume the one-time handle using this same transaction.
    if (consumeConfirmation?.(db, binding) !== true) {
      fail('owner_confirmation_required', 'Deletion requires verified local Owner confirmation')
    }
  }

  function transition(operation, record, parent, input, context, fail) {
    const [from, to] = transitions[operation]
    const revision = input.expectedRevision
    if (record.revision !== revision || revision >= Number.MAX_SAFE_INTEGER) {
      fail('conflict', 'Lifecycle revision changed or cannot advance')
    }
    if (record.status !== from) fail('conflict', 'Invalid lifecycle transition')
    if (parent) authorizeWrite(parent, fail)
    if (to === 'deleted') confirmDeletion(operation, record, parent?.id ?? record.id, input, context, fail)

    const changed = parent
      ? updateProject.run(to, parent.id, record.id, revision)
      : updateWorkspace.run(to, record.id, revision)
    if (changed.changes !== 1) fail('conflict', 'Lifecycle revision changed')
    if (to === 'deleted') insertCleanup.run(parent?.id ?? record.id, parent ? record.id : '', revision + 1)
    return { ...record, status: to, revision: revision + 1 }
  }

  function runOperation(operation, input, context, fail) {
    const { ownerId } = context
    switch (operation) {
      case 'workspace_create': {
        const id = randomUUID()
        insertWorkspace.run(id, ownerId, input.name)
        return requireWorkspace(ownerId, id, fail)
      }
      case 'workspace_list':
        return { items: workspaces.all(ownerId).map(workspaceValue) }
      case 'workspace_get':
        return requireWorkspace(ownerId, input.id, fail, true)
      case 'workspace_archive':
      case 'workspace_restore':
      case 'workspace_delete':
        return transition(operation, requireWorkspace(ownerId, input.id, fail, true), null, input, context, fail)
      case 'project_create': {
        const parent = requireWorkspace(ownerId, input.workspaceId, fail)
        authorizeWrite(parent, fail)
        const id = randomUUID()
        insertProject.run(parent.id, id, input.name)
        return requireProject(ownerId, parent.id, id, fail)
      }
      case 'project_list': {
        const parent = requireWorkspace(ownerId, input.workspaceId, fail)
        const status = input.status ?? null
        return { items: projects.all(parent.id, status, status).map(projectValue) }
      }
      case 'project_get':
        requireWorkspace(ownerId, input.workspaceId, fail)
        return requireProject(ownerId, input.workspaceId, input.id, fail)
      case 'project_archive':
      case 'project_delete': {
        const parent = requireWorkspace(ownerId, input.workspaceId, fail)
        const record = requireProject(ownerId, parent.id, input.id, fail, true)
        return transition(operation, record, parent, input, context, fail)
      }
      case 'definitions_save':
      case 'definitions_get': {
        const scope = [context.workspaceId, context.projectId]
        if (operation === 'definitions_get') return definitions.get(scope, input, fail)
        requireSelectedProject(context, fail, true)
        return definitions.save(scope, input, fail)
      }
      default:
        fail('invalid_input', 'Unsupported Workspace or Project operation')
    }
  }

  function receiptScope(operation, context, input) {
    if (operation.startsWith('definitions_')) return [context.workspaceId, context.projectId]
    if (operation.startsWith('project_')) return [input.workspaceId, input.id ?? '']
    return [input.id ?? '', '']
  }

  function failure(context) {
    const requestId = typeof context?.requestId === 'string' && context.requestId ? context.requestId : randomUUID()
    return (code, message) => { throw new ProjectServiceError(code, message, requestId) }
  }

  function requireOwner(context, fail) {
    if (typeof context?.ownerId !== 'string' || !context.ownerId) {
      fail('unauthenticated', 'A trusted local Owner session is required')
    }
  }

  return {
    /**
     * The service is an application boundary. Supply Owner and selected-project
     * IDs from a trusted session, and expose management operations only to Owner UI.
     */
    execute(operation, input, context, options = {}) {
      const fail = failure(context)
      requireOwner(context, fail)
      const readOnly = readOperations.has(operation)
      if (!readOnly && !Object.hasOwn(transitions, operation) &&
          !['workspace_create', 'project_create', 'definitions_save'].includes(operation)) {
        fail('invalid_input', 'Unsupported Workspace or Project operation')
      }
      try {
        validateOperationInput(operation, input)
      } catch (error) {
        if (error.code === 'INVALID_PAYLOAD') fail('invalid_input', 'Request does not match the operation contract')
        throw error
      }

      const { idempotencyKey, productId } = options
      if (idempotencyKey !== undefined && (typeof idempotencyKey !== 'string' || !idempotencyKey)) {
        fail('invalid_input', 'Idempotency key must be a non-empty string')
      }
      if (operation === 'definitions_save') {
        if (productId !== undefined && productId !== input.snapshot.product.id) {
          fail('invalid_input', 'Product path does not match the definition snapshot')
        }
        checkSnapshot(input, message => fail('invalid_input', message))
      }

      return transact(db, !readOnly, () => {
        const partition = receiptScope(operation, context, input)
        const [workspaceId, projectId] = partition
        if (operation.startsWith('definitions_')) {
          requireSelectedProject(context, fail)
        } else if (!readOnly && operation.startsWith('project_') && !deleting.has(operation)) {
          requireWorkspace(context.ownerId, workspaceId, fail)
          if (projectId) requireProject(context.ownerId, workspaceId, projectId, fail)
        }

        const output = () => validateOperationOutput(operation, runOperation(operation, input, context, fail))
        if (readOnly || idempotencyKey === undefined) return output()

        const key = [context.ownerId, workspaceId, projectId, operation, idempotencyKey]
        const requestDigest = digest(input)
        const receipt = readReceipt.get(...key)
        if (receipt) {
          if (receipt.request_digest !== requestDigest) fail('conflict', 'Idempotency key already used with different input')
          return validateOperationOutput(operation, JSON.parse(String(receipt.response)))
        }
        const result = output()
        saveReceipt.run(...key, requestDigest, JSON.stringify(result))
        return result
      })
    },

    assertProjectAccess(context, { write = false } = {}) {
      const fail = failure(context)
      requireOwner(context, fail)
      return requireSelectedProject(context, fail, write)
    },

    // Trusted cleanup workers inspect the durable outbox; E26 owns dispatch.
    listCleanupIntents() {
      return selectCleanup.all().map(({ workspace_id, project_id, target_revision }) => ({
        workspaceId: String(workspace_id),
        ...(project_id ? { projectId: String(project_id) } : {}),
        targetRevision: Number(target_revision),
      }))
    },
  }
}
