<template>
  <v-text class="w-150px mb-2" truncated>
    Self element set width 100px
  </v-text>
  <v-row class="w-150px mb-2">
    <v-text truncated>Squeezed by parent element</v-text>
  </v-row>
  <v-row class="mb-2">
    <v-text line-clamp="2">
      The -webkit-line-clamp CSS property<br />
      allows limiting of the contents of<br />
      a block to the specified number of lines.
    </v-text>
  </v-row>
  <v-row>
    <v-tooltip
      content="Show tooltip only when the text is truncated"
      :disabled="!textRef?.isTruncated"
    >
      <v-text ref="textRef" class="w-150px" truncated title="">
        Show tooltip only when the text is truncated
      </v-text>
    </v-tooltip>
  </v-row>
</template>

<script lang="ts" setup>
import { VRow, VText, VTooltip } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const textRef = ref()
</script>

<style scoped>
.block { display: block; }
.mb-2 { margin-block-end: 8px; }
.w-150px { width: 150px; }
</style>
