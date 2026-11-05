<template>
  <p class="sample-usage">
    <template v-for="(part, index) in parts" :key="index">
      <code v-if="part.code">{{ part.text }}</code>
      <template v-else>{{ part.text }}</template>
    </template>
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

interface UsagePart {
  text: string
  code: boolean
}

const parts = computed<UsagePart[]>(() => {
  const result: UsagePart[] = []
  const pattern = /`([^`]+)`/g
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(props.text)) !== null) {
    if (match.index > cursor) {
      result.push({ text: props.text.slice(cursor, match.index), code: false })
    }
    result.push({ text: match[1], code: true })
    cursor = match.index + match[0].length
  }

  if (cursor < props.text.length) {
    result.push({ text: props.text.slice(cursor), code: false })
  }

  return result
})
</script>
