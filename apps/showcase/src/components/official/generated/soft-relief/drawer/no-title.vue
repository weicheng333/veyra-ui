<template>
  <v-button type="primary" @click="drawer = true"> open </v-button>

  <v-drawer v-model="drawer" title="I am the title" :with-header="false">
    <span>Hi there!</span>
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const drawer = ref(false)
</script>
