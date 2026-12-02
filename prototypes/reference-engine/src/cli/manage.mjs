import { randomUUID } from 'node:crypto'
import { validateOperationInput, validateOperationOutput } from '../contracts.mjs'
import { deletionRequest } from '../owner/confirm.mjs'
import { localOwnerId, proveLocalPresence } from '../owner/presence.mjs'
import { ProjectServiceError } from '../projects/lifecycle.mjs'

export { localOwnerId }

/** The CLI owns this manager and never passes it to an API or agent transport. */
export function createOwnerManager(_db, projects, confirmations, {
  provePresence = proveLocalPresence,
  resolveOwner = localOwnerId,
} = {}) {
  return {
    async execute(action, input, context, options = {}) {
      const requestId = context?.requestId || randomUUID()
      const fail = (code, message) => { throw new ProjectServiceError(code, message, requestId) }
      const ownerId = resolveOwner()
      if (!ownerId || context?.ownerId !== ownerId) fail('unauthenticated', 'Local Owner identity is unavailable')
      if (action !== 'workspace_delete' && action !== 'project_delete') {
        fail('invalid_input', 'Unsupported Owner management action')
      }
      if (!input || Object.hasOwn(input, 'confirmation')) fail('invalid_input', 'A caller cannot supply confirmation')
      try {
        validateOperationInput(action, { ...input, confirmation: 'internal validation placeholder' })
      } catch {
        fail('invalid_input', 'Invalid deletion request')
      }

      const idempotencyKey = options.idempotencyKey ?? randomUUID()
      if (typeof idempotencyKey !== 'string' || !idempotencyKey) fail('invalid_input', 'Invalid idempotency key')
      const request = structuredClone(input)
      const binding = deletionRequest(action, request, ownerId)
      const getReceipt = () => {
        const receipt = confirmations.readReceipt(binding, idempotencyKey)
        if (receipt === null) fail('conflict', 'Idempotency key already used with different input')
        return receipt === undefined ? undefined : validateOperationOutput(action, receipt)
      }
      const replay = getReceipt()
      if (replay) return replay
      const workspace = action === 'workspace_delete'
      const current = projects.execute(workspace ? 'workspace_get' : 'project_get', {
        id: request.id, ...(workspace ? {} : { workspaceId: request.workspaceId }),
      }, { ownerId, requestId })
      if (current.status !== 'archived' || current.revision !== request.expectedRevision) {
        fail('conflict', 'Target must be archived at the displayed revision')
      }
      const impact = workspace ? 'Delete this workspace and all of its projects' : 'Delete this project and its derived resources'
      if (await provePresence(Object.freeze({ action, name: current.name, id: current.id, revision: current.revision, impact })) !== true) {
        fail('owner_confirmation_required', 'A verified local Owner confirmation is required')
      }
      const concurrentReplay = getReceipt()
      if (concurrentReplay) return concurrentReplay
      try {
        return confirmations.withConfirmation(binding, request, idempotencyKey,
          prepared => projects.execute(action, prepared, { ownerId, requestId }, { idempotencyKey }))
      } catch (error) {
        if (error.code === 'conflict') {
          const committed = getReceipt()
          if (committed) return committed
        }
        throw error
      }
    },
  }
}
