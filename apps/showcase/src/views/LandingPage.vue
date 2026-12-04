<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowRight, Compass, Connection, MagicStick } from '@element-plus/icons-vue'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import { SUPPORTED_LOCALES, setLocale, type SupportedLocale } from '../i18n'
import LandingParticles from '../components/LandingParticles.vue'
import { useSiteTheme } from '../composables/useSiteTheme'
// The landing route renders only the themed button and icons.
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/button.css'
import '@veyra-ui/effects/lumen-rim.css'
import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'

const { t, locale } = useI18n()
const { siteThemeMode, toggleSiteTheme } = useSiteTheme()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const landingScope = ref<HTMLElement | null>(null)
let lumenHandle: ReturnType<typeof mountSoftReliefLumen> | null = null

function shortLabel(loc: SupportedLocale): string {
  return loc === 'zh-CN' ? '中' : 'EN'
}

function changeLocale(loc: SupportedLocale): void {
  setLocale(loc)
}

function scrollTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  if (landingScope.value) {
    lumenHandle = mountSoftReliefLumen(landingScope.value)
  }
})

onBeforeUnmount(() => {
  lumenHandle?.destroy()
  lumenHandle = null
})
</script>

<template>
  <div ref="landingScope" class="mg-scope mg-landing" :data-theme="siteThemeMode">
    <!-- Authentic Margin Sticky Header -->
    <header class="site-header mg-landing-header">
      <div class="mg-landing-header-inner">
        <RouterLink class="mg-landing-brand" to="/">
          <span class="mg-landing-mark" aria-hidden="true"><span></span><span></span><span></span></span>
          <div class="mg-landing-brand-copy">
            <strong>VEYRA</strong>
            <small>{{ t('brand.subtitle') }}</small>
          </div>
        </RouterLink>

        <nav class="desktop-links mg-landing-nav" :aria-label="t('landing.menu')">
          <RouterLink class="portal-nav-link" to="/themes">{{ t('nav.themes') }}</RouterLink>
          <RouterLink class="portal-nav-link" to="/interaction-motion">{{ t('nav.interactionMotion') }}</RouterLink>
          <RouterLink class="portal-nav-link" to="/guides/integration">{{ copy('平台', 'Platforms') }}</RouterLink>
        </nav>

        <div class="nav-actions mg-landing-actions">
          <button
            type="button"
            data-theme-toggle
            :aria-checked="siteThemeMode === 'dark'"
            :aria-label="copy('切换浅色与深色模式', 'Toggle light and dark theme')"
            @click="toggleSiteTheme"
          />
          <div class="billing-toggle mg-landing-lang" role="group" :aria-label="t('lang.label')">
            <button
              v-for="loc in SUPPORTED_LOCALES"
              :key="loc"
              type="button"
              :class="{ active: locale === loc }"
              :aria-pressed="locale === loc"
              @click="changeLocale(loc)"
            >{{ shortLabel(loc) }}</button>
          </div>
          <RouterLink class="button button-primary mg-landing-cta" to="/themes">
            <span>{{ copy('进入主题库', 'Explore Themes') }}</span>
            <VIcon :size="14" aria-hidden="true"><ArrowRight /></VIcon>
          </RouterLink>
        </div>
      </div>
    </header>

    <main id="main-content" class="mg-landing-main" tabindex="-1">
      <!-- Flagship Margin / Lumen Hero -->
      <section class="mg-landing-hero">
        <LandingParticles :light="siteThemeMode === 'light'" />
        <div class="mg-landing-hero-copy">
          <span class="eyebrow">VEYRA MULTI-THEME DESIGN SYSTEM · V0.3</span>
          <h1>
            {{ t('landing.heroLine1') }}
            <em>{{ t('landing.heroLine2') }}</em>
          </h1>
          <p class="mg-landing-lead">{{ t('landing.heroLead') }}</p>

          <div class="mg-landing-cta-row">
            <RouterLink class="button button-primary mg-hero-btn" to="/themes">
              <span>{{ copy('进入主题目录', 'Explore Themes') }}</span>
              <VIcon :size="15" aria-hidden="true"><ArrowRight /></VIcon>
            </RouterLink>
            <RouterLink class="button mg-hero-btn" to="/interaction-motion">
              <span>{{ copy('共享交互与动效工作台', 'Open Motion Studio') }}</span>
            </RouterLink>
          </div>
        </div>

        <!-- Live Interactive Margin Tactile Showcase Specimen -->
        <div class="mg-landing-showcase">
          <article class="portal-card mg-system-overview" data-lk-off>
            <span class="eyebrow">VEYRA / UI SYSTEM</span>
            <h2>{{ copy('从主题到界面', 'From theme to interface') }}</h2>
            <p>{{ copy('选择视觉语言，使用完整组件，让交互自然发生。', 'Choose a visual language, compose with components, and bring interactions to life.') }}</p>
            <ol>
              <li><span>01</span><div><strong>{{ copy('独立主题', 'Independent themes') }}</strong><small>Flat Glass · Soft Relief</small></div></li>
              <li><span>02</span><div><strong>{{ copy('主题组件', 'Themed components') }}</strong><small>Vue 3 · Element Plus · V*</small></div></li>
              <li><span>03</span><div><strong>{{ copy('共享动效', 'Shared effects') }}</strong><small>{{ copy('按需加载，独立使用', 'Load on demand, use independently') }}</small></div></li>
            </ol>
          </article>
        </div>
      </section>

      <!-- 3x5 Dot-Matrix Capability Stat Strip -->
      <section class="mg-landing-stats" aria-label="System metrics">
        <div class="capability">
          <div class="capability-copy">
            <strong>{{ copy('精选主题包', 'Curated Themes') }}</strong>
            <span>02 THEMES</span>
          </div>
        </div>
        <div class="capability">
          <div class="capability-copy">
            <strong>{{ copy('共享交互动效', 'Shared Effects') }}</strong>
            <span>22 EFFECTS</span>
          </div>
        </div>
        <div class="capability">
          <div class="capability-copy">
            <strong>{{ copy('权威分类子类', 'Taxonomy Subcats') }}</strong>
            <span>47 SUBCATS</span>
          </div>
        </div>
        <div class="capability">
          <div class="capability-copy">
            <strong>{{ copy('架构分层体系', 'Layered Contract') }}</strong>
            <span>04 LAYERS</span>
          </div>
        </div>
      </section>

      <!-- Core Pillars using Authentic Margin Cards -->
      <section class="mg-landing-section">
        <div class="mg-section-head">
          <div>
            <span class="eyebrow">{{ t('landing.capabilitiesIndex') }}</span>
            <h2>{{ t('landing.missionTitleA') }} · {{ t('landing.missionTitleB') }}</h2>
          </div>
          <p>{{ t('landing.capabilitiesBody') }}</p>
        </div>

        <div class="mg-pillar-grid">
          <RouterLink to="/themes" class="portal-card mg-pillar-card">
            <div class="portal-cover mg-pillar-visual">
              <VIcon :size="28" aria-hidden="true"><Compass /></VIcon>
              <span>L1 · VISUAL DNA &amp; MATERIALS</span>
            </div>
            <div class="portal-card-info mg-pillar-body">
              <span class="series-category">{{ t('landing.pillar1Id') }}</span>
              <h3>{{ t('landing.pillar1Title') }}</h3>
              <p>{{ t('landing.pillar1Body') }}</p>
            </div>
          </RouterLink>

          <RouterLink to="/interaction-motion" class="portal-card mg-pillar-card">
            <div class="portal-cover mg-pillar-visual">
              <VIcon :size="28" aria-hidden="true"><MagicStick /></VIcon>
              <span>L2 · @veyra-ui/effects</span>
            </div>
            <div class="portal-card-info mg-pillar-body">
              <span class="series-category">{{ t('landing.pillar2Id') }}</span>
              <h3>{{ copy('独立共享交互与物理动效包', 'Shared Physics & Lighting Effects') }}</h3>
              <p>{{ copy('零外部依赖、支持按需 Tree Shaking 的 22 项物理、微交互与轮廓流光引擎，可在 Motion Studio 实时调参。', 'Zero-dependency tree-shakeable physics, micro-interactions, and Canvas contour rim lighting with live Motion Studio.') }}</p>
            </div>
          </RouterLink>

          <RouterLink to="/guides/integration" class="portal-card mg-pillar-card">
            <div class="portal-cover mg-pillar-visual">
              <VIcon :size="28" aria-hidden="true"><Connection /></VIcon>
              <span>L3 · NATIVE &amp; ADAPTERS</span>
            </div>
            <div class="portal-card-info mg-pillar-body">
              <span class="series-category">{{ t('landing.pillar3Id') }}</span>
              <h3>{{ t('landing.pillar3Title') }}</h3>
              <p>{{ t('landing.pillar3Body') }}</p>
            </div>
          </RouterLink>
        </div>
      </section>
    </main>

    <footer class="site-footer mg-landing-footer">
      <div class="mg-landing-footer-inner">
        <span>{{ t('landing.footerRights') }}</span>
        <VButton size="small" class="mg-top-pill" @click="scrollTop">BACK TO TOP ↑</VButton>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.mg-landing {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.mg-landing-header {
  position: sticky;
  top: 0;
  z-index: 50;
  padding: 0 40px;
}

.mg-landing-header-inner {
  max-width: 1440px;
  margin: 0 auto;
  height: 74px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.mg-landing-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mg-landing-mark {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: var(--lk-raised);
  box-shadow:
    inset 0 1.5px 0 rgb(255 255 255 / calc(0.2 * var(--q) + 0.95 * var(--p))),
    0 5px 14px rgb(0 0 0 / calc(0.4 * var(--q) + 0.16 * var(--p)));
}

.mg-landing-mark span {
  display: block;
  width: 3px;
  border-radius: 4px;
  background: var(--lk-glow);
  transform: skewX(-16deg);
}
.mg-landing-mark span:nth-child(1) { height: 10px; opacity: 0.6; }
.mg-landing-mark span:nth-child(2) { height: 18px; }
.mg-landing-mark span:nth-child(3) { height: 13px; opacity: 0.8; }

.mg-landing-brand-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.mg-landing-brand-copy strong {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--fg);
}

.mg-landing-brand-copy small {
  font-size: 12px;
  color: var(--muted);
}

.mg-landing-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mg-landing-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mg-landing-lang {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px !important;
  border-radius: 13px !important;
}

.mg-landing-lang button {
  border: 0;
  background: transparent;
  padding: 5px 11px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.mg-landing-cta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 18px;
  border-radius: 13px;
  font-size: 13.5px;
  font-weight: 600;
}

.mg-landing-main {
  flex: 1;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 56px 40px 80px;
  display: grid;
  gap: 56px;
}

.mg-landing-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
  gap: 44px;
  align-items: center;
}

.mg-landing-hero-copy h1 {
  margin: 14px 0 18px;
  font-size: clamp(38px, 4.8vw, 62px);
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--fg);
}

.mg-landing-hero-copy h1 em {
  display: block;
  font-style: normal;
  color: var(--accent);
}

.mg-landing-lead {
  margin: 0 0 28px;
  max-width: 56ch;
  font-size: 16px;
  line-height: 1.75;
  color: var(--muted);
}

.mg-landing-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.mg-hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 0 22px;
  border-radius: 15px;
  font-size: 14.5px;
  font-weight: 600;
}

.mg-specimen-card {
  padding: 12px 12px 16px !important;
}

.mg-specimen-stage {
  min-height: 248px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.mg-specimen-top,
.mg-specimen-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}

.mg-specimen-center {
  display: grid;
  place-items: center;
  padding: 20px 0;
}

.mg-specimen-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 24px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.mg-specimen-foot {
  padding: 14px 10px 2px !important;
}

.mg-specimen-foot strong {
  display: block;
  font-size: 15px;
  color: var(--fg);
  margin-bottom: 4px;
}

.mg-specimen-foot p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--muted);
}

.mg-landing-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.mg-landing-stats .capability {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mg-landing-section {
  display: grid;
  gap: 28px;
}

.mg-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--line);
}

.mg-section-head h2 {
  margin: 8px 0 0;
  font-size: clamp(24px, 2.8vw, 34px);
  color: var(--fg);
}

.mg-section-head p {
  margin: 0;
  max-width: 52ch;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--muted);
}

.mg-pillar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.mg-pillar-card {
  display: flex;
  flex-direction: column;
  padding: 10px 10px 16px !important;
}

.mg-pillar-visual {
  height: 148px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--accent);
  font-family: 'DM Mono', monospace;
  font-size: 12px;
  letter-spacing: 0.06em;
}

.mg-pillar-body {
  padding: 14px 10px 0 !important;
  display: grid;
  gap: 8px;
}

.mg-pillar-body h3 {
  margin: 4px 0 0;
  font-size: 18px;
  color: var(--fg);
}

.mg-pillar-body p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--muted);
}

.mg-landing-footer {
  padding: 20px 40px 28px;
}

.mg-landing-footer-inner {
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: var(--muted);
}

.mg-top-pill {
  min-height: 34px;
  padding: 0 14px;
  border-radius: 11px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

@media (max-width: 1040px) {
  .mg-landing-hero { grid-template-columns: 1fr; }
  .mg-landing-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mg-pillar-grid { grid-template-columns: 1fr; }
}

@media (max-width: 720px) {
  .mg-landing-header, .mg-landing-main, .mg-landing-footer { padding-inline: 20px; }
  .mg-landing-nav, .mg-landing-cta { display: none; }
  .mg-landing-stats { grid-template-columns: 1fr; }
}
</style>

<style scoped>
.mg-landing-hero { position: relative; isolation: isolate; }
.mg-landing-hero-copy, .mg-landing-showcase { position: relative; z-index: 1; }
.mg-system-overview { padding: clamp(24px, 3vw, 40px); }
.mg-system-overview h2 { margin: 12px 0; font-size: clamp(22px, 2.5vw, 32px); }
.mg-system-overview p { color: var(--muted); line-height: 1.7; }
.mg-system-overview ol { list-style: none; display: grid; gap: 0; margin: 24px 0 0; padding: 0; }
.mg-system-overview li { display: flex; gap: 20px; align-items: baseline; padding: 18px 0; border-top: 1px solid var(--line); }
.mg-system-overview li > span { color: var(--accent); font: 12px var(--mono); }
.mg-system-overview li div { display: grid; gap: 6px; }
.mg-system-overview small { color: var(--muted); }
</style>
