<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { useI18n } from 'vue-i18n'

defineProps<{ id: string; appearanceClass?: string; mode: 'native' | 'element-plus' }>()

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
let message: ReturnType<typeof ElMessage> | undefined
let notification: ReturnType<typeof ElNotification> | undefined

function showMessage(): void {
  message?.close()
  message = ElMessage.success({ message: feedback.value.success, showClose: true })
}

function showNotification(): void {
  notification?.close()
  notification = ElNotification.success({ title: feedback.value.title, message: feedback.value.message, position: 'bottom-right' })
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
        <el-skeleton v-if="mode === 'element-plus'" animated>
          <template #template>
            <el-skeleton-item v-if="variant === 'leading'" variant="rect" class="fg-skeleton-dot" />
            <el-skeleton-item v-for="width in variant === 'lines' ? ['42%', '100%', '70%'] : ['72%']" :key="width" class="fg-skeleton-line" :style="{ width }" />
          </template>
        </el-skeleton>
        <template v-else>
          <span v-if="variant === 'leading'" class="fg-skeleton-dot"></span>
          <span v-for="width in variant === 'lines' ? ['42%', '100%', '70%'] : ['72%']" :key="width" class="fg-skeleton-line" :style="{ width }"></span>
        </template>
      </div>
    </div>
    <template v-else-if="mode === 'element-plus'">
      <div v-if="id === 'checkbox'" class="checkbox-preview">
        <el-checkbox v-model="enabled" :label="controls.notifications" />
        <el-checkbox :label="controls.offline" disabled />
      </div>
      <el-radio-group v-else-if="id === 'radio'" v-model="operationMode">
        <el-radio value="auto">{{ controls.auto }}</el-radio>
        <el-radio value="manual">{{ controls.manual }}</el-radio>
      </el-radio-group>
      <el-slider v-else-if="id === 'slider'" v-model="brightness" tooltip-class="fg-ep-popper" :aria-label="controls.brightness" />
      <el-input-number v-else-if="id === 'input-number'" v-model="quantity" :min="1" :max="10" :aria-label="controls.count" />
      <el-segmented v-else-if="id === 'segmented'" v-model="activePanel" :options="panels" :aria-label="navigation.overview" />
      <el-result v-else-if="id === 'result'" icon="success" :title="feedback.title" :sub-title="feedback.message" />
      <el-breadcrumb v-else-if="id === 'breadcrumb'" separator="/">
        <el-breadcrumb-item><RouterLink to="/themes">{{ controls.themes }}</RouterLink></el-breadcrumb-item>
        <el-breadcrumb-item>Flat Glass</el-breadcrumb-item>
      </el-breadcrumb>
      <div v-else-if="id === 'alert'" class="alert-preview">
        <el-alert v-for="type in alertTypes" :key="type" :type="type" :title="feedback[type]" show-icon :closable="false" />
      </div>
      <el-button v-else-if="id === 'message'" @click="showMessage">{{ feedback.showMessage }}</el-button>
      <el-button v-else-if="id === 'notification'" @click="showNotification">{{ feedback.showNotification }}</el-button>
      <el-tree v-else-if="id === 'tree'" :data="devices" node-key="id" highlight-current default-expand-all />
      <el-pagination v-else-if="id === 'pagination'" :aria-label="navigation.pages" layout="prev, pager, next" :total="80" :page-size="10" :pager-count="5" />
      <el-steps v-else-if="id === 'steps'" :active="1">
        <el-step :title="navigation.connect" />
        <el-step :title="navigation.configure" />
        <el-step :title="navigation.finish" />
      </el-steps>
      <el-tabs v-else-if="id === 'tabs'">
        <el-tab-pane :label="navigation.overview">{{ labels.room }}</el-tab-pane>
        <el-tab-pane :label="navigation.activity">{{ labels.synced }}</el-tab-pane>
      </el-tabs>
      <el-collapse v-else-if="id === 'collapse'">
        <el-collapse-item name="device" :title="labels.details">{{ labels.room }}</el-collapse-item>
      </el-collapse>
      <el-descriptions v-else-if="id === 'descriptions'" border :column="1">
        <el-descriptions-item :label="labels.location">{{ labels.room }}</el-descriptions-item>
      </el-descriptions>
      <el-progress v-else-if="id === 'progress'" :aria-label="labels.progress" :percentage="64" />
      <el-timeline v-else-if="id === 'timeline'">
        <el-timeline-item>{{ labels.connected }}</el-timeline-item>
        <el-timeline-item>{{ labels.synced }}</el-timeline-item>
      </el-timeline>
      <el-statistic v-else-if="id === 'statistic'" :title="labels.devices" :value="24" />
      <el-empty v-else-if="id === 'empty'" :description="labels.empty" :image-size="48" />
      <el-card v-else-if="id === 'card'" :class="appearanceClass" :header="labels.connected">{{ labels.room }}</el-card>
      <el-tag v-else-if="id === 'tag'">{{ labels.online }}</el-tag>
      <el-badge v-else-if="id === 'badge'" :value="3" :aria-label="labels.unread">{{ labels.inbox }}</el-badge>
      <div v-else-if="id === 'button'" class="kit-button-variants">
        <el-button size="small">{{ locale.startsWith('zh') ? '小号' : 'Small' }}</el-button>
        <el-button type="primary">{{ locale.startsWith('zh') ? '主要' : 'Primary' }}</el-button>
        <el-button size="large" plain>{{ locale.startsWith('zh') ? '大号' : 'Large' }}</el-button>
        <el-button disabled>{{ locale.startsWith('zh') ? '禁用' : 'Disabled' }}</el-button>
        <el-button loading>{{ locale.startsWith('zh') ? '加载中' : 'Loading' }}</el-button>
      </div>
      <el-divider v-else-if="id === 'divider'" content-position="left">{{ locale.startsWith('zh') ? '近期活动' : 'Recent activity' }}</el-divider>
    </template>

    <template v-else>
      <div v-if="id === 'collapse'" class="fg-collapse">
        <details><summary>{{ labels.details }}</summary><div>{{ labels.room }}</div></details>
      </div>
      <dl v-else-if="id === 'descriptions'" class="fg-descriptions"><div><dt>{{ labels.location }}</dt><dd>{{ labels.room }}</dd></div></dl>
      <div v-else-if="id === 'progress'" class="progress-preview">
        <progress class="fg-progress" :aria-label="labels.progress" value="64" max="100">64%</progress><span aria-hidden="true">64%</span>
      </div>
      <ol v-else-if="id === 'timeline'" class="fg-timeline"><li>{{ labels.connected }}</li><li>{{ labels.synced }}</li></ol>
      <div v-else-if="id === 'statistic'" class="fg-stat">{{ labels.devices }} <strong class="fg-stat-value">24</strong></div>
      <div v-else-if="id === 'empty'" class="fg-state-empty">{{ labels.empty }}</div>
      <span v-else-if="id === 'tag'" class="fg-tag">{{ labels.online }}</span>
      <span v-else-if="id === 'badge'">{{ labels.inbox }} <span class="fg-badge" :aria-label="labels.unread">3</span></span>
    </template>
  </div>
</template>

<style scoped>
.kit-button-variants { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fg-space-2); }
.kit-button-variants :deep(.el-button + .el-button) { margin-left: 0; }
.data-display-preview { width: 100%; min-width: 0; }
.checkbox-preview { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.checkbox-preview :deep(.el-checkbox) { margin: 0; }
.alert-preview { display: grid; gap: 8px; }
.progress-preview { display: flex; align-items: center; gap: 12px; }
.skeleton-preview { display: grid; gap: 14px; }
.skeleton-surface { width: 100%; max-width: 360px; }
.skeleton-surface, .skeleton-surface :deep(.el-skeleton) { display: flex; }
.skeleton-surface--lines, .skeleton-surface--lines :deep(.el-skeleton) { flex-direction: column; gap: 9px; }
.skeleton-surface--leading, .skeleton-surface--leading :deep(.el-skeleton) { align-items: center; gap: 10px; }
</style>
