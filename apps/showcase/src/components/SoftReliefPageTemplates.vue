<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import AssetRelationshipsList from './AssetRelationshipsList.vue'
import CodeBlock from './CodeBlock.vue'
const MarginPortalScene = defineAsyncComponent(() => import('../scenes/margin-portal/MarginPortalScene.vue'))
import portalCssSource from '../scenes/margin-portal/portal.css?raw'
import layoutCssSource from '../scenes/margin-portal/layout.css?raw'
import type { ThemeManifest } from '../data/themeTaxonomy'

withDefaults(defineProps<{
  manifest: ThemeManifest
  search?: string
}>(), {
  search: '',
})

const { locale } = useI18n()
const fullscreenRoute = { name: 'soft-relief-portal-template' }
const templateRoute = (assetId: string) => assetId === 'page-templates.ecommerce.ai-portal' ? fullscreenRoute : undefined
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const pureTemplateHtml = `<!-- Pure Soft Relief Page Template Structure (zero @veyra-ui/effects dependency) -->
<!-- Import theme CSS only: import '@veyra-ui/theme-soft-relief/css' -->
<div class="mg-scope" data-theme="light">
  <header class="site-header">
    <span class="brand">Soft Relief</span>
    <nav class="desktop-links">
      <a class="portal-nav-link" aria-current="page">AI Skills</a>
      <a class="portal-nav-link">Membership plans</a>
    </nav>
    <div class="nav-actions">
      <button type="button" class="button">Sign in</button>
    </div>
  </header>

  <div class="portal-layout">
    <aside class="mg-sidebar">
      <div class="mg-sidebar-group">
        <h3>Category</h3>
        <div class="mg-sidebar-list">
          <button type="button" class="mg-sidebar-item is-active">All categories <span>8</span></button>
          <button type="button" class="mg-sidebar-item">UI &amp; Product <span>2</span></button>
        </div>
      </div>
    </aside>

    <main>
      <label class="input-search">
        <input type="search" placeholder="Search skills..." />
      </label>

      <div class="card-grid portal-grid">
        <article class="portal-card">
          <div class="portal-cover">BUILD WITH US</div>
          <div class="portal-card-info">
            <h3 class="portal-card-title">CreatorMotion · Title Scene Skill</h3>
            <div class="portal-card-footer">
              <span class="series-category">Video &amp; Motion</span>
              <span class="portal-price" data-price-state="membership">VIP</span>
            </div>
          </div>
        </article>
      </div>
    </main>
  </div>
</div>`

const optionalMotionCode = `// Optional: attach @veyra-ui/effects/lumen-rim to selected elements on demand
import '@veyra-ui/effects/lumen-rim.css'
import { attachLumenRim } from '@veyra-ui/effects/lumen-rim'

// Works on any button, card, or filter pill without coupling into template markup:
const detachCardRim = attachLumenRim(cardEl, {
  glowColor: '#ff9e12',
  haloScale: 0.65,
  span: 0.1,
  wash: 0.45,
})`
</script>

<template>
  <ThemeTaxonomySection
    :manifest="manifest"
    category="page-templates"
    :search="search"
    :template-route="templateRoute"
    surface-variant="soft-relief"
    lead-zh="L4 场景样板间：完整呈现柔感浮雕（Soft Relief）顶栏磨砂、左侧分组筛选侧栏、内凹搜索与微浮雕卡片网格；模板 HTML/CSS 与交互动效代码严格分离展示。"
    lead-en="L4 Scene Template showcasing Soft Relief composition; pure theme template HTML/CSS and optional @veyra-ui/effects code are strictly separated."
  >
    <template #asset-page-templates.ecommerce.ai-portal="{ asset, relations }">
      <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mpt-card" :data-asset-id="asset.id">
        <template #heading>
          <div class="mpt-head">
            <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
            <div class="mpt-head-right">
              <AssetMetaBadges :asset="asset" />
              <RouterLink class="button mpt-launch" :to="fullscreenRoute">
                {{ copy('全屏体验完整页面', 'Open full-screen scene') }}
                <VIcon :size="14" aria-hidden="true"><TopRight /></VIcon>
              </RouterLink>
            </div>
          </div>
        </template>

        <div class="mpt-frame" data-lk-off>
          <MarginPortalScene />
        </div>

        <p class="mpt-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>

        <template #spec>
          <p>{{ copy('模板结构仅依赖 @veyra-ui/theme-soft-relief/css 纯主题样式；轮廓流光通过 @veyra-ui/effects/lumen-rim 独立按需挂载，场景内部明暗切换与外层官网完全隔离。', 'Template markup depends solely on @veyra-ui/theme-soft-relief/css; contour rim attaches optionally via @veyra-ui/effects/lumen-rim and internal theme switching stays isolated.') }}</p>
          <AssetRelationshipsList :relations="relations" />
        </template>

        <template #code>
          <CodeBlock :tabs="[
            { label: copy('纯主题模板结构 (Pure Theme HTML)', 'Pure Theme Template HTML'), code: pureTemplateHtml },
            { label: copy('场景样式 (portal.css + layout.css)', 'Scene CSS'), code: portalCssSource + '\n\n' + layoutCssSource },
            { label: copy('按需挂载动效 (@veyra-ui/effects)', 'Optional @veyra-ui/effects'), code: optionalMotionCode },
          ]" />
        </template>
      </MaterialShowcaseContainer>
    </template>
  </ThemeTaxonomySection>
</template>

<style scoped>
.mpt-card { padding: 18px 0; border-block-start: 1px solid var(--line, var(--site-border)); }
.mpt-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.mpt-head h4 { margin: 0; font-size: 16px; color: var(--fg, var(--site-fg)); }
.mpt-head-right { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.mpt-launch { min-height: 34px; padding: 0 14px; font-size: 12px; gap: 6px; }
.mpt-frame {
  border: 1px solid var(--line, var(--site-border));
  border-radius: 22px;
  overflow: auto;
  max-height: 700px;
}
.mpt-desc { margin: 14px 0 0; color: var(--muted, var(--site-muted)); font-size: 14px; }
</style>
