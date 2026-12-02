const checkedAt = '2026-11-20T00:00:00Z'
const decision = {
  evidence: [{ kind: 'license', evidenceRef: 'license-01', declaredUses: ['link'], statement: 'Sample permission' }],
  verifiedBy: 'reviewer-01',
  checkedAt,
  rights: { actions: ['link'], basis: 'license', checkedAt },
}
const ref = { id: 'example-01', revision: 1 }
const workspace = { id: 'workspace-01', revision: 1, status: 'active', name: 'Workspace', ownerId: 'owner-01' }
const project = { ...workspace, id: 'project-01', name: 'Settings', workspaceId: workspace.id }
const sourceId = 'source-01'
const reference = {
  ...ref, sourceId, status: 'discovered', retrievedAt: checkedAt, category: 'settings', rights: decision.rights, decision,
}
const analysis = { ...ref, status: 'draft', item: ref, method: 'structure', findings: [], limitations: [] }
const group = { pageId: 'settings', revision: 1, queries: [], items: [], analyses: [], gaps: [] }
const pack = { ...ref, status: 'ready', product: ref, pages: [group], createdAt: checkedAt }
const layout = {
  product: ref, pack: ref, pages: [{ page: ref, regions: [], breakpoints: [] }],
  navigation: [], decisions: [], openQuestions: [],
}
const blueprint = { ...ref, ...layout, status: 'draft' }
const binding = { ...ref, status: 'current', projectId: project.id, blueprint: ref, selectedBy: 'reviewer-01' }
const asset = {
  ...ref, status: 'ready', projectId: project.id, kind: 'image', sourceId, mime: 'image/png',
  sizeBytes: 1, digest: 'digest-01', decision, createdAt: checkedAt,
}
const inline = { asset: ref, mime: asset.mime, digest: asset.digest, data: 'AA==', receipt: 'receipt-01' }
const theme = { theme: 'flat-glass', version: '0.3.0' }
const ruleVersion = '1'
const packageName = '@veyra-ui/theme-flat-glass'
const nodes = [{
  id: 'card-01', role: 'container', material: 'quiet', state: 'default', themeVersion: theme.version,
  adapter: 'native-css', mountContext: 'inline',
}]
const context = { nodes, ruleVersion, themeVersion: theme.version }
const specFields = { ...context, blueprintRef: ref, adapterVersion: '0.3.0', mappingGaps: [], implementationNotes: [] }
const spec = { ...ref, ...specFields, status: 'draft', createdAt: checkedAt }
const record = {
  ...ref, ...context, status: 'recorded', blueprintRef: ref, specRef: ref, valid: true, diagnostics: [],
  engineVersion: '0.1.0', executedAt: checkedAt, validatorVersion: '1',
}
const blueprintRef = { blueprintRef: ref }
const specRef = { specRef: ref }
const confirmation = { confirmation: 'confirmed' }
const revision = { expectedRevision: 1 }
const workspaceId = { workspaceId: workspace.id }
const workspaceLookup = { id: workspace.id }
const projectLookup = { ...workspaceId, id: project.id }
const product = { ...ref, status: 'draft', brief: 'Workspace settings', domain: 'productivity', platforms: ['web'], roles: ['owner'], goals: ['Configure'] }
const snapshot = { product, features: [], pages: [] }

export const operationExamples = {
  reference_search: [{ pageId: 'settings', task: 'configure', platform: 'web', requiredAction: 'link' }, { items: [{ ref, score: 0.7, reason: 'settings' }], gaps: [] }],
  reference_inspect: [{ id: ref.id, action: 'link' }, reference],
  reference_store: [{ sourceId, category: reference.category, rightsEvidence: decision.evidence[0], url: 'https://example.com' }, reference],
  reference_extract: [{ item: ref, mode: 'structure' }, analysis],
  reference_pack: [{ product: ref, pages: [group] }, pack],
  blueprint_generate: [layout, blueprint],
  theme_get: [theme, { themeVersion: theme.version, palettes: ['smoked', 'rose', 'polar-lavender'], platforms: [], ruleVersion, packageName, exports: [] }],
  component_get: [{ ...theme, id: 'card' }, { id: 'card', revision: 1, status: 'published', themeVersion: theme.version, specPath: 'components/specs/card.json', roles: [], materials: [], adapters: [], states: [] }],
  rules_get: [theme, { ruleVersion, rules: [] }],
  theme_package: [theme, { packageName, version: theme.version, cssPath: 'css/index.css', peers: [] }],
  composition_validate: [context, { valid: true, diagnostics: [], validatorVersion: '1' }],
  pack_page_update: [{ id: ref.id, ...revision, group }, pack],
  asset_import: [{ origin: { sourceId, externalId: 'provider-01' }, rightsEvidence: decision.evidence[0] }, asset],
  asset_inspect: [{ assetRef: asset.id }, asset],
  asset_get: [{ assetRef: asset.id, revision: 1, accepted: ['inline'] }, { ...inline, mode: 'inline' }],
  asset_redeem: [{ ticket: 'ticket-01' }, inline],
  blueprint_get: [ref, blueprint],
  blueprint_list: [{}, { versions: [ref], bindings: [binding] }],
  blueprint_validate: [blueprintRef, { ...blueprint, status: 'validated' }],
  blueprint_approve: [{ ...blueprintRef, ...confirmation }, { ...blueprint, status: 'approved' }],
  blueprint_set_current: [{ ...blueprintRef, expectedProjectRevision: 1, ...confirmation }, binding],
  blueprint_withdraw: [{ ...blueprintRef, expectedProjectRevision: 1, ...confirmation, reason: 'Replaced' }, { ...binding, status: 'withdrawn' }],
  workspace_create: [{ name: workspace.name }, workspace],
  project_create: [{ ...workspaceId, name: project.name }, project],
  project_get: [projectLookup, project],
  project_archive: [{ ...projectLookup, ...revision }, { ...project, status: 'archived' }],
  project_delete: [{ ...projectLookup, ...revision, ...confirmation }, { ...project, status: 'deleted' }],
  spec_save: [specFields, spec],
  validation_record: [specRef, { record, spec }],
  spec_export: [{ ...specRef, format: 'json' }, { ...specRef, mediaType: 'application/json', content: '{}' }],
  spec_get: [ref, spec],
  spec_list: [blueprintRef, { versions: [ref] }],
  workspace_get: [workspaceLookup, workspace],
  workspace_list: [{}, { items: [workspace] }],
  workspace_archive: [{ ...workspaceLookup, ...revision }, { ...workspace, status: 'archived' }],
  workspace_restore: [{ ...workspaceLookup, ...revision }, workspace],
  workspace_delete: [{ ...workspaceLookup, ...revision, ...confirmation }, { ...workspace, status: 'deleted' }],
  definitions_save: [{ expectedRevision: 0, snapshot }, snapshot],
  definitions_get: [{ productId: product.id }, snapshot],
  project_list: [workspaceId, { items: [project] }],
}

const predicate = { path: 'material', op: 'eq', value: 'quiet' }
const contextPredicate = { path: 'parent.material', op: 'eq', value: 'glass' }
const finding = { kind: 'region', value: 'list', origin: 'observed', locator: '#list', author: 'sample' }
const feature = { ...ref, status: 'proposed', productId: product.id, name: 'Configure', userTask: 'Change settings', acceptance: ['Save changes'] }
const page = { ...ref, status: 'draft', productId: product.id, featureIds: [feature.id], role: 'settings', platform: 'web', tasks: ['Change settings'] }

export const domainExamples = {
  Ref: ref,
  Rights: decision.rights,
  Finding: finding,
  PageLayout: layout.pages[0],
  Region: { id: 'settings-01', role: 'settings', order: 1, evidence: [ref] },
  Strategy: { condition: 'narrow screen', change: 'stack settings', origin: 'proposed' },
  Edge: { from: 'home', to: 'settings', trigger: 'open settings', state: 'active' },
  Decision: { pageId: group.pageId, choice: 'list', rationale: 'Scannable settings', evidence: [ref], origin: 'review' },
  CompositionRule: {
    ...ref, status: 'published', themeVersion: theme.version, when: { path: 'role', op: 'exists' },
    assert: predicate, severity: 'warning', reason: 'Prefer quiet surfaces', remedy: 'Use a quiet surface',
  },
  Predicate: predicate,
  ContextPredicate: contextPredicate,
  ContextCompositionRule: {
    ...ref, status: 'published', themeVersion: theme.version, when: contextPredicate,
    assert: predicate, severity: 'warning', reason: 'Glass carrier', remedy: 'Use a quiet surface',
  },
  CompositionNode: nodes[0],
  Diagnostic: { ruleId: 'surface', nodeId: nodes[0].id, severity: 'warning', reason: 'Sample', remedy: 'Use quiet surface' },
  Error: { code: 'invalid_input', message: 'Invalid input', retryable: false, requestId: 'request-01' },
  ReferenceItem: reference,
  ReferenceAnalysis: { ...analysis, findings: [finding] },
  LayoutBlueprint: blueprint,
  RightsEvidence: decision.evidence[0],
  RightsDecision: decision,
  PageReferenceGroup: group,
  DesignReferencePack: pack,
  Asset: asset,
  Delivery: { ...inline, mode: 'inline' },
  ProjectBlueprint: binding,
  Workspace: workspace,
  Project: project,
  DesignImplementationSpec: spec,
  ValidationRecord: record,
  ConnectorManifest: {
    provider: sourceId, supportedActions: ['search'], authentication: 'fixture', scopes: [],
    resourceTypes: ['reference'], rateLimits: { policy: 'fixture' }, supportedFormats: ['json'], rightsCapabilities: ['link'],
  },
  ProjectReference: { ...ref, status: 'active', projectId: project.id, item: ref, addedBy: 'reviewer-01' },
  ProductDefinition: product,
  FeatureDefinition: feature,
  PageDefinition: page,
  DefinitionSnapshot: { ...snapshot, features: [feature], pages: [page] },
}
