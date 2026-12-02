<template>
  <v-tooltip
    :append-to="targetElement"
    trigger="click"
    content="Append to .target"
    placement="top"
  >
    <v-button class="target">Click to open tooltip</v-button>
  </v-tooltip>
</template>

<script lang="ts" setup>
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
import { onMounted, ref } from 'vue'

const targetElement = ref('')

onMounted(() => {
  targetElement.value = '.target'
})
</script>

<style scoped>
.target {
  position: relative;
  margin-top: 20px;
}
</style>
