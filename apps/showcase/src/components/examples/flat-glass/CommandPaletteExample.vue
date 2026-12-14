<script setup lang="ts">
// App entry (src/main.ts): import '@veyra-ui/theme-flat-glass/style.css'
import { computed, ref } from 'vue'
import { Document, Grid, MagicStick, Setting, Switch } from '@veyra-ui/theme-flat-glass/icons'
import { VCommandPalette, type CommandPaletteItem } from '@veyra-ui/theme-flat-glass'

const props = defineProps<{ english?: boolean }>()
const emit = defineEmits<{ 'palette-change': [palette: 'smoked' | 'rose' | 'polar-lavender'] }>()
const query = ref('')
const open = ref(false)
const feedback = ref('')
const copy = (zh: string, en: string) => (props.english ? en : zh)

const items = computed<CommandPaletteItem[]>(() => [
  { id: 'docs', label: copy('基础规范', 'Documentation'), group: copy('常用命令', 'Suggestions'), icon: Document, keywords: '文档 docs foundations', shortcut: '⌘1' },
  { id: 'components', label: copy('组件总览', 'Components'), group: copy('常用命令', 'Suggestions'), icon: Grid, keywords: '组件 components', shortcut: '⌘2' },
  { id: 'effects', label: copy('共享交互与动效', 'Shared effects'), group: copy('常用命令', 'Suggestions'), icon: MagicStick, keywords: '动效 motion', shortcut: '⌘3' },
  { id: 'settings', label: copy('偏好设置', 'Settings'), group: copy('常用命令', 'Suggestions'), icon: Setting, keywords: '设置 preferences', shortcut: '⌘,' },
  { id: 'smoked', label: copy('切换烟熏配色', 'Smoked Palette'), group: copy('配色切换', 'Palette'), icon: Switch, keywords: 'smoked 烟熏' },
  { id: 'rose', label: copy('切换玫瑰配色', 'Rose Palette'), group: copy('配色切换', 'Palette'), icon: Switch, keywords: 'rose 玫瑰' },
  { id: 'polar-lavender', label: copy('切换极地薰衣草紫', 'Polar Lavender'), group: copy('配色切换', 'Palette'), icon: Switch, keywords: 'lavender 薰衣草' },
])

function select(id: string) {
  if (id === 'smoked' || id === 'rose' || id === 'polar-lavender') emit('palette-change', id)
  feedback.value = copy('已选择：', 'Selected: ') + (items.value.find(item => item.id === id)?.label ?? id)
  query.value = ''
}
</script>

<template>
  <div class="command-palette-example">
    <VCommandPalette
      v-model="query"
      v-model:open="open"
      :items="items"
      :english="english"
      :trigger-placeholder="copy('搜索命令…', 'Search...')"
      :placeholder="copy('搜索命令或跳转…', 'Type a command or search…')"
      :aria-label="copy('命令搜索', 'Search commands')"
      :empty-text="copy('没有匹配的命令，试试其他关键词', 'No commands found. Try another keyword.')"
      @select="select"
    />
    <p class="command-palette-hint">
      {{ copy('点击搜索框或按下 ⌘K / Ctrl+K 呼出居中命令面板，支持方向键选择、Esc 或点击遮罩关闭。', 'Click the search trigger or press ⌘K / Ctrl+K to open the centered command modal.') }}
    </p>
    <output v-if="feedback" aria-live="polite">{{ feedback }}</output>
  </div>
</template>

<style scoped>
.command-palette-example {
  display: grid;
  justify-items: start;
  gap: 10px;
  min-inline-size: 0;
}

.command-palette-hint {
  margin: 0;
  font-size: 12px;
  color: var(--fg-text-secondary, #9999a2);
}

output {
  font-size: 12px;
  color: var(--fg-accent-light-5, #fab18a);
}
</style>
