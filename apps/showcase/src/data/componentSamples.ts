export type SampleCategory = 'surfaces' | 'elements' | 'layout' | 'utilities' | 'components' | 'form' | 'data' | 'navigation' | 'feedback' | 'effects'

export interface ComponentSample {
  id: string
  category: SampleCategory
  nameKey: string
  usageKey: string
  nativeCode?: string
  epCode?: string
}

/** Category display order for the theme-detail sidebar. */
export const ELEMENT_PLUS_CATEGORIES = ['layout', 'components', 'form', 'data', 'navigation', 'feedback', 'utilities'] as const
export const SAMPLE_CATEGORIES: SampleCategory[] = ['layout', 'components', 'form', 'data', 'navigation', 'feedback', 'utilities', 'surfaces', 'elements', 'effects']

export const componentSamples: ComponentSample[] = [
  // ── 内容表面 Flat surfaces ────────────────────────────────────
  {
    id: 'surface',
    category: 'surfaces',
    nameKey: 'samples.name.surface',
    usageKey: 'samples.usage.surface',
    nativeCode:
      '<div class="fg-surface fg-surface--spec">\n  <strong>Spec title</strong>\n  <p>Supporting copy</p>\n</div>\n\n<div class="fg-surface fg-surface--note">\n  <strong>Note</strong>\n  <p>Supporting copy</p>\n</div>',
  },

  // ── 内容与元素 Content & elements ─────────────────────────────
  {
    id: 'elements',
    category: 'elements',
    nameKey: 'samples.name.elements',
    usageKey: 'samples.usage.elements',
    nativeCode:
      '<span class="fg-text-muted">主设备 · EL-0401</span>\n<span class="fg-device-icon" aria-hidden="true"><ElIcon><House /></ElIcon></span>\n\n<script setup>\nimport { House } from \'@element-plus/icons-vue\'\n</script>',
  },

  // ── 组件 Components ───────────────────────────────────────────
  {
    id: 'checkbox',
    category: 'components',
    nameKey: 'samples.name.checkbox',
    usageKey: 'samples.usage.checkbox',
    epCode: `<el-checkbox label="Notifications" checked />
<el-checkbox label="Offline sync" disabled />`,
  },
  {
    id: 'radio',
    category: 'components',
    nameKey: 'samples.name.radio',
    usageKey: 'samples.usage.radio',
    epCode: `<el-radio-group v-model="mode">
  <el-radio value="auto">Auto</el-radio>
  <el-radio value="manual">Manual</el-radio>
</el-radio-group>

<script setup>
import { ref } from 'vue'
const mode = ref('auto')
</script>`,
  },
  {
    id: 'slider',
    category: 'components',
    nameKey: 'samples.name.slider',
    usageKey: 'samples.usage.slider',
    epCode: `<el-slider v-model="level" tooltip-class="fg-ep-popper" aria-label="Brightness" />

<script setup>
import { ref } from 'vue'
const level = ref(64)
</script>`,
  },
  {
    id: 'input-number',
    category: 'components',
    nameKey: 'samples.name.inputNumber',
    usageKey: 'samples.usage.inputNumber',
    epCode: `<el-input-number v-model="quantity" :min="1" :max="10" aria-label="Device count" />

<script setup>
import { ref } from 'vue'
const quantity = ref(3)
</script>`,
  },
  {
    id: 'segmented',
    category: 'components',
    nameKey: 'samples.name.segmented',
    usageKey: 'samples.usage.segmented',
    epCode: `<el-segmented v-model="view" :options="['Overview', 'Activity']" />

<script setup>
import { ref } from 'vue'
const view = ref('Overview')
</script>`,
  },
  {
    id: 'result',
    category: 'components',
    nameKey: 'samples.name.result',
    usageKey: 'samples.usage.result',
    epCode: `<el-result icon="success" title="Sync complete" sub-title="All devices are up to date." />`,
  },
  {
    id: 'breadcrumb',
    category: 'components',
    nameKey: 'samples.name.breadcrumb',
    usageKey: 'samples.usage.breadcrumb',
    epCode: `<el-breadcrumb separator="/">
  <el-breadcrumb-item><RouterLink to="/themes">Themes</RouterLink></el-breadcrumb-item>
  <el-breadcrumb-item>Flat Glass</el-breadcrumb-item>
</el-breadcrumb>`,
  },
  {
    id: 'alert',
    category: 'components',
    nameKey: 'samples.name.alert',
    usageKey: 'samples.usage.alert',
    epCode: `<el-alert title="Connection interrupted" type="warning" show-icon />`,
  },
  {
    id: 'message',
    category: 'components',
    nameKey: 'samples.name.message',
    usageKey: 'samples.usage.message',
    epCode: `<el-button @click="save">Show message</el-button>

<script setup>
import { ElMessage } from 'element-plus'

function save() {
  ElMessage.success({ message: 'Settings saved', showClose: true })
}
</script>`,
  },
  {
    id: 'notification',
    category: 'components',
    nameKey: 'samples.name.notification',
    usageKey: 'samples.usage.notification',
    epCode: `<el-button @click="notify">Show notification</el-button>

<script setup>
import { ElNotification } from 'element-plus'

function notify() {
  ElNotification.success({
    title: 'Sync complete',
    message: 'All devices are up to date.',
    position: 'bottom-right',
  })
}
</script>`,
  },
  {
    id: 'tree',
    category: 'components',
    nameKey: 'samples.name.tree',
    usageKey: 'samples.usage.tree',
    epCode: `<el-tree :data="devices" node-key="id" highlight-current default-expand-all />

<script setup>
const devices = [
  { id: 1, label: 'Living room', children: [{ id: 2, label: 'Light' }, { id: 3, label: 'Sensor' }] },
  { id: 4, label: 'Bedroom' },
]
</script>`,
  },
  {
    id: 'pagination',
    category: 'components',
    nameKey: 'samples.name.pagination',
    usageKey: 'samples.usage.pagination',
    epCode: `<el-pagination layout="prev, pager, next" :total="80" :page-size="10" :pager-count="5" />`,
  },
  {
    id: 'steps',
    category: 'components',
    nameKey: 'samples.name.steps',
    usageKey: 'samples.usage.steps',
    epCode: `<el-steps :active="1">
  <el-step title="Connect" />
  <el-step title="Configure" />
  <el-step title="Finish" />
</el-steps>`,
  },
  {
    id: 'tabs',
    category: 'components',
    nameKey: 'samples.name.tabs',
    usageKey: 'samples.usage.tabs',
    epCode: `<el-tabs>
  <el-tab-pane label="Overview">Living room</el-tab-pane>
  <el-tab-pane label="Activity">Synced</el-tab-pane>
</el-tabs>`,
  },
  {
    id: 'collapse',
    category: 'components',
    nameKey: 'samples.name.collapse',
    usageKey: 'samples.usage.collapse',
    nativeCode: "<div class=\"fg-collapse\"><details><summary>Device details</summary><div>Living room</div></details></div>",
    epCode: "<el-collapse><el-collapse-item name=\"device\" title=\"Device details\">Living room</el-collapse-item></el-collapse>",
  },
  {
    id: 'descriptions',
    category: 'components',
    nameKey: 'samples.name.descriptions',
    usageKey: 'samples.usage.descriptions',
    nativeCode: "<dl class=\"fg-descriptions\"><div><dt>Location</dt><dd>Living room</dd></div></dl>",
    epCode: "<el-descriptions border :column=\"1\"><el-descriptions-item label=\"Location\">Living room</el-descriptions-item></el-descriptions>",
  },
  {
    id: 'progress',
    category: 'components',
    nameKey: 'samples.name.progress',
    usageKey: 'samples.usage.progress',
    nativeCode: "<progress class=\"fg-progress\" aria-label=\"Sync progress\" value=\"64\" max=\"100\">64%</progress>",
    epCode: "<el-progress :percentage=\"64\" />",
  },
  {
    id: 'timeline',
    category: 'components',
    nameKey: 'samples.name.timeline',
    usageKey: 'samples.usage.timeline',
    nativeCode: "<ol class=\"fg-timeline\"><li>Connected</li><li>Synced</li></ol>",
    epCode: "<el-timeline><el-timeline-item>Connected</el-timeline-item><el-timeline-item>Synced</el-timeline-item></el-timeline>",
  },
  {
    id: 'statistic',
    category: 'components',
    nameKey: 'samples.name.statistic',
    usageKey: 'samples.usage.statistic',
    nativeCode: "<div class=\"fg-stat\">Devices <strong class=\"fg-stat-value\">24</strong></div>",
    epCode: "<el-statistic title=\"Devices\" :value=\"24\" />",
  },
  {
    id: 'tag',
    category: 'components',
    nameKey: 'samples.name.tag',
    usageKey: 'samples.usage.tag',
    nativeCode: "<span class=\"fg-tag\">Online</span>",
    epCode: "<el-tag>Online</el-tag>",
  },
  {
    id: 'badge',
    category: 'components',
    nameKey: 'samples.name.badge',
    usageKey: 'samples.usage.badge',
    nativeCode: "<span>Inbox <span class=\"fg-badge\">3</span></span>",
    epCode: "<el-badge :value=\"3\">Inbox</el-badge>",
  },
  {
    id: 'empty',
    category: 'components',
    nameKey: 'samples.name.empty',
    usageKey: 'samples.usage.empty',
    nativeCode: "<div class=\"fg-state-empty\">No devices</div>",
    epCode: "<el-empty description=\"No devices\" />",
  },
  {
    id: 'card',
    category: 'components',
    nameKey: 'samples.name.card',
    usageKey: 'samples.usage.card',
    nativeCode:
      '<div class="fg-card" style="width:360px;height:104px"></div>',
    epCode:
      '<el-card>\n  <template #header>Connected</template>\n  Living room\n</el-card>',
  },
  {
    id: 'button',
    category: 'components',
    nameKey: 'samples.name.button',
    usageKey: 'samples.usage.button',
    nativeCode: `<button class="fg-button fg-button--primary" type="button">Save</button>
<button class="fg-button fg-button--flat" type="button">Preview</button>
<button class="fg-button fg-button--quiet fg-control--compact" type="button">Cancel</button>

<button class="fg-button fg-button--v5" type="button">Glass button</button>`,
    epCode: `<el-button size="small">Small</el-button>
<el-button type="primary">Primary</el-button>
<el-button size="large" plain>Large</el-button>
<el-button disabled>Disabled</el-button>
<el-button loading>Loading</el-button>`,
  },
  {
    id: 'skeleton',
    category: 'components',
    nameKey: 'samples.name.skeleton',
    usageKey: 'samples.usage.skeleton',
    nativeCode:
      '<div class="fg-surface fg-surface--compact" style="display:flex;flex-direction:column;gap:9px">\n  <span class="fg-skeleton-line" style="width:42%"></span>\n  <span class="fg-skeleton-line"></span>\n  <span class="fg-skeleton-line" style="width:70%"></span>\n</div>\n<div class="fg-surface fg-surface--compact" style="display:flex;align-items:center;gap:10px">\n  <span class="fg-skeleton-dot"></span>\n  <span class="fg-skeleton-line" style="width:72%"></span>\n</div>',
    epCode: `<div class="fg-surface fg-surface--compact">
  <el-skeleton animated style="display:flex;flex-direction:column;gap:9px">
    <template #template>
      <el-skeleton-item class="fg-skeleton-line" style="width:42%" />
      <el-skeleton-item class="fg-skeleton-line" />
      <el-skeleton-item class="fg-skeleton-line" style="width:70%" />
    </template>
  </el-skeleton>
</div>
<div class="fg-surface fg-surface--compact">
  <el-skeleton animated style="display:flex;align-items:center;gap:10px">
    <template #template>
      <el-skeleton-item variant="rect" class="fg-skeleton-dot" />
      <el-skeleton-item class="fg-skeleton-line" style="width:72%" />
    </template>
  </el-skeleton>
</div>`,
  },
  {
    id: 'input',
    category: 'components',
    nameKey: 'samples.name.input',
    usageKey: 'samples.usage.input',
    epCode:
      '<el-input v-model="name" placeholder="Enter a name" />\n<el-input v-model="desc" type="textarea" :rows="2" placeholder="Add a short description" />',
  },
  {
    id: 'select',
    category: 'components',
    nameKey: 'samples.name.select',
    usageKey: 'samples.usage.select',
    epCode:
      '<el-select v-model="device" popper-class="fg-ep-popper">\n  <el-option label="Living room" value="living" />\n  <el-option label="Bedroom" value="bedroom" />\n</el-select>',
  },
  {
    id: 'table',
    category: 'components',
    nameKey: 'samples.name.table',
    usageKey: 'samples.usage.table',
    epCode:
      '<el-table :data="rows" size="small">\n  <el-table-column prop="name" label="Device" />\n  <el-table-column prop="type" label="Type" />\n  <el-table-column prop="status" label="Status" />\n</el-table>',
  },
  {
    id: 'divider',
    category: 'components',
    nameKey: 'samples.name.divider',
    usageKey: 'samples.usage.divider',
    epCode: '<el-divider content-position="left">Recent activity</el-divider>',
  },
  {
    id: 'drawer',
    category: 'components',
    nameKey: 'samples.name.drawer',
    usageKey: 'samples.usage.drawer',
    epCode:
      '<el-drawer v-model="visible" title="Node inspector" direction="rtl" size="min(380px, 100vw)">\n  <el-input v-model="name" />\n</el-drawer>',
  },

  // ── 附加效果 Add-on effects ───────────────────────────────────
  {
    id: 'scan',
    category: 'effects',
    nameKey: 'samples.name.scan',
    usageKey: 'samples.usage.scan',
    nativeCode:
      '<div class="fg-card fg-scan">\n  <!-- vertical scan: line sweeps down -->\n</div>\n\n<div class="fg-card fg-scan fg-scan--horizontal">\n  <!-- horizontal scan: line sweeps right -->\n</div>',
  },
  {
    id: 'laser',
    category: 'effects',
    nameKey: 'samples.name.laser',
    usageKey: 'samples.usage.laser',
    nativeCode:
      '<div class="fg-card fg-laser" style="width:360px;max-width:100%;height:180px" role="img" tabindex="0" aria-label="Laser highlight specimen"></div>',
  },
]

export function sampleById(id: string): ComponentSample | undefined {
  return componentSamples.find((sample) => sample.id === id)
}
