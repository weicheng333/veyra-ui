<template>
  <v-row :gutter="16">
    <v-col :xs="24" :sm="12" :md="8" class="mb-4">
      <div class="statistic-card">
        <v-statistic :value="98500">
          <template #title>
            <div style="display: inline-flex; align-items: center">
              Daily active users
              <v-tooltip
                effect="dark"
                content="Number of users who logged into the product in one day"
                placement="top"
              >
                <v-icon style="margin-left: 4px" :size="12">
                  <Warning />
                </v-icon>
              </v-tooltip>
            </div>
          </template>
        </v-statistic>
        <div class="statistic-footer">
          <div class="footer-item">
            <span>than yesterday</span>
            <span class="green">
              24%
              <v-icon>
                <CaretTop />
              </v-icon>
            </span>
          </div>
        </div>
      </div>
    </v-col>
    <v-col :xs="24" :sm="12" :md="8" class="mb-4">
      <div class="statistic-card">
        <v-statistic :value="693700">
          <template #title>
            <div style="display: inline-flex; align-items: center">
              Monthly Active Users
              <v-tooltip
                effect="dark"
                content="Number of users who logged into the product in one month"
                placement="top"
              >
                <v-icon style="margin-left: 4px" :size="12">
                  <Warning />
                </v-icon>
              </v-tooltip>
            </div>
          </template>
        </v-statistic>
        <div class="statistic-footer">
          <div class="footer-item">
            <span>month on month</span>
            <span class="red">
              12%
              <v-icon>
                <CaretBottom />
              </v-icon>
            </span>
          </div>
        </div>
      </div>
    </v-col>
    <v-col :xs="24" :sm="12" :md="8" class="mb-4">
      <div class="statistic-card">
        <v-statistic :value="72000" title="New transactions today">
          <template #title>
            <div style="display: inline-flex; align-items: center">
              New transactions today
            </div>
          </template>
        </v-statistic>
        <div class="statistic-footer">
          <div class="footer-item">
            <span>than yesterday</span>
            <span class="green">
              16%
              <v-icon>
                <CaretTop />
              </v-icon>
            </span>
          </div>
          <div class="footer-item">
            <v-icon :size="14">
              <ArrowRight />
            </v-icon>
          </div>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { VCol, VIcon, VRow, VStatistic, VTooltip } from '@veyra-ui/theme-soft-relief'
import {
  ArrowRight,
  CaretBottom,
  CaretTop,
  Warning,
} from '@element-plus/icons-vue'
</script>

<style scoped>
:global(h2#card-usage ~ .example .example-showcase) {
  background-color: var(--el-fill-color) !important;
}

.el-statistic {
  --el-statistic-content-font-size: 28px;
}

.statistic-card {
  height: 100%;
  padding: 20px;
  border-radius: 4px;
  background-color: var(--el-bg-color-overlay);
}

.statistic-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--el-text-color-regular);
  margin-top: 16px;
}

.statistic-footer .footer-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.statistic-footer .footer-item span:last-child {
  display: inline-flex;
  align-items: center;
  margin-left: 4px;
}

.green {
  color: var(--el-color-success);
}
.red {
  color: var(--el-color-error);
}

.mb-4 { margin-block-end: 16px; }
</style>
