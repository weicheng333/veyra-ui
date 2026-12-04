<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { ThemePalette } from '../composables/useThemeCanvas'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import AssetRelationshipsList from './AssetRelationshipsList.vue'
import CodeBlock from './CodeBlock.vue'
import AdminConsole from '../scenes/admin-console/AdminConsole.vue'
import adminSource from '../scenes/admin-console/AdminConsole.vue?raw'
import overviewSource from '../scenes/admin-console/views/OverviewView.vue?raw'
import tablePanelSource from '../scenes/admin-console/views/TablePanel.vue?raw'
import type { ThemeManifest } from '../data/themeTaxonomy'

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  search?: string
  palette: ThemePalette
}>(), {
  search: '',
})

const { locale } = useI18n()
const fullscreenRoute = computed(() => ({ name: 'flat-glass-admin-template', query: { palette: props.palette } }))
const templateRoute = (assetId: string) => assetId === 'page-templates.admin.crypto-console' ? fullscreenRoute.value : undefined
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
</script>

<template>
  <ThemeTaxonomySection
    :manifest="manifest"
    category="page-templates"
    :search="search"
    :template-route="templateRoute"
    lead-zh="VEYRUI 分类字典 页面模板官方二级分类呈现真实恢复的完整多视图页面产物；完整保留其与骨架、组件、V5 玻璃及内凹槽材质的组合关系。"
    lead-en="Complete multi-view page templates recovered and organized strictly by official Page Templates subcategories with full composition relationships."
  >
    <template #asset-page-templates.admin.crypto-console="{ asset, relations }">
      <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor tpl-card" :data-asset-id="asset.id">
        <template #heading>
          <div class="kit-item-head">
            <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
            <div class="tpl-head-right">
              <AssetMetaBadges :asset="asset" />
              <RouterLink class="fg-button fg-control--compact tpl-launch" :to="fullscreenRoute">
                {{ copy('全屏体验完整页面', 'Open full-screen template') }}
                <VIcon aria-hidden="true"><TopRight /></VIcon>
              </RouterLink>
            </div>
          </div>
        </template>

        <div class="tpl-live-frame">
          <AdminConsole />
        </div>

        <p class="tpl-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>

        <template #spec>
          <p>{{ copy('从 Git 历史 f9acee9 恢复并升级为官方 Element Plus Icons。可直接点击左侧「总览 / 持仓 / 委托 / 限额 / 设置」验证真实多视图切换，并随当前页面顶部 Smoked / Rose / Polar Lavender 配色切换实时重绘。', 'Recovered from Git f9acee9 with official Element Plus Icons. Click Overview / Positions / Orders / Risk / Settings in the live preview or switch palettes live.') }}</p>
          <AssetRelationshipsList :relations="relations" />
        </template>

        <template #code>
          <CodeBlock :tabs="[
            { label: 'AdminConsole.vue', code: adminSource },
            { label: 'OverviewView.vue', code: overviewSource },
            { label: 'TablePanel.vue', code: tablePanelSource },
          ]" />
        </template>
      </MaterialShowcaseContainer>
    </template>
  </ThemeTaxonomySection>
</template>

<style scoped>
.tpl-card { padding: var(--fg-space-5) 0; border-block-start: 1px solid var(--fg-divider); }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-3); }
.kit-item-head h4 { margin: 0; font-size: 16px; }
.tpl-head-right { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.tpl-launch { font-size: 12px; }
.tpl-live-frame {
  border: 1px solid var(--fg-divider);
  border-radius: var(--fg-radius-card);
  overflow: auto;
  max-height: 680px;
  background: var(--fg-canvas);
}
.tpl-desc { margin: var(--fg-space-3) 0 0; color: var(--fg-text-secondary); }
</style>
