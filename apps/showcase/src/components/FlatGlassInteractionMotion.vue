<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  THEME_CAPABILITY_PRESETS,
} from '../../../../packages/theme-flat-glass/dist/capabilities.mjs'
import '../../../../packages/theme-flat-glass/dist/capabilities.css'
import flatCapManifest from '../../../../packages/theme-flat-glass/dist/capabilities-manifest.json'
import flatManifest from '../../../../packages/theme-flat-glass/theme-manifest.json'
import ThemeInteractionMotionSection from './capabilities/ThemeInteractionMotionSection.vue'
import LaserCardShowcase from './LaserCardShowcase.vue'
import CodeBlock from './CodeBlock.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
import ownership from '../data/flatGlassOwnership.json'
import { sampleById } from '../data/componentSamples'

const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const copy = (cn: string, en: string) => (zh.value ? cn : en)

const scanDirections = [
  { id: 'vertical', label: ['纵向', 'Vertical'], selector: 'fg-scan', note: ['横线从上往下扫过。', 'A horizontal line sweeps from top to bottom.'] },
  { id: 'horizontal', label: ['横向', 'Horizontal'], selector: 'fg-scan fg-scan--horizontal', note: ['竖线从左往右扫过。', 'A vertical line sweeps from left to right.'] },
] as const
const scanSnippet = (selector: string) => `<div class="fg-card ${selector}">Scan Light</div>`
const scanPreset = THEME_CAPABILITY_PRESETS['interaction-motion.lighting.scan-light']
</script>

<template>
  <ThemeInteractionMotionSection
    theme-id="flat-glass"
    surface-variant="flat-glass"
    :direct-capability-ids="flatCapManifest.directCapabilities"
    :excluded-capability-ids="flatCapManifest.excludedCapabilities"
    :presets="THEME_CAPABILITY_PRESETS"
    package-name="@veyra-ui/theme-flat-glass"
    :manifest-assets="flatManifest.assets"
    lead-zh="按 Dark Minimal Glass 实际引用关系与官方二级分类自动组织展示物理动效与光影特效。共享能力由同一份底层源码在构建期按需内联进主题包，未引用的能力（如简谐弹簧）不在此主题展示且不打入产物。"
    lead-en="Automatically renders Dark Minimal Glass’s referenced shared capabilities grouped by official subcategories. Unreferenced capabilities (such as Harmonic Spring) are omitted from this theme and tree-shaken at build time."
  >
    <template #spec-extra-interaction-motion.physics.magnetic>
      <ShowcaseReferences
        :foundations="ownership.interactionMotion.magnetic.foundations"
        :materials="ownership.interactionMotion.magnetic.materials"
      />
    </template>

    <template #preview-interaction-motion.lighting.scan-light>
      <div class="kit-scan-groups">
        <MaterialShowcaseContainer v-for="direction in scanDirections" :key="direction.id" as="section" :data-spec-group="direction.id">
          <div class="kit-material-shapes"><div class="fg-card" :class="direction.selector">{{ copy(direction.label[0], direction.label[1]) }}</div></div>
          <template #spec>
            <p>{{ copy(direction.note[0], direction.note[1]) }} {{ copy(`每次循环 ${scanPreset.durationMs}ms。扫描线随配色变化，开启减少动效后隐藏。避免与激光高光或指针流光叠加在同一节点（共同占用 ::after）。`, `Each loop takes ${scanPreset.durationMs}ms. The palette colors the scan line, and reduced motion hides it. Avoid stacking with Laser Glow or Pointer Glow on the same node (::after conflict).`) }}</p>
            <ShowcaseReferences :foundations="ownership.interactionMotion.scan.foundations" :materials="ownership.interactionMotion.scan.materials" />
          </template>
          <template #code>
            <CodeBlock title="Native CSS" :code="scanSnippet(direction.selector)" />
            <CodeBlock :title="copy('扫描光 Token', 'Scan tokens')" :code="ownership.interactionMotion.scan.tokens.join('\n')" />
          </template>
          <template #usage>
            <RouterLink :to="{ query: { ...$route.query, section: 'layouts-blocks' }, hash: '#component-device-status' }">{{ copy('设备状态区块示例', 'Device status block example') }}</RouterLink>
          </template>
        </MaterialShowcaseContainer>
      </div>
    </template>

    <template #spec-extra-interaction-motion.lighting.scan-light>
      <ShowcaseReferences
        :foundations="ownership.interactionMotion.scan.foundations"
        :materials="ownership.interactionMotion.scan.materials"
      />
    </template>

    <template #usage-interaction-motion.lighting.scan-light>
      <RouterLink :to="{ query: { ...$route.query, section: 'layouts-blocks' }, hash: '#component-device-status' }">
        {{ copy('设备状态区块示例', 'Device status block example') }}
      </RouterLink>
    </template>

    <template #preview-interaction-motion.lighting.laser-glow>
      <LaserCardShowcase />
    </template>

    <template #spec-extra-interaction-motion.lighting.laser-glow>
      <ShowcaseReferences
        :foundations="ownership.interactionMotion.laser.foundations"
        :materials="ownership.interactionMotion.laser.materials"
      />
    </template>

    <template #code-interaction-motion.lighting.laser-glow>
      <CodeBlock title="Native CSS" :code="sampleById('laser')?.nativeCode ?? ''" />
    </template>

    <template #usage-interaction-motion.lighting.laser-glow>
      <RouterLink :to="{ query: { ...$route.query, section: 'layouts-blocks' }, hash: '#component-payment-card' }">
        {{ copy('信用卡区块示例', 'Payment card block example') }}
      </RouterLink>
    </template>

    <template #spec-extra-interaction-motion.lighting.pointer-glow>
      <ShowcaseReferences
        :foundations="ownership.interactionMotion['pointer-glow'].foundations"
        :materials="ownership.interactionMotion['pointer-glow'].materials"
      />
    </template>
  </ThemeInteractionMotionSection>
</template>

<style scoped>
.kit-scan-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: var(--fg-space-4);
  margin: var(--fg-space-3) 0;
}
.kit-material-shapes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--fg-space-4);
}
.kit-material-shapes > div {
  display: grid;
  place-items: center;
  min-width: 88px;
  min-height: 54px;
}
</style>
