<template>
  <div>
    <v-switch v-model="value" />
    <hr class="my-4" />
    <v-pagination
      :hide-on-single-page="value"
      :total="5"
      layout="prev, pager, next"
    />
  </div>
</template>

<script lang="ts" setup>
import { VPagination, VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref(false)
</script>

<style scoped>
.my-4 { margin-block: 16px; }
</style>
