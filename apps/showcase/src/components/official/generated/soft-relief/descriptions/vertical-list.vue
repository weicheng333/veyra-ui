<template>
  <v-radio-group v-model="size">
    <v-radio value="large">Large</v-radio>
    <v-radio value="default">Default</v-radio>
    <v-radio value="small">Small</v-radio>
  </v-radio-group>

  <v-descriptions
    title="Vertical list with border"
    direction="vertical"
    :column="4"
    :size="size"
    border
  >
    <v-descriptions-item label="Username">kooriookami</v-descriptions-item>
    <v-descriptions-item label="Telephone">18100000000</v-descriptions-item>
    <v-descriptions-item label="Place" :span="2">Suzhou</v-descriptions-item>
    <v-descriptions-item label="Remarks">
      <v-tag size="small">School</v-tag>
    </v-descriptions-item>
    <v-descriptions-item label="Address">
      No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
    </v-descriptions-item>
  </v-descriptions>

  <v-descriptions
    title="Vertical list without border"
    :column="4"
    :size="size"
    direction="vertical"
    :style="blockMargin"
  >
    <v-descriptions-item label="Username">kooriookami</v-descriptions-item>
    <v-descriptions-item label="Telephone">18100000000</v-descriptions-item>
    <v-descriptions-item label="Place" :span="2">Suzhou</v-descriptions-item>
    <v-descriptions-item label="Remarks">
      <v-tag size="small">School</v-tag>
    </v-descriptions-item>
    <v-descriptions-item label="Address">
      No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
    </v-descriptions-item>
  </v-descriptions>
</template>

<script setup lang="ts">
import { VDescriptions, VDescriptionsItem, VRadio, VRadioGroup, VTag } from '@veyra-ui/theme-soft-relief'
import { computed, ref } from 'vue'

import type { ComponentSize } from 'element-plus'

const size = ref<ComponentSize>('default')

const blockMargin = computed(() => {
  const marginMap = {
    large: '32px',
    default: '28px',
    small: '24px',
  }
  return {
    marginTop: marginMap[size.value] || marginMap.default,
  }
})
</script>

<style scoped>
.el-descriptions {
  margin-top: 20px;
}
</style>
