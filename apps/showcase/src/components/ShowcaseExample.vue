<script setup lang="ts">
import { nextTick, ref, useId } from 'vue'
import { ArrowUp, Document } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VTooltip } from '@veyra-ui/theme-flat-glass/tooltip'
import 'element-plus/theme-chalk/el-tooltip.css'
import 'element-plus/theme-chalk/el-popper.css'
import { useI18n } from 'vue-i18n'

defineProps<{ title?: string; unframed?: boolean }>()
const emit = defineEmits<{ toggle: [expanded: boolean]; prefetch: [] }>()
const { locale } = useI18n()
const expanded = ref(false)
const sourceMounted = ref(false)
const descriptionExpanded = ref(false)
const descriptionMounted = ref(false)
const trigger = ref<HTMLButtonElement>()
const id = 'showcase-source-' + useId()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en

function toggle() {
  descriptionExpanded.value = false
  sourceMounted.value = true
  expanded.value = !expanded.value
  emit('toggle', expanded.value)
}

function toggleDescription() {
  descriptionMounted.value = true
  descriptionExpanded.value = !descriptionExpanded.value
  if (expanded.value) { expanded.value = false; emit('toggle', false) }
}

async function closeDescription() {
  descriptionExpanded.value = false
  await nextTick()
  document.getElementById(id + '-description-trigger')?.focus({ preventScroll: true })
}

async function close() {
  expanded.value = false
  await nextTick()
  trigger.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="showcase-example" :class="{ 'showcase-example--unframed': unframed }" :aria-label="title">
    <header v-if="title || $slots.source || $slots.description" class="showcase-example-heading">
      <h4 v-if="title" class="showcase-example-title">{{ title }}</h4>
      <div v-if="$slots.source || $slots.description" class="showcase-example-actions" data-lk-off>
        <button v-if="$slots.description" :id="id + '-description-trigger'" type="button" class="showcase-example-icon"
          :aria-expanded="descriptionExpanded" :aria-controls="id + '-description'" @click="toggleDescription">
          {{ descriptionExpanded ? copy('收起说明', 'Hide description') : copy('查看说明', 'View description') }}
        </button>
        <VTooltip v-if="$slots.source"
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
    <div v-if="$slots.description" :id="id + '-description'" class="showcase-example-source"
      :class="{ 'is-expanded': descriptionExpanded }" :inert="!descriptionExpanded"
      role="region" :aria-label="copy('示例说明', 'Example description')" @keydown.esc.stop.prevent="closeDescription">
      <div class="showcase-example-source-inner">
        <div v-if="descriptionMounted" class="showcase-description"><slot name="description" /></div>
      </div>
    </div>
    <div v-if="$slots.source" :id="id" class="showcase-example-source"
      :class="{ 'is-expanded': expanded }" :inert="!expanded"
      role="region" :aria-label="copy('示例源代码', 'Example source code')" @keydown.esc.stop.prevent="close">
      <div class="showcase-example-source-inner">
        <slot v-if="sourceMounted" name="source" />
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
.showcase-example--inset:not(.showcase-example--unframed) > .showcase-example-preview {
  padding: clamp(16px, 2.5vw, 24px);
}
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
.showcase-description { padding: 20px 24px; background: var(--lk-well, var(--fg-surface-deep)); color: var(--fg, var(--fg-text-primary)); line-height: 1.7; }
.showcase-description :deep(p:first-child) { margin-top: 0; }
.showcase-description :deep(p:last-child) { margin-bottom: 0; }
.showcase-example.showcase-example--unframed { border: 0; box-shadow: none; background: transparent; border-radius: 0; }
.showcase-example--unframed > .showcase-example-heading { background: transparent; border: 0; box-shadow: none; padding: 0; margin-block-end: 12px; }
.showcase-example--unframed > .showcase-example-preview { padding: 0; }
</style>
