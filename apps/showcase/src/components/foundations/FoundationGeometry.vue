<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Bell, Check, CircleClose, Delete, EditPen, Search, Setting } from '@element-plus/icons-vue'
import { VInput as FlatInput } from '@veyra-ui/theme-flat-glass/input'
import { VInput as SoftInput } from '@veyra-ui/theme-soft-relief/input'
import { VButton as FlatButton } from '@veyra-ui/theme-flat-glass/button'
import { VButton as SoftButton } from '@veyra-ui/theme-soft-relief/button'
import { VIcon as FlatIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VIcon as SoftIcon } from '@veyra-ui/theme-soft-relief/icon'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { coreSpacingTokens, densityProperties, densityRoles, radiusRoles, softReliefSpacingTokens, spacingTokens } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

defineProps<{
  part: 'icon' | 'spacing' | 'sizing' | 'radius'
  asset?: ThemeManifestAsset
}>()

const { copy, values, themeId } = useFoundationShowcase()
const isSoft = computed(() => themeId === 'soft-relief')
const VButton = computed(() => isSoft.value ? SoftButton : FlatButton)
const VInput = computed(() => isSoft.value ? SoftInput : FlatInput)
const VIcon = computed(() => isSoft.value ? SoftIcon : FlatIcon)
const iconGroups = [
  { id: 'actions', title: ['操作', 'Actions'], samples: [[Search, 'Search', 16, '搜索', 'Find'], [EditPen, 'EditPen', 20, '编辑', 'Edit'], [Delete, 'Delete', 20, '删除', 'Delete']] },
  { id: 'status', title: ['状态与系统', 'Status & system'], samples: [[Check, 'Check', 16, '确认', 'Confirm'], [CircleClose, 'CircleClose', 20, '错误', 'Error'], [Bell, 'Bell', 24, '通知', 'Notify'], [Setting, 'Setting', 20, '设置', 'Settings']] },
] as const
const sizingRoot = ref<HTMLElement>()
const controlHeights = ref<Record<string, string>>({})
const activeSpacingTokens = computed(() => isSoft.value ? softReliefSpacingTokens : spacingTokens)
const spacingMappingTokens = computed(() => isSoft.value ? softReliefSpacingTokens : [...spacingTokens, ...coreSpacingTokens])
const densityTokens = densityRoles.flatMap(([role]) => densityProperties.map(property => `--uds-${property}-${role}`))
const radiusPrefix = computed(() => isSoft.value ? '--sr-radius-' : '--fg-radius-')
const radiusTokens = computed(() => radiusRoles.map(([role]) => radiusPrefix.value + role))
const sampleField = computed(() => copy('工作室', 'Studio'))
const iconsCode = `<template>
  <VIcon :size="16" aria-hidden="true"><Check /></VIcon>
  <VButton :icon="Search">Search</VButton>
  <VButton :icon="Setting" circle aria-label="Settings" />
</template>

<script setup>
import { Check, Search, Setting } from '@element-plus/icons-vue'
<\/script>`
const radiusValue = (token: string) => `var(${token})`
const circleRadius = '50%'
const radiusCode = computed(() => [
  ...radiusRoles.map(([role, zh, en]) => `<!-- ${copy(zh, en)} -->
<div class="radius-shape" style="border-radius: ${radiusValue(radiusPrefix.value + role)}"></div>`),
  `<!-- ${copy('圆形', 'Circle')} -->
<div class="radius-shape" style="border-radius: ${circleRadius}"></div>`,
  `<style>
.radius-shape {
  width: 68px;
  height: 68px;
  border: 1px solid var(--fg-border-strong);
  background: var(--fg-fill-light);
}
</style>`,
].join('\n\n'))

function measureHeights() {
  if (!sizingRoot.value) return
  controlHeights.value = Object.fromEntries(Array.from(
    sizingRoot.value.querySelectorAll<HTMLElement>('[data-height]'),
    node => [node.dataset.height, Number(node.getBoundingClientRect().height.toFixed(2)) + 'px'],
  ))
}

onMounted(measureHeights)
watch([values, () => copy('', '')], measureHeights, { immediate: true, flush: 'post' })

const heightPair = (role: string, library: string) =>
  [controlHeights.value[role + '-' + library + '-button'], controlHeights.value[role + '-' + library + '-field']].map(value => value ?? '—').join(' / ')
</script>

<template>
  <FoundationSection
    v-if="part === 'icon'"
    id="icon"
    :asset="asset"
    :title="copy('图标语义与尺寸', 'Iconography')"
    :description="copy('按语义选择图标。图标随文字着色，尺寸由用途决定。', 'Choose icons by meaning. Color follows text and size follows the use case.')"
  >
    <div class="fnd-group-grid">
      <MaterialShowcaseContainer presentation="demo" v-for="group in iconGroups" :key="group.id" as="section" class="fnd-subitem" :data-spec-group="group.id">
        <template #heading><h4>{{ copy(group.title[0], group.title[1]) }}</h4></template>
        <ul class="fnd-icon-grid fnd-list">
          <li v-for="[icon, name, size, zh, en] in group.samples" :key="name">
            <div class="fnd-icon-preview"><VIcon :size="size" aria-hidden="true"><component :is="icon" /></VIcon></div>
            <strong>{{ name }}</strong><small>{{ size }}px · {{ copy(zh, en) }}</small>
          </li>
        </ul>
        <template #spec>
          <p v-if="group.id === 'actions'">{{ copy('从 Element Plus Icons 按名称导入。图标继承 currentColor，纯图标按钮应提供可访问名称。', 'Import by name from Element Plus Icons. Icons inherit currentColor. Give icon-only buttons an accessible name.') }}</p>
          <p v-else>{{ copy('状态图标与状态文字一起使用。图标继承状态文字颜色，尺寸通过 ElIcon 的 size 设置。', 'Pair status icons with text. Icons inherit the status text color and use the ElIcon size prop.') }}</p>
          <p>{{ copy('示例', 'Examples') }} · <code v-for="[, name, size] in group.samples" :key="name">{{ name }} {{ size }}px </code></p>
        </template>
      </MaterialShowcaseContainer>
    </div>
    <template #code>
      <FoundationTokens :title="copy('图标示例代码', 'Icon example code')" :example="iconsCode" />
    </template>
  </FoundationSection>

  <FoundationSection
    v-else-if="part === 'spacing'"
    id="spacing"
    :asset="asset"
    :title="copy('间距标尺', 'Spacing Scale')"
    :description="copy('主题八档间距标尺与间隙节奏，每条标尺按实际像素渲染。', 'Theme eight-step spacing scale drawn at actual pixel widths.')"
  >
    <MaterialShowcaseContainer presentation="demo" as="section" class="fnd-subitem" data-spec-group="scale">
      <ul class="fnd-spacing-scale fnd-list">
        <li v-for="token in activeSpacingTokens" :key="token">
          <span aria-hidden="true" class="fnd-spacing-bar" :style="{ width: 'var(' + token + ')' }" /><strong>{{ values[token] }}</strong>
        </li>
      </ul>
      <template #spec>
        <p>{{ copy('主题间距别名复用 Core 刻度，最大一档由主题提供。', 'Theme spacing aliases reuse the Core scale, with a theme-specific largest step.') }}</p>
        
      </template>

<template #code><FoundationTokens :title="copy('间距 CSS 映射', 'Spacing CSS mapping')" :tokens="spacingMappingTokens" /></template></MaterialShowcaseContainer>
  </FoundationSection>

  <FoundationSection
    v-else-if="part === 'sizing'"
    id="sizing"
    :asset="asset"
    :title="copy('控件与字段尺寸', 'Control & Field Sizing')"
    :description="copy('紧凑、标准、宽松三档密度高度，对照 Native CSS 与 Element Plus 实测尺寸。', 'Compact, standard and comfortable density scales comparing Native CSS and Element Plus control heights.')"
  >
    <MaterialShowcaseContainer presentation="demo" as="section" class="fnd-subitem" data-spec-group="controls">
      <div ref="sizingRoot" class="fnd-density-grid">
        <div v-for="[role, size, zh, en] in densityRoles" :key="role" class="fnd-density">
          <h5>{{ copy(zh, en) }} <code>{{ size }}</code></h5>
          <div class="fnd-stack">
            <div class="fnd-density-line">
              <span>Native CSS <code>{{ heightPair(role, 'native') }}</code></span>
              <button v-if="isSoft" type="button" :class="role === 'compact' ? 'filter' : role === 'standard' ? 'shelf-filter' : 'button'" :data-height="role + '-native-button'" disabled>{{ copy('预览', 'Sample') }}</button>
              <button v-else type="button" class="fg-button" :class="'fg-control--' + role" :data-height="role + '-native-button'" disabled>{{ copy('预览', 'Sample') }}</button>
              <input v-if="isSoft" class="input-search" :style="{ minHeight: `var(--uds-field-height-${role})`, paddingBlock: 0 }" :data-height="role + '-native-field'" :aria-label="copy('原生字段', 'Native field') + ' ' + copy(zh, en)" :value="sampleField" readonly />
              <input v-else class="fg-input" :class="'fg-control--' + role" :data-height="role + '-native-field'" :aria-label="copy('原生字段', 'Native field') + ' ' + copy(zh, en)" :value="sampleField" readonly />
            </div>
            <div class="fnd-density-line">
              <span>Element Plus <code>{{ heightPair(role, 'ep') }}</code></span>
              <VButton :size="size" :data-height="role + '-ep-button'" disabled>{{ copy('预览', 'Sample') }}</VButton>
              <VInput :size="size" :data-height="role + '-ep-field'" :model-value="sampleField" :aria-label="'Element Plus ' + copy('字段', 'field') + ' ' + copy(zh, en)" readonly />
            </div>
          </div>
        </div>
      </div>
      <p class="fnd-note">{{ copy('以上为实测按钮 / 输入外框高度。两种尺寸体系各自独立，Core 尺寸 Token 见规范面板。', 'Values are rendered button / field heights. The two sizing systems are independent.') }}</p>
      <template #spec>
        <p>{{ copy('Native CSS 的密度类使用 Core 控件尺寸。Element Plus 沿用官方 size。', 'Native density classes use Core control dimensions. Element Plus keeps its own size API.') }}</p>
        
      </template>

<template #code><FoundationTokens :title="copy('控件尺寸 CSS 映射', 'Control sizing CSS mapping')" :tokens="densityTokens" /></template></MaterialShowcaseContainer>
  </FoundationSection>

  <FoundationSection
    v-else
    id="radius"
    :asset="asset"
    :title="copy('圆角角色', 'Border Radius')"
    :description="copy('相同尺寸、颜色和边框，只比较五档圆角与圆形轮廓。', 'Compare outlines across the five radius roles and circle geometry.')"
  >
    <ul class="fnd-radius-grid fnd-list">
      <li v-for="[role, zh, en] in radiusRoles" :key="role" :data-radius-token="radiusPrefix + role">
        <div class="fnd-radius-shape" aria-hidden="true" :style="{ borderRadius: radiusValue(radiusPrefix + role) }" />
        <strong>{{ copy(zh, en) }} · {{ values[radiusPrefix + role] }}</strong>
        <small v-if="role === 'pill'">{{ copy('完全胶囊轮廓', 'Full capsule contour') }}</small>
      </li>
      <li>
        <div class="fnd-radius-shape fnd-radius-circle" aria-hidden="true" :style="{ borderRadius: circleRadius }" />
        <strong>{{ copy('圆形', 'Circle') }} · {{ circleRadius }}</strong>
        <small>{{ copy('等宽等高', 'Equal width and height') }}</small>
      </li>
    </ul>
    <template #implementation>
      <p v-if="isSoft">{{ copy('柔感浮雕以 11px/13px（标准控件）、16px（搜索凹槽）、22px（卡片）与 24px（面板）构建柔和微浮雕轮廓。', 'Soft Relief pairs 11px/13px controls, 16px recessed wells, 22px cards, and 24px panels.') }}</p>
      <p v-else>{{ copy('Flat Glass 的圆角变量沿用 Core 刻度。Native CSS 中的 .fg-input、.fg-card、.fg-panel 分别使用 Compact、Card、Panel 圆角。', 'Flat Glass radius variables use the Core scale. Native .fg-input, .fg-card and .fg-panel use Compact, Card and Panel radii.') }}</p>
      
    </template><template #code>
      <FoundationTokens :title="copy('圆角 CSS 映射', 'Radius CSS mapping')" :tokens="radiusTokens" />
      <p>{{ copy('代码与上方标尺逐项对应。样块尺寸相同，轮廓取决于各自的 border-radius。', 'Each element matches a specimen above and differs only by border-radius.') }}</p>
      <FoundationTokens :title="copy('圆角标尺示例代码', 'Radius scale example code')" :example="radiusCode" />
    </template>
  </FoundationSection>
</template>
