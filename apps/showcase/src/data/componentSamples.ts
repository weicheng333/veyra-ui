export type SampleCategory = 'basic' | 'form' | 'data' | 'feedback'

export interface ComponentSample {
  id: string
  category: SampleCategory
  nameKey: string
  usageKey: string
  nativeCode?: string
  epCode?: string
}

/** Category display order for the theme-detail sidebar. */
export const SAMPLE_CATEGORIES: SampleCategory[] = ['basic', 'form', 'data', 'feedback']

export const componentSamples: ComponentSample[] = [
  {
    id: 'button',
    category: 'basic',
    nameKey: 'samples.name.button',
    usageKey: 'samples.usage.button',
    nativeCode:
      '<button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive" type="button">\n  Connect to Alexa\n</button>',
    epCode: '<el-button>Default</el-button>\n<el-button type="primary">Primary</el-button>',
  },
  {
    id: 'card',
    category: 'basic',
    nameKey: 'samples.name.card',
    usageKey: 'samples.usage.card',
    nativeCode:
      '<div class="dsg-glass dsg-glass--card dsg-card--v1">\n  <strong>Living room</strong>\n  <small>4 devices · Last synced just now</small>\n</div>',
    epCode:
      '<el-card>\n  <template #header>Connected</template>\n  Living room · 4 devices\n</el-card>',
  },
  {
    id: 'input',
    category: 'form',
    nameKey: 'samples.name.input',
    usageKey: 'samples.usage.input',
    epCode:
      '<el-input v-model="name" placeholder="Enter a name" />\n<el-input v-model="desc" type="textarea" :rows="2" placeholder="Add a short description" />',
  },
  {
    id: 'select',
    category: 'form',
    nameKey: 'samples.name.select',
    usageKey: 'samples.usage.select',
    epCode:
      '<el-select v-model="device" popper-class="dsg-ep-popper">\n  <el-option label="Living room" value="living" />\n  <el-option label="Bedroom" value="bedroom" />\n</el-select>',
  },
  {
    id: 'list-item',
    category: 'data',
    nameKey: 'samples.name.listItem',
    usageKey: 'samples.usage.listItem',
    nativeCode:
      '<div class="dsg-glass dsg-glass--standard dsg-list-item--v1">\n  <span>⌂</span>\n  <span>Home hub · Primary device EL-0401</span>\n</div>',
  },
  {
    id: 'table',
    category: 'data',
    nameKey: 'samples.name.table',
    usageKey: 'samples.usage.table',
    epCode:
      '<el-table :data="rows" size="small">\n  <el-table-column prop="name" label="Device" />\n  <el-table-column prop="type" label="Type" />\n  <el-table-column prop="status" label="Status" />\n</el-table>',
  },
  {
    id: 'drawer',
    category: 'feedback',
    nameKey: 'samples.name.drawer',
    usageKey: 'samples.usage.drawer',
    epCode:
      '<el-drawer v-model="visible" title="Node inspector" direction="rtl" size="380px">\n  <el-input v-model="name" />\n</el-drawer>',
  },
]

export function sampleById(id: string): ComponentSample | undefined {
  return componentSamples.find((sample) => sample.id === id)
}
