<script setup lang="ts">
import { ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { Check } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

defineProps<{ id: string }>()
const router = useRouter()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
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
  void ElMessageBox.confirm('Remove this device?', 'Confirm removal').catch(() => {})
}
</script>

<template>
  <div
    class="ep-catalog-preview"
    :class="{ 'ep-catalog-scroll': ['date-picker-panel', 'color-picker-panel'].includes(id) }"
    :tabindex="['date-picker-panel', 'color-picker-panel'].includes(id) ? 0 : undefined"
  >
    <template v-if="id === 'layout-container'">
      <el-container direction="vertical" class="fg-surface fg-surface--compact">
        <el-header height="auto">{{ copy('页头', 'Header') }}</el-header>
        <section style="padding: var(--fg-space-4)">{{ copy('内容区域', 'Main content') }}</section>
        <el-footer height="auto">{{ copy('页脚', 'Footer') }}</el-footer>
      </el-container>
    </template>
    <template v-else-if="id === 'layout'">
      <el-checkbox v-model="offsetColumn">{{ copy('偏移六列', 'Offset by six columns') }}</el-checkbox>
      <el-row>
        <el-col :span="12" :offset="offsetColumn ? 6 : 0">
          <div class="fg-surface fg-surface--compact">{{ copy('栅格列', 'Column') }}</div>
        </el-col>
      </el-row>
    </template>
    <template v-else-if="id === 'link'">
      <el-link href="/themes" type="primary">Themes</el-link>
    </template>
    <template v-else-if="id === 'text'">
      <div class="fg-stack fg-stack--tight">
        <el-checkbox v-model="truncateText">{{ copy('单行截断', 'Truncate to one line') }}</el-checkbox>
        <el-text type="info" :truncated="truncateText" style="align-self: start; max-inline-size: min(100%, 12rem)">
          {{ copy('客厅智能网关 · 最近一次连接在今天上午，设备当前在线', 'Living room gateway · Last connected this morning') }}
        </el-text>
      </div>
    </template>
    <template v-else-if="id === 'scrollbar'">
      <el-scrollbar height="90px"><p v-for="n in 6" :key="n">Device {{ n }}</p></el-scrollbar>
    </template>
    <template v-else-if="id === 'space'">
      <div class="fg-stack fg-stack--tight">
        <el-checkbox v-model="verticalSpace">{{ copy('纵向排列', 'Stack items vertically') }}</el-checkbox>
        <el-space :direction="verticalSpace ? 'vertical' : 'horizontal'" alignment="start" wrap>
          <el-tag>Online</el-tag>
          <el-tag>Local</el-tag>
        </el-space>
      </div>
    </template>
    <template v-else-if="id === 'splitter'">
      <el-splitter style="height:90px"><el-splitter-panel :min="40"><div class="fg-surface">Left</div></el-splitter-panel><el-splitter-panel :min="40"><div class="fg-surface">Right</div></el-splitter-panel></el-splitter>
    </template>
    <template v-else-if="id === 'config-provider'">
      <el-config-provider size="small"><el-button>Compact button</el-button></el-config-provider>
    </template>
    <template v-else-if="id === 'auto-complete'">
      <el-autocomplete v-model="text" :fetch-suggestions="suggest" placeholder="Search devices" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'cascader'">
      <el-cascader :options="nodes" popper-class="fg-ep-popper" placeholder="Choose a device" />
    </template>
    <template v-else-if="id === 'color-picker-panel'">
      <el-color-picker-panel v-model="color" />
    </template>
    <template v-else-if="id === 'color-picker'">
      <el-color-picker v-model="color" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'date-picker-panel'">
      <el-date-picker-panel />
    </template>
    <template v-else-if="id === 'date-picker'">
      <el-date-picker type="date" placeholder="Choose a date" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'datetime-picker'">
      <el-date-picker type="datetime" placeholder="Choose date and time" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'form'">
      <el-form label-position="top"><el-form-item label="Device name"><el-input v-model="text" /></el-form-item></el-form>
    </template>
    <template v-else-if="id === 'input-tag'">
      <el-input-tag v-model="tags" placeholder="Add a tag" />
    </template>
    <template v-else-if="id === 'input-otp'">
      <el-input-otp v-model="text" :length="4" />
    </template>
    <template v-else-if="id === 'mention'">
      <el-mention v-model="text" :options="options" placeholder="Type an at sign" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'rate'">
      <el-rate v-model="rating" />
    </template>
    <template v-else-if="id === 'virtualized-select'">
      <el-select-v2 :options="options" placeholder="Choose a room" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'switch'">
      <el-switch v-model="on" active-text="Online" />
    </template>
    <template v-else-if="id === 'time-picker'">
      <el-time-picker placeholder="Choose a time" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'time-select'">
      <el-time-select start="09:00" end="18:00" step="01:00" placeholder="Choose a time" />
    </template>
    <template v-else-if="id === 'transfer'">
      <el-transfer v-model="transferred" :data="transferItems" :titles="['Available', 'Selected']" />
    </template>
    <template v-else-if="id === 'tree-select'">
      <el-tree-select :data="nodes" placeholder="Choose a device" popper-class="fg-ep-popper" />
    </template>
    <template v-else-if="id === 'upload'">
      <el-upload action="#" :auto-upload="false"><el-button>Select a local file</el-button></el-upload>
    </template>
    <template v-else-if="id === 'avatar'">
      <el-avatar>VG</el-avatar>
    </template>
    <template v-else-if="id === 'calendar'">
      <el-calendar v-model="date" />
    </template>
    <template v-else-if="id === 'carousel'">
      <el-carousel height="84px" :autoplay="false"><el-carousel-item v-for="n in 2" :key="n"><div class="fg-surface slide">View {{ n }}</div></el-carousel-item></el-carousel>
    </template>
    <template v-else-if="id === 'image'">
      <el-image :src="imageSrc" style="width:100%;max-width:240px" fit="contain" alt="Blue and violet landscape illustration" />
    </template>
    <template v-else-if="id === 'infinite-scroll'">
      <el-scrollbar height="95px" @end-reached="loadMore"><ul><li v-for="n in count" :key="n">Device {{ n }}</li></ul></el-scrollbar>
    </template>
    <template v-else-if="id === 'virtualized-table'">
      <el-auto-resizer style="height:132px"><template #default="{ width, height }"><el-table-v2 :width="width" :height="height" :columns="columns" :data="rows" :row-height="36" /></template></el-auto-resizer>
    </template>
    <template v-else-if="id === 'virtualized-tree'">
      <el-tree-v2 :data="nodes" :height="110" :item-size="30" highlight-current />
    </template>
    <template v-else-if="id === 'tour'">
      <el-button @click="on = true">Start tour</el-button><el-tour v-model="on"><el-tour-step title="Device gallery" description="Preview the Flat Glass theme." /></el-tour>
    </template>
    <template v-else-if="id === 'affix'">
      <div id="catalog-affix-target" class="fg-surface affix-target"><el-affix target="#catalog-affix-target" :offset="72"><el-tag>Sticky label</el-tag></el-affix></div>
    </template>
    <template v-else-if="id === 'anchor'">
      <el-anchor :offset="90"><el-anchor-link href="#component-anchor" title="Anchor example" /></el-anchor>
    </template>
    <template v-else-if="id === 'backtop'">
      <div class="scroll-box catalog-backtop"><p v-for="n in 12" :key="n">Device {{ n }}</p><el-backtop target=".catalog-backtop" :visibility-height="24" :right="22" :bottom="94" /></div>
    </template>
    <template v-else-if="id === 'dropdown'">
      <el-dropdown trigger="click" popper-class="fg-ep-popper"><el-button>Actions</el-button><template #dropdown><el-dropdown-menu><el-dropdown-item>Rename</el-dropdown-item><el-dropdown-item>Duplicate</el-dropdown-item></el-dropdown-menu></template></el-dropdown>
    </template>
    <template v-else-if="id === 'menu'">
      <el-menu default-active="overview" mode="horizontal" :ellipsis="false"><el-menu-item index="overview">Overview</el-menu-item><el-menu-item index="activity">Activity</el-menu-item></el-menu>
    </template>
    <template v-else-if="id === 'page-header'">
      <el-page-header content="Device settings" @back="back" />
    </template>
    <template v-else-if="id === 'dialog'">
      <el-button @click="on = true">Open dialog</el-button><el-dialog v-model="on" append-to-body title="Device settings" width="min(90vw, 380px)"><p>Manage device settings.</p></el-dialog>
    </template>
    <template v-else-if="id === 'loading'">
      <div v-loading="on" class="fg-surface loading-content">Loading preview</div><el-button @click="on = !on">Toggle loading</el-button>
    </template>
    <template v-else-if="id === 'message-box'">
      <el-button @click="confirm">Open confirmation</el-button>
    </template>
    <template v-else-if="id === 'popconfirm'">
      <el-popconfirm title="Remove this device?" popper-class="fg-ep-popper"><template #reference><el-button>Remove</el-button></template></el-popconfirm>
    </template>
    <template v-else-if="id === 'popover'">
      <el-popover trigger="click" title="Device status" content="Connected" popper-class="fg-ep-popper"><template #reference><el-button>Show details</el-button></template></el-popover>
    </template>
    <template v-else-if="id === 'tooltip'">
      <el-tooltip content="Device details" popper-class="fg-ep-popper"><el-button>Device details</el-button></el-tooltip>
    </template>
    <template v-else-if="id === 'watermark'">
      <el-watermark content="VEYRA"><div class="fg-surface watermark-content">Preview document</div></el-watermark>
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
