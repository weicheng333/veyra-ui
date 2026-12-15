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
    <CodeBlock class="quick-code-later quick-code-later--usage" :title="useBlockTitle" :code="quickUseCode" />
    <p class="quick-note">{{ paletteNote }}</p>
    <CodeBlock class="quick-code-later" :title="paletteTitle" :code="quickPaletteCode" />
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeBlock from './CodeBlock.vue'

const props = withDefaults(defineProps<{
  themeId?: string
  variant?: 'flat-glass' | 'soft-relief'
  palettes?: string[]
}>(), {
  themeId: 'flat-glass',
  variant: 'flat-glass',
  palettes: () => ['light', 'dark'],
})

const { t, locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

type QuickMode = 'full' | 'css-only'
const QUICK_MODES: QuickMode[] = ['full', 'css-only']
const quickMode = ref<QuickMode>('full')

const modeLabels = computed<Record<QuickMode, string>>(() => ({
  full: copy('完整主题体验 (V* 组件 + JS 动效)', 'Complete Experience (V* + JS Motion)'),
  'css-only': copy('仅主题资源（不含组件）', 'Theme resources only (no components)'),
}))
const modeLabel = computed(() => modeLabels.value[quickMode.value])

const QUICK_BY_THEME: Record<'flat-glass' | 'soft-relief', Record<QuickMode, { install: string; imports: string; use: string }>> = {
  'flat-glass': {
    full: {
      install: `# 安装极简深色玻璃主题包（自动安装兼容版本 Element Plus、图标与共享动效依赖）
# 注：@veyra-ui/effects 与兼容版本 element-plus 已随主题包自动安装，无需单独安装 element-plus。
pnpm add @veyra-ui/theme-flat-glass`,
      imports: `// main.ts — 1) 引入统一单行样式入口 → 2) 注册主题 V* 组件 → 3) 初始化 <html>
import { createApp } from 'vue'
import FlatGlass from '@veyra-ui/theme-flat-glass'
import App from './App.vue'
import '@veyra-ui/theme-flat-glass/style.css'

// 全页主题只在 HTML 根节点初始化一次（smoked / rose / polar-lavender）
document.documentElement.dataset.veyraTheme = 'flat-glass'
document.documentElement.dataset.theme = 'smoked'

createApp(App).use(FlatGlass).mount('#app')`,
      use: `<!-- App.vue — 直接使用 V* 组件，主题动效已在组件内部自动绑定与清理 -->
<script setup lang="ts">
import { ref } from 'vue'
import { VButton, VCard, VConfigProvider, VInput, VSegmented, VTable, VTableColumn } from '@veyra-ui/theme-flat-glass'

const name = ref('Living Room Hub')
const mode = ref('auto')
const options = [{ label: 'Auto', value: 'auto' }, { label: 'Manual', value: 'manual' }]
const rows = [{ device: 'Gateway', status: 'Online' }]
<\/script>

<template>
  <VConfigProvider>
  <VCard style="padding: 24px">
    <VSegmented v-model="mode" :options="options" />
    <VInput v-model="name" />
    <VTable :data="rows" size="small" border style="max-width: 640px">
      <VTableColumn prop="device" label="Device" />
      <VTableColumn prop="status" label="Status" />
    </VTable>
    <VButton type="primary">Sync Scene</VButton>
  </VCard>
  </VConfigProvider>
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
<div class="fg-surface fg-surface--spec">Static material sample</div>`,
    },
  },
  'soft-relief': {
    full: {
      install: `# 安装柔感浮雕主题包（自动安装兼容版本 Element Plus、图标与共享动效依赖）
# 注：V* 组件按自身能力自动挂载主题动效，VInput 的焦点追光可通过 caretGlow 配置并自动清理，无需单独安装 element-plus。
pnpm add @veyra-ui/theme-soft-relief`,
      imports: `// main.ts — 1) 引入统一单行样式入口 → 2) 注册主题 V* 组件 → 3) 初始化 <html>
import { createApp } from 'vue'
import SoftRelief from '@veyra-ui/theme-soft-relief'
import App from './App.vue'
import '@veyra-ui/theme-soft-relief/style.css'

// 全页主题只在 HTML 根节点初始化一次（light / dark）
document.documentElement.dataset.veyraTheme = 'soft-relief'
document.documentElement.dataset.theme = 'light'

createApp(App).use(SoftRelief).mount('#app')`,
      use: `<!-- App.vue — 直接使用 V* 组件，Lumen 光标追光 / 轮廓流光在组件内自动挂载与卸载 -->
<script setup lang="ts">
import { ref } from 'vue'
import { VButton, VConfigProvider, VInput, VOption, VSegmented, VSelect, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'

const query = ref('')
const role = ref('admin')
const cycle = ref('yearly')
const cycles = [{ label: 'Monthly', value: 'monthly' }, { label: 'Yearly', value: 'yearly' }]
const rows = [{ id: 'SR-01', name: 'Button', status: 'Ready' }]
<\/script>

<template>
  <VConfigProvider>
  <main style="display: grid; gap: 16px; padding: 24px">
    <VSegmented v-model="cycle" :options="cycles" />
    <VInput v-model="query" type="search" :caret-glow="true" placeholder="Search assets…" />
    <VSelect v-model="role">
      <VOption label="Admin" value="admin" />
      <VOption label="Editor" value="editor" />
    </VSelect>
    <VTable :data="rows" border style="max-width: 640px">
      <VTableColumn prop="id" label="ID" width="100" />
      <VTableColumn prop="name" label="Component" />
      <VTableColumn prop="status" label="Status" />
    </VTable>
    <VButton type="primary">Save Settings</VButton>
  </main>
  </VConfigProvider>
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
<div class="mg-soft-raised">Static material sample</div>`,
    },
  },
}

const genericSnippets = computed<Record<QuickMode, { install: string; imports: string; use: string }>>(() => {
  const pkg = `@veyra-ui/theme-${props.themeId}`
  const defaultPalette = props.palettes[0] ?? 'light'
  return {
    full: {
      install: `pnpm add ${pkg}`,
      imports: `// main.ts\nimport { createApp } from 'vue'\nimport ThemePlugin from '${pkg}'\nimport App from './App.vue'\nimport '${pkg}/style.css'\n\ndocument.documentElement.dataset.veyraTheme = '${props.themeId}'\ndocument.documentElement.dataset.theme = '${defaultPalette}'\n\ncreateApp(App).use(ThemePlugin).mount('#app')`,
      use: `<script setup lang="ts">\nimport { ref } from 'vue'\nimport { VButton, VCard, VInput } from '${pkg}'\n\nconst value = ref('')\n<\/script>\n\n<template>\n  <VCard>\n    <VInput v-model="value" placeholder="Search…" />\n    <VButton type="primary">Confirm</VButton>\n  </VCard>\n</template>`,
    },
    'css-only': {
      install: `pnpm add ${pkg}`,
      imports: `import '${pkg}/css'\n\n// <html data-veyra-theme="${props.themeId}" data-theme="${defaultPalette}">`,
      use: `<!-- Static CSS custom properties and extracted materials -->\n<div class="veyra-${props.themeId}" data-theme="${defaultPalette}">…</div>`,
    },
  }
})

const quickLead = computed(() =>
  props.themeId === 'soft-relief'
    ? copy(
        '推荐按「完整主题体验」顺序接入：引入柔感浮雕 CSS 与内置 Lumen 动效的 V* 组件，在 <html> 初始化一次主题即可。',
        'Follow the Complete Experience path: import Soft Relief CSS and its V* components (with built-in Lumen motion), and initialize <html> once.',
      )
    : props.themeId === 'flat-glass'
      ? copy(
          '推荐按「完整主题体验」顺序接入：引入极简深色玻璃 CSS 与内置交互动效的 V* 组件，在 <html> 初始化一次主题即可。',
          'Follow the Complete Experience path: import Flat Glass CSS and its V* components (with built-in motion), and initialize <html> once.',
        )
      : copy(
          `推荐按「完整主题体验」顺序接入：引入 @veyra-ui/theme-${props.themeId} 样式与 V* 组件，在 <html> 初始化一次主题即可。`,
          `Follow the Complete Experience path: import @veyra-ui/theme-${props.themeId} CSS and V* components, and initialize <html> once.`,
        ),
)

const effectsCallout = computed(() =>
  quickMode.value === 'full'
    ? copy(
        '封装边界说明：每个主题包依赖独立的 @veyra-ui/effects 共享算法包，并在 V* 组件中集成主题专属逻辑（如 Soft Relief VInput 光标追光、VSegmented 粘连/流光切换），组件卸载时自动清理；仅当业务代码需要对原生 DOM 自定义调用时，才按需使用 @veyra-ui/effects/* 或主题 /capabilities 入口。',
        'Packaging note: each theme package depends on the independent @veyra-ui/effects package and integrates theme-specific logic in its V* components with automatic cleanup on unmount. Import @veyra-ui/effects/* or theme /capabilities only for custom raw DOM hooks.',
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

const activeSnippetSet = computed(() =>
  (props.themeId === 'flat-glass' || props.themeId === 'soft-relief'
    ? QUICK_BY_THEME[props.themeId]
    : genericSnippets.value)[quickMode.value],
)

const quickInstallCode = computed(() => activeSnippetSet.value.install)
const quickImportCode = computed(() => activeSnippetSet.value.imports)
const quickUseCode = computed(() => activeSnippetSet.value.use)

const paletteTitle = computed(() =>
  props.themeId === 'soft-relief'
    ? copy('切换浅色 / 深色模式', 'Switch Light / Dark Mode')
    : copy('切换平级配色', 'Switch Peer Palettes'),
)

const paletteNote = computed(() =>
  props.themeId === 'soft-relief'
    ? copy(
        '全页应用通过修改 HTML 根节点的 data-theme 在浅色暖珀（light）与深色暗夜（dark）之间切换；若同一页面需局部并存对照，才在局部容器使用 .veyra-soft-relief。',
        'Whole-page apps toggle data-theme ("light" / "dark") on <html>. Use .veyra-soft-relief on a local container only for side-by-side multi-theme previews.',
      )
    : props.themeId === 'flat-glass'
      ? copy(
          '全页应用通过修改 HTML 根节点的 data-theme 在 smoked / rose / polar-lavender 之间切换（需引入对应配色 CSS）；若同一页面需局部并存对照，才在局部容器使用 .veyra-flat-glass。',
          'Whole-page apps switch data-theme ("smoked" / "rose" / "polar-lavender") on <html>. Use .veyra-flat-glass on a local container only for side-by-side multi-palette previews.',
        )
      : copy(
          `全页应用通过修改 HTML 根节点的 data-theme 在 ${props.palettes.join(' / ')} 之间切换；局部并存时在容器上添加 .veyra-${props.themeId}。`,
          `Whole-page apps toggle data-theme (${props.palettes.join(' / ')}) on <html>; for local side-by-side scopes, wrap containers with .veyra-${props.themeId}.`,
        ),
)

const quickPaletteCode = computed(() => {
  const id = props.themeId
  const values = id === 'soft-relief' ? ['light', 'dark']
    : id === 'flat-glass' ? ['smoked', 'rose', 'polar-lavender'] : props.palettes
  const imports = id === 'flat-glass'
    ? "import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'\nimport '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'\n\n" : ''
  const switcherHint = id === 'soft-relief'
    ? `\n\n// Recommended topbar switch: dot-morph toggle (<button data-theme-toggle role="switch" @click="setTheme(...)" />)\n// import '@veyra-ui/effects/lumen-rim.css'\n// import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'\n// mountSoftReliefLumen(document.documentElement, { interactiveRim: false })`
    : id === 'flat-glass'
      ? `\n\n// Recommended header switcher: <VSegmented v-model="palette" size="small" :options="[...]" />`
      : ''
  return `${imports}// main.ts — keep one theme family on the HTML root
document.documentElement.dataset.veyraTheme = '${id}'
document.documentElement.dataset.theme = '${values[0] ?? 'light'}'

// Call with one of: ${values.join(', ')}
export function setTheme(value: ${values.map(value => `'${value}'`).join(' | ') || 'string'}) {
  document.documentElement.dataset.theme = value
}${switcherHint}`
})

</script>

<style scoped>
@media screen {
  /* Keep code, copy controls and search semantics in the DOM; skip offscreen paint. */
  .quick-code-later {
    content-visibility: auto;
    contain-intrinsic-block-size: auto 14rem;
  }
  .quick-code-later--usage {
    contain-intrinsic-block-size: auto 35rem;
  }
}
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
