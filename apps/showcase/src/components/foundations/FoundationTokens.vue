<script setup lang="ts">
import { computed } from 'vue'
import CodeBlock from '../CodeBlock.vue'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const props = defineProps<{ title: string; tokens?: readonly string[]; example?: string }>()
const { values } = useFoundationShowcase()
const code = computed(() => [
  ...(props.tokens ?? []).map(token => `${token}: ${values.value[token] ?? '—'};`),
  props.example ? '\n' + props.example : '',
].filter(Boolean).join('\n'))
</script>

<template>
  <CodeBlock :title="title" :code="code" />
</template>
