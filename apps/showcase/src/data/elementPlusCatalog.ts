// Additional examples from the Element Plus official component overview.
const previewSetup: Record<string, string> = {
  'auto-complete': `import { ref } from 'vue'
const text = ref('')
function suggest(query, callback) {
  callback(['Living room', 'Bedroom']
    .filter(room => room.toLowerCase().includes(query.toLowerCase()))
    .map(value => ({ value })))
}`,
  cascader: `const nodes = [{ label: 'Home', value: 'home', children: [{ label: 'Living room', value: 'living' }] }]`,
  'tree-select': `const nodes = [{ label: 'Home', value: 'home', children: [{ label: 'Living room', value: 'living' }] }]`,
  'virtualized-tree': `const nodes = [{ id: 'home', label: 'Home', children: [{ id: 'living', label: 'Living room' }] }]`,
  'virtualized-select': `const options = [{ label: 'Living room', value: 'living' }, { label: 'Bedroom', value: 'bedroom' }]`,
  mention: `import { ref } from 'vue'
const text = ref('')
const options = [{ label: 'Workspace', value: 'workspace' }]`,
  transfer: `import { ref } from 'vue'
const transferred = ref([])
const transferItems = [{ key: 1, label: 'Light' }, { key: 2, label: 'Sensor' }]`,
  'virtualized-table': `const columns = [{ key: 'name', dataKey: 'name', title: 'Device', width: 160 }]
const rows = [{ id: 1, name: 'Light' }, { id: 2, name: 'Sensor' }]`,
  image: `const imageSrc = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><rect width="240" height="100" fill="#9299c9"/><circle cx="175" cy="32" r="20" fill="#e8edf7"/><path d="M0 100V75l65-46 52 42 34-25 89 54Z" fill="#484875"/></svg>',
)`,
  'infinite-scroll': `import { ref } from 'vue'
const count = ref(6)
function loadMore(direction) {
  if (direction !== 'bottom') return
  count.value = Math.min(count.value + 3, 15)
}`,
  'page-header': `import { useRouter } from 'vue-router'
const router = useRouter()
function back() { router.push('/themes/flat-glass/components') }`,
  'message-box': `import { VMessageBox } from '@veyra-ui/theme-flat-glass'
function confirm() {
  VMessageBox.confirm('Remove this device?', 'Confirm removal').catch(() => {})
}`,
}

const simpleModels: Record<string, [string, string]> = {
  layout: ['offsetColumn', 'false'],
  text: ['truncateText', 'true'],
  space: ['verticalSpace', 'false'],
  'color-picker-panel': ['color', "'#f56a1c'"],
  'color-picker': ['color', "'#f56a1c'"],
  form: ['text', "''"],
  'input-tag': ['tags', "['Local']"],
  'input-otp': ['text', "''"],
  rate: ['rating', '3'],
  switch: ['on', 'false'],
  calendar: ['date', 'new Date()'],
  tour: ['on', 'false'],
  dialog: ['on', 'false'],
  loading: ['on', 'false'],
}

function exampleCode(id: string, markup: string): string {
  const model = simpleModels[id]
  const script = previewSetup[id] ?? (model && `import { ref } from 'vue'\nconst ${model[0]} = ref(${model[1]})`)
  return script ? `${markup}\n\n<script setup>\n${script}\n</script>` : markup
}

const catalogMarkup = [
  { id: 'layout-container', code: `<v-container direction="vertical" class="fg-surface fg-surface--compact">
  <v-header height="auto">Header</v-header>
  <section style="padding: var(--fg-space-4)">Main content</section>
  <v-footer height="auto">Footer</v-footer>
</v-container>` },
  { id: 'layout', code: `<v-checkbox v-model="offsetColumn">Offset by six columns</v-checkbox>
<v-row>
  <v-col :span="12" :offset="offsetColumn ? 6 : 0">
    <div class="fg-surface fg-surface--compact">Column</div>
  </v-col>
</v-row>` },
  { id: 'link', code: "<v-link href=\"/themes\" type=\"primary\">Themes</v-link>" },
  { id: 'text', code: `<div class="fg-stack fg-stack--tight">
  <v-checkbox v-model="truncateText">Truncate to one line</v-checkbox>
  <v-text type="info" :truncated="truncateText" style="align-self: start; max-inline-size: min(100%, 12rem)">
    Living room gateway · Last connected this morning
  </v-text>
</div>` },
  { id: 'scrollbar', code: "<v-scrollbar height=\"90px\"><p v-for=\"n in 6\" :key=\"n\">Device {{ n }}</p></v-scrollbar>" },
  { id: 'space', code: `<div class="fg-stack fg-stack--tight">
  <v-checkbox v-model="verticalSpace">Stack items vertically</v-checkbox>
  <v-space :direction="verticalSpace ? 'vertical' : 'horizontal'" alignment="start" wrap>
    <v-tag>Online</v-tag>
    <v-tag>Local</v-tag>
  </v-space>
</div>` },
  { id: 'splitter', code: "<v-splitter style=\"height:90px\"><v-splitter-panel :min=\"40\"><div class=\"fg-surface\">Left</div></v-splitter-panel><v-splitter-panel :min=\"40\"><div class=\"fg-surface\">Right</div></v-splitter-panel></v-splitter>" },
  { id: 'config-provider', code: "<v-config-provider size=\"small\"><v-button>Compact button</v-button></v-config-provider>" },
  { id: 'auto-complete', code: "<v-autocomplete v-model=\"text\" :fetch-suggestions=\"suggest\" placeholder=\"Search devices\" />" },
  { id: 'cascader', code: "<v-cascader :options=\"nodes\" placeholder=\"Choose a device\" />" },
  { id: 'color-picker-panel', code: "<v-color-picker-panel v-model=\"color\" />" },
  { id: 'color-picker', code: "<v-color-picker v-model=\"color\" />" },
  { id: 'date-picker-panel', code: "<v-date-picker-panel />" },
  { id: 'date-picker', code: "<v-date-picker type=\"date\" placeholder=\"Choose a date\" />" },
  { id: 'datetime-picker', code: "<v-date-picker type=\"datetime\" placeholder=\"Choose date and time\" />" },
  { id: 'form', code: "<v-form label-position=\"top\"><v-form-item label=\"Device name\"><v-input v-model=\"text\" /></v-form-item></v-form>" },
  { id: 'input-tag', code: "<v-input-tag v-model=\"tags\" placeholder=\"Add a tag\" />" },
  { id: 'input-otp', code: "<v-input-otp v-model=\"text\" :length=\"4\" />" },
  { id: 'mention', code: "<v-mention v-model=\"text\" :options=\"options\" placeholder=\"Type an at sign\" />" },
  { id: 'rate', code: "<v-rate v-model=\"rating\" />" },
  { id: 'virtualized-select', code: "<v-select-v2 :options=\"options\" placeholder=\"Choose a room\" />" },
  { id: 'switch', code: "<v-switch v-model=\"on\" active-text=\"Online\" />" },
  { id: 'time-picker', code: "<v-time-picker placeholder=\"Choose a time\" />" },
  { id: 'time-select', code: "<v-time-select start=\"09:00\" end=\"18:00\" step=\"01:00\" placeholder=\"Choose a time\" />" },
  { id: 'transfer', code: "<v-transfer v-model=\"transferred\" :data=\"transferItems\" :titles=\"['Available', 'Selected']\" />" },
  { id: 'tree-select', code: "<v-tree-select :data=\"nodes\" placeholder=\"Choose a device\" />" },
  { id: 'upload', code: "<v-upload action=\"#\" :auto-upload=\"false\"><v-button>Select a local file</v-button></v-upload>" },
  { id: 'avatar', code: "<v-avatar>VG</v-avatar>" },
  { id: 'calendar', code: "<v-calendar v-model=\"date\" />" },
  { id: 'carousel', code: "<v-carousel height=\"84px\" :autoplay=\"false\"><v-carousel-item v-for=\"n in 2\" :key=\"n\"><div class=\"fg-surface\" style=\"height:100%;display:grid;place-items:center\">View {{ n }}</div></v-carousel-item></v-carousel>" },
  { id: 'image', code: "<v-image :src=\"imageSrc\" style=\"width:100%;max-width:240px\" fit=\"contain\" alt=\"Blue and violet landscape illustration\" />" },
  { id: 'infinite-scroll', code: '<v-scrollbar height="95px" @end-reached="loadMore"><ul><li v-for="n in count" :key="n">Device {{ n }}</li></ul></v-scrollbar>' },
  { id: 'virtualized-table', code: "<v-auto-resizer style=\"width:min(100%, 480px); height:132px\"><template #default=\"{ width, height }\"><v-table-v2 :width=\"width\" :height=\"height\" :columns=\"columns\" :data=\"rows\" :row-height=\"36\" /></template></v-auto-resizer>" },
  { id: 'virtualized-tree', code: "<v-tree-v2 :data=\"nodes\" :height=\"110\" :item-size=\"30\" highlight-current />" },
  { id: 'tour', code: "<v-button @click=\"on = true\">Start tour</v-button><v-tour v-model=\"on\"><v-tour-step title=\"Device gallery\" description=\"Preview the current theme.\" /></v-tour>" },
  { id: 'affix', code: "<div id=\"catalog-affix-target\" class=\"fg-surface\" style=\"min-height:72px\"><v-affix target=\"#catalog-affix-target\" :offset=\"72\"><v-tag>Sticky label</v-tag></v-affix></div>" },
  { id: 'anchor', code: "<v-anchor :offset=\"90\"><v-anchor-link href=\"#component-anchor\" title=\"Anchor example\" /></v-anchor>" },
  { id: 'backtop', code: "<div class=\"catalog-backtop\" style=\"height:95px;overflow:auto\"><p v-for=\"n in 12\" :key=\"n\">Device {{ n }}</p><v-backtop target=\".catalog-backtop\" :visibility-height=\"24\" :right=\"22\" :bottom=\"94\" /></div>" },
  { id: 'dropdown', code: "<v-dropdown trigger=\"click\"><v-button>Actions</v-button><template #dropdown><v-dropdown-menu><v-dropdown-item>Rename</v-dropdown-item><v-dropdown-item>Duplicate</v-dropdown-item></v-dropdown-menu></template></v-dropdown>" },
  { id: 'menu', code: "<v-menu default-active=\"overview\" mode=\"horizontal\" :ellipsis=\"false\"><v-menu-item index=\"overview\">Overview</v-menu-item><v-menu-item index=\"activity\">Activity</v-menu-item></v-menu>" },
  { id: 'page-header', code: "<v-page-header content=\"Device settings\" @back=\"back\" />" },
  { id: 'dialog', code: "<v-button @click=\"on = true\">Open dialog</v-button><v-dialog v-model=\"on\" append-to-body title=\"Device settings\" width=\"min(90vw, 380px)\"><p>Manage device settings.</p></v-dialog>" },
  { id: 'loading', code: "<div v-loading=\"on\" class=\"fg-surface\" style=\"min-height:72px\">Loading preview</div><v-button @click=\"on = !on\">Toggle loading</v-button>" },
  { id: 'message-box', code: "<v-button @click=\"confirm\">Open confirmation</v-button>" },
  { id: 'popconfirm', code: "<v-popconfirm title=\"Remove this device?\"><template #reference><v-button>Remove</v-button></template></v-popconfirm>" },
  { id: 'popover', code: "<v-popover trigger=\"click\" title=\"Device status\" content=\"Connected\"><template #reference><v-button>Show details</v-button></template></v-popover>" },
  { id: 'tooltip', code: "<v-tooltip content=\"Device details\"><v-button>Device details</v-button></v-tooltip>" },
  { id: 'watermark', code: "<v-watermark content=\"VEYRA\"><div class=\"fg-surface\" style=\"min-height:72px\">Preview document</div></v-watermark>" },
]

export const elementPlusCatalog = catalogMarkup.map(({ id, code }) => ({ id, code: exampleCode(id, code) }))
export const elementPlusCatalogIds = new Set(elementPlusCatalog.map(({ id }) => id))
