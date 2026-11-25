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
  'message-box': `import { ElMessageBox } from 'element-plus'
function confirm() {
  ElMessageBox.confirm('Remove this device?', 'Confirm removal').catch(() => {})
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
  { id: 'layout-container', code: `<el-container direction="vertical" class="fg-surface fg-surface--compact">
  <el-header height="auto">Header</el-header>
  <section style="padding: var(--fg-space-4)">Main content</section>
  <el-footer height="auto">Footer</el-footer>
</el-container>` },
  { id: 'layout', code: `<el-checkbox v-model="offsetColumn">Offset by six columns</el-checkbox>
<el-row>
  <el-col :span="12" :offset="offsetColumn ? 6 : 0">
    <div class="fg-surface fg-surface--compact">Column</div>
  </el-col>
</el-row>` },
  { id: 'link', code: "<el-link href=\"/themes\" type=\"primary\">Themes</el-link>" },
  { id: 'text', code: `<div class="fg-stack fg-stack--tight">
  <el-checkbox v-model="truncateText">Truncate to one line</el-checkbox>
  <el-text type="info" :truncated="truncateText" style="align-self: start; max-inline-size: min(100%, 12rem)">
    Living room gateway · Last connected this morning
  </el-text>
</div>` },
  { id: 'scrollbar', code: "<el-scrollbar height=\"90px\"><p v-for=\"n in 6\" :key=\"n\">Device {{ n }}</p></el-scrollbar>" },
  { id: 'space', code: `<div class="fg-stack fg-stack--tight">
  <el-checkbox v-model="verticalSpace">Stack items vertically</el-checkbox>
  <el-space :direction="verticalSpace ? 'vertical' : 'horizontal'" alignment="start" wrap>
    <el-tag>Online</el-tag>
    <el-tag>Local</el-tag>
  </el-space>
</div>` },
  { id: 'splitter', code: "<el-splitter style=\"height:90px\"><el-splitter-panel :min=\"40\"><div class=\"fg-surface\">Left</div></el-splitter-panel><el-splitter-panel :min=\"40\"><div class=\"fg-surface\">Right</div></el-splitter-panel></el-splitter>" },
  { id: 'config-provider', code: "<el-config-provider size=\"small\"><el-button>Compact button</el-button></el-config-provider>" },
  { id: 'auto-complete', code: "<el-autocomplete v-model=\"text\" :fetch-suggestions=\"suggest\" placeholder=\"Search devices\" popper-class=\"fg-ep-popper\" />" },
  { id: 'cascader', code: "<el-cascader :options=\"nodes\" popper-class=\"fg-ep-popper\" placeholder=\"Choose a device\" />" },
  { id: 'color-picker-panel', code: "<el-color-picker-panel v-model=\"color\" />" },
  { id: 'color-picker', code: "<el-color-picker v-model=\"color\" popper-class=\"fg-ep-popper\" />" },
  { id: 'date-picker-panel', code: "<el-date-picker-panel />" },
  { id: 'date-picker', code: "<el-date-picker type=\"date\" placeholder=\"Choose a date\" popper-class=\"fg-ep-popper\" />" },
  { id: 'datetime-picker', code: "<el-date-picker type=\"datetime\" placeholder=\"Choose date and time\" popper-class=\"fg-ep-popper\" />" },
  { id: 'form', code: "<el-form label-position=\"top\"><el-form-item label=\"Device name\"><el-input v-model=\"text\" /></el-form-item></el-form>" },
  { id: 'input-tag', code: "<el-input-tag v-model=\"tags\" placeholder=\"Add a tag\" />" },
  { id: 'input-otp', code: "<el-input-otp v-model=\"text\" :length=\"4\" />" },
  { id: 'mention', code: "<el-mention v-model=\"text\" :options=\"options\" placeholder=\"Type an at sign\" popper-class=\"fg-ep-popper\" />" },
  { id: 'rate', code: "<el-rate v-model=\"rating\" />" },
  { id: 'virtualized-select', code: "<el-select-v2 :options=\"options\" placeholder=\"Choose a room\" popper-class=\"fg-ep-popper\" />" },
  { id: 'switch', code: "<el-switch v-model=\"on\" active-text=\"Online\" />" },
  { id: 'time-picker', code: "<el-time-picker placeholder=\"Choose a time\" popper-class=\"fg-ep-popper\" />" },
  { id: 'time-select', code: "<el-time-select start=\"09:00\" end=\"18:00\" step=\"01:00\" placeholder=\"Choose a time\" />" },
  { id: 'transfer', code: "<el-transfer v-model=\"transferred\" :data=\"transferItems\" :titles=\"['Available', 'Selected']\" />" },
  { id: 'tree-select', code: "<el-tree-select :data=\"nodes\" placeholder=\"Choose a device\" popper-class=\"fg-ep-popper\" />" },
  { id: 'upload', code: "<el-upload action=\"#\" :auto-upload=\"false\"><el-button>Select a local file</el-button></el-upload>" },
  { id: 'avatar', code: "<el-avatar>VG</el-avatar>" },
  { id: 'calendar', code: "<el-calendar v-model=\"date\" />" },
  { id: 'carousel', code: "<el-carousel height=\"84px\" :autoplay=\"false\"><el-carousel-item v-for=\"n in 2\" :key=\"n\"><div class=\"fg-surface\" style=\"height:100%;display:grid;place-items:center\">View {{ n }}</div></el-carousel-item></el-carousel>" },
  { id: 'image', code: "<el-image :src=\"imageSrc\" style=\"width:100%;max-width:240px\" fit=\"contain\" alt=\"Blue and violet landscape illustration\" />" },
  { id: 'infinite-scroll', code: '<el-scrollbar height="95px" @end-reached="loadMore"><ul><li v-for="n in count" :key="n">Device {{ n }}</li></ul></el-scrollbar>' },
  { id: 'virtualized-table', code: "<el-auto-resizer style=\"height:132px\"><template #default=\"{ width, height }\"><el-table-v2 :width=\"width\" :height=\"height\" :columns=\"columns\" :data=\"rows\" :row-height=\"36\" /></template></el-auto-resizer>" },
  { id: 'virtualized-tree', code: "<el-tree-v2 :data=\"nodes\" :height=\"110\" :item-size=\"30\" highlight-current />" },
  { id: 'tour', code: "<el-button @click=\"on = true\">Start tour</el-button><el-tour v-model=\"on\"><el-tour-step title=\"Device gallery\" description=\"Preview the Flat Glass theme.\" /></el-tour>" },
  { id: 'affix', code: "<div id=\"catalog-affix-target\" class=\"fg-surface\" style=\"min-height:72px\"><el-affix target=\"#catalog-affix-target\" :offset=\"72\"><el-tag>Sticky label</el-tag></el-affix></div>" },
  { id: 'anchor', code: "<el-anchor :offset=\"90\"><el-anchor-link href=\"#component-anchor\" title=\"Anchor example\" /></el-anchor>" },
  { id: 'backtop', code: "<div class=\"catalog-backtop\" style=\"height:95px;overflow:auto\"><p v-for=\"n in 12\" :key=\"n\">Device {{ n }}</p><el-backtop target=\".catalog-backtop\" :visibility-height=\"24\" :right=\"22\" :bottom=\"94\" /></div>" },
  { id: 'dropdown', code: "<el-dropdown trigger=\"click\" popper-class=\"fg-ep-popper\"><el-button>Actions</el-button><template #dropdown><el-dropdown-menu><el-dropdown-item>Rename</el-dropdown-item><el-dropdown-item>Duplicate</el-dropdown-item></el-dropdown-menu></template></el-dropdown>" },
  { id: 'menu', code: "<el-menu default-active=\"overview\" mode=\"horizontal\" :ellipsis=\"false\"><el-menu-item index=\"overview\">Overview</el-menu-item><el-menu-item index=\"activity\">Activity</el-menu-item></el-menu>" },
  { id: 'page-header', code: "<el-page-header content=\"Device settings\" @back=\"back\" />" },
  { id: 'dialog', code: "<el-button @click=\"on = true\">Open dialog</el-button><el-dialog v-model=\"on\" append-to-body title=\"Device settings\" width=\"min(90vw, 380px)\"><p>Manage device settings.</p></el-dialog>" },
  { id: 'loading', code: "<div v-loading=\"on\" class=\"fg-surface\" style=\"min-height:72px\">Loading preview</div><el-button @click=\"on = !on\">Toggle loading</el-button>" },
  { id: 'message-box', code: "<el-button @click=\"confirm\">Open confirmation</el-button>" },
  { id: 'popconfirm', code: "<el-popconfirm title=\"Remove this device?\" popper-class=\"fg-ep-popper\"><template #reference><el-button>Remove</el-button></template></el-popconfirm>" },
  { id: 'popover', code: "<el-popover trigger=\"click\" title=\"Device status\" content=\"Connected\" popper-class=\"fg-ep-popper\"><template #reference><el-button>Show details</el-button></template></el-popover>" },
  { id: 'tooltip', code: "<el-tooltip content=\"Device details\" popper-class=\"fg-ep-popper\"><el-button>Device details</el-button></el-tooltip>" },
  { id: 'watermark', code: "<el-watermark content=\"VEYRA\"><div class=\"fg-surface\" style=\"min-height:72px\">Preview document</div></el-watermark>" },
]

export const elementPlusCatalog = catalogMarkup.map(({ id, code }) => ({ id, code: exampleCode(id, code) }))
export const elementPlusCatalogIds = new Set(elementPlusCatalog.map(({ id }) => id))
