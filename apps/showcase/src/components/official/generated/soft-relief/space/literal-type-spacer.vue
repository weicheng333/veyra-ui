<template>
  <v-space :size="size" spacer="|">
    <div v-for="i in 2" :key="i">
      <v-button> button {{ i }} </v-button>
    </div>
  </v-space>
</template>

<script lang="ts" setup>
import { VButton, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const size = ref(10)
</script>
