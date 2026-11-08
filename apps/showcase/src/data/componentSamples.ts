export type SampleCategory = 'surfaces' | 'elements' | 'components' | 'effects'

export interface ComponentSample {
  id: string
  category: SampleCategory
  nameKey: string
  usageKey: string
  nativeCode?: string
  epCode?: string
  /** Copy-paste snippet for the Arco Design Vue usage mode. */
  arcoCode?: string
}

/** Category display order for the theme-detail sidebar. */
export const SAMPLE_CATEGORIES: SampleCategory[] = ['surfaces', 'elements', 'components', 'effects']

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
      '<span class="fg-dot fg-dot--success"></span>\n<span class="fg-text-muted">主设备 · EL-0401</span>\n<span class="fg-device-icon">⌂</span>',
  },

  // ── 组件 Components ───────────────────────────────────────────
  {
    id: 'card',
    category: 'components',
    nameKey: 'samples.name.card',
    usageKey: 'samples.usage.card',
    nativeCode:
      '<div class="fg-card" style="width:360px;height:104px"></div>',
    epCode:
      '<el-card>\n  <template #header>Connected</template>\n  Living room · 4 devices\n</el-card>',
  },
  {
    id: 'button',
    category: 'components',
    nameKey: 'samples.name.button',
    usageKey: 'samples.usage.button',
    nativeCode:
      '<button class="fg-button">按钮</button>\n<button class="fg-button is-hover">按钮</button>\n<button class="fg-button is-pressed">按钮</button>\n<button class="fg-button is-focus-visible">按钮</button>\n<button class="fg-button is-disabled">按钮</button>',
    epCode: '<el-button>Default</el-button>\n<el-button type="primary">Primary</el-button>',
    arcoCode:
      '<a-button type="primary">Save</a-button>\n<a-button>Default</a-button>\n<a-button type="outline">Outline</a-button>\n<a-button type="dashed">Dashed</a-button>\n<a-button type="text">Text</a-button>',
  },
  {
    id: 'skeleton',
    category: 'components',
    nameKey: 'samples.name.skeleton',
    usageKey: 'samples.usage.skeleton',
    nativeCode:
      '<div class="fg-card" style="display:flex;flex-direction:column;gap:9px">\n  <span class="fg-skeleton-line" style="width:42%"></span>\n  <span class="fg-skeleton-line"></span>\n  <span class="fg-skeleton-line" style="width:70%"></span>\n</div>\n<div class="fg-card" style="display:flex;align-items:center;gap:10px">\n  <span class="fg-skeleton-dot"></span>\n  <span class="fg-skeleton-line" style="width:72%"></span>\n</div>',
    arcoCode:
      '<a-skeleton animation>\n  <a-skeleton-shape />\n  <a-skeleton-line :rows="3" />\n</a-skeleton>',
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
    arcoCode:
      '<a-table :columns="columns" :data="rows" />\n\n<script setup>\nconst columns = [\n  { title: \'Device\', dataIndex: \'name\' },\n  { title: \'Type\', dataIndex: \'type\' },\n  { title: \'Status\', dataIndex: \'status\' },\n]\n</script>',
  },
  {
    id: 'divider',
    category: 'components',
    nameKey: 'samples.name.divider',
    usageKey: 'samples.usageArco.divider',
    arcoCode:
      '<a-divider>Flat Glass</a-divider>\n<a-divider orientation="left">Spec</a-divider>\n<a-divider orientation="right">Status</a-divider>',
  },
  {
    id: 'drawer',
    category: 'components',
    nameKey: 'samples.name.drawer',
    usageKey: 'samples.usage.drawer',
    epCode:
      '<el-drawer v-model="visible" title="Node inspector" direction="rtl" size="380px">\n  <el-input v-model="name" />\n</el-drawer>',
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
      '<div class="fg-card fg-laser" style="width:360px;height:180px">\n  <span class="fg-device-icon">⌂</span>\n  <span class="fg-text-muted">主设备 · EL-0401</span>\n</div>',
  },
]

export function sampleById(id: string): ComponentSample | undefined {
  return componentSamples.find((sample) => sample.id === id)
}
