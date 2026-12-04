<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Connection, Collection, Document, SetUp } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VTooltip } from '@veyra-ui/theme-flat-glass/tooltip'
import 'element-plus/theme-chalk/el-tooltip.css'
import 'element-plus/theme-chalk/el-popper.css'
import type { MaterialPanel } from './material-panels'

const props = defineProps<{ panels: MaterialPanel[]; active: MaterialPanel | null; prefix: string; specLabel?: string; componentDetails?: boolean }>()
defineEmits<{ toggle: [panel: MaterialPanel] }>()
const { locale } = useI18n()
const labels = {
  spec: ['规范与适配', 'Specifications & adapter', Collection],
  api: ['API', 'API', SetUp],
  adapter: ['适配', 'Compatibility', Connection],
  code: ['展开代码', 'Expand code', Document],
} as const

function label(panel: MaterialPanel) {
  const chinese = locale.value === 'zh-CN'
  if (panel === 'spec' && props.specLabel) return props.specLabel
  if (panel === 'spec' && props.componentDetails && props.panels.includes('adapter')) {
    return chinese ? '设计规范' : 'Design guidelines'
  }
  return labels[panel][chinese ? 0 : 1]
}
</script>

<template>
  <div class="material-toolbar" :class="{ 'has-custom-spec': specLabel, 'is-icon-toolbar': componentDetails }"
    data-lk-off role="group" :aria-label="locale === 'zh-CN' ? '规范与代码工具栏' : 'Specifications and code toolbar'">
    <VTooltip v-for="panel in panels" :key="panel" :disabled="!componentDetails" :content="label(panel)"
      :trigger="['hover', 'focus']" placement="top" :show-after="150">
      <button
        :id="prefix + '-' + panel + '-trigger'"
        type="button"
        :data-material-action="panel"
        :aria-label="label(panel)"
        :aria-expanded="active === panel"
        :aria-controls="prefix + '-' + panel"
        @click="$emit('toggle', panel)"
      >
        <VIcon aria-hidden="true"><component :is="labels[panel][2]" /></VIcon>
        <span v-if="!componentDetails">{{ label(panel) }}</span>
      </button>
    </VTooltip>
  </div>
</template>

<style scoped>
.material-toolbar {
  --mt-fg: var(--fg, var(--fg-text-primary, var(--lg-text-primary, #e7e7e9)));
  --mt-muted: var(--muted, var(--fg-text-secondary, var(--lg-text-secondary, #9999a2)));
  --mt-accent: var(--accent, var(--fg-accent-primary, var(--lg-accent-primary, #f56a1c)));
  --mt-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.1)));
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px 12px;
  border-block-start: 1px solid var(--mt-line);
}
.material-toolbar.has-custom-spec { flex-wrap: wrap; }
.material-toolbar.is-icon-toolbar {
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px;
  padding: 3px 0;
  border-block-start: 0;
  overflow: visible;
}
.material-toolbar.is-icon-toolbar button {
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 8px;
  font-size: 18px;
}
.material-toolbar button {
  display: inline-flex;
  align-items: center;
  flex: none;
  white-space: nowrap;
  gap: 6px;
  padding: 6px 12px;
  min-height: 36px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--mt-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 150ms ease, background 150ms ease;
}
.material-toolbar button:hover,
.material-toolbar button[aria-expanded="true"] {
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: var(--mt-fg);
}
.material-toolbar button[aria-expanded="true"] {
  font-weight: 600;
}
</style>
