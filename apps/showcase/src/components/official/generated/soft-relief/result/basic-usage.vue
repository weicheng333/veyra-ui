<template>
  <v-row>
    <v-col :sm="12" :lg="6" :xl="4">
      <v-result
        icon="primary"
        title="Primary Tip"
        sub-title="Please follow the instructions"
      >
        <template #extra>
          <v-button type="primary">Back</v-button>
        </template>
      </v-result>
    </v-col>
    <v-col :sm="12" :lg="6" :xl="4">
      <v-result
        icon="success"
        title="Success Tip"
        sub-title="Please follow the instructions"
      >
        <template #extra>
          <v-button type="primary">Back</v-button>
        </template>
      </v-result>
    </v-col>
    <v-col :sm="12" :lg="6" :xl="4">
      <v-result
        icon="warning"
        title="Warning Tip"
        sub-title="Please follow the instructions"
      >
        <template #extra>
          <v-button type="primary">Back</v-button>
        </template>
      </v-result>
    </v-col>
    <v-col :sm="12" :lg="6" :xl="4">
      <v-result
        icon="error"
        title="Error Tip"
        sub-title="Please follow the instructions"
      >
        <template #extra>
          <v-button type="primary">Back</v-button>
        </template>
      </v-result>
    </v-col>
    <v-col :sm="12" :lg="6" :xl="4">
      <v-result icon="info" title="Info Tip">
        <template #sub-title>
          <p>Using slot as subtitle</p>
        </template>
        <template #extra>
          <v-button type="primary">Back</v-button>
        </template>
      </v-result>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { VButton, VCol, VResult, VRow } from '@veyra-ui/theme-soft-relief'
</script>
