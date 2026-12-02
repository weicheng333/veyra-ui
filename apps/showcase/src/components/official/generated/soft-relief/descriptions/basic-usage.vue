<template>
  <v-descriptions title="User Info">
    <v-descriptions-item label="Username">kooriookami</v-descriptions-item>
    <v-descriptions-item label="Telephone">18100000000</v-descriptions-item>
    <v-descriptions-item label="Place">Suzhou</v-descriptions-item>
    <v-descriptions-item label="Remarks">
      <v-tag size="small">School</v-tag>
    </v-descriptions-item>
    <v-descriptions-item label="Address">
      No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
    </v-descriptions-item>
  </v-descriptions>
</template>

<script setup lang="ts">
import { VDescriptions, VDescriptionsItem, VTag } from '@veyra-ui/theme-soft-relief'
</script>
