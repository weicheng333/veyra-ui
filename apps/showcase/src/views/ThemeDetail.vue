<template>
  <div class="page-wrap theme-detail-page">
    <div class="breadcrumb"><RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink> <span>/</span> {{ t('detail.breadcrumbName') }}</div>
    <section class="detail-hero">
      <div><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('detail.eyebrow') }}</div><h1>{{ t('detail.titleA') }}<br /><em>{{ t('detail.titleB') }}</em></h1><p class="lead">{{ t('detail.lead') }}</p><div class="detail-actions"><a class="primary-link" href="#components">{{ t('detail.exploreComponents') }} <span>↓</span></a><RouterLink class="secondary-link" to="/guides/component-adapters">{{ t('detail.integrationGuide') }} ↗</RouterLink></div></div>
      <div class="detail-preview"><div class="preview-kicker">{{ t('detail.previewKicker') }} <span>V5.1</span></div><div class="dsg-glass dsg-glass--pill dsg-button--v5 preview-button"><b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span></div><div class="preview-foot"><span>{{ t('detail.previewFootTL') }}</span><span>{{ t('detail.previewFootBR') }}</span></div></div>
    </section>

    <section class="spec-overview">
      <div class="spec-intro"><div class="eyebrow">{{ t('detail.materialDna') }}</div><h2>{{ t('detail.specTitleA') }}<br /><em>{{ t('detail.specTitleB') }}</em></h2><p>{{ t('detail.specLead') }}</p></div>
      <div class="spec-list"><div><span class="spec-index">01</span><div><strong>{{ t('detail.spec1Title') }}</strong><p>{{ t('detail.spec1Body') }}</p></div><code>135°</code></div><div><span class="spec-index">02</span><div><strong>{{ t('detail.spec2Title') }}</strong><p>{{ t('detail.spec2Body') }}</p></div><code>4 RADIALS</code></div><div><span class="spec-index">03</span><div><strong>{{ t('detail.spec3Title') }}</strong><p>{{ t('detail.spec3Body') }}</p></div><code>NO BLUR</code></div></div>
    </section>

    <div class="detail-body">
      <ThemeDetailSidebar :items="componentSamples" :active-id="activeId" @navigate="scrollToComponent" />
      <div class="detail-content">
        <section id="components" class="component-section">
          <div class="section-head"><div><div class="eyebrow">{{ t('detail.componentGallery') }}</div><h2>{{ t('detail.galleryTitle') }}</h2><p>{{ t('detail.galleryBody') }}</p></div><span class="count-pill">{{ t('detail.liveSamples') }}</span></div>

          <div class="sample-grid">
            <article id="component-button" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleButtonId') }}</span><h3>{{ t('detail.sampleButtonTitle') }}</h3></div><span class="sample-type">{{ t('detail.nativeCss') }}</span></div><div class="sample-stage stage-center"><button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive sample-button" type="button"><b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span></button><button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive sample-button secondary-button" type="button">{{ t('catalog.connected') }} <span class="green-dot"></span></button></div><InlineCodeText :text="t('samples.usage.button')" /><CodeBlock :tabs="tabsFor('button')" /><p class="sample-note">{{ t('detail.sampleButtonNote') }}</p></article>

            <article id="component-card" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleCardId') }}</span><h3>{{ t('detail.sampleCardTitle') }}</h3></div><span class="sample-type">{{ t('detail.nativeCss') }}</span></div><div class="sample-stage"><div class="dsg-glass dsg-glass--card dsg-card--v1 demo-card"><div class="demo-card-top"><span class="green-dot"></span><span>{{ t('detail.connectedLabel') }}</span><span class="card-menu">•••</span></div><strong>{{ t('detail.optLivingRoom') }}</strong><small>{{ t('detail.cardSub') }}</small></div></div><InlineCodeText :text="t('samples.usage.card')" /><CodeBlock :tabs="tabsFor('card')" /><p class="sample-note">{{ t('detail.sampleCardNote') }}</p></article>

            <article id="component-input" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleInputId') }}</span><h3>{{ t('detail.sampleInputTitle') }}</h3></div><span class="sample-type">{{ t('detail.elementPlus') }}</span></div><div class="sample-stage form-stage"><label class="demo-label">{{ t('detail.workspaceName') }}</label><el-input v-model="workspaceName" :placeholder="t('detail.enterName')" /><label class="demo-label">{{ t('detail.description') }}</label><el-input v-model="description" type="textarea" :rows="2" :placeholder="t('detail.shortDescription')" /></div><InlineCodeText :text="t('samples.usage.input')" /><CodeBlock :tabs="tabsFor('input')" /><p class="sample-note">{{ t('detail.sampleInputNote') }}</p></article>

            <article id="component-select" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleSelectId') }}</span><h3>{{ t('detail.sampleSelectTitle') }}</h3></div><span class="sample-type">{{ t('detail.elementPlus') }}</span></div><div class="sample-stage form-stage"><label class="demo-label">{{ t('detail.chooseDevice') }}</label><el-select v-model="selectedDevice" class="full-width" popper-class="dsg-ep-popper" :placeholder="t('detail.selectDevice')"><el-option :label="t('detail.optLivingRoom')" value="living"/><el-option :label="t('detail.optBedroom')" value="bedroom"/><el-option :label="t('detail.optStudio')" value="studio"/></el-select><div class="switch-line"><span>{{ t('detail.enableNotifications') }}</span><el-switch v-model="notifications" /></div></div><InlineCodeText :text="t('samples.usage.select')" /><CodeBlock :tabs="tabsFor('select')" /><p class="sample-note">{{ t('detail.sampleSelectNote') }}</p></article>

            <article id="component-list-item" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleListId') }}</span><h3>{{ t('detail.sampleListTitle') }}</h3></div><span class="sample-type">{{ t('detail.nativeCss') }}</span></div><div class="sample-stage"><div class="dsg-glass dsg-glass--standard dsg-list-item--v1 demo-list"><span class="device-icon">⌂</span><div class="list-copy"><strong>{{ t('detail.homeHub') }}</strong><small>{{ t('detail.primaryDevice') }}</small></div><span class="green-dot"></span></div></div><InlineCodeText :text="t('samples.usage.listItem')" /><CodeBlock :tabs="tabsFor('list-item')" /><p class="sample-note">{{ t('detail.sampleListNote') }}</p></article>

            <article id="component-table" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleTableId') }}</span><h3>{{ t('detail.sampleTableTitle') }}</h3></div><span class="sample-type">{{ t('detail.elementPlus') }}</span></div><div class="table-stage"><el-table :data="tableData" size="small" style="width:100%"><el-table-column prop="name" :label="t('detail.colDevice')"/><el-table-column prop="type" :label="t('detail.colType')"/><el-table-column prop="status" :label="t('detail.colStatus')"><template #default="scope"><span class="table-status"><i></i>{{ scope.row.status }}</span></template></el-table-column></el-table></div><InlineCodeText :text="t('samples.usage.table')" /><CodeBlock :tabs="tabsFor('table')" /><p class="sample-note">{{ t('detail.sampleTableNote') }}</p></article>

            <article id="component-drawer" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ t('detail.sampleDrawerId') }}</span><h3>{{ t('detail.sampleDrawerTitle') }}</h3></div><span class="sample-type">{{ t('detail.elementPlus') }}</span></div><div class="sample-stage stage-center"><el-button type="primary" @click="drawerVisible = true">{{ t('detail.openInspector') }}</el-button></div><InlineCodeText :text="t('samples.usage.drawer')" /><CodeBlock :tabs="tabsFor('drawer')" /><p class="sample-note">{{ t('detail.sampleDrawerNote') }}</p></article>
          </div>
        </section>
      </div>
    </div>

    <section class="install-band"><div><div class="eyebrow">{{ t('detail.installTheme') }}</div><h2>{{ t('detail.installTitle') }}</h2><p>{{ t('detail.installBody') }}</p></div><div class="install-command"><code>pnpm add @ui-design-system/theme-flat-smoked-glass</code><button @click="copyInstall">{{ copied ? t('common.copied') : t('common.copy') }}</button></div></section>

    <el-drawer v-model="drawerVisible" :title="t('detail.nodeInspector')" size="380px" direction="rtl">
      <div class="drawer-demo-content"><div class="drawer-node-icon">⌂</div><h3>{{ t('detail.homeHub') }}</h3><p>{{ t('detail.primaryDevice') }}</p><el-divider/><label class="demo-label">{{ t('detail.nodeName') }}</label><el-input v-model="nodeName"/><label class="demo-label">{{ t('detail.nodeType') }}</label><el-select v-model="nodeType" class="full-width" popper-class="dsg-ep-popper"><el-option :label="t('detail.optContainer')" value="container"/><el-option :label="t('detail.optComponent')" value="component"/><el-option :label="t('detail.optAction')" value="action"/></el-select><div class="drawer-actions"><el-button @click="drawerVisible = false">{{ t('detail.cancel') }}</el-button><el-button type="primary" @click="drawerVisible = false">{{ t('detail.saveChanges') }}</el-button></div></div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ThemeDetailSidebar from '../components/ThemeDetailSidebar.vue'
import CodeBlock from '../components/CodeBlock.vue'
import InlineCodeText from '../components/InlineCodeText.vue'
import { componentSamples } from '../data/componentSamples'

const { t, locale } = useI18n()

const workspaceName = ref(t('detail.workspaceDefault'))
const description = ref(t('detail.descriptionDefault'))
const selectedDevice = ref('living')
const notifications = ref(true)
const drawerVisible = ref(false)
const nodeName = ref(t('detail.homeHub'))
const nodeType = ref('container')
const copied = ref(false)

const tableData = computed(() => [
  { name: t('detail.rowHomeHub'), type: t('detail.rowGateway'), status: t('detail.rowOnline') },
  { name: t('detail.rowDeskLamp'), type: t('detail.rowLight'), status: t('detail.rowOnline') },
  { name: t('detail.rowAirSensor'), type: t('detail.rowSensor'), status: t('detail.rowStandby') },
])

interface CodeTab {
  label: string
  code: string
}

function tabsFor(id: string): CodeTab[] {
  const sample = componentSamples.find((s) => s.id === id)
  if (!sample) return []
  const tabs: CodeTab[] = []
  if (sample.nativeCode) tabs.push({ label: t('code.native'), code: sample.nativeCode })
  if (sample.epCode) tabs.push({ label: t('code.elementPlus'), code: sample.epCode })
  return tabs
}

const activeId = ref(componentSamples[0]?.id ?? '')

function scrollToComponent(id: string): void {
  const el = document.getElementById(`component-${id}`)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let scrollTicking = false
function onScroll(): void {
  if (scrollTicking) return
  scrollTicking = true
  window.requestAnimationFrame(() => {
    scrollTicking = false
    const anchors = Array.from(document.querySelectorAll<HTMLElement>('.component-anchor'))
    if (anchors.length === 0) return

    const idOf = (el: HTMLElement): string => el.id.replace('component-', '')

    // Bottom-of-page fallback: when scrolled to the end, activate the last section.
    const docHeight = document.documentElement.scrollHeight
    if (window.scrollY + window.innerHeight >= docHeight - 4) {
      activeId.value = idOf(anchors[anchors.length - 1])
      return
    }

    const offset = 140
    let current = idOf(anchors[0])
    for (const anchor of anchors) {
      if (anchor.getBoundingClientRect().top <= offset) current = idOf(anchor)
    }
    activeId.value = current
  })
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(locale, () => {
  workspaceName.value = t('detail.workspaceDefault')
  description.value = t('detail.descriptionDefault')
  nodeName.value = t('detail.homeHub')
})

async function copyInstall() {
  try { await navigator.clipboard.writeText('pnpm add @ui-design-system/theme-flat-smoked-glass'); copied.value = true; window.setTimeout(() => copied.value = false, 1400) } catch { copied.value = false }
}
</script>
