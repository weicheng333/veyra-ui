import { validateContract } from '../../contracts.mjs'

const identifier = /^[a-zA-Z0-9_-]+$/
const nodeId = /^(?:I)?\d+:\d+(?:;\d+:\d+)*$/
const maxResponseBytes = 8 * 1024 * 1024

class FigmaConnectorError extends Error {
  constructor(code, message, retryable = false, retryAfterMs = undefined) {
    super(message)
    this.code = code
    this.retryable = retryable
    this.retryAfterMs = retryAfterMs
  }
}

function scoped(grant, scope) {
  return ['ownerId', 'workspaceId', 'projectId'].every(key =>
    typeof scope?.[key] === 'string' && scope[key].length > 0 && scope[key] === grant?.[key])
}

function requested(scope, grants, now, sourceId) {
  return grants.filter(g => scoped(g, scope) && g.status === 'active' &&
    (g.sourceId === undefined || g.sourceId === sourceId) &&
    (g.version === undefined || (typeof g.version === 'string' && g.version.length > 0)) &&
    (g.expiresAt === undefined || Date.parse(g.expiresAt) > now) &&
    identifier.test(g.fileKey ?? '') && nodeId.test(g.nodeId ?? '') &&
    Array.isArray(g.actions))
}

async function boundedJson(response) {
  const reader = response.body?.getReader()
  if (!reader) throw new FigmaConnectorError('source_unavailable', 'Figma response has no body')
  try {
    const parts = []
    let size = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.length
      if (size > maxResponseBytes) throw new FigmaConnectorError('limit_exceeded', 'Figma metadata exceeds the response limit')
      parts.push(value)
    }
    return JSON.parse(Buffer.concat(parts).toString('utf8'))
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export function createFigmaConnector({
  sourceId, resolveGrants, resolveCredential, fetchImpl = globalThis.fetch, now = Date.now, timeoutMs = 8000,
}) {
  const manifest = validateContract('ConnectorManifest', {
    provider: 'figma', supportedActions: ['search', 'inspect'],
    authentication: 'Figma OAuth bearer token or scoped personal access token',
    scopes: ['file_content:read'], resourceTypes: ['design', 'node', 'component'],
    rateLimits: { policy: 'Retry-After; retry delegated to the job scheduler' },
    supportedFormats: ['application/json'], rightsCapabilities: ['link', 'inspect', 'cache'],
  })

  function grants(scope) {
    return requested(scope, resolveGrants(scope, sourceId), now(), sourceId)
  }

  async function request(scope, grant, version) {
    const credential = await resolveCredential(scope, sourceId)
    if (!credential?.token || !['oauth', 'pat'].includes(credential.kind)) {
      throw new FigmaConnectorError('unauthenticated', 'No authorized Figma credential is configured')
    }
    const url = new URL('https://api.figma.com/v1/files/' + grant.fileKey + '/nodes')
    url.searchParams.set('ids', grant.nodeId)
    url.searchParams.set('depth', '1')
    if (version) url.searchParams.set('version', version)
    const headers = credential.kind === 'oauth' ? { authorization: 'Bearer ' + credential.token } : { 'X-Figma-Token': credential.token }
    try {
      const response = await fetchImpl(url, { headers, redirect: 'error', signal: AbortSignal.timeout(timeoutMs) })
      if (!response.ok) await response.body?.cancel().catch(() => {})
      if (response.status === 401) throw new FigmaConnectorError('unauthenticated', 'Figma credential is invalid')
      if (response.status === 403) throw new FigmaConnectorError('forbidden', 'Figma access is denied or has expired')
      if (response.status === 404) throw new FigmaConnectorError('not_found', 'Figma file or version is unavailable')
      if (response.status === 429) {
        const header = response.headers.get('Retry-After')
        const seconds = Number(header)
        const delay = header && Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header ?? '') - now()
        throw new FigmaConnectorError('rate_limited', 'Figma rate limit reached', true,
          Number.isFinite(delay) ? Math.max(0, delay) : undefined)
      }
      if (!response.ok) throw new FigmaConnectorError('source_unavailable', 'Figma could not return metadata', response.status >= 500)
      const data = await boundedJson(response)
      const node = data.nodes?.[grant.nodeId]
      if (!node || node.document?.id !== grant.nodeId) throw new FigmaConnectorError('not_found', 'Authorized Figma node is unavailable')
      const pinnedVersion = data.version
      if (typeof pinnedVersion !== 'string' || !pinnedVersion ||
          (version && pinnedVersion !== version)) {
        throw new FigmaConnectorError('stale_resource', 'Figma node version could not be pinned')
      }
      return { version: pinnedVersion, node: node.document, component: node.components?.[grant.nodeId] }
    } catch (error) {
      if (error instanceof FigmaConnectorError) throw error
      throw new FigmaConnectorError('source_unavailable', 'Figma metadata request failed', true)
    }
  }

  async function candidate(scope, grant, action, version) {
    if (!grant.actions.includes(action) || !manifest.rightsCapabilities.includes(action)) {
      throw new FigmaConnectorError('forbidden', 'The Figma grant does not permit this use')
    }
    if (action !== 'link' && !grant.actions.includes('inspect')) {
      throw new FigmaConnectorError('forbidden', 'Figma metadata inspection is not authorized')
    }
    const details = action === 'link' && !grant.actions.includes('inspect')
      ? { version: grant.version, node: null }
      : await request(scope, grant, version ?? grant.version)
    if (!details.version || (version && details.version !== version)) {
      throw new FigmaConnectorError('stale_resource', 'Figma grant does not establish the requested version')
    }
    const current = grants(scope).find(g =>
      g.fileKey === grant.fileKey && g.nodeId === grant.nodeId && g.version === grant.version)
    if (!current || !current.actions.includes(action) ||
        (details.node && !current.actions.includes('inspect'))) {
      throw new FigmaConnectorError('revoked', 'Figma grant changed during lookup')
    }
    const locator = { sourceId, fileKey: grant.fileKey, nodeId: grant.nodeId, version: details.version }
    const url = new URL('https://www.figma.com/design/' + grant.fileKey)
    url.searchParams.set('node-id', grant.nodeId)
    const actions = manifest.rightsCapabilities.filter(a => current.actions.includes(a) &&
      (a !== 'cache' || current.actions.includes('inspect')))
    return {
      locator, sourceId, url: actions.includes('link') ? url.href : undefined, version: details.version,
      contentVersion: JSON.stringify(['figma', grant.fileKey, grant.nodeId, details.version]),
      title: details.node?.name ?? current.title ?? 'Authorized Figma node',
      description: details.component?.description ?? '',
      platform: current.platform,
      actions,
      provenance: { ...locator, type: details.node?.type, evidenceRef: current.evidenceRef },
    }
  }

  return {
    sourceId, manifest,
    authorizeCandidate(scope, item, action) {
      const ref = item.locator
      if (ref?.sourceId !== sourceId || !manifest.rightsCapabilities.includes(action)) return false
      return grants(scope).some(grant => grant.fileKey === ref.fileKey && grant.nodeId === ref.nodeId &&
        (!grant.version || grant.version === ref.version) && grant.actions.includes(action) &&
        (action === 'link' || grant.actions.includes('inspect')))
    },
    async search(scope, query) {
      const items = []
      const gaps = []
      const configured = grants(scope)
      if (configured.length > 30) gaps.push('Figma node-grant request limit reached')
      for (const grant of configured.slice(0, 30)) {
        if ((grant.platform && grant.platform !== query.platform) || !grant.actions.includes(query.requiredAction)) continue
        try {
          const item = await candidate(scope, grant, query.requiredAction)
          if (!item.platform || item.platform === query.platform) items.push(item)
        }
        catch (error) {
          if (error.code === 'rate_limited' || error.retryable) throw error
          gaps.push(error.message)
        }
      }
      return { items, gaps: [...new Set(gaps)] }
    },
    async inspect(scope, locator, action = 'inspect') {
      if (locator?.sourceId !== sourceId || typeof locator?.version !== 'string' || !locator.version.length) {
        throw new FigmaConnectorError('not_found', 'Figma node is outside this project grant')
      }
      const grant = grants(scope).find(g => g.fileKey === locator.fileKey && g.nodeId === locator.nodeId &&
        (!g.version || g.version === locator.version))
      if (!grant) {
        throw new FigmaConnectorError('not_found', 'Figma node is outside this project grant')
      }
      return candidate(scope, grant, action, locator.version)
    },
  }
}
