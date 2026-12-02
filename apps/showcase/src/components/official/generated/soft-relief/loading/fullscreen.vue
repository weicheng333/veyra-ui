<template>
  <v-button
    v-loading.fullscreen.lock="fullscreenLoading"
    type="primary"
    @click="openFullScreen1"
  >
    As a directive
  </v-button>
  <v-button type="primary" @click="openFullScreen2"> As a service </v-button>
</template>

<script lang="ts" setup>
import { VButton, VLoading, VLoadingDirective as vLoading } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'


const fullscreenLoading = ref(false)
const openFullScreen1 = () => {
  fullscreenLoading.value = true
  setTimeout(() => {
    fullscreenLoading.value = false
  }, 2000)
}

const openFullScreen2 = () => {
  const loading = VLoading.service({
    lock: true,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)',
  })
  setTimeout(() => {
    loading.close()
  }, 2000)
}
</script>
