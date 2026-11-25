<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()
const copy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
const query = ref('')
const scope = ref('all')
const selected = ref('')
const saved = ref('')
const devices = computed(() => [
  { name: copy('桌面灯', 'Desk lamp'), state: 'online' },
  { name: copy('温度传感器', 'Temperature sensor'), state: 'offline' },
  { name: copy('客厅网关', 'Living room hub'), state: 'online' },
])
const filtered = computed(() => devices.value.filter(device =>
  (scope.value === 'all' || device.state === scope.value) && device.name.toLowerCase().includes(query.value.trim().toLowerCase()),
))
</script>

<template>
  <div class="fg-panel fg-stack kit-composite">
    <form class="kit-filter" @submit.prevent="saved = selected">
      <ElInput v-model="query" :prefix-icon="Search" :aria-label="copy('筛选设备', 'Filter devices')" :placeholder="copy('搜索设备', 'Search devices')" clearable />
      <ElSelect v-model="scope" :aria-label="copy('连接状态', 'Connection status')" popper-class="fg-ep-popper">
        <ElOption value="all" :label="copy('全部状态', 'All states')" />
        <ElOption value="online" :label="copy('在线', 'Online')" />
        <ElOption value="offline" :label="copy('离线', 'Offline')" />
      </ElSelect>
      <ElButton type="primary" native-type="submit" :disabled="!selected">{{ copy('保存选择', 'Save selection') }}</ElButton>
    </form>
    <ElRadioGroup v-if="filtered.length" v-model="selected" :aria-label="copy('设备列表', 'Device list')">
      <ElRadio v-for="device in filtered" :key="device.name" :value="device.name">{{ device.name }}</ElRadio>
    </ElRadioGroup>
    <div v-else class="fg-state-empty">{{ copy('没有匹配的设备', 'No matching devices') }}</div>
    <ElAlert v-if="saved" :title="copy('已保存 ', 'Saved ') + saved" type="success" :closable="false" show-icon />
  </div>
</template>

<style scoped>
.kit-composite { max-width: 760px; }
.kit-filter { display: grid; grid-template-columns: minmax(0, 1fr) minmax(100px, .7fr) auto; gap: var(--fg-space-3); align-items: center; }
@media (max-width: 620px) { .kit-filter { grid-template-columns: minmax(0, 1fr); } }
</style>
