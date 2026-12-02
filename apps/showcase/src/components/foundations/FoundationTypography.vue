<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { CSSProperties } from 'vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { typeProperties, typeRoles, typeToken, type TypeRole } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

defineProps<{ asset?: ThemeManifestAsset }>()

const { copy, values, themeId } = useFoundationShowcase()
const isSoft = computed(() => themeId === 'soft-relief')
const familyToken = computed(() => isSoft.value ? '--sans' : '--uds-font-family-ui')
const familyTokens = computed(() => isSoft.value ? ['--sans', '--brand-font', '--mono'] : ['--uds-font-family-ui'])
const firstFamily = computed(() => values.value[familyToken.value]?.split(',')[0]?.trim().replace(/^["']|["']$/g, ''))
const loadedFamilies = ref<string[]>([])
const scaleTokens = typeRoles.flatMap(([role]) => typeProperties.map(property => typeToken(role, property)))

onMounted(async () => {
  const fonts = await document.fonts.ready
  loadedFamilies.value = [...fonts].filter(font => font.status === 'loaded').map(font => font.family.replace(/^["']|["']$/g, ''))
})

function typeStyle(role: TypeRole): CSSProperties {
  return {
    fontSize: `var(${typeToken(role, 'size')})`,
    fontWeight: `var(${typeToken(role, 'weight')})`,
    lineHeight: `var(${typeToken(role, 'leading')})`,
  }
}
</script>

<template>
  <FoundationSection id="typography" :asset="asset" :title="copy('字体与排版尺度', 'Typography Scale')" :description="copy('一套 UI 字体栈，八级字号用于界定信息层级。', 'One UI font stack, with eight type roles for clear hierarchy.')">
    <div class="fnd-type fnd-type-layout">
      <MaterialShowcaseContainer presentation="demo" as="section" class="fnd-subitem" data-spec-group="family" :demo-title="copy('字体家族', 'Font family')" :spec-label="copy('查看字体 CSS 映射', 'View font CSS mapping')">
        <div class="fnd-type-overview">
          <span class="fnd-aa" aria-hidden="true">Aa</span>
          <div>
            <small>{{ copy('字体家族', 'Font family') }}</small>
            <strong>{{ firstFamily }}</strong>
            <p class="fnd-note">
              {{ firstFamily && loadedFamilies.includes(firstFamily) ? copy('拉丁 Web 字体已加载，中文使用系统回退。', 'Latin web font loaded. Chinese text uses system fallback.') : copy('浏览器按字体栈回退。', 'The browser falls back through the UI font stack.') }}
            </p>
          </div>
        </div>
        <template #spec>
          <p v-if="isSoft">{{ copy('正文与控件使用 Inter / PingFang SC（--sans），品牌标识使用圆润字体 Fredoka（--brand-font），代码值使用等宽字体（--mono）。', 'UI controls use Inter / PingFang SC (--sans), brand marks use Fredoka (--brand-font), and tokens use monospace (--mono).') }}</p>
          <p v-else>{{ copy('字段、按钮和表格继承主题的 UI 字体栈，中文使用系统回退。', 'Fields, buttons and tables inherit the theme’s UI font stack. Chinese text uses system fallback.') }}</p>
          
        </template>

<template #code><FoundationTokens :title="copy('字体家族 CSS 映射', 'Font family CSS mapping')" :tokens="familyTokens" /></template></MaterialShowcaseContainer>
      <MaterialShowcaseContainer presentation="demo" as="section" class="fnd-subitem" data-spec-group="scale" :demo-title="copy('字体层级', 'Type scale')" :spec-label="copy('查看字阶 CSS 映射', 'View type scale CSS mapping')">
        <div class="fnd-type-head" aria-hidden="true"><span>{{ copy('字体层级', 'Type scale') }}</span><span>{{ copy('字号 / 字重 / 行高', 'Size / Weight / Line height') }}</span></div>
        <ul class="fnd-type-scale fnd-list" :aria-label="copy('八级排版标尺', 'Eight-role type scale')">
          <li v-for="[role, label] in typeRoles" :key="role" :data-type-role="role">
            <span :style="typeStyle(role)">{{ label }}</span>
            <code>{{ typeProperties.map(property => values[typeToken(role, property)] ?? '—').join(' / ') }}</code>
          </li>
        </ul>
        <template #spec>
          <p>{{ copy('Core 提供八级字号、字重和无单位行高。预览与标尺数值使用同一套变量。', 'Core provides size, weight and unitless leading for all eight roles. The specimens and displayed metrics use the same variables.') }}</p>
          
        </template>

<template #code><FoundationTokens :title="copy('字体层级 CSS 映射', 'Type scale CSS mapping')" :tokens="scaleTokens" /></template></MaterialShowcaseContainer>
    </div>
  </FoundationSection>
</template>

<style scoped>
.fnd-type-layout {
  container: type-specimens / inline-size;
  display: grid;
  inline-size: 100%;
  gap: 16px;
}
.fnd-type-layout > section { min-inline-size: 0; container: type-case / inline-size; }
@container type-specimens (min-width: 690px) {
  .fnd-type-layout > [data-spec-group="family"] { grid-column: 1; grid-row: 1; }
  .fnd-type-layout > [data-spec-group="scale"] { grid-column: 2; grid-row: 1; }
}
.fnd-type-layout { grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); }
.fnd-type-layout > section { grid-column: 1 / -1; }
@container type-case (max-width: 420px) {
  .fnd-type-scale > li { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .fnd-type-scale > li > code { white-space: nowrap; }
  .fnd-type-head { display: none; }
}
</style>
