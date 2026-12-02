<template>
  <div ref="containerRef">
    <div class="text-center">No border:</div>
    <v-divider />
    <div class="flex flex-wrap justify-center gap-4">
      <div class="p-5">
        <v-color-picker-panel v-model="value" :border="false" />
      </div>
      <v-divider
        class="h-auto"
        :direction="isNarrow ? 'horizontal' : 'vertical'"
      />
      <v-card>
        <v-color-picker-panel v-model="value" :border="false" />
      </v-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { VCard, VColorPickerPanel, VDivider } from '@veyra-ui/theme-soft-relief'
import { computed, ref } from 'vue'
import { useElementSize } from '@vueuse/core'

const value = ref('#ff6900')
const containerRef = ref<HTMLElement>()

const { width } = useElementSize(containerRef)

const isNarrow = computed(() => width.value < 815)
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.justify-center { justify-content: center; }
.gap-4 { gap: 16px; }
.p-5 { padding: 20px; }
.h-auto { height: auto; }
.text-center { text-align: center; }
</style>
