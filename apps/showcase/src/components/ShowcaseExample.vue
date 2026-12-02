<script setup lang="ts">
import { nextTick, ref, useId } from 'vue'
import { ArrowUp, Document } from '@element-plus/icons-vue'
import { VIcon, VTooltip } from '@veyra-ui/theme-flat-glass'
import { useI18n } from 'vue-i18n'

defineProps<{ title?: string }>()
const emit = defineEmits<{ toggle: [expanded: boolean]; prefetch: [] }>()
const { locale } = useI18n()
const expanded = ref(false)
const trigger = ref<HTMLButtonElement>()
const id = 'showcase-source-' + useId()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en

function toggle() {
  expanded.value = !expanded.value
  emit('toggle', expanded.value)
}

async function close() {
  expanded.value = false
  await nextTick()
  trigger.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="showcase-example" :aria-label="title">
    <header v-if="title || $slots.source" class="showcase-example-heading">
      <h4 v-if="title" class="showcase-example-title">{{ title }}</h4>
      <div v-if="$slots.source" class="showcase-example-actions" data-lk-off>
        <VTooltip
          :content="expanded ? copy('收起示例代码', 'Hide example code') : copy('查看示例代码', 'View example code')"
          :trigger="['hover', 'focus']" placement="top" :show-after="150">
          <button ref="trigger" :id="id + '-trigger'" class="showcase-example-icon" type="button"
            :aria-label="expanded ? copy('收起示例代码', 'Hide example code') : copy('查看示例代码', 'View example code')"
            :aria-expanded="expanded" :aria-controls="id"
            @pointerenter="emit('prefetch')" @focus="emit('prefetch')" @click="toggle">
            <VIcon aria-hidden="true"><component :is="expanded ? ArrowUp : Document" /></VIcon>
            {{ expanded ? copy('收起代码', 'Hide code') : copy('查看代码', 'View code') }}
          </button>
        </VTooltip>
      </div>
    </header>
    <div class="showcase-example-preview"><slot /></div>
    <div v-if="$slots.source" :id="id" class="showcase-example-source"
      :class="{ 'is-expanded': expanded }" :inert="!expanded"
      role="region" :aria-label="copy('示例源代码', 'Example source code')" @keydown.esc.stop.prevent="close">
      <div class="showcase-example-source-inner">
        <slot name="source" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.showcase-example {
  --example-line: var(--line, var(--fg-divider, currentColor));
  min-width: 0;
  border: 1px solid var(--example-line);
  border-radius: 12px;
}
.showcase-example-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px; padding: 4px 12px 4px 16px; }
.showcase-example-title { margin: 0; font-weight: 600; }
.showcase-example-preview, .showcase-example-source { min-width: 0; }
.showcase-example-source {
  display: grid;
  grid-template-rows: 0fr;
  overflow-anchor: none;
  transition: grid-template-rows 220ms cubic-bezier(.2, .75, .25, 1);
}
.showcase-example-source.is-expanded { grid-template-rows: 1fr; }
.showcase-example-source-inner { min-height: 0; min-width: 0; overflow: clip; }
@media (prefers-reduced-motion: reduce) {
  .showcase-example-source { transition: none; }
}
.showcase-example-source :deep(.code-block) { margin: 0; border-radius: 0; border-inline: 0; }
.showcase-example-source :deep(.code-wrap) {
  border-block-start: 1px solid var(--example-line);
  max-block-size: min(32rem, 60dvh);
  overflow-y: auto;
  scrollbar-gutter: stable;
}
.showcase-example-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-inline-start: auto;
}
.showcase-example-actions button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding-inline: 8px;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
}
.showcase-example-actions .showcase-example-icon {
  justify-content: center;
  min-width: 44px;
  padding-inline: 10px;
  border-radius: 8px;
  font-size: 13px;
}
.showcase-example-icon :deep(.el-icon) { font-size: 17px; }
.showcase-example-actions button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.showcase-example-icon:hover,
.showcase-example-icon[aria-expanded="true"] {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.showcase-example-actions button:hover { text-decoration: underline; }
</style>
