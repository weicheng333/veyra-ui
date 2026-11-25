<script setup lang="ts">
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'

defineProps<{ id: string; title: string; description: string }>()
</script>

<template>
  <MaterialShowcaseContainer as="section" :id="'foundation-' + id" class="fnd-section" :aria-labelledby="'foundation-title-' + id" tabindex="-1">
    <template #heading>
      <header class="fnd-header">
        <h3 :id="'foundation-title-' + id">{{ title }}</h3>
        <p>{{ description }}</p>
      </header>
    </template>
    <slot />
    <template v-if="$slots.usage" #usage><slot name="usage" /></template>
    <template v-if="$slots.implementation" #spec><slot name="implementation" /></template>
    <template v-if="$slots.code" #code><slot name="code" /></template>
  </MaterialShowcaseContainer>
</template>
