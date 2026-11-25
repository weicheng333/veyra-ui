<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Bell, Check, CircleClose, Delete, EditPen, Search, Setting } from '@element-plus/icons-vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { coreSpacingTokens, densityProperties, densityRoles, radiusRoles, spacingTokens } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const { copy, values } = useFoundationShowcase()
const iconGroups = [
  { id: 'actions', title: ['操作', 'Actions'], samples: [[Search, 'Search', 16, '搜索', 'Find'], [EditPen, 'EditPen', 20, '编辑', 'Edit'], [Delete, 'Delete', 20, '删除', 'Delete']] },
  { id: 'status', title: ['状态与系统', 'Status & system'], samples: [[Check, 'Check', 16, '确认', 'Confirm'], [CircleClose, 'CircleClose', 20, '错误', 'Error'], [Bell, 'Bell', 24, '通知', 'Notify'], [Setting, 'Setting', 20, '设置', 'Settings']] },
] as const
const iconSelected = ref(false)
const searched = ref(false)
const sizingRoot = ref<HTMLElement>()
const controlHeights = ref<Record<string, string>>({})
const radiusDialog = ref(false)
const densityTokens = densityRoles.flatMap(([role]) => densityProperties.map(property => `--uds-${property}-${role}`))
const radiusTokens = radiusRoles.map(([role]) => '--fg-radius-' + role)
const sampleField = computed(() => copy('工作室', 'Studio'))
const iconsCode = `<template>
  <ElIcon :size="16" aria-hidden="true"><Check /></ElIcon>
  <ElButton :icon="Search">Search</ElButton>
  <ElButton :icon="Setting" circle aria-label="Settings" />
</template>

<script setup>
import { Check, Search, Setting } from '@element-plus/icons-vue'
<\/script>`
const radiusValue = (token: string) => `var(${token})`
const circleRadius = '50%'
const radiusCode = computed(() => [
  ...radiusRoles.map(([role, zh, en]) => `<!-- ${copy(zh, en)} -->
<div class="radius-shape" style="border-radius: ${radiusValue('--fg-radius-' + role)}"></div>`),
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

watch(values, () => {
  if (!sizingRoot.value) return
  controlHeights.value = Object.fromEntries(Array.from(
    sizingRoot.value.querySelectorAll<HTMLElement>('[data-height]'),
    node => [node.dataset.height, Number(node.getBoundingClientRect().height.toFixed(2)) + 'px'],
  ))
}, { flush: 'post' })

const heightPair = (role: string, library: string) =>
  [controlHeights.value[role + '-' + library + '-button'], controlHeights.value[role + '-' + library + '-field']].map(value => value ?? '—').join(' / ')
</script>

<template>
  <FoundationSection id="icons" :title="copy('图标', 'Iconography')" :description="copy('按语义选择图标。图标随文字着色，尺寸由用途决定。', 'Choose icons by meaning. Color follows text and size follows the use case.')">
    <div class="fnd-group-grid">
      <MaterialShowcaseContainer v-for="group in iconGroups" :key="group.id" as="section" class="fnd-subitem" :data-spec-group="group.id">
        <template #heading><h4>{{ copy(group.title[0], group.title[1]) }}</h4></template>
        <ul class="fnd-icon-grid fnd-list">
          <li v-for="[icon, name, size, zh, en] in group.samples" :key="name">
            <div class="fnd-icon-preview"><ElIcon :size="size" aria-hidden="true"><component :is="icon" /></ElIcon></div>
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
    <template #usage>
      <div class="fnd-actions">
        <ElButton :icon="Search" @click="searched = !searched">{{ searched ? copy('搜索已触发', 'Search triggered') : copy('搜索', 'Search') }}</ElButton>
        <ElButton :icon="Setting" circle :aria-label="copy('切换设置', 'Toggle settings')" :aria-pressed="iconSelected" :type="iconSelected ? 'primary' : 'default'" @click="iconSelected = !iconSelected" />
        <ElButton :icon="Delete" circle disabled :aria-label="copy('删除不可用', 'Delete unavailable')" />
        <span class="fnd-status" style="--sample-status: var(--fg-status-success)"><ElIcon aria-hidden="true"><Check /></ElIcon>{{ copy('准备就绪', 'Ready') }}</span>
      </div>
      <p class="fnd-note">{{ copy('按钮演示悬停、键盘聚焦、选中和禁用。仅图标操作提供可访问名称。', 'The buttons expose hover, keyboard focus, pressed and disabled states. Icon-only actions have accessible names.') }}</p>
    </template>
    <template #code>
      <FoundationTokens :title="copy('图标示例代码', 'Icon example code')" :example="iconsCode" />
    </template>
  </FoundationSection>

  <FoundationSection id="spacing" :title="copy('间距与尺寸', 'Spacing & Sizing')" :description="copy('从主题间距刻度到组件密度。每条标尺按实际像素渲染。', 'From theme spacing to control density. Each bar is drawn at its actual length.')">
    <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="scale">
      <template #heading><h4>{{ copy('间距标尺', 'Spacing scale') }}</h4></template>
      <ul class="fnd-spacing-scale fnd-list">
        <li v-for="token in spacingTokens" :key="token">
          <span aria-hidden="true" class="fnd-spacing-bar" :style="{ width: 'var(' + token + ')' }" /><strong>{{ values[token] }}</strong>
        </li>
      </ul>
      <template #spec>
        <p>{{ copy('主题间距别名复用 Core 刻度，最大一档由主题提供。', 'Theme spacing aliases reuse the Core scale, with a theme-specific largest step.') }}</p>
        <FoundationTokens :title="copy('间距 CSS 映射', 'Spacing CSS mapping')" :tokens="[...spacingTokens, ...coreSpacingTokens]" />
      </template>
      <template #usage>
        <div class="fnd-spacing-use">
          <section class="fg-section">
            <div class="fnd-stage fnd-stack fnd-field-spacing">
              <div class="fnd-actions"><strong>{{ copy('项目资料', 'Project profile') }}</strong><ElTag>{{ copy('草稿', 'Draft') }}</ElTag></div>
              <label class="fnd-stack fnd-form-label">{{ copy('名称', 'Name') }}<ElInput :model-value="sampleField" readonly /></label>
              <label class="fnd-stack fnd-form-label">{{ copy('分类', 'Category') }}<ElInput :model-value="copy('团队空间', 'Team space')" readonly /></label>
            </div>
          </section>
          <section class="fg-section">
            <h5>{{ copy('可见范围', 'Visibility') }}</h5>
            <div class="fnd-actions"><ElTag effect="plain">{{ copy('仅限团队成员', 'Team members only') }}</ElTag><span>{{ copy('分享链接需要成员权限。', 'Shared links require membership.') }}</span></div>
          </section>
        </div>
        <p class="fnd-note">{{ copy('表单内边距使用主题间距第 5 档，标题和标签之间使用行间隙，字段用 Stack，两段使用区块间距。', 'The profile uses the theme space-5 alias for padding, a row gap for the title and tag, a stack for fields and section spacing between groups.') }}</p>
      </template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="controls">
      <template #heading><h4>{{ copy('控件尺寸对照', 'Control size comparison') }}</h4></template>
      <div ref="sizingRoot" class="fnd-density-grid">
        <div v-for="[role, size, zh, en] in densityRoles" :key="role" class="fnd-density">
          <h5>{{ copy(zh, en) }} <code>{{ size }}</code></h5>
          <div class="fnd-stack">
            <div class="fnd-density-line">
              <span>Native CSS <code>{{ heightPair(role, 'native') }}</code></span>
              <button type="button" class="fg-button fg-button--flat" :class="'fg-control--' + role" :data-height="role + '-native-button'" disabled>{{ copy('预览', 'Sample') }}</button>
              <input class="fg-input" :class="'fg-control--' + role" :data-height="role + '-native-field'" :aria-label="copy('原生字段', 'Native field') + ' ' + copy(zh, en)" :value="sampleField" readonly />
            </div>
            <div class="fnd-density-line">
              <span>Element Plus <code>{{ heightPair(role, 'ep') }}</code></span>
              <ElButton :size="size" :data-height="role + '-ep-button'" disabled>{{ copy('预览', 'Sample') }}</ElButton>
              <ElInput :size="size" :data-height="role + '-ep-field'" :model-value="sampleField" :aria-label="'Element Plus ' + copy('字段', 'field') + ' ' + copy(zh, en)" readonly />
            </div>
          </div>
        </div>
      </div>
      <p class="fnd-note">{{ copy('以上为实测按钮 / 输入外框高度。两种尺寸体系各自独立。Core 字段高度见规范与适配。', 'Values are rendered button / field heights. The two sizing systems are independent. Core field heights are listed in Specifications & adapter.') }}</p>
      <template #spec>
        <p>{{ copy('Native CSS 的密度类使用 Core 控件尺寸。Element Plus 沿用官方 size。', 'Native density classes use Core control dimensions. Element Plus keeps its own size API.') }}</p>
        <FoundationTokens :title="copy('控件尺寸 CSS 映射', 'Control sizing CSS mapping')" :tokens="densityTokens" />
      </template>
    </MaterialShowcaseContainer>
  </FoundationSection>

  <FoundationSection id="radius" :title="copy('圆角与形状', 'Radius & Shapes')" :description="copy('相同尺寸、颜色和边框，只比较轮廓。', 'Compare outlines with the same size, fill and border.')">
    <ul class="fnd-radius-grid fnd-list">
      <li v-for="[role, zh, en] in radiusRoles" :key="role" :data-radius-token="'--fg-radius-' + role">
        <div class="fnd-radius-shape" aria-hidden="true" :style="{ borderRadius: radiusValue('--fg-radius-' + role) }" />
        <strong>{{ copy(zh, en) }} · {{ values['--fg-radius-' + role] }}</strong>

        <small v-if="role === 'pill'">{{ copy('长形轮廓见应用示例', 'See the wide button in Usage example') }}</small>
      </li>
      <li>
        <div class="fnd-radius-shape fnd-radius-circle" aria-hidden="true" :style="{ borderRadius: circleRadius }" />
        <strong>{{ copy('圆形', 'Circle') }} · {{ circleRadius }}</strong>
        <small>{{ copy('等宽等高', 'Equal width and height') }}</small>
      </li>
    </ul>
    <template #usage>
      <div class="fnd-actions">
        <ElInput :model-value="copy('输入框圆角', 'Input radius')" :aria-label="copy('圆角输入示例', 'Radius field example')" readonly class="fnd-field" />
        <ElButton round @click="radiusDialog = true">{{ copy('查看对话框', 'Open dialog') }}</ElButton>
      </div>
      <div class="fg-card fnd-radius-card"><strong>{{ copy('独立卡片', 'Independent card') }}</strong><p>{{ copy('主题卡片使用 Card 圆角。', 'The native card uses the Card radius.') }}</p></div>
      <ElDialog v-model="radiusDialog" :title="copy('对话框圆角', 'Dialog radius')" append-to-body width="min(420px, calc(100vw - 32px))">
        <p>{{ copy('Element Plus 对话框沿用适配器中的实际圆角。', 'Element Plus dialogs use the radius set by the adapter.') }}</p>
        <template #footer><ElButton @click="radiusDialog = false">{{ copy('关闭示例', 'Close example') }}</ElButton></template>
      </ElDialog>
    </template>
    <template #implementation>
      <p>{{ copy('Flat Glass 的圆角变量沿用 Core 刻度。Native CSS 中的 .fg-input、.fg-card、.fg-panel 分别使用 Compact、Card、Panel 圆角。', 'Flat Glass radius variables use the Core scale. The Native CSS classes .fg-input, .fg-card and .fg-panel use the Compact, Card and Panel radii, respectively.') }}</p>
      <p>{{ copy('Element Plus 按钮用 circle 显示为圆形，用 round 读取适配器的 --el-border-radius-round。输入框和对话框的圆角由适配器分别在 .el-input__wrapper 和 .el-dialog 中设置。', 'Element Plus buttons use circle for a circular shape and round for the adapter’s --el-border-radius-round. The adapter sets input and dialog radii in .el-input__wrapper and .el-dialog, respectively.') }}</p>
      <FoundationTokens :title="copy('圆角 CSS 映射', 'Radius CSS mapping')" :tokens="radiusTokens" />
    </template>
    <template #code>
      <p>{{ copy('代码与上方标尺逐项对应。样块尺寸相同，轮廓取决于各自的 border-radius。', 'Each element matches a specimen above. The shapes share a size and differ by border-radius.') }}</p>
      <FoundationTokens :title="copy('圆角标尺示例代码', 'Radius scale example code')" :example="radiusCode" />
    </template>
  </FoundationSection>
</template>
