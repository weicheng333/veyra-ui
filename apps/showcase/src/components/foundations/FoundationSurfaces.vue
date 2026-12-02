<script setup lang="ts">
import { computed } from 'vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { borderSamples as fgBorderSamples, softReliefBorderSamples } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

defineProps<{
  part: 'border'
  asset?: ThemeManifestAsset
}>()

const { copy, themeId } = useFoundationShowcase()
const isSoft = computed(() => themeId === 'soft-relief')
const activeBorders = computed(() => isSoft.value ? softReliefBorderSamples : fgBorderSamples)
const specTokens = computed(() => isSoft.value
  ? ['--line', '--strong-line', '--lk-edge']
  : [...fgBorderSamples.map(([token]) => token), '--fg-focus-halo'])
const dividerExample = computed(() => isSoft.value
  ? '<hr style="border: 0; border-top: 1px solid var(--line)" />'
  : '<div class="fg-divider" role="separator"></div>')
</script>

<template>
  <FoundationSection
    id="border"
    :asset="asset"
    :title="copy('边框与描边', 'Borders & Focus Ring')"
    :description="copy('用 1px 实线边界分隔内容与控件，并用聚焦描边标明键盘焦点。', 'Use 1px solid borders for separation and focus rings for keyboard navigation.')"
  >
    <MaterialShowcaseContainer presentation="demo" as="section" class="fnd-subitem" data-spec-group="borders">
      <ul class="fnd-effect-grid fnd-list">
        <li v-for="[token, zh, en] in activeBorders" :key="token + zh">
          <div aria-hidden="true" class="fnd-boundary" :class="{ 'fnd-boundary-divider': token === '--fg-divider' || token === '--line' }" :style="{ '--sample-boundary': 'var(' + token + ')' }" />
          <strong>{{ copy(zh, en) }}</strong><small>{{ token === '--lk-edge' ? copy('2px 焦点环', '2px focus ring') : copy('1px 实线', '1px solid') }}</small>
        </li>
      </ul>
      <template #spec>
        <p v-if="isSoft">{{ copy('发丝分隔线使用 --line，控件边界使用 --strong-line，键盘导航焦点轮廓使用 2px/3px 的 --lk-edge 物理光边。', 'Hairlines use --line, control bounds use --strong-line, and keyboard focus outlines adopt --lk-edge.') }}</p>
        <p v-else>{{ copy('边界使用 1px 实线。适配器的输入聚焦将控件边框与柔和光晕配对。', 'Use 1px solid borders. The adapter pairs the field focus ring with a soft halo.') }}</p>
        
      </template>
<template #code><FoundationTokens :title="copy('边框 CSS 映射', 'Border CSS mapping')" :tokens="specTokens" :example="dividerExample" /></template></MaterialShowcaseContainer>
  </FoundationSection>
</template>
