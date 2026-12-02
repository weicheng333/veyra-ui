<template>
  <div class="button-example">
    <div class="button-row">
      <v-button>Default</v-button>
      <v-button type="primary">Primary</v-button>
      <v-button type="success">Success</v-button>
      <v-button type="info">Info</v-button>
      <v-button type="warning">Warning</v-button>
      <v-button type="danger">Danger</v-button>
    </div>

    <div class="button-row">
      <v-button plain>Plain</v-button>
      <v-button type="primary" plain>Primary</v-button>
      <v-button type="success" plain>Success</v-button>
      <v-button type="info" plain>Info</v-button>
      <v-button type="warning" plain>Warning</v-button>
      <v-button type="danger" plain>Danger</v-button>
    </div>

    <div class="button-row">
      <v-button round>Round</v-button>
      <v-button type="primary" round>Primary</v-button>
      <v-button type="success" round>Success</v-button>
      <v-button type="info" round>Info</v-button>
      <v-button type="warning" round>Warning</v-button>
      <v-button type="danger" round>Danger</v-button>
    </div>

    <div class="button-row">
      <v-button dashed>Dashed</v-button>
      <v-button type="primary" dashed>Primary</v-button>
      <v-button type="success" dashed>Success</v-button>
      <v-button type="info" dashed>Info</v-button>
      <v-button type="warning" dashed>Warning</v-button>
      <v-button type="danger" dashed>Danger</v-button>
    </div>

    <div class="button-row">
      <v-button :icon="Search" circle />
      <v-button type="primary" :icon="Edit" circle />
      <v-button type="success" :icon="Check" circle />
      <v-button type="info" :icon="Message" circle />
      <v-button type="warning" :icon="Star" circle />
      <v-button type="danger" :icon="Delete" circle />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { VButton } from '@veyra-ui/theme-soft-relief'
import {
  Check,
  Delete,
  Edit,
  Message,
  Search,
  Star,
} from '@element-plus/icons-vue'
</script>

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
