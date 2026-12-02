<template>
  <div class="affix-container">
    <v-affix target=".affix-container" :offset="80">
      <v-button type="primary">Target container</v-button>
    </v-affix>
  </div>
</template>

<style scoped>
.affix-container {
  text-align: center;
  height: 400px;
  border-radius: 4px;
  background: var(--el-color-primary-light-9);
}
</style>

<script setup lang="ts">
import { VAffix, VButton } from '@veyra-ui/theme-soft-relief'
</script>
