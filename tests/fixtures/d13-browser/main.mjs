import { createApp, h, ref } from 'vue'
import { ElCard, ElDrawer, ElOption, ElSelect } from 'element-plus'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
import '@veyra-ui/theme-flat-glass/css/palettes/smoked.css'
import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'

createApp({
  setup() {
    const value = ref('monitor')
    const drawerOpen = ref(false)
    const count = ref(0)
    return () => [
      h('h1', 'Flat Glass Consumer Baseline'),
      h('button', { class: 'fg-button', onClick: () => count.value++ }, `Native action ${count.value}`),
      h('article', { class: 'fg-card fg-card--v1', 'data-testid': 'carrier' }, [
        h('h2', 'Equipment'),
        h(ElCard, { 'data-testid': 'nested' }, { default: () => [
          h('label', { for: 'equipment' }, 'Device'),
          h(ElSelect, { id: 'equipment', modelValue: value.value, 'onUpdate:modelValue': next => { value.value = next } },
            { default: () => [
              h(ElOption, { label: 'Monitor', value: 'monitor' }),
              h(ElOption, { label: 'Keyboard', value: 'keyboard' }),
            ] }),
        ] }),
      ]),
      h('button', { class: 'fg-button', onClick: () => { drawerOpen.value = true } }, 'Open drawer'),
      h(ElDrawer, {
        modelValue: drawerOpen.value,
        'onUpdate:modelValue': next => { drawerOpen.value = next },
        title: 'Equipment details',
        appendToBody: true,
        size: 'min(90vw, 460px)',
      }, { default: () => h('button', { class: 'fg-button' }, 'Edit device') }),
    ]
  },
}).mount('#app')
