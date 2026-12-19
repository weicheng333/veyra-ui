<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import 'element-plus/theme-chalk/el-overlay.css'
import 'element-plus/theme-chalk/el-drawer.css'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VDrawer } from '@veyra-ui/theme-soft-relief/drawer'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'

const props = defineProps<{
  modelValue: boolean
  themeId: string
  themeNameZh: string
  themeNameEn: string
  defaultPalette: string
  palettes: readonly string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { locale } = useI18n()
const isZh = computed(() => locale.value === 'zh-CN')
const copy = (zh: string, en: string) => (isZh.value ? zh : en)

const visible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit('update:modelValue', val),
})

const packageName = computed(() => `@veyra-ui/theme-${props.themeId}`)
const skillRelPath = 'skill/SKILL.md'
const skillPath = computed(() => `node_modules/${packageName.value}/${skillRelPath}`)
const installCmd = computed(() => `pnpm add ${packageName.value}`)

const skillCapabilities = computed(() => [
  {
    title: copy('完整视觉与材质设计语言', 'Complete Visual & Material Language'),
    desc: copy(
      `涵盖 ${props.themeNameZh} 的配色模式（${props.palettes.join(' / ')}）、Token 体系、表面材质层次、圆角/排版节奏与主题视觉禁忌。`,
      `Covers ${props.themeNameEn} palettes (${props.palettes.join(' / ')}), tokens, surface materials, typography/radii rhythm, and theme visual locks.`,
    ),
  },
  {
    title: copy('已有组件优先调用与零冲突接入', 'Component-First & Zero-Drift Setup'),
    desc: copy(
      '随包锁定兼容版 Element Plus 与图标（./icons），指导 AI 优先复用 V* 基础与复合模式组件，避免手搓控件或版本冲突。',
      'Ships version-locked Element Plus & icons (./icons), guiding AI to prioritize existing V* components without version drift.',
    ),
  },
  {
    title: copy('缺失业务模块的同源风格延展', 'Same-Origin Extension for Uncovered Modules'),
    desc: copy(
      '遇到组件库未覆盖的饼状图、折线图、复杂数据表格等业务模块时，按当前主题 Token 与材质规范自动延展，确保整站视觉统一。',
      'Extends uncovered modules (pie/line charts, complex data tables, custom views) using live theme tokens and material rules.',
    ),
  },
  {
    title: copy('按场景推荐的动效与模式切换', 'Scenario-Guided Motion & Mode Switchers'),
    desc: copy(
      '提供 VButton/VCard/VInput 等组件 motionEffect 按需切换、点阵/分段模式切换器及点阵能力卡/支付卡等特色组件推荐指南（支持按实际业务合理扩展）。',
      'Covers on-demand motionEffect presets, idiomatic mode/palette switchers, and signature component recommendations without blocking domain extensions.',
    ),
  },
])

const promptText = computed(() =>
  copy(
    `本项目已安装（或即将安装）${packageName.value}。请按以下三步完成该主题包的 AI Skill 接入与强制约束配置：\n1. 定位内置 Skill：安装依赖后，直接从依赖包目录读取内置 Skill 文件 ${skillPath.value}（同目录 references/ 含各组件 motionEffect、模式切换器与特色组件推荐指南，以及 templates/、scripts/）。\n2. 按项目分工配置给前端开发智能体：若由主智能体直接编写前端代码，则将该 Skill 配置给主智能体；若本项目已拆分前端开发子智能体（如 coder 等），则将该 Skill 配置给实际负责写前端代码的子智能体。\n3. 写入 Agent 强制约束：在对应智能体的 Agent 约束文件（如项目 AGENTS.md 或该前端子智能体的 Agent 配置文件）中明确写死——以后每次编写前端代码、开发组件或设计前端界面时，都必须读取并严格按照 ${skillPath.value} 执行；且每次用到其动效对照表中的组件时，必须在设计或编码前查阅表中链接的对应专项说明（只读本次涉及的组件，不用通读整张表）。`,
    `This project uses ${packageName.value}. Complete the built-in Skill onboarding in three steps:\n1. Locate the built-in Skill directly inside the installed package directory at ${skillPath.value} (alongside references/ for per-component motionEffect, mode switchers, and signature components, plus templates/ and scripts/).\n2. Assign the Skill according to this project's agent setup: configure it for the main agent if it writes frontend code directly, or for the dedicated frontend subagent (such as coder) if frontend implementation is delegated.\n3. Add a mandatory rule to that agent's instruction file (e.g. project AGENTS.md or the frontend subagent config) requiring it to read and follow ${skillPath.value} on every frontend coding, component, or UI design task — including reading the linked guide(s) in its motion table before designing or coding whenever those components are used (read only the components involved, not the whole table).`,
  ),
)

const copiedInstall = ref(false)
const copiedPrompt = ref(false)
let installTimer: number | undefined
let promptTimer: number | undefined

async function copyText(text: string, which: 'install' | 'prompt') {
  try {
    await navigator.clipboard.writeText(text)
    if (which === 'install') {
      copiedInstall.value = true
      window.clearTimeout(installTimer)
      installTimer = window.setTimeout(() => { copiedInstall.value = false }, 1800)
    } else {
      copiedPrompt.value = true
      window.clearTimeout(promptTimer)
      promptTimer = window.setTimeout(() => { copiedPrompt.value = false }, 1800)
    }
  } catch {
    if (which === 'install') copiedInstall.value = false
    else copiedPrompt.value = false
  }
}
</script>

<template>
  <VDrawer
    v-model="visible"
    direction="ttb"
    size="auto"
    :append-to-body="true"
    class="veyra-ai-rules-drawer"
    :title="copy(`${themeNameZh} · AI 接入与内置 Skill 说明`, `${themeNameEn} · AI Setup & Built-in Skill`)"
  >
    <div class="ai-rules-body">
      <div class="ai-rules-meta">
        <span class="ai-rules-badge">Built-in Skill</span>
        <code>{{ skillPath }}</code>
        <span class="ai-rules-hint">
          {{
            copy(
              '随 npm 包自动发布，无需额外下载，直接供项目 AI 智能体读取。',
              'Published inside the npm package — ready for your project AI agent to read directly.',
            )
          }}
        </span>
      </div>

      <div class="ai-capabilities-grid" :aria-label="copy('内置 Skill 核心能力', 'Built-in Skill capabilities')">
        <article v-for="cap in skillCapabilities" :key="cap.title" class="ai-cap-card">
          <strong>{{ cap.title }}</strong>
          <p>{{ cap.desc }}</p>
        </article>
      </div>

      <div class="ai-rules-box">
        <div class="ai-rules-head">
          <strong>{{ copy('1. 安装主题包（仅需单包，已内置锁定版 Element Plus 与图标）', '1. Install theme package (single package with locked Element Plus & icons)') }}</strong>
          <VButton size="small" class="ai-copy-btn" @click="copyText(installCmd, 'install')">
            <VIcon aria-hidden="true"><component :is="copiedInstall ? Check : CopyDocument" /></VIcon>
            <span>{{ copiedInstall ? copy('已复制', 'Copied') : copy('复制命令', 'Copy') }}</span>
          </VButton>
        </div>
        <pre class="ai-rules-code"><code>{{ installCmd }}</code></pre>
      </div>

      <div class="ai-rules-box">
        <div class="ai-rules-head">
          <strong>{{ copy('2. 复制接入提示词（让目标项目的 AI 自动定位 Skill 并绑定到对应前端智能体）', '2. Copy onboarding prompt (binds the built-in Skill to your frontend agent)') }}</strong>
          <VButton size="small" class="ai-copy-btn" @click="copyText(promptText, 'prompt')">
            <VIcon aria-hidden="true"><component :is="copiedPrompt ? Check : CopyDocument" /></VIcon>
            <span>{{ copiedPrompt ? copy('已复制', 'Copied') : copy('复制提示词', 'Copy Prompt') }}</span>
          </VButton>
        </div>
        <p class="ai-rules-prompt">{{ promptText }}</p>
      </div>
    </div>
  </VDrawer>
</template>

<style scoped>
.ai-rules-body {
  display: grid;
  gap: 14px;
  max-width: 1080px;
  margin: 0 auto;
}

.ai-rules-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.ai-rules-badge {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: color-mix(in srgb, var(--accent, var(--fg-accent-primary, #6c78ff)) 18%, transparent);
  color: var(--fg, var(--fg-text-primary, #eef0f7));
}

.ai-rules-meta code {
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--lk-well, var(--fg-surface-deep, rgba(128, 128, 128, 0.14)));
  color: var(--fg, var(--fg-text-primary, #eef0f7));
  font-size: 12px;
}

.ai-rules-hint {
  color: var(--muted, var(--fg-text-secondary, #a3a7b6));
}

.ai-capabilities-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 820px) {
  .ai-capabilities-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.ai-cap-card {
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--line, var(--fg-divider, rgba(255, 255, 255, 0.12)));
  background: var(--soft, var(--fg-surface-deep, rgba(255, 255, 255, 0.04)));
  display: grid;
  gap: 6px;
  align-content: start;
}

.ai-cap-card strong {
  font-size: 13px;
  color: var(--fg, var(--fg-text-primary, #eef0f7));
}

.ai-cap-card p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--muted, var(--fg-text-secondary, #a3a7b6));
}

.ai-rules-box {
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--line, var(--fg-divider, rgba(255, 255, 255, 0.12)));
  background: var(--soft, var(--fg-surface-deep, rgba(255, 255, 255, 0.04)));
  display: grid;
  gap: 10px;
}

.ai-rules-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  color: var(--fg, var(--fg-text-primary, #eef0f7));
}

.ai-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ai-rules-code {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--lk-well, var(--fg-code-bg, rgba(0, 0, 0, 0.24)));
  color: var(--fg, var(--fg-text-primary, #eef0f7));
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 13px;
  overflow-x: auto;
}

.ai-rules-prompt {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--fg, var(--fg-text-primary, #eef0f7));
  white-space: pre-line;
  user-select: all;
}
</style>

<style>
.el-drawer.ttb.veyra-ai-rules-drawer {
  width: min(1140px, calc(100vw - 32px)) !important;
  max-height: 82vh;
  margin: 14px auto 0;
  left: 0;
  right: 0;
}

.veyra-ai-rules-drawer .el-drawer__header {
  margin-bottom: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line, var(--fg-divider, rgba(255, 255, 255, 0.12)));
}

.veyra-ai-rules-drawer .el-drawer__body {
  padding-top: 8px;
}
</style>
