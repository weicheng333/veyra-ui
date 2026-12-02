<template>
  <v-badge is-dot class="item">query</v-badge>
  <v-badge is-dot class="item">
    <v-button class="share-button" :icon="Share" type="primary" />
  </v-badge>
</template>

<script lang="ts" setup>
import { VBadge, VButton } from '@veyra-ui/theme-soft-relief'
import { Share } from '@element-plus/icons-vue'
</script>

<style scoped>
.item {
  margin-top: 10px;
  margin-right: 40px;
}
</style>
