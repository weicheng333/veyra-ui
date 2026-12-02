<template>
  <v-radio v-model="radio" disabled value="disabled">Option A</v-radio>
  <v-radio v-model="radio" disabled value="selected and disabled">
    Option B
  </v-radio>
</template>

<script lang="ts" setup>
import { VRadio } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const radio = ref('selected and disabled')
</script>
