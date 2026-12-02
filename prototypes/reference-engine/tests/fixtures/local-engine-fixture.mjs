import { openLocalEngine } from '../../src/api/local.mjs'

export const ownerId = 'fixture-owner'
export const target = { sourceId:'local-fixture', externalId:'example', sourceRevision:'r1' }
export const source = {
  id: target.sourceId, channel:'api', manifest: {
    provider:'fixture', supportedActions:['inspect'], authentication:'fixture', scopes:[],
    resourceTypes:['design'], rateLimits:{policy:'unknown'}, supportedFormats:[], rightsCapabilities:['link','inspect','cache'],
  },
}

export function open(filename, extra = {}) {
  return openLocalEngine(filename, {
    ownerId, resolveOwner: () => ownerId, provePresence: async () => true,
    authorizeConnector: () => true, authorizeUse: () => true,
    resolveEvidence: () => ({ actions:['link','inspect','cache'], basis:'synthetic signed grant' }),
    resolveTarget: () => ({ target }), ...extra,
  })
}

if (process.argv[2] === 'delete') {
  const engine = open(process.argv[3])
  await engine.manage('workspace_delete', {id:process.argv[4],expectedRevision:2}, {idempotencyKey:'workspace-delete'})
  process.kill(process.pid,'SIGKILL')
}
