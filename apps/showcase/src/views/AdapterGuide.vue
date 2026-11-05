<template>
  <div class="page-wrap docs-page">
    <div class="breadcrumb">{{ t('platforms.breadcrumbDoc') }} <span>/</span> {{ t('adapters.breadcrumbAdapters') }}</div>
    <div class="docs-hero"><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('adapters.eyebrow') }}</div><h1>{{ t('adapters.titleA') }}<br /><em>{{ t('adapters.titleB') }}</em></h1><p class="lead">{{ t('adapters.lead') }}</p></div>
    <div class="architecture-flow"><div class="flow-box"><span>01</span><strong>{{ t('adapters.flowLibrary') }}</strong><small>{{ t('adapters.flowLibrarySub') }}</small></div><b>＋</b><div class="flow-box flow-highlight"><span>02</span><strong>{{ t('adapters.flowAdapter') }}</strong><small>{{ t('adapters.flowAdapterSub') }}</small></div><b>＝</b><div class="flow-box"><span>03</span><strong>{{ t('adapters.flowStyled') }}</strong><small>{{ t('adapters.flowStyledSub') }}</small></div></div>

    <section class="docs-section"><div class="eyebrow">{{ t('adapters.sectionEp') }}</div><h2>{{ t('adapters.epTitle') }}</h2><p>{{ t('adapters.epBody') }}</p><CodeBlock :title="t('adapters.installDeps')" :code="installCode"/><CodeBlock :title="t('adapters.importOrder')" :code="importCode"/><CodeBlock :title="t('adapters.useAsUsual')" :code="usageCode"/></section>

    <section class="docs-section adapter-demo-section"><div class="sample-head"><div><span class="sample-id">{{ t('adapters.livePreview') }}</span><h3>{{ t('adapters.epControls') }}</h3></div><span class="status-label implemented">{{ t('adapters.implementedV1') }}</span></div><div class="adapter-demo-grid"><div class="adapter-demo-card"><label class="demo-label">{{ t('adapters.buttonVariants') }}</label><div class="demo-control-row"><el-button>{{ t('adapters.btnDefault') }}</el-button><el-button type="primary">{{ t('adapters.btnPrimary') }}</el-button><el-button disabled>{{ t('adapters.btnDisabled') }}</el-button></div></div><div class="adapter-demo-card"><label class="demo-label">{{ t('adapters.input') }}</label><el-input v-model="inputValue" :placeholder="t('adapters.enterValue')"/></div><div class="adapter-demo-card"><label class="demo-label">{{ t('adapters.selectPopper') }}</label><el-select v-model="choice" class="full-width" popper-class="dsg-ep-popper"><el-option :label="t('adapters.optGlass')" value="glass"/><el-option :label="t('adapters.optFlat')" value="flat"/><el-option :label="t('adapters.optOutline')" value="outline"/></el-select></div><div class="adapter-demo-card"><label class="demo-label">{{ t('adapters.switch') }}</label><div class="switch-line"><span>{{ t('adapters.enableFeature') }}</span><el-switch v-model="enabled"/></div></div></div></section>

    <section class="docs-section"><div class="eyebrow">{{ t('adapters.sectionOther') }}</div><h2>{{ t('adapters.otherTitle') }}</h2><p>{{ t('adapters.otherBody') }}</p><div class="adapter-table"><div class="adapter-row adapter-head"><span>{{ t('adapters.thLibrary') }}</span><span>{{ t('adapters.thStatus') }}</span><span>{{ t('adapters.thImplementation') }}</span></div><div class="adapter-row"><strong>Element Plus</strong><span class="status-label implemented">{{ t('adapters.implemented') }}</span><span>{{ t('adapters.epImpl') }}</span></div><div class="adapter-row"><strong>Ant Design</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.antImpl') }}</span></div><div class="adapter-row"><strong>Naive UI</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.naiveImpl') }}</span></div><div class="adapter-row"><strong>Headless UI</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.headlessImpl') }}</span></div></div></section>

    <section class="docs-section caution-card"><span class="notice-icon">!</span><div><strong>{{ t('adapters.cautionTitle') }}</strong><p>{{ t('adapters.cautionBody') }}</p></div></section>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'

const { t, locale } = useI18n()

const inputValue = ref(t('detail.workspaceName'))
const choice = ref('glass')
const enabled = ref(true)

const installCode = `pnpm add element-plus @ui-design-system/theme-flat-smoked-glass`
const importCode = computed(() => `// ${t('adapters.codeComment1')}\nimport 'element-plus/dist/index.css'\n\n// ${t('adapters.codeComment2')}\nimport '@ui-design-system/theme-flat-smoked-glass/css'\n\n// ${t('adapters.codeComment3')}\nimport '@ui-design-system/theme-flat-smoked-glass/element-plus'`)
const usageCode = computed(() => `<el-button type="primary">${t('adapters.codeSave')}</el-button>\n<el-input v-model="value" placeholder="${t('adapters.enterValue')}" />\n<el-select v-model="choice" popper-class="dsg-ep-popper">\n  <el-option label="${t('adapters.codeGlass')}" value="glass" />\n</el-select>`)

watch(locale, () => {
  inputValue.value = t('detail.workspaceName')
})
</script>
