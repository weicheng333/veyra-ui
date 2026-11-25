<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { CSSProperties } from 'vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { typeProperties, typeRoles, typeToken, type TypeRole } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const { copy, values } = useFoundationShowcase()
const firstFamily = computed(() => values.value['--uds-font-family-ui']?.split(',')[0]?.trim().replace(/^["']|["']$/g, ''))
const loadedFamilies = ref<string[]>([])
const filter = ref('')
const rows = computed(() => [{ name: copy('星图工作室', 'Atlas Studio'), updated: copy('今天', 'Today') }]
  .filter(({ name }) => name.toLowerCase().includes(filter.value.toLowerCase())))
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
  <FoundationSection id="typography" title="Typography" :description="copy('一套 UI 字体栈，八级字号用于界定信息层级。', 'One UI font stack, with eight type roles for clear hierarchy.')">
    <div class="fnd-type">
      <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="family">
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
          <p>{{ copy('字段、按钮和表格继承 UI 字体栈，中文使用系统回退。站点品牌展示使用 Smiley Sans。', 'Fields, buttons and tables inherit the UI font stack. Chinese text uses system fallback. The site uses Smiley Sans for brand display.') }}</p>
          <FoundationTokens :title="copy('字体家族 CSS 映射', 'Font family CSS mapping')" :tokens="['--uds-font-family-ui']" />
        </template>
      </MaterialShowcaseContainer>
      <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="scale">
        <div class="fnd-type-head" aria-hidden="true"><span>{{ copy('字体层级', 'Type scale') }}</span><span>{{ copy('字号 / 字重 / 行高', 'Size / Weight / Line height') }}</span></div>
        <ul class="fnd-type-scale fnd-list" :aria-label="copy('八级排版标尺', 'Eight-role type scale')">
          <li v-for="[role, label] in typeRoles" :key="role" :data-type-role="role">
            <span :style="typeStyle(role)">{{ label }}</span>
            <code>{{ typeProperties.map(property => values[typeToken(role, property)] ?? '—').join(' / ') }}</code>
          </li>
        </ul>
        <template #spec>
          <p>{{ copy('Core 提供八级字号、字重和无单位行高。预览与标尺数值使用同一套变量。', 'Core provides size, weight and unitless leading for all eight roles. The specimens and displayed metrics use the same variables.') }}</p>
          <FoundationTokens :title="copy('字体层级 CSS 映射', 'Type scale CSS mapping')" :tokens="scaleTokens" />
        </template>
      </MaterialShowcaseContainer>
    </div>
    <template #usage>
      <div class="fnd-stage fnd-stack fnd-type-usage">
        <div>
          <h5 :style="typeStyle('h3')">{{ copy('星图工作室 · Atlas Studio', 'Atlas Studio · 星图工作室') }}</h5>
          <p :style="typeStyle('body')">{{ copy('查看团队空间、更新时间与状态。', 'Review workspace names and their latest updates.') }}</p>
        </div>
        <div class="fnd-actions">
          <ElInput v-model="filter" clearable class="fnd-field" :aria-label="copy('筛选工作室', 'Filter workspaces')" :placeholder="copy('筛选工作室', 'Filter workspaces')" />
          <ElButton @click="filter = ''">{{ copy('重置', 'Reset') }}</ElButton>
        </div>
        <ElTable :data="rows" size="small">
          <ElTableColumn prop="name" :label="copy('工作室', 'Workspace')" />
          <ElTableColumn prop="updated" :label="copy('更新', 'Updated')" />
        </ElTable>
      </div>
    </template>
  </FoundationSection>
</template>
