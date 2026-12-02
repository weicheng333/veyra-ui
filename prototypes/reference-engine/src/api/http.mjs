import { timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { ProjectServiceError } from '../projects/lifecycle.mjs'
import { businessError } from './local.mjs'

/** @type {[string, RegExp, string][]} */
const routes = [
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/implementation-specs$/, 'spec_save'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/implementation-specs\/export$/, 'spec_export'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/implementation-specs\/(?<id>[^/]+)\/versions\/(?<revision>\d+)$/, 'spec_get'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/validation-records$/, 'validation_record'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/blueprints$/, 'blueprint_generate'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/blueprints$/, 'blueprint_list'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/blueprints\/(?<id>[^/]+)\/versions\/(?<revision>\d+)$/, 'blueprint_get'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/blueprints\/validate$/, 'blueprint_validate'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/packs$/, 'reference_pack'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/packs\/(?<id>[^/]+)$/, 'pack_get'],
  ['PATCH', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/packs\/(?<id>[^/]+)\/pages$/, 'pack_page_update'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/layout-extractions$/, 'reference_extract'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/assets$/, 'asset_import'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/assets\/(?<assetRef>[^/]+)$/, 'asset_inspect'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/assets\/(?<assetRef>[^/]+)\/deliveries$/, 'asset_get'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/asset-deliveries\/(?<ticket>[^/]+)\/redeem$/, 'asset_redeem'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/search$/, 'reference_search'],
  ['POST', /^\/v1\/workspaces$/, 'workspace_create'],
  ['GET', /^\/v1\/workspaces$/, 'workspace_list'],
  ['GET', /^\/v1\/workspaces\/(?<id>[^/]+)$/, 'workspace_get'],
  ['POST', /^\/v1\/workspaces\/(?<id>[^/]+)\/archive$/, 'workspace_archive'],
  ['POST', /^\/v1\/workspaces\/(?<id>[^/]+)\/restore$/, 'workspace_restore'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects$/, 'project_create'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects$/, 'project_list'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<id>[^/]+)$/, 'project_get'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<id>[^/]+)\/archive$/, 'project_archive'],
  ['PUT', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/products\/(?<productId>[^/]+)\/definitions$/, 'definitions_save'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/products\/(?<productId>[^/]+)\/definitions$/, 'definitions_get'],
  ['POST', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/references$/, 'reference_store'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/references\/(?<id>[^/]+)$/, 'reference_inspect'],
  ['GET', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/jobs\/(?<jobId>[^/]+)$/, 'job_get'],
  ['DELETE', /^\/v1\/workspaces\/(?<workspaceId>[^/]+)\/projects\/(?<projectId>[^/]+)\/jobs\/(?<jobId>[^/]+)$/, 'job_cancel'],
]

const statuses = { invalid_input: 400, unauthenticated: 401, forbidden: 403, revoked: 403,
  not_found: 404, conflict: 409, stale_resource: 409, asset_unavailable:410, limit_exceeded: 413,
  unsupported_format:415, delivery_unsupported:422, validation_failed:422, rate_limited: 429, source_unavailable: 503 }

export function createLoopbackServer(engine, token) {
  if (typeof token !== 'string' || token.length < 32) throw new TypeError('Use a private local bearer token with at least 32 characters')
  const expected = Buffer.from('Bearer ' + token)
  const server = createServer(async (request, response) => {
    const send = (status, data) => {
      response.writeHead(status, {'content-type':'application/json','cache-control':'no-store'})
      response.end(JSON.stringify(data))
    }
    const fail = (code, message) => { throw new ProjectServiceError(code, message, crypto.randomUUID()) }
    try {
      if (request.socket.remoteAddress !== '127.0.0.1') fail('forbidden', 'Loopback client required')
      const supplied = Buffer.from(request.headers.authorization ?? '')
      if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) fail('unauthenticated', 'Invalid local authorization')
      const url = new URL(request.url, 'http://127.0.0.1')
      const route = routes.find(([method, path]) => method === request.method && path.test(url.pathname))
      if (!route) fail('not_found', 'Local route unavailable')
      const [, path, operation] = route
      const data = Object.fromEntries(Object.entries(path.exec(url.pathname).groups ?? {}).map(([key,value]) => [key, decodeURIComponent(value)]))
      const scope = { workspaceId: data.workspaceId, projectId: data.projectId }
      const options = { idempotencyKey: request.headers['idempotency-key'], productId: data.productId }
      /** @type {Record<string, string | number>} */
      const query = Object.fromEntries(url.searchParams)
      if (typeof query.revision === 'string' && /^\d+$/.test(query.revision)) query.revision = Number(query.revision)
      const chunks = []
      let received = 0
      const maxBody = operation === 'asset_import' ? 6 * 1024 * 1024 : 1024 * 1024
      for await (const chunk of request) {
        received += chunk.length
        if (received > maxBody) fail('limit_exceeded', 'Local request is too large')
        chunks.push(chunk)
      }
      const body = received ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}
      if (!body || typeof body !== 'object' || Array.isArray(body)) fail('invalid_input', 'Expected an object')
      delete data.projectId
      if (operation === 'definitions_save' || operation === 'definitions_get' || operation.startsWith('reference_') ||
          operation.startsWith('job_') || operation.startsWith('asset_') || operation.startsWith('pack_') ||
          operation.startsWith('blueprint_') || operation.startsWith('spec_') || operation==='validation_record') delete data.workspaceId
      if (operation === 'definitions_save') delete data.productId
      const input = { ...body, ...query, ...data }
      if (operation === 'blueprint_get' || operation === 'spec_get') input.revision = Number(data.revision)
      send(200, await engine.execute(operation, input, scope, options))
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof URIError) return send(400, businessError({
        code:'invalid_input', message:'Malformed local request',
      }))
      try {
        const result = businessError(error)
        send(statuses[result.code] ?? 400, result)
      } catch {
        send(500, businessError({code:'validation_failed', message:'Internal local operation failed'}))
      }
    }
  })
  return { server, listen: (port = 0) => server.listen(port, '127.0.0.1') }
}
