<script setup lang="ts">
import { computed, ref } from 'vue'
import * as flatGlass from '@veyra-ui/theme-flat-glass'
import * as softRelief from '@veyra-ui/theme-soft-relief'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ensureVeyraDirectives } from '../composables/useVeyraDirectives'

ensureVeyraDirectives()
const props = defineProps<{ id: string; softReliefMode?: 'light' | 'dark' }>()
const ui = computed(() => (props.softReliefMode ? softRelief : flatGlass))
const {
  VAffix,
  VAnchor,
  VAnchorLink,
  VAutoResizer,
  VAutocomplete,
  VAvatar,
  VBacktop,
  VButton,
  VCalendar,
  VCarousel,
  VCarouselItem,
  VCascader,
  VCheckbox,
  VCol,
  VColorPicker,
  VColorPickerPanel,
  VConfigProvider,
  VContainer,
  VDatePicker,
  VDatePickerPanel,
  VDropdown,
  VDropdownItem,
  VDropdownMenu,
  VFooter,
  VForm,
  VFormItem,
  VHeader,
  VImage,
  VInputOtp,
  VInputTag,
  VLink,
  VMention,
  VMenu,
  VMenuItem,
  VPageHeader,
  VPopconfirm,
  VPopover,
  VRate,
  VRow,
  VScrollbar,
  VSelectV2,
  VSpace,
  VSplitter,
  VSplitterPanel,
  VSwitch,
  VTableV2,
  VTag,
  VText,
  VTimePicker,
  VTimeSelect,
  VTooltip,
  VTour,
  VTourStep,
  VTransfer,
  VTreeSelect,
  VTreeV2,
  VUpload,
  VWatermark,
} = flatGlass
const router = useRouter()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value.startsWith('zh') ? zh : en
const text = ref('')
const tags = ref(['Local'])
const color = ref('#f56a1c')
const rating = ref(3)
const on = ref(false)
const date = ref(new Date())
const transferred = ref<number[]>([])
const count = ref(6)
const offsetColumn = ref(false)
const truncateText = ref(true)
const verticalSpace = ref(false)

const options = [
  { label: 'Living room', value: 'living', id: 'living' },
  { label: 'Bedroom', value: 'bedroom', id: 'bedroom' },
]
const nodes = [{ label: 'Home', value: 'home', id: 'home', children: options }]
const transferItems = options.map(({ label }, key) => ({ key, label }))
const columns = [{ key: 'name', dataKey: 'name', title: 'Device', width: 160 }]
const rows = [{ id: 1, name: 'Light' }, { id: 2, name: 'Sensor' }]

const imageSrc = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><rect width="240" height="100" fill="#9299c9"/><circle cx="175" cy="32" r="20" fill="#e8edf7"/><path d="M0 100V75l65-46 52 42 34-25 89 54Z" fill="#484875"/></svg>',
)

function suggest(query: string, callback: (results: { value: string }[]) => void): void {
  callback(options.filter(({ label }) => label.toLowerCase().includes(query.toLowerCase()))
    .map(({ label }) => ({ value: label })))
}

function loadMore(direction: string): void {
  if (direction !== 'bottom') return
  count.value = Math.min(count.value + 3, 15)
}

function back(): void {
  void router.push('/themes/flat-glass/components')
}

function confirm(): void {
  void ui.value.VMessageBox.confirm(
    copy('确认移除此设备？', 'Remove this device?'),
    copy('确认移除', 'Confirm removal'),
  ).catch(() => {})
}
</script>

<template>
  <div
    class="ep-catalog-preview"
    :class="{ 'ep-catalog-scroll': ['date-picker-panel', 'color-picker-panel'].includes(id) }"
    :tabindex="['date-picker-panel', 'color-picker-panel'].includes(id) ? 0 : undefined"
  >
    <template v-if="id === 'layout-container'">
      <v-container direction="vertical" class="fg-surface fg-surface--compact">
        <v-header height="auto">{{ copy('页头', 'Header') }}</v-header>
        <section style="padding: var(--fg-space-4)">{{ copy('内容区域', 'Main content') }}</section>
        <v-footer height="auto">{{ copy('页脚', 'Footer') }}</v-footer>
      </v-container>
    </template>
    <template v-else-if="id === 'layout'">
      <v-checkbox v-model="offsetColumn">{{ copy('偏移六列', 'Offset by six columns') }}</v-checkbox>
      <v-row>
        <v-col :span="12" :offset="offsetColumn ? 6 : 0">
          <div class="fg-surface fg-surface--compact">{{ copy('栅格列', 'Column') }}</div>
        </v-col>
      </v-row>
    </template>
    <template v-else-if="id === 'link'">
      <v-link href="/themes" type="primary">{{ copy('主题目录', 'Themes') }}</v-link>
    </template>
    <template v-else-if="id === 'text'">
      <div class="fg-stack fg-stack--tight">
        <v-checkbox v-model="truncateText">{{ copy('单行截断', 'Truncate to one line') }}</v-checkbox>
        <v-text type="info" :truncated="truncateText" style="align-self: start; max-inline-size: min(100%, 12rem)">
          {{ copy('客厅智能网关 · 最近一次连接在今天上午，设备当前在线', 'Living room gateway · Last connected this morning') }}
        </v-text>
      </div>
    </template>
    <template v-else-if="id === 'scrollbar'">
      <v-scrollbar height="90px"><p v-for="n in 6" :key="n">{{ copy(`设备 ${n}`, `Device ${n}`) }}</p></v-scrollbar>
    </template>
    <template v-else-if="id === 'space'">
      <div class="fg-stack fg-stack--tight">
        <v-checkbox v-model="verticalSpace">{{ copy('纵向排列', 'Stack items vertically') }}</v-checkbox>
        <v-space :direction="verticalSpace ? 'vertical' : 'horizontal'" alignment="start" wrap>
          <v-tag>{{ copy('在线', 'Online') }}</v-tag>
          <v-tag>{{ copy('本地', 'Local') }}</v-tag>
        </v-space>
      </div>
    </template>
    <template v-else-if="id === 'splitter'">
      <v-splitter style="height:90px"><v-splitter-panel :min="40"><div class="fg-surface">{{ copy('左侧', 'Left') }}</div></v-splitter-panel><v-splitter-panel :min="40"><div class="fg-surface">{{ copy('右侧', 'Right') }}</div></v-splitter-panel></v-splitter>
    </template>
    <template v-else-if="id === 'config-provider'">
      <v-config-provider size="small"><component :is="ui.VButton">{{ copy('紧凑按钮', 'Compact button') }}</component></v-config-provider>
    </template>
    <template v-else-if="id === 'auto-complete'">
      <v-autocomplete v-model="text" :fetch-suggestions="suggest" :placeholder="copy('搜索设备', 'Search devices')" />
    </template>
    <template v-else-if="id === 'cascader'">
      <v-cascader :options="nodes" :placeholder="copy('选择设备', 'Choose a device')" />
    </template>
    <template v-else-if="id === 'color-picker-panel'">
      <v-color-picker-panel v-model="color" />
    </template>
    <template v-else-if="id === 'color-picker'">
      <v-color-picker v-model="color" />
    </template>
    <template v-else-if="id === 'date-picker-panel'">
      <v-date-picker-panel />
    </template>
    <template v-else-if="id === 'date-picker'">
      <v-date-picker type="date" :placeholder="copy('选择日期', 'Choose a date')" />
    </template>
    <template v-else-if="id === 'datetime-picker'">
      <v-date-picker type="datetime" :placeholder="copy('选择日期和时间', 'Choose date and time')" />
    </template>
    <template v-else-if="id === 'form'">
      <v-form label-position="top"><v-form-item :label="copy('设备名称', 'Device name')"><component :is="ui.VInput" v-model="text" /></v-form-item></v-form>
    </template>
    <template v-else-if="id === 'input-tag'">
      <v-input-tag v-model="tags" :placeholder="copy('添加标签', 'Add a tag')" />
    </template>
    <template v-else-if="id === 'input-otp'">
      <v-input-otp v-model="text" :length="4" />
    </template>
    <template v-else-if="id === 'mention'">
      <v-mention v-model="text" :options="options" :placeholder="copy('输入 @ 提及设备', 'Type an at sign')" />
    </template>
    <template v-else-if="id === 'rate'">
      <v-rate v-model="rating" />
    </template>
    <template v-else-if="id === 'virtualized-select'">
      <v-select-v2 :options="options" :placeholder="copy('选择房间', 'Choose a room')" />
    </template>
    <template v-else-if="id === 'switch'">
      <v-switch v-model="on" :active-text="copy('在线', 'Online')" />
    </template>
    <template v-else-if="id === 'time-picker'">
      <v-time-picker :placeholder="copy('选择时间', 'Choose a time')" />
    </template>
    <template v-else-if="id === 'time-select'">
      <v-time-select start="09:00" end="18:00" step="01:00" :placeholder="copy('选择时间', 'Choose a time')" />
    </template>
    <template v-else-if="id === 'transfer'">
      <v-transfer v-model="transferred" :data="transferItems" :titles="[copy('可选', 'Available'), copy('已选', 'Selected')]" />
    </template>
    <template v-else-if="id === 'tree-select'">
      <v-tree-select :data="nodes" :placeholder="copy('选择设备', 'Choose a device')" />
    </template>
    <template v-else-if="id === 'upload'">
      <v-upload action="#" :auto-upload="false"><v-button>{{ copy('选择本地文件', 'Select a local file') }}</v-button></v-upload>
    </template>
    <template v-else-if="id === 'avatar'">
      <v-avatar>VG</v-avatar>
    </template>
    <template v-else-if="id === 'calendar'">
      <v-calendar v-model="date" />
    </template>
    <template v-else-if="id === 'carousel'">
      <v-carousel height="84px" :autoplay="false"><v-carousel-item v-for="n in 2" :key="n"><div class="fg-surface slide">{{ copy(`视图 ${n}`, `View ${n}`) }}</div></v-carousel-item></v-carousel>
    </template>
    <template v-else-if="id === 'image'">
      <v-image :src="imageSrc" style="width:100%;max-width:240px" fit="contain" :alt="copy('蓝紫风景插画', 'Blue and violet landscape illustration')" />
    </template>
    <template v-else-if="id === 'infinite-scroll'">
      <v-scrollbar height="95px" @end-reached="loadMore"><ul><li v-for="n in count" :key="n">{{ copy(`设备 ${n}`, `Device ${n}`) }}</li></ul></v-scrollbar>
    </template>
    <template v-else-if="id === 'virtualized-table'">
      <v-auto-resizer style="width:min(100%, 480px); height:132px"><template #default="{ width, height }"><v-table-v2 :width="width" :height="height" :columns="columns" :data="rows" :row-height="36" /></template></v-auto-resizer>
    </template>
    <template v-else-if="id === 'virtualized-tree'">
      <v-tree-v2 :data="nodes" :height="110" :item-size="30" highlight-current />
    </template>
    <template v-else-if="id === 'tour'">
      <v-button @click="on = true">{{ copy('开始引导', 'Start tour') }}</v-button><v-tour v-model="on"><v-tour-step :title="copy('设备画廊', 'Device gallery')" :description="copy('预览当前主题交互。', 'Preview the current theme.')" /></v-tour>
    </template>
    <template v-else-if="id === 'affix'">
      <div id="catalog-affix-target" class="fg-surface affix-target"><v-affix target="#catalog-affix-target" :offset="72"><v-tag>{{ copy('吸顶标签', 'Sticky label') }}</v-tag></v-affix></div>
    </template>
    <template v-else-if="id === 'anchor'">
      <v-anchor :offset="90"><v-anchor-link href="#component-anchor" :title="copy('锚点示例', 'Anchor example')" /></v-anchor>
    </template>
    <template v-else-if="id === 'backtop'">
      <div class="scroll-box catalog-backtop"><p v-for="n in 12" :key="n">{{ copy(`设备 ${n}`, `Device ${n}`) }}</p><v-backtop target=".catalog-backtop" :visibility-height="24" :right="22" :bottom="94" /></div>
    </template>
    <template v-else-if="id === 'dropdown'">
      <v-dropdown trigger="click"><v-button>{{ copy('操作', 'Actions') }}</v-button><template #dropdown><v-dropdown-menu><v-dropdown-item>{{ copy('重命名', 'Rename') }}</v-dropdown-item><v-dropdown-item>{{ copy('创建副本', 'Duplicate') }}</v-dropdown-item></v-dropdown-menu></template></v-dropdown>
    </template>
    <template v-else-if="id === 'menu'">
      <v-menu default-active="overview" mode="horizontal" :ellipsis="false"><v-menu-item index="overview">{{ copy('概览', 'Overview') }}</v-menu-item><v-menu-item index="activity">{{ copy('动态', 'Activity') }}</v-menu-item></v-menu>
    </template>
    <template v-else-if="id === 'page-header'">
      <v-page-header :content="copy('设备设置', 'Device settings')" @back="back" />
    </template>
    <template v-else-if="id === 'dialog'">
      <component :is="ui.VButton" @click="on = true">{{ copy('打开弹窗', 'Open dialog') }}</component><component :is="ui.VDialog" v-model="on" append-to-body :title="copy('设备设置', 'Device settings')" width="min(90vw, 380px)"><p>{{ copy('管理当前设备的主题与连接设置。', 'Manage device settings.') }}</p></component>
    </template>
    <template v-else-if="id === 'loading'">
      <div v-loading="on" class="fg-surface loading-content">{{ copy('加载预览', 'Loading preview') }}</div><component :is="ui.VButton" @click="on = !on">{{ copy('切换加载状态', 'Toggle loading') }}</component>
    </template>
    <template v-else-if="id === 'message-box'">
      <component :is="ui.VButton" @click="confirm">{{ copy('打开确认弹窗', 'Open confirmation') }}</component>
    </template>
    <template v-else-if="id === 'popconfirm'">
      <v-popconfirm :title="copy('移除此设备？', 'Remove this device?')"><template #reference><component :is="ui.VButton">{{ copy('移除', 'Remove') }}</component></template></v-popconfirm>
    </template>
    <template v-else-if="id === 'popover'">
      <v-popover trigger="click" :title="copy('设备状态', 'Device status')" :content="copy('已连接', 'Connected')"><template #reference><component :is="ui.VButton">{{ copy('查看详情', 'Show details') }}</component></template></v-popover>
    </template>
    <template v-else-if="id === 'tooltip'">
      <v-tooltip :content="copy('设备详情', 'Device details')"><component :is="ui.VButton">{{ copy('设备详情', 'Device details') }}</component></v-tooltip>
    </template>
    <template v-else-if="id === 'watermark'">
      <v-watermark content="VEYRA"><div class="fg-surface watermark-content">{{ copy('预览文档', 'Preview document') }}</div></v-watermark>
    </template>
  </div>
</template>

<style scoped>
.ep-catalog-preview { width: 100%; min-width: 0; }
.ep-catalog-scroll { overflow-x: auto; padding-block: 2px; }
.ep-catalog-scroll:focus-visible { outline: none; box-shadow: var(--fg-focus-soft); }
.ep-catalog-preview :deep(.el-transfer) { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.ep-catalog-preview :deep(.el-transfer-panel) { max-width: 100%; }
.ep-catalog-preview :deep(.el-date-picker-panel), .ep-catalog-preview :deep(.el-color-picker-panel) { max-width: 100%; }
.ep-catalog-preview :deep(.el-input-otp) { max-width: 100%; }
.ep-catalog-preview :deep(.el-calendar__body) { padding: 4px; }
.ep-catalog-preview :deep(.el-calendar-table .el-calendar-day) { height: 36px; padding: 4px; }
.scroll-box { height: 95px; overflow: auto; }
.scroll-box p { margin-block: 4px; }
.affix-target, .watermark-content, .loading-content { min-height: 72px; }
.slide { display: grid; place-items: center; height: 100%; }
</style>
