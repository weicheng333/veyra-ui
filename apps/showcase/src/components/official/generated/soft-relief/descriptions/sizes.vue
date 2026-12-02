<template>
  <v-radio-group v-model="size">
    <v-radio value="large">Large</v-radio>
    <v-radio value="default">Default</v-radio>
    <v-radio value="small">Small</v-radio>
  </v-radio-group>

  <v-descriptions
    class="margin-top"
    title="With border"
    :column="3"
    :size="size"
    border
  >
    <template #extra>
      <v-button type="primary">Operation</v-button>
    </template>
    <v-descriptions-item>
      <template #label>
        <div class="cell-item">
          <v-icon :style="iconStyle">
            <user />
          </v-icon>
          Username
        </div>
      </template>
      kooriookami
    </v-descriptions-item>
    <v-descriptions-item>
      <template #label>
        <div class="cell-item">
          <v-icon :style="iconStyle">
            <iphone />
          </v-icon>
          Telephone
        </div>
      </template>
      18100000000
    </v-descriptions-item>
    <v-descriptions-item>
      <template #label>
        <div class="cell-item">
          <v-icon :style="iconStyle">
            <location />
          </v-icon>
          Place
        </div>
      </template>
      Suzhou
    </v-descriptions-item>
    <v-descriptions-item>
      <template #label>
        <div class="cell-item">
          <v-icon :style="iconStyle">
            <tickets />
          </v-icon>
          Remarks
        </div>
      </template>
      <v-tag size="small">School</v-tag>
    </v-descriptions-item>
    <v-descriptions-item>
      <template #label>
        <div class="cell-item">
          <v-icon :style="iconStyle">
            <office-building />
          </v-icon>
          Address
        </div>
      </template>
      No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
    </v-descriptions-item>
  </v-descriptions>

  <v-descriptions
    class="margin-top"
    title="Without border"
    :column="3"
    :size="size"
    :style="blockMargin"
  >
    <template #extra>
      <v-button type="primary">Operation</v-button>
    </template>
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
import { VButton, VDescriptions, VDescriptionsItem, VIcon, VRadio, VRadioGroup, VTag } from '@veyra-ui/theme-soft-relief'
import { computed, ref } from 'vue'
import {
  Iphone,
  Location,
  OfficeBuilding,
  Tickets,
  User,
} from '@element-plus/icons-vue'

import type { ComponentSize } from 'element-plus'

const size = ref<ComponentSize>('default')

const iconStyle = computed(() => {
  const marginMap = {
    large: '8px',
    default: '6px',
    small: '4px',
  }
  return {
    marginRight: marginMap[size.value] || marginMap.default,
  }
})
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
.cell-item {
  display: flex;
  align-items: center;
}
.margin-top {
  margin-top: 20px;
}
</style>
