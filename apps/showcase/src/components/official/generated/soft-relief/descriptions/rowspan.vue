<template>
  <v-descriptions title="Width horizontal list" border>
    <v-descriptions-item
      :rowspan="2"
      :width="140"
      label="Photo"
      align="center"
    >
      <v-image
        style="width: 100px; height: 100px"
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
    </v-descriptions-item>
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

  <v-descriptions
    title="Width vertical list"
    direction="vertical"
    border
    style="margin-top: 20px"
  >
    <v-descriptions-item
      :rowspan="2"
      :width="140"
      label="Photo"
      align="center"
    >
      <v-image
        style="width: 100px; height: 100px"
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
    </v-descriptions-item>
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
import { VDescriptions, VDescriptionsItem, VImage, VTag } from '@veyra-ui/theme-soft-relief'
</script>
