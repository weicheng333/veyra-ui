<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import CodeBlock from '../CodeBlock.vue'
import CapabilityPreviewStage from './CapabilityPreviewStage.vue'
import {
  INTERACTION_SUBCATEGORIES,
  getSubcategoryLabel,
} from '../../data/themeTaxonomy'
import {
  SHARED_CAPABILITIES,
  buildUsageCode,
  getDefaultParams,
  getThemeReferencesForCapability,
  type SharedCapabilityRecord,
} from '../../data/sharedCapabilities'

export interface ManifestAssetMeta {
  id: string
  anchorId?: string
  name?: { zh: string; en: string }
  designSource?: string
  purpose?: { zh: string; en: string }
}

const props = withDefaults(defineProps<{
  themeId: 'flat-glass' | 'liquid-glass'
  surfaceVariant: 'flat-glass' | 'liquid-glass'
  directCapabilityIds: readonly string[]
  excludedCapabilityIds?: readonly string[]
  presets: Record<string, Record<string, unknown>>
  packageName: string
  manifestAssets?: readonly ManifestAssetMeta[]
  leadZh?: string
  leadEn?: string
}>(), {
  excludedCapabilityIds: () => [],
  manifestAssets: () => [],
  leadZh: '',
  leadEn: '',
})

const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const copy = (cn: string, en: string) => (zh.value ? cn : en)

const DEFAULT_ANCHORS: Record<string, string> = {
  'interaction-motion.physics.magnetic': 'component-magnetic',
  'interaction-motion.physics.spring': 'component-spring',
  'interaction-motion.lighting.scan-light': 'component-scan',
  'interaction-motion.lighting.laser-glow': 'component-laser',
  'interaction-motion.lighting.pointer-glow': 'component-pointer-glow',
  'interaction-motion.behavior.pointer-track': 'component-pointer-track',
}

const manifestAssetMap = computed(() => {
  const map = new Map<string, ManifestAssetMeta>()
  for (const item of props.manifestAssets) {
    map.set(item.id, item)
  }
  return map
})

const directSet = computed(() => new Set(props.directCapabilityIds))

const referencedCapabilities = computed(() =>
  SHARED_CAPABILITIES.filter(cap => directSet.value.has(cap.id)),
)

const groupedSections = computed(() => {
  const bySub = new Map<string, SharedCapabilityRecord[]>()
  for (const cap of referencedCapabilities.value) {
    const list = bySub.get(cap.subcategoryId) ?? []
    list.push(cap)
    bySub.set(cap.subcategoryId, list)
  }
  return INTERACTION_SUBCATEGORIES
    .map(sub => ({
      subcategory: sub,
      items: bySub.get(sub.id) ?? [],
    }))
    .filter(group => group.items.length > 0)
})

function anchorIdFor(capId: string): string {
  return manifestAssetMap.value.get(capId)?.anchorId ?? DEFAULT_ANCHORS[capId] ?? `component-${capId.split('.').pop()}`
}

function titleFor(cap: SharedCapabilityRecord): string {
  const asset = manifestAssetMap.value.get(cap.id)
  if (asset?.name) return copy(asset.name.zh, asset.name.en)
  return copy(cap.name.zh, cap.name.en)
}

function purposeFor(cap: SharedCapabilityRecord): string {
  const asset = manifestAssetMap.value.get(cap.id)
  if (asset?.purpose) return copy(asset.purpose.zh, asset.purpose.en)
  return copy(cap.description.zh, cap.description.en)
}

function designSourceBadge(capId: string): { zh: string; en: string } {
  const source = manifestAssetMap.value.get(capId)?.designSource
  if (source === 'reconstructed') return { zh: '原始复现', en: 'Reconstructed' }
  if (source === 'adapted') return { zh: '规范适配', en: 'Adapted' }
  return { zh: '主题发散', en: 'Derived' }
}

function presetFor(cap: SharedCapabilityRecord): Record<string, unknown> {
  return {
    ...getDefaultParams(cap),
    ...(props.presets[cap.id] ?? {}),
  }
}

function formatParamValue(val: unknown, unit?: string): string {
  if (typeof val === 'boolean') return val ? 'true' : 'false'
  const text = String(val ?? '—')
  return unit ? `${text}${unit}` : text
}

function peerThemesFor(capId: string) {
  return getThemeReferencesForCapability(capId).filter(
    ref => ref.themeId !== props.themeId && ref.mode === 'direct',
  )
}
</script>

<template>
  <section class="theme-im-section" :class="`is-${surfaceVariant}`" aria-labelledby="interaction-title">
    <div class="theme-im-head">
      <div>
        <h2 id="interaction-title">{{ copy('交互与动效', 'Interaction & Motion') }}</h2>
        <p class="theme-im-lead">
          {{ copy(
            leadZh || '本主题引用的共享交互与动效能力按官方二级分类自动组织，使用本主题独立参数运行并在构建期按需内联；未引用的共享能力不会出现在此主题中。',
            leadEn || 'Referenced shared capabilities auto-grouped by official taxonomy subcategories with this theme’s isolated presets. Unreferenced capabilities are omitted and tree-shaken.'
          ) }}
        </p>
      </div>
      <div class="theme-im-summary">
        <span class="theme-im-pill">
          {{ copy(`已引用 ${referencedCapabilities.length} 项共享能力`, `${referencedCapabilities.length} referenced capabilities`) }}
        </span>
        <RouterLink class="theme-im-workbench-link" to="/interaction-motion">
          {{ copy('打开共享交互动效实验台 →', 'Open Interaction & Motion Workbench →') }}
        </RouterLink>
      </div>
    </div>

    <div
      v-for="group in groupedSections"
      :key="group.subcategory.id"
      class="theme-im-group"
      :data-im-subcategory="group.subcategory.id"
    >
      <h3 class="theme-im-group-title">
        {{ getSubcategoryLabel('interaction-motion', group.subcategory.id, locale) }}
        <span class="theme-im-group-count">{{ group.items.length }}</span>
      </h3>

      <MaterialShowcaseContainer
        v-for="cap in group.items"
        :id="anchorIdFor(cap.id)"
        :key="cap.id"
        class="component-anchor theme-im-card"
        :data-capability-id="cap.id"
      >
        <template #heading>
          <div class="theme-im-item-head">
            <h4>{{ titleFor(cap) }}</h4>
            <div class="theme-im-badges">
              <span class="fg-tag">{{ getSubcategoryLabel('interaction-motion', cap.subcategoryId, locale) }}</span>
              <span class="fg-tag">{{ copy(designSourceBadge(cap.id).zh, designSourceBadge(cap.id).en) }}</span>
              <span class="fg-tag">{{ copy('共享能力', 'Shared') }}</span>
            </div>
          </div>
        </template>

        <slot :name="`preview-${cap.id}`" :capability="cap" :preset="presetFor(cap)">
          <CapabilityPreviewStage
            :capability="cap"
            :params="presetFor(cap)"
            :surface-variant="surfaceVariant"
            compact
          />
        </slot>

        <p class="theme-im-purpose">{{ purposeFor(cap) }}</p>

        <template #spec>
          <dl class="theme-im-param-grid">
            <div>
              <dt>Capability ID</dt>
              <dd><code>{{ cap.id }}</code></dd>
            </div>
            <div v-for="(field, key) in cap.parameterContract" :key="key">
              <dt>{{ key }}</dt>
              <dd><code>{{ formatParamValue(presetFor(cap)[key], field.unit) }}</code></dd>
            </div>
            <div>
              <dt>{{ copy('适用载体', 'Carriers') }}</dt>
              <dd>{{ cap.applicableCarriers.join(' · ') }}</dd>
            </div>
            <div v-if="cap.dependencies.length">
              <dt>{{ copy('传递依赖', 'Transitive deps') }}</dt>
              <dd><code>{{ cap.dependencies.join(', ') }}</code></dd>
            </div>
            <div v-if="excludedCapabilityIds.length">
              <dt>{{ copy('已剔除未使用能力', 'Tree-shaken out') }}</dt>
              <dd><code>{{ excludedCapabilityIds.join(', ') }}</code></dd>
            </div>
          </dl>

          <p class="theme-im-fallback">
            <strong>{{ copy('降级策略：', 'Fallback: ') }}</strong>
            {{ cap.fallbackStrategy.reducedMotion }} · {{ cap.fallbackStrategy.touchDevice }}
          </p>

          <slot :name="`spec-extra-${cap.id}`" :capability="cap" :preset="presetFor(cap)" />
        </template>

        <template #code>
          <slot :name="`code-${cap.id}`" :capability="cap" :preset="presetFor(cap)">
            <CodeBlock :title="`${packageName} · Bundle API`" :code="buildUsageCode(cap, presetFor(cap), themeId)" />
          </slot>
        </template>

        <template #usage>
          <div class="theme-im-usage-links">
            <RouterLink :to="{ path: '/interaction-motion', query: { capability: cap.id } }">
              {{ copy('在共享实验台实时调参 →', 'Tune parameters in Shared Workbench →') }}
            </RouterLink>
            <RouterLink
              v-for="peer in peerThemesFor(cap.id)"
              :key="peer.themeId"
              :to="`${peer.route}#${anchorIdFor(cap.id)}`"
            >
              {{ copy(`对比 ${peer.name.zh} 预设`, `Compare with ${peer.name.en} preset`) }}
            </RouterLink>
            <slot :name="`usage-${cap.id}`" :capability="cap" :preset="presetFor(cap)" />
          </div>
        </template>
      </MaterialShowcaseContainer>
    </div>
  </section>
</template>

<style scoped>
.theme-im-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
}
.theme-im-head h2 {
  margin: 0;
}
.theme-im-lead {
  margin: 8px 0 0;
  max-width: 68ch;
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.theme-im-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.theme-im-pill {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  border: 1px solid var(--fg-divider, var(--lg-border-subtle, rgba(255, 255, 255, 0.14)));
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.theme-im-workbench-link {
  font-size: 13px;
  color: var(--fg-accent-primary, var(--lg-accent-primary, #f56a1c));
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.theme-im-group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 24px 0 8px;
  font-size: 15px;
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.theme-im-group-count {
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  background: var(--fg-surface-deep, rgba(255, 255, 255, 0.06));
  color: var(--fg-text-primary, var(--lg-text-primary, #e7e7e9));
}
.theme-im-card {
  padding: 20px 0;
  border-block-start: 1px solid var(--fg-divider, var(--lg-border-subtle, rgba(255, 255, 255, 0.1)));
}
.theme-im-item-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.theme-im-item-head h4 {
  margin: 0;
}
.theme-im-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.theme-im-purpose {
  margin: 12px 0 0;
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.theme-im-param-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 8px 16px;
  margin: 0 0 12px;
}
.theme-im-param-grid dt {
  font-size: 11px;
  color: var(--fg-text-muted, var(--lg-text-secondary, #888));
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.theme-im-param-grid dd {
  margin: 2px 0 0;
  color: var(--fg-text-primary, var(--lg-text-primary, #e7e7e9));
  overflow-wrap: anywhere;
}
.theme-im-fallback {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.theme-im-usage-links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 13px;
}
.theme-im-usage-links a {
  color: var(--fg-accent-primary, var(--lg-accent-primary, #f56a1c));
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
</style>
