<template>
  <MaterialShowcaseContainer :id="`component-${id}`" class="sample-panel component-anchor">
    <template #heading><h3 class="sample-title">{{ title }}</h3></template>
    <slot />
    <template #spec>
      <InlineCodeText v-if="usage" :text="usage" />
      <p v-if="note" class="sample-note">{{ note }}</p>
      <FlatGlassComponentSpec :id="id" :example="code" />
    </template>
    <template v-if="code" #code>
      <CodeBlock :title="codeTitle" :code="code" />
    </template>
  </MaterialShowcaseContainer>
</template>

<script setup lang="ts">
import CodeBlock from './CodeBlock.vue'
import FlatGlassComponentSpec from './FlatGlassComponentSpec.vue'
import InlineCodeText from './InlineCodeText.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'

defineProps<{
  id: string
  title: string
  codeTitle: string
  code: string
  usage?: string
  note?: string
}>()

</script>

<style scoped>
.sample-panel {
  padding: var(--fg-space-5) 0;
  border: 0;
  border-bottom: 1px solid var(--fg-divider);
  border-radius: 0;
  background: none;
}
.sample-title { margin: 0 0 var(--fg-space-3); font-size: 16px; }
.sample-panel :deep(.sample-stage) { min-height: 64px; }
.sample-panel :deep(.sample-usage), .sample-note { margin: 0; padding: 0; border: 0; }
.sample-panel :deep(.sample-usage code) { color: var(--fg-text-primary); }
</style>
