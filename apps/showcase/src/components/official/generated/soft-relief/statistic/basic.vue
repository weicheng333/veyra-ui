<template>
  <v-row :gutter="16">
    <v-col :xs="24" :sm="12" :md="6" class="text-center mb-4">
      <v-statistic title="Daily active users" :value="268500" />
    </v-col>
    <v-col :xs="24" :sm="12" :md="6" class="text-center mb-4">
      <v-statistic :value="138">
        <template #title>
          <div style="display: inline-flex; align-items: center">
            Ratio of men to women
            <v-icon style="margin-left: 4px" :size="12">
              <Male />
            </v-icon>
          </div>
        </template>
        <template #suffix>/100</template>
      </v-statistic>
    </v-col>
    <v-col :xs="24" :sm="12" :md="6" class="text-center mb-4">
      <v-statistic title="Total Transactions" :value="outputValue" />
    </v-col>
    <v-col :xs="24" :sm="12" :md="6" class="text-center mb-4">
      <v-statistic title="Feedback number" :value="562">
        <template #suffix>
          <v-icon style="vertical-align: -0.125em">
            <ChatLineRound />
          </v-icon>
        </template>
      </v-statistic>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { VCol, VIcon, VRow, VStatistic } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { useTransition } from '@vueuse/core'
import { ChatLineRound, Male } from '@element-plus/icons-vue'

const source = ref(0)
const outputValue = useTransition(source, {
  duration: 1500,
})
source.value = 172000
</script>

<style scoped>
.mb-4 { margin-block-end: 16px; }
.text-center { text-align: center; }
</style>
