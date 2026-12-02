import { validateContract } from '../../contracts.mjs'

const uses = ['link', 'inspect', 'cache']
const scopes = ['ownerId', 'workspaceId', 'projectId']

function missing() {
  return Object.assign(new Error('Uploaded reference is unavailable in this project'), { code: 'not_found' })
}

export function createUploadConnector({ sourceId, listAssets, assertAssetUse, now = Date.now }) {
  const manifest = validateContract('ConnectorManifest', {
    provider: 'upload', supportedActions: ['search', 'inspect'], authentication: 'Trusted project upload catalog',
    scopes: ['current-project-only'], resourceTypes: ['asset-metadata'],
    rateLimits: { policy: 'Local metadata enumeration' }, supportedFormats: ['application/json'],
    rightsCapabilities: uses,
  })

  async function candidates(scope, action) {
    if (!uses.includes(action) || !scopes.every(key => typeof scope?.[key] === 'string' && scope[key])) return []
    const rows = await listAssets(scope, sourceId)
    const result = []
    for (const row of rows) {
      if (!scopes.every(key => row[key] === scope[key])) continue
      const asset = validateContract('Asset', row.asset)
      if (asset.projectId !== scope.projectId || asset.sourceId !== sourceId || asset.status !== 'ready') continue
      const policy = asset.decision.rights
      if (policy.expiresAt && Date.parse(policy.expiresAt) <= now()) continue
      const locator = { sourceId, assetRef: asset.id, assetRevision: asset.revision }
      if (!policy.actions.includes(action) || await assertAssetUse(scope, locator, action) !== true) continue
      const actions = []
      for (const use of uses) {
        if (policy.actions.includes(use) && (use === action || await assertAssetUse(scope, locator, use) === true)) actions.push(use)
      }
      result.push({
        locator, sourceId, title: row.title ?? 'Authorized project upload', description: row.description ?? '',
        platform: row.platform, version: String(asset.revision), actions,
        contentVersion: JSON.stringify(['upload', scope.workspaceId, scope.projectId, asset.id, asset.revision]),
        provenance: { assetRef: asset.id, assetRevision: asset.revision },
      })
    }
    return result
  }

  return {
    sourceId, manifest,
    async search(scope, query) {
      const items = await candidates(scope, query.requiredAction)
      return { items: items.filter(item => !item.platform || item.platform === query.platform), gaps: [] }
    },
    async inspect(scope, locator, action = 'inspect') {
      if (locator?.sourceId !== sourceId || !Number.isSafeInteger(locator.assetRevision) ||
          typeof locator.assetRef !== 'string' || 'path' in locator) throw missing()
      const item = (await candidates(scope, action)).find(({ locator: ref }) =>
        ref.assetRef === locator.assetRef && ref.assetRevision === locator.assetRevision)
      if (!item) throw missing()
      return item
    },
  }
}
