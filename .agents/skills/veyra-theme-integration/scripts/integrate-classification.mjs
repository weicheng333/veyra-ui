/**
 * VEYRUI Theme Integration Intake CLI
 *
 * Consumes a standardized package produced by the universal `ui-theme-classification` skill
 * (theme-profile.json, source-inventory.json, manifest.json, relationships.json) and outputs:
 *  1. Structural & provenance validation of the classification package
 *  2. Project capability discovery (shared-capabilities registry + Showcase deps)
 *  3. Behavioral equivalence matching (category, triggers, motionModel, params — never name alone)
 *  4. Composition conflict pre-check
 *  5. Draft VEYRUI theme-manifest.json & capabilities.config.json integration report
 *
 * Usage:
 *   node .agents/skills/veyra-theme-integration/scripts/integrate-classification.mjs <package-dir> [--json]
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  matchCapabilityCandidates,
} from '../../../../packages/shared-capabilities/src/registry-utils.mjs'
import {
  validateCapabilityComposition,
} from '../../../../packages/shared-capabilities/src/composition-check.mjs'

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url))
const CANONICAL_CATEGORIES = [
  'foundations',
  'materials',
  'interaction-motion',
  'components',
  'layouts-blocks',
  'page-templates',
]
const VALID_IMPL_STATUS = new Set(['STANDALONE', 'EMBEDDED', 'REFERENCE_ONLY', 'UNKNOWN'])
const VALID_EVIDENCE = new Set(['OBSERVED', 'CONFIRMED', 'INFERRED', 'UNKNOWN'])

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function inspectClassificationPackage(packageDir, { root = repoRoot } = {}) {
  const absDir = resolve(packageDir)
  const requiredFiles = ['theme-profile.json', 'source-inventory.json', 'manifest.json', 'relationships.json']
  const missingFiles = requiredFiles.filter(file => !existsSync(join(absDir, file)))
  if (missingFiles.length) {
    throw new Error(`Invalid ui-theme-classification package (${absDir}): missing ${missingFiles.join(', ')}`)
  }

  const profile = readJson(join(absDir, 'theme-profile.json'))
  const sources = readJson(join(absDir, 'source-inventory.json'))
  const manifest = readJson(join(absDir, 'manifest.json'))
  const relationships = readJson(join(absDir, 'relationships.json'))

  const registry = readJson(join(root, 'packages/shared-capabilities/registry.json'))
  const showcasePkg = readJson(join(root, 'apps/showcase/package.json'))

  const errors = []
  const warnings = []
  const seenIds = new Set()

  for (const asset of manifest.assets ?? []) {
    if (!asset.id) errors.push('Asset missing stable id')
    if (seenIds.has(asset.id)) errors.push(`Duplicate asset id: ${asset.id}`)
    seenIds.add(asset.id)
    if (!CANONICAL_CATEGORIES.includes(asset.category)) {
      errors.push(`${asset.id}: invalid category "${asset.category}"`)
    }
    if (!VALID_IMPL_STATUS.has(asset.implementationStatus)) {
      errors.push(`${asset.id}: invalid implementationStatus "${asset.implementationStatus}"`)
    }
    if (!VALID_EVIDENCE.has(asset.evidenceType)) {
      errors.push(`${asset.id}: invalid evidenceType "${asset.evidenceType}"`)
    }
    if (asset.implementationStatus === 'STANDALONE' && !(asset.implementationRefs?.length)) {
      warnings.push(`${asset.id}: marked STANDALONE without implementationRefs`)
    }
    if (asset.implementationStatus === 'REFERENCE_ONLY' || asset.implementationStatus === 'UNKNOWN') {
      warnings.push(`${asset.id}: implementationStatus=${asset.implementationStatus}; do not claim runnable implementation before engineering build`)
    }
  }

  for (const rel of relationships.relationships ?? relationships ?? []) {
    if (!seenIds.has(rel.fromAssetId) || !seenIds.has(rel.toAssetId)) {
      errors.push(`Relationship ${rel.id}: dangling endpoint (${rel.fromAssetId} -> ${rel.toAssetId})`)
    }
  }

  // Match shared capability candidates by behavior/parameters (never name alone)
  const capabilityDecisions = []
  const draftBindings = []
  for (const asset of manifest.assets ?? []) {
    const isCandidate = asset.reusePotential === 'CROSS_THEME_CANDIDATE' ||
      asset.reusePotential === 'IN_THEME_CANDIDATE' ||
      asset.category === 'interaction-motion'
    if (!isCandidate) continue

    const triggers = (asset.tags ?? [])
      .filter(tag => tag.endsWith('-driven'))
      .map(tag => tag.replace(/-driven$/, ''))
    const motionModel = asset.details?.motionModel ??
      (asset.tags?.includes('spring') ? 'spring' : asset.tags?.includes('loop') ? 'keyframe' : undefined)
    const parameterKeys = Object.keys(asset.details?.params ?? {})

    const matches = matchCapabilityCandidates(registry, {
      category: asset.category,
      subcategory: asset.subcategory,
      triggers,
      motionModel,
      parameterKeys,
    })

    const top = matches[0]
    const action = top?.recommendation ??
      (asset.reusePotential === 'CROSS_THEME_CANDIDATE' ? 'extract-new-shared-capability' : 'keep-theme-specific')

    capabilityDecisions.push({
      assetId: asset.id,
      assetName: asset.name,
      implementationStatus: asset.implementationStatus,
      reusePotential: asset.reusePotential,
      matchedCapabilities: matches,
      recommendedAction: action,
    })

    if (top && top.recommendation === 'reuse-with-config') {
      draftBindings.push({
        id: top.capabilityId,
        designSource: 'reconstructed',
        params: asset.details?.params ?? {},
        carriers: asset.candidateCarriers ?? [],
        sourceAssetId: asset.id,
      })
    }
  }

  // Run composition pre-check on matched capabilities if any
  const matchedCapIds = draftBindings.map(b => b.id)
  const compositionPrecheck = validateCapabilityComposition(
    registry,
    matchedCapIds.length
      ? [{ id: 'theme-candidate-surface', material: 'glass', capabilities: matchedCapIds }]
      : [],
  )

  const themeId = profile.id ?? 'unnamed-theme'
  const draftManifest = {
    schemaVersion: '2.0.0',
    taxonomyAuthority: 'ui-theme-classification',
    themeId,
    themeName: { zh: profile.name ?? themeId, en: profile.name ?? themeId },
    categories: CANONICAL_CATEGORIES,
    assets: (manifest.assets ?? []).map(asset => {
      const binding = draftBindings.find(item => item.sourceAssetId === asset.id)
      return {
        id: asset.id,
        anchorId: 'component-' + asset.id.split('.').at(-1),
        name: { zh: asset.name, en: asset.name },
        category: asset.category,
        subcategory: { zh: asset.subcategory, en: asset.subcategory },
        designSource: 'reconstructed',
        implementationSource: binding ? 'shared' : 'theme-specific',
        ...(binding ? { capabilityId: binding.id } : {}),
        purpose: { zh: asset.purpose ?? '', en: asset.purpose ?? '' },
        implementationRefs: asset.implementationRefs ?? [],
      }
    }),
    coverage: CANONICAL_CATEGORIES.map(category => {
      const found = (manifest.coverage ?? []).find(c => c.category === category)
      const present = (manifest.assets ?? []).some(a => a.category === category)
      return {
        category,
        status: found?.status === 'PRESENT' || found?.status === 'PARTIAL'
          ? found.status
          : present ? 'PRESENT' : 'NOT_PRESENT',
        rationale: found?.rationale ?? (present ? 'Imported from classification package.' : 'Not present in source classification scope.'),
      }
    }),
  }

  return {
    valid: errors.length === 0,
    themeId,
    sourceCount: (sources.sources ?? sources ?? []).length,
    assetCount: (manifest.assets ?? []).length,
    unresolvedCount: (manifest.unresolved ?? []).length,
    errors,
    warnings,
    projectCapabilities: {
      sharedCapabilitiesCount: registry.capabilities.length,
      showcaseDependencies: Object.keys(showcasePkg.dependencies ?? {}),
    },
    capabilityDecisions,
    compositionPrecheck,
    draftCapabilitiesConfig: {
      schemaVersion: '1.0.0',
      themeId,
      capabilities: draftBindings.map(({ sourceAssetId: _, ...rest }) => rest),
    },
    draftManifest,
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2]
  if (!target) {
    console.error('Usage: node .agents/skills/veyra-theme-integration/scripts/integrate-classification.mjs <classification-dir> [--json]')
    process.exit(1)
  }
  const report = inspectClassificationPackage(target)
  console.log(JSON.stringify(report, null, 2))
  if (!report.valid) process.exit(1)
}
