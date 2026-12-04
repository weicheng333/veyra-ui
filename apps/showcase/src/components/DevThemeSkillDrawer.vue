<script setup lang="ts">
import '../styles/element-plus'
import '@veyra-ui/theme-soft-relief/components'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { VButton, VDrawer, VIcon } from '@veyra-ui/theme-soft-relief'
import { Check, CopyDocument } from '@element-plus/icons-vue'

const props = defineProps<{
  modelValue: boolean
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

const promptText = computed(() =>
  copy(
    '请使用 veyra-theme-onboarding Skill 分析以上新主题素材（theme-<id>）：补全 7 项基础规范（不含图标）、按提取事实生成视觉材质、结合主题气质校准 @veyra-ui/effects 与组件适配参数，并严格对齐 82 项标准组件与标志性组件；清单外的非标组件先列清单待我确认。',
    'Use the veyra-theme-onboarding Skill to analyze these theme materials (theme-<id>): complete all 7 foundations (excluding icon), fill materials strictly from extracted facts, calibrate @veyra-ui/effects and component adapter params to match the theme personality, and align strictly to the 82 standard components plus signature components (list any extra components for confirmation first).',
  ),
)

const copied = ref(false)
let copyTimer: number | undefined

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(promptText.value)
    copied.value = true
    window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <VDrawer
    v-model="visible"
    direction="ttb"
    size="auto"
    :append-to-body="false"
    class="sr-dev-skill-drawer"
    :title="copy('通过 Skill 引入新主题（仅 DEV 环境）', 'Onboard New Theme via Skill (DEV Only)')"
  >
    <div class="dev-skill-body">
      <div class="dev-skill-meta">
        <span class="dev-skill-badge">Skill</span>
        <code>.agents/skills/veyra-theme-onboarding/SKILL.md</code>
        <span class="dev-skill-hint">{{ copy('直接附带配色、字体、风格词、截图或 CSS 片段即可，无需填输入模板。', 'Pass raw colors, fonts, style notes, screenshots, or CSS snippets directly—no JSON template required.') }}</span>
      </div>

      <div class="dev-skill-prompt-box">
        <div class="dev-skill-prompt-head">
          <strong>{{ copy('触发指令（附上主题素材后发送给 AI）', 'Prompt (send to AI with your raw theme materials)') }}</strong>
          <VButton size="small" class="dev-copy-btn" @click="copyPrompt">
            <VIcon aria-hidden="true"><component :is="copied ? Check : CopyDocument" /></VIcon>
            <span>{{ copied ? copy('已复制', 'Copied') : copy('复制指令', 'Copy Prompt') }}</span>
          </VButton>
        </div>
        <p class="dev-skill-prompt-text">{{ promptText }}</p>
      </div>
    </div>
  </VDrawer>
</template>

<style scoped>
.dev-skill-body {
  display: grid;
  gap: 16px;
  max-width: 1080px;
  margin: 0 auto;
}

.dev-skill-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.dev-skill-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: color-mix(in srgb, var(--accent, #ff9e12) 18%, transparent);
  color: var(--fg);
}

.dev-skill-meta code {
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--lk-well, rgba(128, 128, 128, 0.12));
  color: var(--fg);
  font-size: 12px;
}

.dev-skill-hint {
  color: var(--muted);
}

.dev-skill-prompt-box {
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--soft);
  display: grid;
  gap: 8px;
}

.dev-skill-prompt-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  color: var(--fg);
}

.dev-copy-btn {
  min-height: 30px;
  padding: 4px 12px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dev-skill-prompt-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--fg);
  user-select: all;
}
</style>

<style>
.el-drawer.ttb.sr-dev-skill-drawer {
  width: min(1140px, calc(100vw - 32px)) !important;
  max-height: 82vh;
  margin: 14px auto 0;
  left: 0;
  right: 0;
}

.sr-dev-skill-drawer .el-drawer__header {
  margin-bottom: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.sr-dev-skill-drawer .el-drawer__body {
  padding-top: 8px;
}
</style>
