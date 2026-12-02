<template>
  <section class="quick-start-section" :class="`is-${variant}`">
    <div class="section-head">
      <div>
        <div class="eyebrow">{{ t('quick.eyebrow') }}</div>
        <h2 class="title-nowrap">{{ t('quick.title') }}</h2>
        <p>{{ quickLead }}</p>
      </div>
      <span class="quick-mode-tag">{{ t('quick.modeTag') }} · {{ modeLabel }}</span>
    </div>

    <div
      :class="variant === 'soft-relief' ? 'billing-toggle quick-sr-tabs' : 'fg-segmented quick-tabs'"
      role="tablist"
      :aria-label="t('samples.usageMode')"
    >
      <button
        v-for="value in QUICK_MODES"
        :key="value"
        type="button"
        role="tab"
        :class="variant === 'soft-relief' ? { active: quickMode === value } : ['fg-segmented-item', { 'is-active': quickMode === value }]"
        :aria-selected="quickMode === value"
        @click="quickMode = value"
      >{{ modeLabels[value] }}</button>
    </div>

    <p class="quick-callout">{{ effectsCallout }}</p>

    <div class="quick-code-grid">
      <CodeBlock :title="t('quick.install')" :code="quickInstallCode" />
      <CodeBlock :title="t('quick.importOrder')" :code="quickImportCode" />
    </div>
    <CodeBlock :title="useBlockTitle" :code="quickUseCode" />
    <p class="quick-note">{{ paletteNote }}</p>
    <CodeBlock :title="paletteTitle" :code="quickPaletteCode" />
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeBlock from './CodeBlock.vue'

const props = withDefaults(defineProps<{
  themeId?: 'flat-glass' | 'soft-relief'
  variant?: 'flat-glass' | 'soft-relief'
}>(), {
  themeId: 'flat-glass',
  variant: 'flat-glass',
})

const { t, locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

type QuickMode = 'full' | 'css-only'
const QUICK_MODES: QuickMode[] = ['full', 'css-only']
const quickMode = ref<QuickMode>('full')

const modeLabels = computed<Record<QuickMode, string>>(() => ({
  full: copy('完整主题体验 (V* 组件 + JS 动效)', 'Complete Experience (V* + JS Motion)'),
  'css-only': copy('仅引入 CSS (无 JS 动效)', 'CSS Only (Static)'),
}))
const modeLabel = computed(() => modeLabels.value[quickMode.value])

const QUICK_BY_THEME: Record<'flat-glass' | 'soft-relief', Record<QuickMode, { install: string; imports: string; use: string }>> = {
  'flat-glass': {
    full: {
      install: `# 安装 Element Plus 与极简深色玻璃主题包（内置 V* 封装组件与签名动效）
# 注：@veyra-ui/effects 已随主题包自动安装；组件自带磁吸/粘连切换/聚光，无需手动挂载。
pnpm add element-plus @veyra-ui/theme-flat-glass`,
      imports: `// main.ts — 1) Element Plus 基础 CSS → 2) 主题 CSS & 组件皮肤 → 3) 注册主题 V* 组件 → 4) 初始化 <html>
import { createApp } from 'vue'
import FlatGlass from '@veyra-ui/theme-flat-glass'
import App from './App.vue'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'

// 全页主题只在 HTML 根节点初始化一次（smoked / rose / polar-lavender）
document.documentElement.dataset.veyraTheme = 'flat-glass'
document.documentElement.dataset.theme = 'smoked'

createApp(App).use(FlatGlass).mount('#app')`,
      use: `<!-- App.vue — 直接使用 V* 组件，主题动效已在组件内部自动绑定与清理 -->
<script setup lang="ts">
import { ref } from 'vue'
import { VButton, VCard, VInput, VSegmented, VTable, VTableColumn } from '@veyra-ui/theme-flat-glass'

const name = ref('Living Room Hub')
const mode = ref('auto')
const options = [{ label: 'Auto', value: 'auto' }, { label: 'Manual', value: 'manual' }]
const rows = [{ device: 'Gateway', status: 'Online' }]
<\/script>

<template>
  <VCard style="padding: 24px">
    <VSegmented v-model="mode" :options="options" />
    <VInput v-model="name" />
    <VTable :data="rows" size="small">
      <VTableColumn prop="device" label="Device" />
      <VTableColumn prop="status" label="Status" />
    </VTable>
    <VButton type="primary">Sync Scene</VButton>
  </VCard>
</template>`,
    },
    'css-only': {
      install: `# 仅引入静态 CSS 与基础 Token
# 注意：仅引入 CSS 不会启动依赖 JS 的动效（磁吸、粘连胶囊、指针聚光等）
pnpm add @veyra-ui/theme-flat-glass`,
      imports: `// main.ts — 仅静态主题 CSS（可按需追加 rose / polar-lavender 配色）
import '@veyra-ui/theme-flat-glass/css'

// 在 index.html 或入口初始化 HTML 根节点：
// <html data-veyra-theme="flat-glass" data-theme="smoked">`,
      use: `<!-- 原生 HTML / 静态材质与 CSS 过渡（无 JS 动效） -->
<button class="fg-button">Connect</button>
<article class="fg-card">…</article>
<div class="fg-surface fg-surface--spec">…</div>`,
    },
  },
  'soft-relief': {
    full: {
      install: `# 安装 Element Plus 与柔感浮雕主题包（内置 V* 组件与 Lumen 光影动效）
# 注：VButton、VInput（光标追光）、VSegmented、VCard 已内建 Lumen 动效函数并自动清理。
pnpm add element-plus @veyra-ui/theme-soft-relief`,
      imports: `// main.ts — 1) Element Plus 基础 CSS → 2) 柔感浮雕 CSS & 组件皮肤 → 3) 注册主题 V* 组件 → 4) 初始化 <html>
import { createApp } from 'vue'
import SoftRelief from '@veyra-ui/theme-soft-relief'
import App from './App.vue'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'

// 全页主题只在 HTML 根节点初始化一次（light / dark）
document.documentElement.dataset.veyraTheme = 'soft-relief'
document.documentElement.dataset.theme = 'light'

createApp(App).use(SoftRelief).mount('#app')`,
      use: `<!-- App.vue — 直接使用 V* 组件，Lumen 光标追光 / 轮廓流光在组件内自动挂载与卸载 -->
<script setup lang="ts">
import { ref } from 'vue'
import { VButton, VInput, VOption, VSegmented, VSelect, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'

const query = ref('')
const role = ref('admin')
const cycle = ref('yearly')
const cycles = [{ label: 'Monthly', value: 'monthly' }, { label: 'Yearly', value: 'yearly' }]
const rows = [{ id: 'SR-01', name: 'Button', status: 'Ready' }]
<\/script>

<template>
  <main style="display: grid; gap: 16px; padding: 24px">
    <VSegmented v-model="cycle" :options="cycles" />
    <VInput v-model="query" type="search" placeholder="Search assets…" />
    <VSelect v-model="role">
      <VOption label="Admin" value="admin" />
      <VOption label="Editor" value="editor" />
    </VSelect>
    <VTable :data="rows" border>
      <VTableColumn prop="id" label="ID" width="100" />
      <VTableColumn prop="name" label="Component" />
      <VTableColumn prop="status" label="Status" />
    </VTable>
    <VButton type="primary">Save Settings</VButton>
  </main>
</template>`,
    },
    'css-only': {
      install: `# 仅引入静态 CSS 与微浮雕样式配方
# 注意：仅引入 CSS 不会启动 Lumen 轮廓流光与光标追光等 JS 动效
pnpm add @veyra-ui/theme-soft-relief`,
      imports: `// main.ts — 仅静态主题 CSS
import '@veyra-ui/theme-soft-relief/css'

// 在 index.html 或入口初始化 HTML 根节点：
// <html data-veyra-theme="soft-relief" data-theme="light">`,
      use: `<!-- 原生 HTML / 静态微浮雕与 CSS 过渡（无 JS 轮廓流光） -->
<button class="button button-primary">Explore</button>
<article class="portal-card">…</article>
<div class="mg-soft-raised">…</div>`,
    },
  },
}

const quickLead = computed(() =>
  props.themeId === 'soft-relief'
    ? copy(
        '推荐按「完整主题体验」顺序接入：引入柔感浮雕 CSS 与内置 Lumen 动效的 V* 组件，在 <html> 初始化一次主题即可。',
        'Follow the Complete Experience path: import Soft Relief CSS and its V* components (with built-in Lumen motion), and initialize <html> once.',
      )
    : copy(
        '推荐按「完整主题体验」顺序接入：引入极简深色玻璃 CSS 与内置交互动效的 V* 组件，在 <html> 初始化一次主题即可。',
        'Follow the Complete Experience path: import Flat Glass CSS and its V* components (with built-in motion), and initialize <html> once.',
      ),
)

const effectsCallout = computed(() =>
  quickMode.value === 'full'
    ? copy(
        '封装边界说明：每个主题包已直接内置 @veyra-ui/effects 共享算法与主题专属逻辑（如 Soft Relief VInput 光标追光、VSegmented 粘连/流光切换），组件卸载时自动清理；仅当业务代码需要对原生 DOM 自定义调用时，才按需使用 @veyra-ui/effects/* 或主题 /capabilities 入口。',
        'Packaging note: each theme package embeds @veyra-ui/effects and its theme-specific logic inside its V* components with automatic cleanup on unmount. Import @veyra-ui/effects/* or theme /capabilities only for custom raw DOM hooks.',
      )
    : copy(
        '提示：只引入 CSS 可独立渲染全部静态视觉材质与基础过渡，但不会启动依赖 JS 的交互动效（如 Soft Relief 的 Lumen 轮廓流光/光标追光，或 Flat Glass 的磁吸/粘连胶囊/指针聚光）。',
        'Note: CSS-only usage renders all static tokens, surfaces, and CSS transitions, but will NOT start JS-dependent motion.',
      ),
)

const useBlockTitle = computed(() =>
  quickMode.value === 'full'
    ? copy('3. 直接使用主题内置动效的 V* 组件', '3. Use theme V* components with built-in motion')
    : t('quick.use'),
)

const quickInstallCode = computed(() => QUICK_BY_THEME[props.themeId][quickMode.value].install)
const quickImportCode = computed(() => QUICK_BY_THEME[props.themeId][quickMode.value].imports)
const quickUseCode = computed(() => QUICK_BY_THEME[props.themeId][quickMode.value].use)

const paletteTitle = computed(() =>
  props.themeId === 'soft-relief'
    ? copy('切换浅色 / 深色模式（与局部并存示例）', 'Switch Light / Dark Mode (+ Local Preview Scope)')
    : copy('切换平级配色（与局部并存示例）', 'Switch Peer Palettes (+ Local Preview Scope)'),
)

const paletteNote = computed(() =>
  props.themeId === 'soft-relief'
    ? copy(
        '全页应用通过修改 HTML 根节点的 data-theme 在浅色暖珀（light）与深色暗夜（dark）之间切换；若同一页面需局部并存对照，才在局部容器使用 .veyra-soft-relief。',
        'Whole-page apps toggle data-theme ("light" / "dark") on <html>. Use .veyra-soft-relief on a local container only for side-by-side multi-theme previews.',
      )
    : copy(
        '全页应用通过修改 HTML 根节点的 data-theme 在 smoked / rose / polar-lavender 之间切换（需引入对应配色 CSS）；若同一页面需局部并存对照，才在局部容器使用 .veyra-flat-glass。',
        'Whole-page apps switch data-theme ("smoked" / "rose" / "polar-lavender") on <html>. Use .veyra-flat-glass on a local container only for side-by-side multi-palette previews.',
      ),
)

const quickPaletteCode = computed(() =>
  props.themeId === 'soft-relief'
    ? `<!-- 1. 全页模式：只在 <html> 初始化一次，切换 data-theme 即可重绘含 Portal 浮层在内的全部组件 -->
<html data-veyra-theme="soft-relief" data-theme="light">
<html data-veyra-theme="soft-relief" data-theme="dark">

<!-- 2. 局部多主题并存预览载体（非全页接入方式，内部弹窗建议指定 append-to） -->
<section class="veyra-soft-relief" data-theme="dark">…</section>`
    : `// 1. 全页模式：引入可选配色后，只在 <html> 切换 data-theme
import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'

<html data-veyra-theme="flat-glass" data-theme="polar-lavender">

<!-- 2. 局部多配色并存预览载体（非全页接入方式） -->
<section class="veyra-flat-glass" data-theme="rose">
  <div class="fg-card">rose</div>
  <div class="veyra-flat-glass fg-card" data-theme="smoked">smoked</div>
</section>`,
)
</script>

<style scoped>
.quick-sr-tabs {
  margin-bottom: 14px;
}
.quick-callout {
  margin: 0 0 18px;
  padding: 12px 15px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.65;
  background: color-mix(in srgb, var(--fg, var(--fg-text-primary, #e7e7e9)) 6%, transparent);
  border: 1px solid var(--line, var(--fg-divider, rgba(255, 255, 255, 0.12)));
}
.quick-start-section.is-soft-relief {
  color: var(--fg);
}
</style>
