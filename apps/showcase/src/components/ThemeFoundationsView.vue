<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Bell, CollectionTag, Compass, Filter, Grid, Search, Setting, Star } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import AssetRelationshipsList from './AssetRelationshipsList.vue'
import type { ThemeManifest } from '../data/themeTaxonomy'

export interface FoundationSwatch {
  token: string
  bg: string
  fg?: string
  value: string
}

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  search?: string
  surfaceVariant?: 'flat-glass' | 'soft-relief'
  leadZh?: string
  leadEn?: string
  swatches: FoundationSwatch[]
  fontDisplay?: string
  fontBody?: string
  fontMono?: string
  spacingSteps?: number[]
  sizingTiers?: Array<{ label: string; height: number; role: string }>
  breakpoints?: Array<{ label: string; px: string; cols: string }>
}>(), {
  search: '',
  surfaceVariant: 'soft-relief',
  leadZh: '基于主题 Token 自动渲染全部基础规范视觉标尺与运行态对照。',
  leadEn: 'Live visual rulers and runtime specimens driven directly by theme tokens.',
  fontDisplay: 'Inter / PingFang SC',
  fontBody: 'Inter / PingFang SC',
  fontMono: 'ui-monospace / Menlo',
  spacingSteps: () => [4, 8, 12, 16, 20, 24, 32],
  sizingTiers: () => [
    { label: 'Compact', height: 36, role: 'Toolbar / Switch' },
    { label: 'Standard', height: 40, role: 'Button / Filter / Nav' },
    { label: 'Large', height: 48, role: 'Search / Hero CTA' },
  ],
  breakpoints: () => [
    { label: 'Desktop XL', px: '≥ 1200px', cols: '4 cols · 1440px max' },
    { label: 'Desktop', px: '1024–1199px', cols: '4 cols · 40px gutter' },
    { label: 'Tablet', px: '768–1023px', cols: '2 cols · Drawer nav' },
    { label: 'Mobile', px: '≤ 767px', cols: '2 / 1 cols · 20px pad' },
  ],
})

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
const iconSet = [Search, Filter, Compass, Grid, Star, CollectionTag, Bell, Setting]
</script>

<template>
  <ThemeTaxonomySection
    :manifest="manifest"
    category="foundations"
    :search="search"
    :surface-variant="surfaceVariant"
    :lead-zh="leadZh"
    :lead-en="leadEn"
  >
    <template #asset="{ asset, relations }">
      <MaterialShowcaseContainer :id="asset.anchorId" data-lk-off class="component-anchor tf-item" :data-asset-id="asset.id">
        <template #heading>
          <div class="tf-head">
            <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
            <AssetMetaBadges :asset="asset" />
          </div>
        </template>

        <!-- 1. Color Swatches -->
        <div v-if="asset.subcategoryId === 'color'" class="tf-swatches">
          <div
            v-for="sw in swatches"
            :key="sw.token"
            class="tf-swatch"
            :style="{ background: sw.bg, color: sw.fg || 'inherit' }"
          >
            <strong>{{ sw.token }}</strong>
            <span>{{ sw.value }}</span>
          </div>
        </div>

        <!-- 2. Typography Specimens -->
        <div v-else-if="asset.subcategoryId === 'typography'" class="tf-type-list">
          <div class="tf-type-row mg-soft-raised">
            <span class="tf-type-meta">Display · 28px / 650</span>
            <strong style="font-size: 26px; font-weight: 650; letter-spacing: -0.01em">{{ copy('瓷感浮雕与物理光感设计语言', 'Tactile Relief & Physical Rim Language') }}</strong>
          </div>
          <div class="tf-type-row mg-soft-raised">
            <span class="tf-type-meta">Body · 15px / 400</span>
            <span style="font-size: 15px; line-height: 1.65">{{ copy('清晰易读的中英混排正文字阶，适配长时间浏览与密集后台录入。', 'Balanced bilingual body copy optimized for sustained reading and dense forms.') }}</span>
          </div>
          <div class="tf-type-row mg-recessed">
            <span class="tf-type-meta">Mono · 13px · {{ props.fontMono }}</span>
            <code class="tf-mono-sample">--p: 0..1 · color-mix(in srgb, #0c0d11 var(--mq), #e3e0db)</code>
          </div>
        </div>

        <!-- 3. Linear Icon Language -->
        <div v-else-if="asset.subcategoryId === 'icon'" class="tf-icon-grid">
          <div v-for="(IconComp, idx) in iconSet" :key="idx" class="tf-icon-cell mg-soft-raised">
            <VIcon :size="20"><component :is="IconComp" /></VIcon>
            <small>20px</small>
          </div>
        </div>

        <!-- 4. Spacing Scale Ruler -->
        <div v-else-if="asset.subcategoryId === 'spacing'" class="tf-ruler-list">
          <div v-for="px in spacingSteps" :key="px" class="tf-ruler-row">
            <code>{{ px }}px</code>
            <span class="tf-ruler-bar" :style="{ width: `${px * 5}px` }" />
          </div>
        </div>

        <!-- 5. Interactive Control Sizing -->
        <div v-else-if="asset.subcategoryId === 'sizing'" class="tf-sizing-row">
          <div v-for="tier in sizingTiers" :key="tier.label" class="tf-size-chip">
            <div class="tf-size-box mg-soft-raised" :style="{ height: `${tier.height}px` }">
              <strong>{{ tier.height }}px</strong>
            </div>
            <span>{{ tier.label }}</span>
            <small>{{ tier.role }}</small>
          </div>
        </div>

        <!-- 6. Border & Focus Outline -->
        <div v-else-if="asset.subcategoryId === 'border'" class="tf-border-grid">
          <div class="tf-border-card tf-border-subtle"><strong>Subtle Hairline</strong><span>--line</span></div>
          <div class="tf-border-card tf-border-strong"><strong>Strong Line</strong><span>--strong-line</span></div>
          <div class="tf-border-card tf-border-focus" tabindex="0"><strong>2px Focus Rim</strong><span>--lk-edge</span></div>
        </div>

        <!-- 7. Container & Responsive Breakpoints -->
        <div v-else-if="asset.subcategoryId === 'spatial-responsive'" class="tf-bp-grid">
          <div v-for="bp in breakpoints" :key="bp.label" class="tf-bp-card mg-soft-raised">
            <strong>{{ bp.label }}</strong>
            <code>{{ bp.px }}</code>
            <small>{{ bp.cols }}</small>
          </div>
        </div>

        <p class="tf-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
        <template #spec><AssetRelationshipsList :relations="relations" /></template>
      </MaterialShowcaseContainer>
    </template>
  </ThemeTaxonomySection>
</template>

<style scoped>
.tf-item { padding: 20px 0; border-block-start: 1px solid var(--line, rgba(128, 128, 128, 0.16)); }
.tf-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.tf-head h4 { margin: 0; font-size: 16px; color: var(--fg); }
.tf-desc { margin: 14px 0 0; color: var(--muted); font-size: 14px; line-height: 1.6; }
.tf-swatches { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
.tf-swatch { padding: 16px; border-radius: 16px; border: 1px solid var(--line); display: grid; gap: 6px; font-size: 13px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08); }
.tf-type-list { display: grid; gap: 12px; }
.tf-type-row { display: grid; gap: 4px; padding: 14px 18px; border-radius: 16px; }
.tf-type-meta { font-size: 12px; color: var(--muted); }
.tf-mono-sample { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; color: var(--fg); }
.tf-icon-grid { display: flex; flex-wrap: wrap; gap: 10px; }
.tf-icon-cell { width: 68px; height: 64px; border-radius: 14px; display: grid; place-items: center; align-content: center; gap: 4px; }
.tf-icon-cell small { font-size: 11px; color: var(--muted); }
.tf-ruler-list { display: grid; gap: 8px; max-width: 520px; }
.tf-ruler-row { display: grid; grid-template-columns: 48px 1fr; align-items: center; gap: 12px; font-size: 12px; color: var(--fg); }
.tf-ruler-bar { height: 10px; border-radius: 999px; background: var(--lk-glow, var(--accent, #ff9e12)); opacity: 0.85; }
.tf-sizing-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; }
.tf-size-chip { display: grid; gap: 4px; font-size: 12px; color: var(--fg); }
.tf-size-box { min-width: 116px; padding: 0 18px; border-radius: 13px; display: grid; place-items: center; }
.tf-size-chip small { color: var(--muted); }
.tf-border-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.tf-border-card { padding: 16px; border-radius: 15px; display: grid; gap: 4px; font-size: 13px; background: color-mix(in srgb, var(--fg) 5%, transparent); color: var(--fg); }
.tf-border-card span { font-size: 12px; color: var(--muted); }
.tf-border-subtle { border: 1px solid var(--line); }
.tf-border-strong { border: 1.5px solid var(--strong-line); }
.tf-border-focus { outline: 2px solid var(--lk-edge); outline-offset: 2px; }
.tf-bp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 12px; }
.tf-bp-card { padding: 14px 16px; border-radius: 16px; display: grid; gap: 4px; font-size: 13px; }
.tf-bp-card small { color: var(--muted); font-size: 12px; }
</style>
