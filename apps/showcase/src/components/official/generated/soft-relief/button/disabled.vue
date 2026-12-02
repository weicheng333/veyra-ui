<template>
  <div class="button-example">
    <div class="button-row">
      <v-button disabled>Default</v-button>
      <v-button type="primary" disabled>Primary</v-button>
      <v-button type="success" disabled>Success</v-button>
      <v-button type="info" disabled>Info</v-button>
      <v-button type="warning" disabled>Warning</v-button>
      <v-button type="danger" disabled>Danger</v-button>
    </div>

    <div class="button-row">
      <v-button plain disabled>Plain</v-button>
      <v-button type="primary" plain disabled>Primary</v-button>
      <v-button type="success" plain disabled>Success</v-button>
      <v-button type="info" plain disabled>Info</v-button>
      <v-button type="warning" plain disabled>Warning</v-button>
      <v-button type="danger" plain disabled>Danger</v-button>
    </div>
  </div>
</template>

<style scoped>
.button-example {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.button-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.button-row > * {
  margin: 0;
}
</style>

<script setup lang="ts">
import { VButton } from '@veyra-ui/theme-soft-relief'
</script>
