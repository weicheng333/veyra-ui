<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import * as flatGlass from '@veyra-ui/theme-flat-glass'
import * as softRelief from '@veyra-ui/theme-soft-relief'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ id: string; softReliefMode?: 'light' | 'dark' }>()
const ui = computed(() => (props.softReliefMode ? softRelief : flatGlass))
const {
  VAlert,
  VBadge,
  VBreadcrumb,
  VBreadcrumbItem,
  VCheckbox,
  VCollapse,
  VCollapseItem,
  VDescriptions,
  VDescriptionsItem,
  VDivider,
  VEmpty,
  VInputNumber,
  VPagination,
  VProgress,
  VRadio,
  VRadioGroup,
  VResult,
  VSkeleton,
  VSkeletonItem,
  VSlider,
  VStatistic,
  VStep,
  VSteps,
  VTabPane,
  VTabs,
  VTag,
  VTimeline,
  VTimelineItem,
  VTree,
} = flatGlass
const { locale } = useI18n()
const labels = computed(() => locale.value.startsWith('zh')
  ? { online: '在线', inbox: '收件箱', unread: '3 条未读消息', details: '设备详情', location: '位置', room: '客厅', connected: '已连接', synced: '已同步', devices: '设备数', empty: '暂无设备', progress: '同步进度' }
  : { online: 'Online', inbox: 'Inbox', unread: '3 unread messages', details: 'Device details', location: 'Location', room: 'Living room', connected: 'Connected', synced: 'Synced', devices: 'Devices', empty: 'No devices', progress: 'Sync progress' })
const navigation = computed(() => locale.value.startsWith('zh')
  ? { bedroom: '卧室', light: '灯光', sensor: '传感器', pages: '设备分页', connect: '连接', configure: '配置', finish: '完成', overview: '概览', activity: '活动' }
  : { bedroom: 'Bedroom', light: 'Light', sensor: 'Sensor', pages: 'Device pagination', connect: 'Connect', configure: 'Configure', finish: 'Finish', overview: 'Overview', activity: 'Activity' })

const devices = computed(() => [
  { id: 1, label: labels.value.room, children: [{ id: 2, label: navigation.value.light }, { id: 3, label: navigation.value.sensor }] },
  { id: 4, label: navigation.value.bedroom },
])
const feedback = computed(() => locale.value.startsWith('zh')
  ? { info: '正在检查设备状态', success: '已保存设置', warning: '连接中断', error: '同步失败', showMessage: '显示轻提示', showNotification: '显示通知', title: '同步完成', message: '所有设备均已更新。' }
  : { info: 'Checking device status', success: 'Settings saved', warning: 'Connection interrupted', error: 'Sync failed', showMessage: 'Show message', showNotification: 'Show notification', title: 'Sync complete', message: 'All devices are up to date.' })

const controls = computed(() => locale.value.startsWith('zh')
  ? { notifications: '通知', offline: '离线同步', auto: '自动', manual: '手动', brightness: '亮度', count: '设备数', themes: '主题' }
  : { notifications: 'Notifications', offline: 'Offline sync', auto: 'Auto', manual: 'Manual', brightness: 'Brightness', count: 'Device count', themes: 'Themes' })

const enabled = ref(true)
const operationMode = ref('auto')
const brightness = ref(64)
const quantity = ref(3)
const activePanel = ref('overview')
const panels = computed(() => [
  { label: navigation.value.overview, value: 'overview' },
  { label: navigation.value.activity, value: 'activity' },
])

const alertTypes = ['info', 'success', 'warning', 'error'] as const
let message: ReturnType<typeof flatGlass.VMessage> | undefined
let notification: ReturnType<typeof flatGlass.VNotification> | undefined

function showMessage(): void {
  message?.close()
  message = ui.value.VMessage.success({ message: feedback.value.success, showClose: true })
}

function showNotification(): void {
  notification?.close()
  notification = ui.value.VNotification.success({ title: feedback.value.title, message: feedback.value.message, position: 'bottom-right' })
}

onBeforeUnmount(() => {
  message?.close()
  notification?.close()
})
</script>

<template>
  <div class="data-display-preview">
    <div v-if="id === 'skeleton'" class="skeleton-preview" aria-hidden="true">
      <div v-for="variant in ['lines', 'leading']" :key="variant" class="fg-surface fg-surface--compact skeleton-surface" :class="`skeleton-surface--${variant}`">
        <v-skeleton animated>
          <template #template>
            <v-skeleton-item v-if="variant === 'leading'" variant="rect" class="fg-skeleton-dot" />
            <v-skeleton-item v-for="width in variant === 'lines' ? ['42%', '100%', '70%'] : ['72%']" :key="width" class="fg-skeleton-line" :style="{ width }" />
          </template>
        </v-skeleton>
      </div>
    </div>
    <div v-else-if="id === 'checkbox'" class="checkbox-preview">
      <v-checkbox v-model="enabled" :label="controls.notifications" />
      <v-checkbox :label="controls.offline" disabled />
    </div>
    <v-radio-group v-else-if="id === 'radio'" v-model="operationMode">
      <v-radio value="auto">{{ controls.auto }}</v-radio>
      <v-radio value="manual">{{ controls.manual }}</v-radio>
    </v-radio-group>
    <v-slider v-else-if="id === 'slider'" v-model="brightness" :aria-label="controls.brightness" />
    <v-input-number v-else-if="id === 'input-number'" v-model="quantity" :min="1" :max="10" :aria-label="controls.count" />
    <component :is="ui.VSegmented" v-else-if="id === 'segmented'" v-model="activePanel" :options="panels" :aria-label="navigation.overview" />
    <v-result v-else-if="id === 'result'" icon="success" :title="feedback.title" :sub-title="feedback.message" />
    <v-breadcrumb v-else-if="id === 'breadcrumb'" separator="/">
      <v-breadcrumb-item><RouterLink to="/themes">{{ controls.themes }}</RouterLink></v-breadcrumb-item>
      <v-breadcrumb-item>Flat Glass</v-breadcrumb-item>
    </v-breadcrumb>
    <div v-else-if="id === 'alert'" class="alert-preview">
      <v-alert v-for="type in alertTypes" :key="type" :type="type" :title="feedback[type]" show-icon :closable="false" />
    </div>
    <component :is="ui.VButton" v-else-if="id === 'message'" @click="showMessage">{{ feedback.showMessage }}</component>
    <component :is="ui.VButton" v-else-if="id === 'notification'" @click="showNotification">{{ feedback.showNotification }}</component>
    <v-tree v-else-if="id === 'tree'" :data="devices" node-key="id" highlight-current default-expand-all />
    <v-pagination v-else-if="id === 'pagination'" :aria-label="navigation.pages" layout="prev, pager, next" :total="80" :page-size="10" :pager-count="5" />
    <v-steps v-else-if="id === 'steps'" :active="1">
      <v-step :title="navigation.connect" />
      <v-step :title="navigation.configure" />
      <v-step :title="navigation.finish" />
    </v-steps>
    <v-tabs v-else-if="id === 'tabs'">
      <v-tab-pane :label="navigation.overview">{{ labels.room }}</v-tab-pane>
      <v-tab-pane :label="navigation.activity">{{ labels.synced }}</v-tab-pane>
    </v-tabs>
    <v-collapse v-else-if="id === 'collapse'">
      <v-collapse-item name="device" :title="labels.details">{{ labels.room }}</v-collapse-item>
    </v-collapse>
    <v-descriptions v-else-if="id === 'descriptions'" border :column="1">
      <v-descriptions-item :label="labels.location">{{ labels.room }}</v-descriptions-item>
    </v-descriptions>
    <v-progress v-else-if="id === 'progress'" :aria-label="labels.progress" :percentage="64" />
    <v-timeline v-else-if="id === 'timeline'">
      <v-timeline-item>{{ labels.connected }}</v-timeline-item>
      <v-timeline-item>{{ labels.synced }}</v-timeline-item>
    </v-timeline>
    <v-statistic v-else-if="id === 'statistic'" :title="labels.devices" :value="24" />
    <v-empty v-else-if="id === 'empty'" :description="labels.empty" :image-size="48" />
    <component :is="ui.VCard" v-else-if="id === 'card'" :header="labels.connected">{{ labels.room }}</component>
    <v-tag v-else-if="id === 'tag'">{{ labels.online }}</v-tag>
    <v-badge v-else-if="id === 'badge'" :value="3" :aria-label="labels.unread">{{ labels.inbox }}</v-badge>
    <div v-else-if="id === 'button'" class="kit-button-variants">
      <component :is="ui.VButton" size="small">{{ locale.startsWith('zh') ? '小号' : 'Small' }}</component>
      <component :is="ui.VButton" type="primary">{{ locale.startsWith('zh') ? '主要' : 'Primary' }}</component>
      <component :is="ui.VButton" size="large" plain>{{ locale.startsWith('zh') ? '大号' : 'Large' }}</component>
      <component :is="ui.VButton" disabled>{{ locale.startsWith('zh') ? '禁用' : 'Disabled' }}</component>
      <component :is="ui.VButton" loading>{{ locale.startsWith('zh') ? '加载中' : 'Loading' }}</component>
    </div>
    <v-divider v-else-if="id === 'divider'" content-position="left">{{ locale.startsWith('zh') ? '近期活动' : 'Recent activity' }}</v-divider>
  </div>
</template>

<style scoped>
.kit-button-variants { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fg-space-2); }
.kit-button-variants :deep(.el-button + .el-button) { margin-left: 0; }
.data-display-preview { width: 100%; min-width: 0; }
.checkbox-preview { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.checkbox-preview :deep(.el-checkbox) { margin: 0; }
.alert-preview { display: grid; gap: 8px; }
.skeleton-preview { display: grid; gap: 14px; }
.skeleton-surface { width: 100%; max-width: 360px; }
.skeleton-surface, .skeleton-surface :deep(.el-skeleton) { display: flex; }
.skeleton-surface--lines, .skeleton-surface--lines :deep(.el-skeleton) { flex-direction: column; gap: 9px; }
.skeleton-surface--leading, .skeleton-surface--leading :deep(.el-skeleton) { align-items: center; gap: 10px; }
</style>
