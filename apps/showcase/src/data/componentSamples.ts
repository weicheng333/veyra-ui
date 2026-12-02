export type ComponentSubcategoryId = 'basic' | 'configuration' | 'form' | 'data' | 'navigation' | 'feedback' | 'others' | 'theme-essentials' | 'interaction-patterns' | 'signature-components'

export type SampleCategory = ComponentSubcategoryId | 'snippet-only'

export interface ComponentSample {
  id: string
  category: SampleCategory
  nameKey: string
  usageKey: string
  nativeCode?: string
  epCode?: string
}

export const componentSamples: ComponentSample[] = [
  // ── Non-component snippet helpers (materials & blocks reference code) ──
  {
    id: 'surface',
    category: 'snippet-only',
    nameKey: 'samples.name.surface',
    usageKey: 'samples.usage.surface',
    nativeCode:
      '<div class="fg-surface fg-surface--spec">\n  <strong>Spec title</strong>\n  <p>Supporting copy</p>\n</div>\n\n<div class="fg-surface fg-surface--note">\n  <strong>Note</strong>\n  <p>Supporting copy</p>\n</div>',
  },

  {
    id: 'elements',
    category: 'snippet-only',
    nameKey: 'samples.name.elements',
    usageKey: 'samples.usage.elements',
    nativeCode:
      '<span class="fg-text-muted">主设备 · EL-0401</span>\n<span class="fg-device-icon" aria-hidden="true"><VIcon><House /></VIcon></span>\n\n<script setup>\nimport { House } from \'@element-plus/icons-vue\'\n</script>',
  },

  // ── 组件 Components (categories resolved from flatGlassShowcase.json) ──
  {
    id: 'checkbox',
    category: 'form',
    nameKey: 'samples.name.checkbox',
    usageKey: 'samples.usage.checkbox',
    epCode: `<v-checkbox label="Notifications" checked />
<v-checkbox label="Offline sync" disabled />`,
  },
  {
    id: 'radio',
    category: 'form',
    nameKey: 'samples.name.radio',
    usageKey: 'samples.usage.radio',
    epCode: `<v-radio-group v-model="mode">
  <v-radio value="auto">Auto</v-radio>
  <v-radio value="manual">Manual</v-radio>
</v-radio-group>

<script setup>
import { ref } from 'vue'
const mode = ref('auto')
</script>`,
  },
  {
    id: 'slider',
    category: 'form',
    nameKey: 'samples.name.slider',
    usageKey: 'samples.usage.slider',
    epCode: `<v-slider v-model="level" aria-label="Brightness" />

<script setup>
import { ref } from 'vue'
const level = ref(64)
</script>`,
  },
  {
    id: 'input-number',
    category: 'form',
    nameKey: 'samples.name.inputNumber',
    usageKey: 'samples.usage.inputNumber',
    epCode: `<v-input-number v-model="quantity" :min="1" :max="10" aria-label="Device count" />

<script setup>
import { ref } from 'vue'
const quantity = ref(3)
</script>`,
  },
  {
    id: 'segmented',
    category: 'data',
    nameKey: 'samples.name.segmented',
    usageKey: 'samples.usage.segmented',
    epCode: `<v-segmented v-model="view" :options="['Overview', 'Activity']" />

<script setup>
import { ref } from 'vue'
const view = ref('Overview')
</script>`,
  },
  {
    id: 'result',
    category: 'data',
    nameKey: 'samples.name.result',
    usageKey: 'samples.usage.result',
    epCode: `<v-result icon="success" title="Sync complete" sub-title="All devices are up to date." />`,
  },
  {
    id: 'breadcrumb',
    category: 'navigation',
    nameKey: 'samples.name.breadcrumb',
    usageKey: 'samples.usage.breadcrumb',
    epCode: `<v-breadcrumb separator="/">
  <v-breadcrumb-item><RouterLink to="/themes">Themes</RouterLink></v-breadcrumb-item>
  <v-breadcrumb-item>Flat Glass</v-breadcrumb-item>
</v-breadcrumb>`,
  },
  {
    id: 'alert',
    category: 'feedback',
    nameKey: 'samples.name.alert',
    usageKey: 'samples.usage.alert',
    epCode: `<v-alert title="Connection interrupted" type="warning" show-icon />`,
  },
  {
    id: 'message',
    category: 'feedback',
    nameKey: 'samples.name.message',
    usageKey: 'samples.usage.message',
    epCode: `<v-button @click="save">Show message</v-button>

<script setup>
import { VMessage } from '@veyra-ui/theme-flat-glass'

function save() {
  VMessage.success({ message: 'Settings saved', showClose: true })
}
</script>`,
  },
  {
    id: 'notification',
    category: 'feedback',
    nameKey: 'samples.name.notification',
    usageKey: 'samples.usage.notification',
    epCode: `<v-button @click="notify">Show notification</v-button>

<script setup>
import { VNotification } from '@veyra-ui/theme-flat-glass'

function notify() {
  VNotification.success({
    title: 'Sync complete',
    message: 'All devices are up to date.',
    position: 'bottom-right',
  })
}
</script>`,
  },
  {
    id: 'tree',
    category: 'data',
    nameKey: 'samples.name.tree',
    usageKey: 'samples.usage.tree',
    epCode: `<v-tree :data="devices" node-key="id" highlight-current default-expand-all />

<script setup>
const devices = [
  { id: 1, label: 'Living room', children: [{ id: 2, label: 'Light' }, { id: 3, label: 'Sensor' }] },
  { id: 4, label: 'Bedroom' },
]
</script>`,
  },
  {
    id: 'pagination',
    category: 'data',
    nameKey: 'samples.name.pagination',
    usageKey: 'samples.usage.pagination',
    epCode: `<v-pagination layout="prev, pager, next" :total="80" :page-size="10" :pager-count="5" />`,
  },
  {
    id: 'steps',
    category: 'navigation',
    nameKey: 'samples.name.steps',
    usageKey: 'samples.usage.steps',
    epCode: `<v-steps :active="1">
  <v-step title="Connect" />
  <v-step title="Configure" />
  <v-step title="Finish" />
</v-steps>`,
  },
  {
    id: 'tabs',
    category: 'navigation',
    nameKey: 'samples.name.tabs',
    usageKey: 'samples.usage.tabs',
    epCode: `<v-tabs>
  <v-tab-pane label="Overview">Living room</v-tab-pane>
  <v-tab-pane label="Activity">Synced</v-tab-pane>
</v-tabs>`,
  },
  {
    id: 'collapse',
    category: 'data',
    nameKey: 'samples.name.collapse',
    usageKey: 'samples.usage.collapse',
    epCode: "<v-collapse><v-collapse-item name=\"device\" title=\"Device details\">Living room</v-collapse-item></v-collapse>",
  },
  {
    id: 'descriptions',
    category: 'data',
    nameKey: 'samples.name.descriptions',
    usageKey: 'samples.usage.descriptions',
    epCode: "<v-descriptions border :column=\"1\"><v-descriptions-item label=\"Location\">Living room</v-descriptions-item></v-descriptions>",
  },
  {
    id: 'progress',
    category: 'data',
    nameKey: 'samples.name.progress',
    usageKey: 'samples.usage.progress',
    epCode: "<v-progress :percentage=\"64\" />",
  },
  {
    id: 'timeline',
    category: 'data',
    nameKey: 'samples.name.timeline',
    usageKey: 'samples.usage.timeline',
    epCode: "<v-timeline><v-timeline-item>Connected</v-timeline-item><v-timeline-item>Synced</v-timeline-item></v-timeline>",
  },
  {
    id: 'statistic',
    category: 'data',
    nameKey: 'samples.name.statistic',
    usageKey: 'samples.usage.statistic',
    epCode: "<v-statistic title=\"Devices\" :value=\"24\" />",
  },
  {
    id: 'tag',
    category: 'data',
    nameKey: 'samples.name.tag',
    usageKey: 'samples.usage.tag',
    epCode: "<v-tag>Online</v-tag>",
  },
  {
    id: 'badge',
    category: 'data',
    nameKey: 'samples.name.badge',
    usageKey: 'samples.usage.badge',
    epCode: "<v-badge :value=\"3\">Inbox</v-badge>",
  },
  {
    id: 'empty',
    category: 'data',
    nameKey: 'samples.name.empty',
    usageKey: 'samples.usage.empty',
    epCode: "<v-empty description=\"No devices\" />",
  },
  {
    id: 'card',
    category: 'data',
    nameKey: 'samples.name.card',
    usageKey: 'samples.usage.card',
    epCode:
      '<v-card>\n  <template #header>Connected</template>\n  Living room\n</v-card>',
  },
  {
    id: 'button',
    category: 'basic',
    nameKey: 'samples.name.button',
    usageKey: 'samples.usage.button',
    epCode: `<v-button size="small">Small</v-button>
<v-button type="primary">Primary</v-button>
<v-button size="large" plain>Large</v-button>
<v-button disabled>Disabled</v-button>
<v-button loading>Loading</v-button>`,
  },
  {
    id: 'skeleton',
    category: 'data',
    nameKey: 'samples.name.skeleton',
    usageKey: 'samples.usage.skeleton',
    epCode: `<div class="fg-surface fg-surface--compact">
  <v-skeleton animated style="display:flex;flex-direction:column;gap:9px">
    <template #template>
      <v-skeleton-item class="fg-skeleton-line" style="width:42%" />
      <v-skeleton-item class="fg-skeleton-line" />
      <v-skeleton-item class="fg-skeleton-line" style="width:70%" />
    </template>
  </v-skeleton>
</div>
<div class="fg-surface fg-surface--compact">
  <v-skeleton animated style="display:flex;align-items:center;gap:10px">
    <template #template>
      <v-skeleton-item variant="rect" class="fg-skeleton-dot" />
      <v-skeleton-item class="fg-skeleton-line" style="width:72%" />
    </template>
  </v-skeleton>
</div>`,
  },
  {
    id: 'input',
    category: 'form',
    nameKey: 'samples.name.input',
    usageKey: 'samples.usage.input',
    epCode:
      '<v-input v-model="name" placeholder="Enter a name" />\n<v-input v-model="desc" type="textarea" :rows="2" placeholder="Add a short description" />',
  },
  {
    id: 'select',
    category: 'form',
    nameKey: 'samples.name.select',
    usageKey: 'samples.usage.select',
    epCode:
      '<v-select v-model="device">\n  <v-option label="Living room" value="living" />\n  <v-option label="Bedroom" value="bedroom" />\n</v-select>',
  },
  {
    id: 'table',
    category: 'data',
    nameKey: 'samples.name.table',
    usageKey: 'samples.usage.table',
    epCode:
      '<v-table :data="rows" size="small">\n  <v-table-column prop="name" label="Device" />\n  <v-table-column prop="type" label="Type" />\n  <v-table-column prop="status" label="Status" />\n</v-table>',
  },
  {
    id: 'divider',
    category: 'others',
    nameKey: 'samples.name.divider',
    usageKey: 'samples.usage.divider',
    epCode: '<v-divider content-position="left">Recent activity</v-divider>',
  },
  {
    id: 'drawer',
    category: 'feedback',
    nameKey: 'samples.name.drawer',
    usageKey: 'samples.usage.drawer',
    epCode:
      '<v-drawer v-model="visible" title="Node inspector" direction="rtl" size="min(380px, 100vw)">\n  <v-input v-model="name" />\n</v-drawer>',
  },

  // ── Interaction & Motion snippet helpers ──────────────────────
  {
    id: 'scan',
    category: 'snippet-only',
    nameKey: 'samples.name.scan',
    usageKey: 'samples.usage.scan',
    nativeCode:
      `import '@veyra-ui/effects/scan-light.css'\nimport { applyScanLightConfig } from '@veyra-ui/effects/scan-light'\n\nconst detach = applyScanLightConfig(cardEl, { direction: 'vertical' })\n// Horizontal variant:\n// applyScanLightConfig(cardEl, { direction: 'horizontal' })`,
  },
  {
    id: 'laser',
    category: 'snippet-only',
    nameKey: 'samples.name.laser',
    usageKey: 'samples.usage.laser',
    nativeCode:
      `import '@veyra-ui/effects/laser-glow.css'\nimport { applyLaserGlowConfig } from '@veyra-ui/effects/laser-glow'\n\nconst detach = applyLaserGlowConfig(cardEl)\n// Optional imperative trigger:\n// detach.trigger?.()`,
  },
]

export function sampleById(id: string): ComponentSample | undefined {
  return componentSamples.find((sample) => sample.id === id)
}
