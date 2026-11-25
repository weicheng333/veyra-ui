<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { layoutTokens } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const { copy, values } = useFoundationShowcase()
const layoutRoot = ref<HTMLElement>()
const columns = ref(0)
const gutter = ref('')
const padding = ref('')
let observer: ResizeObserver | undefined
const selectedLayout = ref('grid')
const layouts = computed(() => [
  { value: 'grid', label: copy('三列栅格', 'Three-column grid') },
  { value: 'split', label: copy('列表 / 详情', 'List / detail') },
])
const pressed = ref(false)
const motionOpen = ref(false)
const loading = ref(false)
const loaded = ref(false)
const reduceMotion = ref(false)
const motionSetting = window.matchMedia('(prefers-reduced-motion: reduce)')
let loadingTimer: number | undefined

function readLayout() {
  const grid = layoutRoot.value?.querySelector<HTMLElement>('.fnd-layout-grid')
  if (!grid || !layoutRoot.value) return
  const style = getComputedStyle(grid)
  columns.value = style.gridTemplateColumns.split(/\s+/).length
  gutter.value = style.columnGap
  padding.value = getComputedStyle(layoutRoot.value).paddingInlineStart
}

function readMotionSetting() {
  reduceMotion.value = motionSetting.matches
}

onMounted(() => {
  readMotionSetting()
  motionSetting.addEventListener('change', readMotionSetting)
  observer = new ResizeObserver(readLayout)
  if (layoutRoot.value) observer.observe(layoutRoot.value)
  readLayout()
})
watch(selectedLayout, readLayout, { flush: 'post' })

onBeforeUnmount(() => {
  observer?.disconnect()
  motionSetting.removeEventListener('change', readMotionSetting)
  window.clearTimeout(loadingTimer)
})

function loadSample() {
  loading.value = true
  loaded.value = false
  loadingTimer = window.setTimeout(() => {
    loading.value = false
    loaded.value = true
  }, 1200)
}

function displayDuration(token: string) {
  const duration = values.value[token]
  if (!duration || duration.endsWith('ms')) return duration
  return Number.parseFloat(duration) * 1000 + 'ms'
}
</script>

<template>
  <FoundationSection id="grid" :title="copy('布局与栅格', 'Layout & Grid')" :description="copy('真实容器随视口改变列数、对齐和内边距。', 'The actual theme container changes its columns, alignment and padding with the viewport.')">
    <MaterialShowcaseContainer as="section" class="fnd-subitem" :data-spec-group="selectedLayout">
      <dl class="fnd-measures">
        <div><dt>{{ copy('容器上限', 'Container max') }}</dt><dd>{{ values['--fg-container-max'] }}</dd></div>
        <div><dt>{{ copy('当前容器边距', 'Current container padding') }}</dt><dd>{{ padding }}</dd></div>
        <div><dt>{{ copy('当前列数', 'Current columns') }}</dt><dd>{{ columns || '—' }}</dd></div>
        <div><dt>{{ copy('当前列间隙', 'Current gutter') }}</dt><dd>{{ gutter }}</dd></div>
      </dl>
      <ElSegmented v-model="selectedLayout" :options="layouts" :aria-label="copy('选择布局预览', 'Choose layout preview')" class="fnd-layout-toggle" />
      <div ref="layoutRoot" class="fg-container fnd-layout-container">
        <div class="fg-grid fnd-layout-grid" :class="selectedLayout === 'grid' ? 'fg-grid--3' : 'fg-grid--sidebar'">
          <template v-if="selectedLayout === 'grid'">
            <article class="fg-surface fg-surface--compact fg-stack fg-stack--tight">
              <strong>{{ copy('进行中', 'In progress') }}</strong><p>{{ copy('更新组件规范', 'Update component specs') }}</p>
            </article>
            <article class="fg-surface fg-surface--compact fg-stack fg-stack--tight">
              <strong>{{ copy('待审核', 'In review') }}</strong><p>{{ copy('检查移动布局', 'Review mobile layout') }}</p>
            </article>
            <article class="fg-surface fg-surface--compact fg-stack fg-stack--tight">
              <strong>{{ copy('已完成', 'Done') }}</strong><p>{{ copy('整理配色变量', 'Organize color tokens') }}</p>
            </article>
          </template>
          <template v-else>
            <aside class="fg-surface fg-surface--compact fg-stack fg-stack--tight"><strong>{{ copy('待办列表', 'Task list') }}</strong><span>{{ copy('移动布局审查', 'Mobile layout review') }}</span></aside>
            <article class="fg-surface fg-surface--compact fg-stack fg-stack--tight"><strong>{{ copy('布局审查详情', 'Layout review details') }}</strong><p>{{ copy('在窄屏顺序阅读，在宽屏并排显示。', 'Read in order on narrow screens and side by side on wide screens.') }}</p><ElTag>{{ copy('待审核', 'In review') }}</ElTag></article>
          </template>
        </div>
      </div>
      <p class="fnd-note">{{ copy('缩窄视口可查看实际折列。现有主题在 820px 及以下将两个示例转为单列，继续保持文档顺序。', 'Resize the viewport to see the real fold. At 820px and below, the theme turns both examples into one column in document order.') }}</p>
      <template #spec>
        <p v-if="selectedLayout === 'grid'">{{ copy('使用 .fg-container 与 .fg-grid--3。宽屏三列等宽，820px 及以下按原顺序单列显示。', 'Use .fg-container and .fg-grid--3 for three equal columns. At 820px and below, the columns stack in document order.') }}</p>
        <p v-else>{{ copy('使用 .fg-container 与 .fg-grid--sidebar。宽屏列表与详情并排，820px 及以下先读列表，再读详情。', 'Use .fg-container and .fg-grid--sidebar. The list and detail sit side by side on wide screens. At 820px and below, the list comes first.') }}</p>
        <FoundationTokens :title="selectedLayout === 'grid' ? copy('三列栅格 CSS 映射', 'Three-column grid CSS mapping') : copy('列表与详情 CSS 映射', 'List and detail CSS mapping')" :tokens="layoutTokens" />
      </template>
    </MaterialShowcaseContainer>
  </FoundationSection>

  <FoundationSection id="motion" :title="copy('动效', 'Motion')" :description="copy('用短过渡反馈状态，用标准过渡保留浮层显隐的连续性。', 'Use short transitions for state feedback and standard timing for overlay visibility.')">
    <dl class="fnd-measures fnd-motion-specs">
      <div><dt>{{ copy('快速', 'Fast') }}</dt><dd>{{ displayDuration('--uds-motion-fast') }}</dd></div>
      <div><dt>{{ copy('标准', 'Standard') }}</dt><dd>{{ displayDuration('--uds-motion-standard') }}</dd></div>
    </dl>
    <div class="fnd-motion-sample">
      <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="interaction">
        <template #heading><h4>{{ copy('悬停、聚焦与状态', 'Hover, focus & state') }}</h4></template>
        <ElButton class="fnd-motion-button" :plain="!pressed" :type="pressed ? 'primary' : 'default'" :aria-pressed="pressed" @click="pressed = !pressed">{{ pressed ? copy('已选中', 'Selected') : copy('选择工作室', 'Select workspace') }}</ElButton>
        <p class="fnd-note">{{ copy('焦点轮廓立即显示，边框与底色用快速过渡。', 'The focus outline appears immediately. Border and fill use the fast transition.') }}</p>
        <template #spec>
          <p>{{ copy('控件用 Core 的快速时长与标准缓动，键盘焦点轮廓即时显示。', 'Controls use the Core fast duration and standard easing. The keyboard focus outline appears immediately.') }}</p>
          <FoundationTokens :title="copy('快速反馈 CSS 映射', 'Fast feedback CSS mapping')" :tokens="['--uds-motion-fast', '--uds-easing-standard']" />
        </template>
      </MaterialShowcaseContainer>
      <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="overlay">
        <template #heading><h4>{{ copy('浮层显隐', 'Overlay enter / exit') }}</h4></template>
        <ElPopover v-model:visible="motionOpen" trigger="click" placement="top" transition="fnd-motion-reveal">
          <p>{{ copy('列表已更新。', 'The list is up to date.') }}</p>
          <template #reference><ElButton :aria-expanded="motionOpen">{{ copy('更新详情', 'Update details') }}<ElIcon><ArrowDown /></ElIcon></ElButton></template>
        </ElPopover>
        <p class="fnd-note">{{ copy('点按打开或关闭。浮层用标准过渡。', 'Activate the control to open or close. The overlay uses standard timing.') }}</p>
        <template #spec>
          <p>{{ copy('浮层透明度使用 Core 的标准时长与缓动。开启减少动效时取消过渡。', 'Overlay opacity uses the Core standard duration and easing. Reduced motion disables the transition.') }}</p>
          <FoundationTokens :title="copy('浮层过渡 CSS 映射', 'Overlay transition CSS mapping')" :tokens="['--uds-motion-standard', '--uds-easing-standard']" />
        </template>
      </MaterialShowcaseContainer>
      <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="loading">
        <template #heading><h4>{{ copy('加载反馈', 'Loading feedback') }}</h4></template>
        <ElButton :loading="loading" @click="loadSample">{{ copy('模拟刷新', 'Simulate refresh') }}</ElButton>
        <div class="fnd-loading-state" :aria-busy="loading" role="status">
          <ElSkeleton v-if="loading" :rows="1" :animated="!reduceMotion" :aria-label="copy('加载中', 'Loading')" />
          <span v-else>{{ loaded ? copy('刷新完成', 'Refresh complete') : copy('等待刷新', 'Ready to refresh') }}</span>
        </div>
        <template #spec>
          <p>{{ copy('使用 Element Plus Skeleton 表示加载，使用 aria-busy 提示加载状态。开启减少动效时显示静态占位。', 'Use Element Plus Skeleton for loading and aria-busy to announce the state. Reduced motion uses a static placeholder.') }}</p>
        </template>
      </MaterialShowcaseContainer>
    </div>
    <p class="fnd-note" data-motion-preference>{{ reduceMotion ? copy('系统已启用减少动效，示例保留状态并停用过渡与加载动画。', 'Reduced motion is enabled. States remain visible with transitions and loading motion disabled.') : copy('跟随系统减少动效设置。加载动画仅在模拟刷新时播放。', 'Follows the system reduced-motion preference. Loading motion runs only during a refresh.') }}</p>
  </FoundationSection>
</template>
