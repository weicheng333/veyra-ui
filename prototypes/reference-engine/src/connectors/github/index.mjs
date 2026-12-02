const ownerPattern = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/
const repoPattern = /^[A-Za-z0-9_.-]+$/
const shaPattern = /^[a-f0-9]{40}$/
const candidateFile = /\.(?:css|scss|html?|vue|svelte|tsx|jsx|svg|png|jpe?g|webp|woff2?|ttf|fig|sketch)$/i
const codeFile = /\.(?:css|scss|html?|vue|svelte|tsx|jsx)$/i
const scopes = ['link', 'inspect']

function failure(code, message, retryable = false, retryAfterMs = 0) {
  return Object.assign(new Error(message), { code, retryable, retryAfterMs })
}

function repository(value) {
  const [owner, repo, extra] = typeof value === 'string' ? value.split('/') : []
  if (!ownerPattern.test(owner ?? '') || !repoPattern.test(repo ?? '') || repo === '.' || repo === '..' || extra !== undefined) {
    throw failure('invalid_input', 'Invalid GitHub repository')
  }
  return [owner, repo]
}

function filePath(path) {
  return typeof path === 'string' && path.length <= 1024 &&
    path.split('/').every(segment => segment && segment !== '.' && segment !== '..' && !/[\x00-\x1f\\]/.test(segment))
}

function terms(value) {
  const parts = Array.isArray(value) ? value.filter(word => typeof word === 'string').join(' ') : String(value ?? '')
  return (parts.match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 12).join(' ').slice(0, 150)
}

export const manifest = Object.freeze({
  provider: 'github',
  supportedActions: ['search', 'inspect'],
  authentication: 'anonymous-or-read-only-token',
  scopes: ['public repository metadata and contents metadata'],
  resourceTypes: ['public repository file metadata'],
  rateLimits: { policy: 'GitHub REST primary and secondary limits; retry-after and reset are respected' },
  supportedFormats: ['application/json'],
  rightsCapabilities: [...scopes],
})

/**
 * @param {{sourceId?: string, authorize: (scope: any, action: string, locator?: any) => boolean,
 * credential?: (scope: any) => string | undefined, fetchImpl?: typeof fetch, timeoutMs?: number,
 * maxRetries?: number, maxRetryWaitMs?: number, wait?: (ms: number) => Promise<unknown>}} options
 */
export function createGitHubConnector({
  sourceId = 'github', authorize, credential = () => undefined, fetchImpl = fetch, timeoutMs = 8000,
  maxRetries = 1, maxRetryWaitMs = 1500, wait = ms => new Promise(resolve => setTimeout(resolve, ms)),
}) {
  if (!sourceId || typeof authorize !== 'function') throw new TypeError('GitHub requires an authorized source')
  function requireGrant(scope, action, locator) {
    if (!scope?.ownerId || !scope.workspaceId || !scope.projectId || authorize(scope, action, locator) !== true) {
      throw failure('forbidden', 'GitHub source permission denied')
    }
  }

  async function request(scope, path, absent = false) {
    const token = credential(scope)
    const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28',
      ...(token ? { authorization: `Bearer ${token}` } : {}) }
    for (let attempt = 0; ; attempt++) {
      let issue
      try {
        const response = await fetchImpl('https://api.github.com' + path, {
          headers, redirect: 'error', signal: AbortSignal.timeout(timeoutMs),
        })
        if (response.ok) return { data: await response.json(), next: /rel="next"/.test(response.headers.get('link') ?? '') }
        if (response.status === 404 && absent) return { data: null, next: false }
        const retry = response.headers.get('retry-after')
        const reset = response.headers.get('x-ratelimit-reset')
        const limited = response.status === 429 || (response.status === 403 && (retry !== null ||
          response.headers.get('x-ratelimit-remaining') === '0' ||
          /secondary rate limit/i.test((await response.json().catch(() => null))?.message ?? '')))
        const delay = retry !== null
          ? (/^\d+$/.test(retry) ? Number(retry) * 1000 : Math.max(0, Date.parse(retry) - Date.now()))
          : reset !== null ? Math.max(0, Number(reset) * 1000 - Date.now()) : 1000
        if (limited) issue = failure('rate_limited', 'GitHub REST rate limit reached', true, Number.isFinite(delay) ? delay : 1000)
        else if (response.status === 401) issue = failure('unauthenticated', 'GitHub credential rejected')
        else if (response.status === 403) issue = failure('forbidden', 'GitHub resource forbidden')
        else if (response.status === 404) issue = failure('not_found', 'GitHub source unavailable')
        else issue = failure('source_unavailable', 'GitHub REST request failed', response.status >= 500, 250)
      } catch {
        issue = failure('source_unavailable', 'GitHub REST request failed or timed out', true, 250)
      }
      if (!issue.retryable || attempt >= maxRetries || issue.retryAfterMs > maxRetryWaitMs) throw issue
      await wait(issue.retryAfterMs)
    }
  }

  async function snapshot(scope, fullName, sha) {
    const [owner, repo] = repository(fullName)
    const base = `/repos/${owner}/${repo}`
    const { data: metadata } = await request(scope, base)
    if (metadata.private !== false || (metadata.visibility && metadata.visibility !== 'public') || metadata.disabled) {
      throw failure('forbidden', 'GitHub source is not a public repository')
    }
    const { data: revision } = await request(scope, `${base}/commits/${encodeURIComponent(sha ?? metadata.default_branch)}`)
    if (!shaPattern.test(revision.sha) || (sha && revision.sha !== sha)) throw failure('stale_resource', 'GitHub commit could not be verified')
    const { data: license } = await request(scope, `${base}/license?ref=${revision.sha}`, true)
    const { data: tree } = await request(scope, `${base}/git/trees/${revision.sha}?recursive=1`)
    if (!Array.isArray(tree.tree)) throw failure('source_unavailable', 'GitHub tree was not available')
    return { metadata, commit: revision.sha, entries: tree.tree, truncated: tree.truncated === true,
      license: {
        spdxId: license?.license?.spdx_id === 'NOASSERTION' ? null : license?.license?.spdx_id ?? null,
        path: filePath(license?.path) ? license.path : null,
      } }
  }

  function project(scope, snapshot, entry) {
    if (entry.type !== 'blob' || !/^100(?:644|755)$/.test(entry.mode) || !filePath(entry.path) ||
        !candidateFile.test(entry.path) || !shaPattern.test(entry.sha)) return null
    const name = snapshot.metadata.full_name
    repository(name)
    const externalId = `${name}/${entry.path}`
    const locator = { sourceId, externalId, sourceRevision: snapshot.commit }
    // This connector inspects metadata only. Repository license is evidence for
    // review, and never establishes per-file rights to code, images or fonts.
    const actions = scopes.filter(action => authorize(scope, action, locator) === true)
    if (!actions.length) return null
    return { ...locator, actions, path: entry.path, title: `${name} ${entry.path}`,
      ...(snapshot.metadata.description ? { description: snapshot.metadata.description } : {}),
      ...(/\.(?:html?|vue|svelte)$/i.test(entry.path) ? { platform: 'web' } : {}),
      contentVersion: `git-blob:${entry.sha}`,
      license: { ...snapshot.license, appliesTo: 'repository', material: codeFile.test(entry.path) ? 'code' : 'asset',
        fileAuthorization: 'unverified' },
      url: `https://github.com/${name}/blob/${snapshot.commit}/${entry.path.split('/').map(encodeURIComponent).join('/')}` }
  }

  async function resolveFile(scope, locator, action) {
    requireGrant(scope, action, locator)
    if (!scopes.includes(action) || locator?.sourceId !== sourceId || typeof locator.externalId !== 'string' ||
        !shaPattern.test(locator.sourceRevision ?? '')) throw failure('invalid_input', 'Invalid pinned GitHub locator')
    const [owner, repo, ...parts] = locator.externalId.split('/')
    const path = parts.join('/')
    if (!filePath(path)) throw failure('invalid_input', 'Invalid GitHub file path')
    const pinned = await snapshot(scope, `${owner}/${repo}`, locator.sourceRevision)
    const entry = pinned.entries.find(entry => entry.path === path)
    if (!entry) throw failure(pinned.truncated ? 'source_unavailable' : 'not_found', 'Pinned GitHub file is unavailable')
    const item = project(scope, pinned, entry)
    if (!item?.actions.includes(action)) throw failure('forbidden', 'GitHub file metadata access denied')
    return item
  }

  return {
    manifest,
    async search(scope, query) {
      requireGrant(scope, 'search')
      const keyword = terms(query.terms ?? query.task)
      if (!keyword) throw failure('invalid_input', 'GitHub requires a search term')
      const page = query.cursor === undefined ? 1 : Number(query.cursor)
      if (!Number.isInteger(page) || page < 1 || page > 20) throw failure('invalid_input', 'Invalid GitHub search page')
      const qs = new URLSearchParams({ q: `${keyword} is:public`, per_page: '3', page: String(page) })
      const { data, next } = await request(scope, '/search/repositories?' + qs.toString())
      const items = []
      const gaps = []
      if (data.incomplete_results) gaps.push('GitHub repository search returned incomplete results')
      for (const repo of (data.items ?? []).slice(0, 3)) {
        if (repo.private !== false) continue
        try {
          const pinned = await snapshot(scope, repo.full_name)
          const words = keyword.toLowerCase().split(' ')
          const relevance = entry => words.filter(word => String(entry.path).toLowerCase().includes(word)).length
          const matching = pinned.entries.filter(entry => entry.type === 'blob' && candidateFile.test(entry.path))
            .sort((left, right) => relevance(right) - relevance(left) || String(left.path).localeCompare(String(right.path)))
          for (const entry of matching.slice(0, 12)) {
            const item = project(scope, pinned, entry)
            if (item) items.push(item)
          }
          if (pinned.truncated) gaps.push('GitHub truncated a repository tree')
        } catch (error) {
          if (error.code === 'rate_limited') throw error
          gaps.push(`GitHub repository omitted (${error.code ?? 'source_unavailable'})`)
        }
      }
      requireGrant(scope, 'search')
      return { items, gaps, ...(next && page < 20 ? { nextCursor: String(page + 1) } : {}) }
    },
    inspect(scope, locator) {
      return resolveFile(scope, locator, 'inspect')
    },
    authorizeCandidate(scope, candidate, action) {
      return Boolean(scope?.ownerId && scope.workspaceId && scope.projectId && candidate?.sourceId === sourceId) &&
        scopes.includes(action) && authorize(scope, action, candidate) === true
    },
    revalidate(scope, locator, action) {
      return resolveFile(scope, locator, action)
    },
  }
}
