<script setup lang="ts">
import 'element-plus/theme-chalk/el-icon.css'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass'
import coverageData from '@veyra-ui/theme-flat-glass/coverage'

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

type ThemeSnippetId = 'soft-relief' | 'flat-glass'
const activeSnippetTheme = ref<ThemeSnippetId>('soft-relief')
const copiedSnippet = ref(false)

const coverageSummary = computed(() => ({
  total: coverageData.summary?.total ?? 60,
  epThemed: coverageData.summary?.epThemed ?? 41,
  nativeThemed: coverageData.summary?.nativeThemed ?? 17,
}))

const platforms = computed(() => [
  {
    tag: 'WEB · VANILLA',
    title: copy('原生 CSS 与框架无关 ESM', 'Native CSS & Framework-Free ESM'),
    status: copy('已就绪', 'Ready'),
    active: true,
    body: copy(
      '直接引入主题 CSS 与 @veyra-ui/effects，不依赖 Vue 或 React，支持按需子路径导入与 Tree Shaking。',
      'Import theme stylesheets and @veyra-ui/effects directly with zero framework runtime and tree-shakeable subpaths.',
    ),
  },
  {
    tag: 'VUE 3 + ELEMENT PLUS',
    title: copy('各主题独立封装 V* 组件（内置动效）', 'Per-Theme V* Components (Built-in Motion)'),
    status: copy(`覆盖 ${coverageSummary.value.total} 项`, `${coverageSummary.value.total} Covered`),
    active: true,
    body: copy(
      `每个主题包直接导出专属 V* 组件并内置签名动效与交互函数（保留全部 Element Plus 原生接口），已覆盖 ${coverageSummary.value.epThemed} 项 EP 衍生控件与 ${coverageSummary.value.nativeThemed} 项原生控件。`,
      `Each theme exports its own V* suite with built-in motion and full upstream Element Plus APIs (${coverageSummary.value.epThemed} V* + ${coverageSummary.value.nativeThemed} native controls).`,
    ),
  },
  {
    tag: 'SINGLE STACK',
    title: copy('专注 Vue 3 + Element Plus 单栈体验', 'Focused Vue 3 + Element Plus Architecture'),
    status: copy('已收口', 'Streamlined'),
    active: true,
    body: copy(
      '不保留 React / Web 多平台与多组件库适配分支，由主题包一次性提供 CSS 皮肤、组件封装与动态交互。',
      'Delivers theme CSS, encapsulated components, and interactive motion directly per theme without multi-platform overhead.',
    ),
  },
])

const adapterSnippet = computed(() =>
  activeSnippetTheme.value === 'soft-relief'
    ? `import SoftRelief from '@veyra-ui/theme-soft-relief'\nimport 'element-plus/dist/index.css'\nimport '@veyra-ui/theme-soft-relief/css'\nimport '@veyra-ui/theme-soft-relief/components'\n\n// 全页只在 HTML 根节点初始化一次（light / dark），Portal 浮层自动继承主题\n<html data-veyra-theme="soft-relief" data-theme="light">\n\n// 局部多主题预览作用域才在容器使用 .veyra-soft-relief`
    : `import FlatGlass from '@veyra-ui/theme-flat-glass'\nimport 'element-plus/dist/index.css'\nimport '@veyra-ui/theme-flat-glass/css'\nimport '@veyra-ui/theme-flat-glass/components'\n\n// 全页只在 HTML 根节点初始化一次（smoked / rose / polar-lavender），Portal 浮层自动继承\n<html data-veyra-theme="flat-glass" data-theme="smoked">\n\n// 局部多主题预览作用域才在容器使用 .veyra-flat-glass`,
)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(adapterSnippet.value)
    copiedSnippet.value = true
    window.setTimeout(() => { copiedSnippet.value = false }, 1600)
  } catch {
    copiedSnippet.value = false
  }
}

const adapterRows = computed(() => [
  {
    library: 'Element Plus',
    status: copy('已实现', 'Implemented'),
    ready: true,
    detail: copy(
      `各主题包通过 @veyra-ui/core/vue 与 ./components CSS 入口独立封装 ${coverageSummary.value.epThemed} 项核心控件、内置动效及传送浮层。`,
      `Per-theme Vue V* suite + ./components CSS entry covering ${coverageSummary.value.epThemed} core controls, built-in motion, and body overlays.`,
    ),
  },
  {
    library: 'Ant Design / Naive UI',
    status: copy('架构就绪', 'Planned'),
    ready: false,
    detail: copy(
      '可沿用同构的 adapters/<library>/index.css 契约扩展，不改核心主题包。',
      'Extensible via parallel adapters/<library>/index.css entries without touching core theme CSS.',
    ),
  },
  {
    library: 'Figma · SwiftUI · Compose',
    status: copy('Token 映射', 'Token Spec'),
    ready: false,
    detail: copy(
      '通过 @veyra-ui/core 与各主题 tokens/*.json 结构化令牌导出至原生平台。',
      'Consume structured JSON tokens from @veyra-ui/core and theme tokens/*.json.',
    ),
  },
])

const rules = computed(() => [
  {
    title: copy('不捆绑第三方运行时', 'Zero Bundled Runtimes'),
    body: copy(
      '主题包仅在 peerDependencies 声明可选兼容范围（如 element-plus >=2.8.0 <3），业务项目自行掌控组件库版本。',
      'Theme packages list third-party UI libraries only as optional peerDependencies.',
    ),
  },
  {
    title: copy('HTML 根节点统一继承与局部作用域隔离', 'HTML Root Theme & Local Scope Isolation'),
    body: copy(
      '全页应用在 <html> 设置 data-veyra-theme 与 data-theme 后，teleport 至 body 的 VDialog、VDrawer、VSelect、VPopover 自动继承当前主题；仅多主题局部对照预览时使用 .veyra-flat-glass / .veyra-soft-relief。',
      'Setting data-veyra-theme and data-theme on <html> automatically styles teleported VDialog/VDrawer/VSelect/VPopover overlays; reserve .veyra-* classes for local multi-theme previews.',
    ),
  },
  {
    title: copy('动效与皮肤正交解耦', 'Orthogonal Motion Layer'),
    body: copy(
      '@veyra-ui/effects 独立发包且零外部依赖，既可脱离主题单独安装，也可被多个主题共享同一兼容版本。',
      '@veyra-ui/effects ships standalone with zero dependencies and is shared cleanly across themes.',
    ),
  },
])
</script>

<template>
  <div class="ig-page">
    <header class="ig-hero">
      <h1>{{ copy('平台接入与组件库适配器', 'Platform Integration & Component Adapters') }}</h1>
      <p>
        {{
          copy(
            '主题样式与交互动效保持框架无关；第三方组件库通过独立适配入口替换表层视觉，完整保留原有的键盘交互、表单校验与无障碍行为。',
            'Theme CSS and @veyra-ui/effects stay framework-agnostic; optional adapters reskin third-party libraries without altering behavior.',
          )
        }}
      </p>
    </header>

    <!-- 1. Platform Support -->
    <section class="ig-section">
      <h2>{{ copy('平台与框架接入矩阵', 'Platform & Framework Support') }}</h2>
      <div class="ig-platform-grid">
        <article v-for="item in platforms" :key="item.tag" class="mg-soft-raised ig-platform-card">
          <div class="ig-card-head">
            <code>{{ item.tag }}</code>
            <span class="ig-status" :class="{ 'is-ready': item.active }">{{ item.status }}</span>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.body }}</p>
        </article>
      </div>
    </section>

    <!-- 2. Adapter Mechanism + Coverage Table -->
    <section class="ig-section">
      <h2>{{ copy('组件库换肤机制与适配进度', 'Adapter Pattern & Coverage') }}</h2>
      <div class="ig-adapter-grid">
        <div class="mg-soft-raised ig-snippet-card">
          <div class="ig-snippet-top">
            <nav class="billing-toggle ig-theme-tabs" role="tablist" :aria-label="copy('选择示例主题', 'Select theme snippet')">
              <button
                type="button"
                role="tab"
                :class="{ active: activeSnippetTheme === 'soft-relief' }"
                :aria-selected="activeSnippetTheme === 'soft-relief'"
                @click="activeSnippetTheme = 'soft-relief'"
              >Soft Relief</button>
              <button
                type="button"
                role="tab"
                :class="{ active: activeSnippetTheme === 'flat-glass' }"
                :aria-selected="activeSnippetTheme === 'flat-glass'"
                @click="activeSnippetTheme = 'flat-glass'"
              >Flat Glass</button>
            </nav>

            <button type="button" class="button ig-copy-btn" @click="copyCode">
              <VIcon :size="13" aria-hidden="true"><component :is="copiedSnippet ? Check : CopyDocument" /></VIcon>
              <span>{{ copiedSnippet ? copy('已复制', 'Copied') : copy('复制', 'Copy') }}</span>
            </button>
          </div>

          <pre class="mg-recessed ig-code-well"><code>{{ adapterSnippet }}</code></pre>
        </div>

        <div class="mg-soft-raised ig-table">
          <div v-for="row in adapterRows" :key="row.library" class="ig-table-row">
            <div class="ig-row-head">
              <strong>{{ row.library }}</strong>
              <span class="ig-status" :class="{ 'is-ready': row.ready }">{{ row.status }}</span>
            </div>
            <p>{{ row.detail }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Concise Hard Boundaries -->
    <section class="ig-section">
      <h2>{{ copy('核心接入约束', 'Integration Constraints') }}</h2>
      <div class="ig-rules">
        <div v-for="rule in rules" :key="rule.title" class="ig-rule-row">
          <strong>{{ rule.title }}</strong>
          <p>{{ rule.body }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ig-page {
  padding: 40px 0 72px;
  display: grid;
  gap: 52px;
}

.ig-hero {
  display: grid;
  gap: 14px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--line);
}

.ig-hero h1 {
  margin: 0;
  font-size: clamp(32px, 3.8vw, 46px);
  font-weight: 650;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--fg);
}

.ig-hero p {
  margin: 0;
  max-width: 64ch;
  font-size: 15.5px;
  line-height: 1.72;
  color: var(--muted);
}

.ig-section {
  display: grid;
  gap: 20px;
}

.ig-section h2 {
  margin: 0;
  font-size: clamp(21px, 2.3vw, 26px);
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--fg);
}

.ig-platform-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.ig-platform-card {
  padding: 22px 24px;
  display: grid;
  gap: 10px;
  align-content: start;
  min-width: 0;
}

.ig-card-head,
.ig-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ig-card-head code {
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 11.5px;
  color: var(--muted);
}

.ig-status {
  font-size: 11.5px;
  font-weight: 650;
  padding: 3px 9px;
  border-radius: 999px;
  color: var(--muted);
  background: color-mix(in srgb, var(--fg) 7%, transparent);
  white-space: nowrap;
}

.ig-status.is-ready {
  color: var(--accent);
  background: rgb(var(--glow, 255 158 18) / 0.14);
}

.ig-platform-card h3 {
  margin: 2px 0 0;
  font-size: 17.5px;
  color: var(--fg);
}

.ig-platform-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.68;
  color: var(--muted);
}

.ig-adapter-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 20px;
  align-items: stretch;
}

.ig-snippet-card {
  padding: 20px 22px;
  display: grid;
  gap: 14px;
  align-content: start;
  min-width: 0;
}

.ig-snippet-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ig-theme-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px !important;
  border-radius: 13px !important;
}

.ig-theme-tabs button {
  border: 0;
  background: transparent;
  padding: 6px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ig-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.ig-code-well {
  margin: 0;
  padding: 16px 18px;
  overflow-x: auto;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--fg);
}

.ig-table {
  display: grid;
  min-width: 0;
}

.ig-table-row {
  padding: 18px 22px;
  border-bottom: 1px solid var(--line);
  display: grid;
  gap: 6px;
}

.ig-table-row:last-child {
  border-bottom: 0;
}

.ig-table-row strong {
  font-size: 15px;
  color: var(--fg);
}

.ig-table-row p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.62;
  color: var(--muted);
}

.ig-rules {
  border-top: 1px solid var(--line);
}

.ig-rule-row {
  display: grid;
  grid-template-columns: minmax(180px, 0.38fr) minmax(0, 1fr);
  gap: 18px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
  align-items: baseline;
}

.ig-rule-row strong {
  font-size: 14.5px;
  color: var(--fg);
}

.ig-rule-row p {
  margin: 0;
  font-size: 14px;
  line-height: 1.68;
  color: var(--muted);
}

@media (max-width: 960px) {
  .ig-platform-grid,
  .ig-adapter-grid,
  .ig-rule-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 600px) {
  .ig-page {
    padding: 24px 0 48px;
    gap: 38px;
  }
}
</style>
