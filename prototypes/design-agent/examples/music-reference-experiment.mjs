import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { openLocalEngine } from '../../reference-engine/src/api/local.mjs'
import { proveLocalPresence } from '../../reference-engine/src/owner/presence.mjs'
import { manifest } from '../../reference-engine/src/connectors/github/index.mjs'

const output = resolve(process.argv[2] ?? mkdtempSync(join(tmpdir(), 'veyrui-music-reference-')))
const localSources = join(output, 'sources.json')
const defaultSources = new URL('./music-reference-sources.json', import.meta.url)
let sourceText
try {
  sourceText = readFileSync(localSources, 'utf8')
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  sourceText = readFileSync(defaultSources, 'utf8')
}
const { sourceId, commit, sources, publication } = JSON.parse(sourceText)
const byUrl = new Map(sources.map(source => [source.url, source]))
const ref = ({id, revision}) => ({ id, revision })
const dir = mkdtempSync(join(tmpdir(), 'veyrui-music-blueprint-'))
const database = join(dir, 'engine.sqlite')
const basis = 'Public official documentation link. Screenshot file-level reuse rights not verified.'
const engine = openLocalEngine(database, {
  provePresence: proveLocalPresence,
  authorizeConnector: ({ source }) => source.id === sourceId,
  authorizeUse: ({ source, action }) => source.id === sourceId && action === 'link',
  resolveTarget: (_scope, input) => {
    const source = byUrl.get(input.url)
    return input.sourceId === sourceId && source
      ? { target: { sourceId, sourceRevision: commit, externalId: source.path } }
      : null
  },
  resolveEvidence: ({ source, locator, evidence }) =>
    source.id === sourceId && locator.sourceRevision === commit &&
    evidence.evidenceRef === publication && sources.some(item => item.path === locator.externalId)
      ? {actions: ['link'], basis, publicStatement: basis, attribution: 'Navidrome project'}
      : null,
})
try {
  const workspaceId = engine.execute('workspace_create', {name: 'Music UI reference experiment'}).id
  const scope = { workspaceId, projectId: engine.execute('project_create', {workspaceId, name: 'Music UI reference experiment'}).id }
  const run = (operation, input) => engine.execute(operation, input, scope)
  engine.registerSource(scope, {id: sourceId, channel: 'api', manifest})
  engine.setSourceStatus(scope, sourceId, 'enabled', 1)
  engine.grantSource(scope, sourceId, true, 0)
  const references = sources.map(source => run('reference_store', {
    sourceId, category: 'screen', url: source.url,
    rightsEvidence: {kind: 'provider_grant', evidenceRef: publication, declaredUses: ['link'], statement: basis},
  }))
  const [desktop, album, player] = references.map(ref)
  const topics = [
    { pageId: 'Player', role: 'Persistent player and seek controls', task: 'music player',
      items: [desktop, player], rationale: 'Use a persistent transport bar and keep the play action prominent on narrow screens.',
      narrow: 'Wrap the transport bar without hiding track identity or seek.' },
    { pageId: 'Playlist', role: 'Searchable playlist with aligned duration', task: 'music playlist',
      items: [album], rationale: 'Use quiet row separators and a stable trailing duration column.',
      narrow: 'Keep song and artist in one text block and preserve the duration column.' },
    { pageId: 'Queue', role: 'Ordered upcoming tracks', task: 'music queue',
      items: [desktop], rationale: 'Keep the queue directly reachable from the player and show which track plays next.',
      narrow: 'Jump from the transport bar to the queue below the player.' },
  ]
  const product = {id:'music-ui',revision:1,status:'reviewed',brief:'Browse, play and reorder tracks in a responsive web workspace',
    domain:'music',platforms:['web'],roles:['listener'],goals:topics.map(topic=>topic.role)}
  const feature = {id:'listen',revision:1,productId:product.id,status:'accepted',name:'Music library',userTask:product.brief,acceptance:[]}
  const pages = topics.map(({pageId,role,task}) => ({id:pageId,revision:1,productId:product.id,role,platform:'web',status:'reviewed',featureIds:[feature.id],tasks:[task]}))
  run('definitions_save',{expectedRevision:0,snapshot:{product,features:[feature],pages}})
  const selected = run('reference_pack',{product:ref(product),pages:topics.map(topic=>({
    pageId:topic.pageId,revision:1,queries:[topic.task],
    items:topic.items.map(item=>({item,applicability:topic.rationale})),analyses:[],
    gaps:['Engine search returned no usable results. Manual visual observations are documented outside Engine; link-only rights preclude byte extraction.'],
  }))})
  const pack = run('pack_get',ref(selected))
  const proposal = run('blueprint_generate',{
    product:ref(product),pack:ref(pack),
    pages:topics.map(topic=>({page:{id:topic.pageId,revision:1},regions:[{id:'primary',role:topic.role,order:0,evidence:topic.items}],
      breakpoints:[{condition:'Narrow viewport',change:topic.narrow,origin:'proposed'}]})),
    navigation:[{from:'Player',to:'Queue',trigger:'Open queue from persistent transport bar'},{from:'Playlist',to:'Player',trigger:'Select a song'}],
    decisions:topics.map(topic=>({pageId:topic.pageId,choice:topic.role,rationale:topic.rationale,evidence:topic.items,origin:'inference'})),
    openQuestions:[],
  })
  let blueprint = run('blueprint_validate',{blueprintRef:ref(proposal)})
  if (process.argv.includes('--approve')) {
    try { blueprint = await engine.manage('blueprint_approve',{blueprintRef:ref(blueprint)},{},scope) }
    catch(error) { console.error('Owner approval:', error.code ?? error.message) }
  }
  writeFileSync(join(output,'design-reference-pack.json'), JSON.stringify({pack,references},null,2)+'\n')
  writeFileSync(join(output,'layout-blueprint.json'), JSON.stringify(blueprint,null,2)+'\n')
  console.log({output, database, pack:ref(pack), packStatus:pack.status, blueprint:ref(blueprint), blueprintStatus:blueprint.status})
} finally {
  engine.close()
}
