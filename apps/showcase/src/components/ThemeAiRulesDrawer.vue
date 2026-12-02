<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import { VButton, VDrawer, VIcon } from '@veyra-ui/theme-soft-relief'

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
const skillPath = computed(() => `node_modules/${packageName.value}/skill/SKILL.md`)
const installCmd = computed(() => `pnpm add ${packageName.value}`)

const promptText = computed(() =>
  copy(
    `请阅读当前项目中的 ${skillPath.value}，将该 Skill 持久化安装到本项目 .agents/skills/veyra-ui-consumer/，并按规范完成 ${props.themeNameZh}（${packageName.value}）初始化：检查 package.json（确保未单独安装冲突的 element-plus），在 src/main.ts 引入 ${packageName.value}/style.css 并初始化 <html data-veyra-theme="${props.themeId}" data-theme="${props.defaultPalette}"> 与 <VConfigProvider>，生成本项目 AGENTS.md UI 约束与 scripts/check-veyra-usage.mjs 检查脚本，最后运行一次静态校验确认通过。`,
    `Read ${skillPath.value} in this project, persist the skill into .agents/skills/veyra-ui-consumer/, and initialize ${props.themeNameEn} (${packageName.value}): verify package.json has no separate conflicting element-plus dependency, import ${packageName.value}/style.css in src/main.ts, mount <html data-veyra-theme="${props.themeId}" data-theme="${props.defaultPalette}"> and <VConfigProvider>, generate project AGENTS.md UI rules plus scripts/check-veyra-usage.mjs, and run the static check to verify.`,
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
    :title="copy(`${themeNameZh} · AI 接入与规范初始化`, `${themeNameEn} · AI Setup & Rules`)"
  >
    <div class="ai-rules-body">
      <div class="ai-rules-meta">
        <span class="ai-rules-badge">Skill</span>
        <code>{{ skillPath }}</code>
        <span class="ai-rules-hint">
          {{
            copy(
              `已内置锁定兼容版本 Element Plus 与图标（./icons），可选配色：${palettes.join(' / ')}。`,
              `Ships version-locked Element Plus & icons (./icons); available themes: ${palettes.join(' / ')}.`,
            )
          }}
        </span>
      </div>

      <div class="ai-rules-box">
        <div class="ai-rules-head">
          <strong>{{ copy('1. 安装主题包（仅需此单包，无需单独装 element-plus）', '1. Install theme package (single package, no separate element-plus needed)') }}</strong>
          <VButton size="small" class="ai-copy-btn" @click="copyText(installCmd, 'install')">
            <VIcon aria-hidden="true"><component :is="copiedInstall ? Check : CopyDocument" /></VIcon>
            <span>{{ copiedInstall ? copy('已复制', 'Copied') : copy('复制命令', 'Copy') }}</span>
          </VButton>
        </div>
        <pre class="ai-rules-code"><code>{{ installCmd }}</code></pre>
      </div>

      <div class="ai-rules-box">
        <div class="ai-rules-head">
          <strong>{{ copy('2. 持久化安装 Skill 并自动建立规范（复制发给目标项目的 AI）', '2. Persist Skill & initialize rules (send this prompt to your project AI)') }}</strong>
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
  line-height: 1.65;
  color: var(--fg, var(--fg-text-primary, #eef0f7));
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
