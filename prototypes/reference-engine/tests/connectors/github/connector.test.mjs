import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGitHubConnector } from '../../../src/connectors/github/index.mjs'
import { validateContract } from '../../../src/contracts.mjs'

const scope = { ownerId: 'owner', workspaceId: 'workspace', projectId: 'allowed' }
const commit = 'a'.repeat(40)
const blob = 'b'.repeat(40)
const repository = { private: false, full_name: 'owner/design', default_branch: 'main', description: 'Web player' }
const path = '/repos/owner/design'
const scripts = new Map([
  ['/search/repositories', { items: [repository, { private: true }] }],
  [path, repository],
  [path + '/commits/main', { sha: commit }],
  [path + '/commits/' + commit, { sha: commit }],
  [path + '/license', { license: { spdx_id: 'MIT' }, path: 'LICENSE' }],
  [path + '/git/trees/' + commit, { tree: [
    { path: 'player.vue', mode: '100644', sha: blob, type: 'blob' },
    { path: 'cover.png', mode: '100644', sha: blob, type: 'blob' },
    { path: 'link.html', mode: '120000', sha: blob, type: 'blob' },
  ] }],
])

function connector(options = {}) {
  return createGitHubConnector({
    authorize: (scope, action) => scope.projectId === 'allowed' && ['search', 'link', 'inspect'].includes(action),
    fetchImpl: async (value, init) => {
      const url = new URL(value)
      assert.equal(url.origin, 'https://api.github.com')
      assert.equal(init.redirect, 'error')
      if (!scripts.has(url.pathname)) throw new Error('Unexpected endpoint')
      return Response.json(scripts.get(url.pathname), {
        headers: url.pathname.startsWith('/search') ? { link: '<ignored>; rel="next"' } : {},
      })
    },
    ...options,
  })
}

test('discovers pinned public candidates, supports pagination, and treats file rights separately', async () => {
  const c = connector()
  validateContract('ConnectorManifest', c.manifest)
  const found = await c.search(scope, { task: 'player is:private', cursor: '3' })
  assert.equal(found.nextCursor, '4')
  assert.deepEqual(found.items.map(item => item.path).sort(), ['cover.png', 'player.vue'])
  const item = found.items.find(item => item.path === 'player.vue')
  assert.equal(item.sourceRevision, commit)
  assert.match(item.url, new RegExp(commit))
  assert.equal(item.platform, 'web')
  assert.equal(item.license.spdxId, 'MIT')
  assert.equal(item.license.material, 'code')
  assert.equal(found.items.find(item => item.path === 'cover.png').license.material, 'asset')
  assert.deepEqual(item.actions, ['link', 'inspect'])
  assert.deepEqual(await c.inspect(scope, item), item)
})

test('project authorization denies cross-project access without contacting GitHub', async () => {
  const c = connector()
  await assert.rejects(c.search({ ...scope, projectId: 'other' }, { task: 'player' }), { code: 'forbidden' })
  await assert.rejects(c.inspect(scope, { sourceId: 'figma', sourceRevision: commit, externalId: 'owner/design/player.vue' }), { code: 'invalid_input' })
})

test('respects retry-after, times out, and keeps credentials scoped to the official endpoint', async () => {
  let calls = 0
  const waits = []
  const c = connector({
    credential: value => value.projectId === 'allowed' ? 'example-read-only' : undefined,
    wait: async ms => { waits.push(ms) },
    fetchImpl: async (url, init) => {
      assert.equal(new URL(url).host, 'api.github.com')
      assert.equal(init.headers.authorization, 'Bearer example-read-only')
      return ++calls === 1 ? Response.json({}, { status: 429, headers: { 'retry-after': '1' } }) : Response.json({ items: [] })
    },
  })
  assert.deepEqual(await c.search(scope, { task: 'player' }), { items: [], gaps: [] })
  assert.deepEqual(waits, [1000])
  const unavailable = connector({ maxRetries: 0, fetchImpl: async () => { throw new DOMException('expired', 'TimeoutError') } })
  await assert.rejects(unavailable.search(scope, { task: 'player' }), { code: 'source_unavailable', retryable: true })
})

test('classifies 401, 403, 404 and secondary rate limits without retrying terminal failures', async () => {
  for (const [status, code, headers = {}] of [
    [401, 'unauthenticated'], [403, 'forbidden'], [404, 'not_found'],
    [403, 'rate_limited', { 'retry-after': '60' }],
  ]) {
    const c = connector({ fetchImpl: async () => Response.json({}, { status, headers }) })
    await assert.rejects(c.search(scope, { task: 'player' }), { code })
  }
})

test('a link-only grant can refresh a pinned locator and revocation denies subsequent lookups', async () => {
  let revoked = false
  const c = connector({
    authorize: (_, action) => !revoked && ['link', 'search'].includes(action),
  })
  const item = (await c.search(scope, { task: 'player' })).items[0]
  assert.deepEqual(item.actions, ['link'])
  assert.deepEqual(await c.revalidate(scope, item, 'link'), item)
  assert.equal(c.authorizeCandidate(scope, item, 'inspect'), false)
  assert.equal(c.authorizeCandidate(scope, item, 'cache'), false)
  revoked = true
  assert.equal(c.authorizeCandidate(scope, item, 'link'), false)
  await assert.rejects(c.revalidate(scope, item, 'link'), { code: 'forbidden' })
})
