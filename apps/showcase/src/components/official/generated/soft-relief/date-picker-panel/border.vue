<template>
  <div
    ref="containerRef"
    :class="['date-picker--example', { 'is-narrow': isNarrow }]"
  >
    <div class="text-center">No border:</div>
    <v-divider />
    <div class="date-picker--flex-container">
      <div class="p-[20px]">
        <v-date-picker-panel v-model="value" :border="false" />
      </div>
      <v-divider
        class="divider"
        :direction="isNarrow ? 'horizontal' : 'vertical'"
      />
      <v-card>
        <v-date-picker-panel v-model="value" :border="false" />
      </v-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { VCard, VDatePickerPanel, VDivider } from '@veyra-ui/theme-soft-relief'
import { computed, ref } from 'vue'
import { useElementSize } from '@vueuse/core'

const value = ref()
const containerRef = ref<HTMLElement>()

const { width } = useElementSize(containerRef)

const isNarrow = computed(() => width.value < 815)
</script>

<style scoped>
.date-picker--flex-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}
.divider {
  height: auto;
}

.text-center { text-align: center; }
</style>
