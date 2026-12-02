<template>
  <v-row :gutter="16">
    <v-col :xs="24" :sm="12" :md="8" class="text-center mb-4">
      <v-countdown title="Start to grab" :value="value" />
    </v-col>
    <v-col :xs="24" :sm="12" :md="8" class="text-center mb-4">
      <v-countdown
        title="Remaining VIP time"
        format="HH:mm:ss"
        :value="value1"
      />
      <v-button class="countdown-footer" type="primary" @click="reset">
        Reset
      </v-button>
    </v-col>
    <v-col :xs="24" :sm="12" :md="8" class="text-center mb-4">
      <v-countdown format="DD [days] HH:mm:ss" :value="value2">
        <template #title>
          <div style="display: inline-flex; align-items: center">
            <v-icon style="margin-right: 4px" :size="12">
              <Calendar />
            </v-icon>
            Still to go until next month
          </div>
        </template>
      </v-countdown>
      <div class="countdown-footer">{{ value2.format('YYYY-MM-DD') }}</div>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { VButton, VCol, VCountdown, VIcon, VRow } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import dayjs from 'dayjs'
import { Calendar } from '@element-plus/icons-vue'

const value = ref(Date.now() + 1000 * 60 * 60 * 7)
const value1 = ref(Date.now() + 1000 * 60 * 60 * 24 * 2)
const value2 = ref(dayjs().add(1, 'month').startOf('month'))

function reset() {
  value1.value = Date.now() + 1000 * 60 * 60 * 24 * 2
}
</script>

<style scoped>
.countdown-footer {
  margin-top: 8px;
}

.mb-4 { margin-block-end: 16px; }
.text-center { text-align: center; }
</style>
