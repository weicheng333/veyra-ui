<template>
  <div class="page-wrap overview-page">
    <div class="breadcrumb">
      {{ t('overview.breadcrumbInternal') }} <span>/</span> {{ t('overview.breadcrumbOverview') }}
    </div>

    <section class="overview-hero">
      <div class="overview-hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('overview.eyebrow') }}</div>
        <h1>{{ t('overview.titleA') }}<br /><em>{{ t('overview.titleB') }}</em></h1>
        <p class="lead">{{ t('overview.lead') }}</p>
        <div class="detail-actions">
          <RouterLink class="primary-link" to="/themes">{{ t('overview.actionThemes') }} <span>↗</span></RouterLink>
          <a class="secondary-link" href="#usage">{{ t('overview.actionStart') }} ↓</a>
        </div>
      </div>

      <aside class="overview-status">
        <div class="overview-status-head">
          <span>{{ t('overview.factsIndex') }}</span>
          <span class="overview-live"><i></i>LIVE</span>
        </div>
        <div class="overview-facts">
          <div><strong>{{ t('overview.fact1Value') }}</strong><span>{{ t('overview.fact1Label') }}</span></div>
          <div><strong>{{ t('overview.fact2Value') }}</strong><span>{{ t('overview.fact2Label') }}</span></div>
          <div><strong>{{ t('overview.fact3Value') }}</strong><span>{{ t('overview.fact3Label') }}</span></div>
          <div><strong>{{ t('overview.fact4Value') }}</strong><span>{{ t('overview.fact4Label') }}</span></div>
        </div>
        <div class="overview-status-foot"><span>UI / SYSTEM</span><span>V1.0.0 · 2026</span></div>
      </aside>
    </section>

    <section id="position" class="overview-section">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('overview.definitionIndex') }}</div>
          <h2>{{ t('overview.definitionTitle') }}</h2>
        </div>
      </div>

      <div class="overview-definition">
        <div class="overview-definition-copy">
          <p>{{ t('overview.definitionBody1') }}</p>
          <p>{{ t('overview.definitionBody2') }}</p>
          <ul class="overview-points">
            <li>{{ t('overview.definitionPoint1') }}</li>
            <li>{{ t('overview.definitionPoint2') }}</li>
            <li>{{ t('overview.definitionPoint3') }}</li>
            <li>{{ t('overview.definitionPoint4') }}</li>
          </ul>
        </div>
        <aside class="overview-not">
          <strong>{{ t('overview.notTitle') }}</strong>
          <ul>
            <li>{{ t('overview.not1') }}</li>
            <li>{{ t('overview.not2') }}</li>
            <li>{{ t('overview.not3') }}</li>
          </ul>
        </aside>
      </div>

      <div class="overview-arch">
        <span class="overview-arch-label">{{ t('overview.architectureIndex') }} · {{ t('overview.architectureTitle') }}</span>
        <div class="overview-arch-flow">
          <div class="overview-arch-node"><span>01</span><strong>{{ t('overview.archCore') }}</strong><small>{{ t('overview.archCoreBody') }}</small></div>
          <i>→</i>
          <div class="overview-arch-node"><span>02</span><strong>{{ t('overview.archTheme') }}</strong><small>{{ t('overview.archThemeBody') }}</small></div>
          <i>→</i>
          <div class="overview-arch-node"><span>03</span><strong>{{ t('overview.archAdapter') }}</strong><small>{{ t('overview.archAdapterBody') }}</small></div>
          <i>→</i>
          <div class="overview-arch-node"><span>04</span><strong>{{ t('overview.archApp') }}</strong><small>{{ t('overview.archAppBody') }}</small></div>
        </div>
      </div>
    </section>

    <section id="capabilities" class="overview-section">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('overview.capabilitiesIndex') }}</div>
          <h2>{{ t('overview.capabilitiesTitle') }}</h2>
          <p>{{ t('overview.capabilitiesBody') }}</p>
        </div>
        <span class="count-pill">6 CAPABILITIES</span>
      </div>

      <div class="overview-cap-grid">
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">◈</span>
          <h3>{{ t('overview.c1Title') }}</h3>
          <p>{{ t('overview.c1Body') }}</p>
          <span class="overview-cap-tag is-implemented">{{ t('overview.c1Tag') }}</span>
        </article>
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">⌘</span>
          <h3>{{ t('overview.c2Title') }}</h3>
          <p>{{ t('overview.c2Body') }}</p>
          <span class="overview-cap-tag is-implemented">{{ t('overview.c2Tag') }}</span>
        </article>
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">◇</span>
          <h3>{{ t('overview.c3Title') }}</h3>
          <p>{{ t('overview.c3Body') }}</p>
          <span class="overview-cap-tag is-implemented">{{ t('overview.c3Tag') }}</span>
        </article>
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">▤</span>
          <h3>{{ t('overview.c4Title') }}</h3>
          <p>{{ t('overview.c4Body') }}</p>
          <span class="overview-cap-tag is-implemented">{{ t('overview.c4Tag') }}</span>
        </article>
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">◉</span>
          <h3>{{ t('overview.c5Title') }}</h3>
          <p>{{ t('overview.c5Body') }}</p>
          <span class="overview-cap-tag is-draft">{{ t('overview.c5Tag') }}</span>
        </article>
        <article class="overview-cap">
          <span class="overview-cap-icon" aria-hidden="true">↗</span>
          <h3>{{ t('overview.c6Title') }}</h3>
          <p>{{ t('overview.c6Body') }}</p>
          <span class="overview-cap-tag is-partial">{{ t('overview.c6Tag') }}</span>
        </article>
      </div>
    </section>

    <section id="styles" class="overview-section">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('overview.showcaseIndex') }}</div>
          <h2>{{ t('overview.showcaseTitle') }}</h2>
        </div>
        <RouterLink class="count-pill" to="/themes">01 THEME</RouterLink>
      </div>

      <div class="overview-showcase">
        <div class="overview-showcase-stage">
          <span class="overview-stage-label">{{ t('overview.showcaseLabel') }}</span>
          <div class="overview-sample-row">
            <button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive" type="button">
              <b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span>
            </button>
            <button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive" type="button">
              <span>{{ t('catalog.connected') }}</span><span class="green-dot"></span>
            </button>
          </div>
          <div class="dsg-glass dsg-glass--card dsg-card--v1 overview-sample-card">
            <div class="demo-card-top"><span class="green-dot"></span><span>{{ t('detail.connectedLabel') }}</span></div>
            <strong>{{ t('detail.optLivingRoom') }}</strong>
            <small>{{ t('detail.cardSub') }}</small>
          </div>
          <div class="overview-sample-input">
            <label class="demo-label">{{ t('detail.workspaceName') }}</label>
            <el-input v-model="demoName" :placeholder="t('detail.enterName')" />
          </div>
          <span class="overview-stage-foot">{{ t('overview.showcaseNote') }}</span>
        </div>

        <div class="overview-showcase-copy">
          <p>{{ t('overview.showcaseBody') }}</p>
          <div class="overview-spec-rows">
            <div><span>01 / MATERIAL</span><strong>Flat Smoked Glass V5</strong></div>
            <div><span>02 / COMPONENTS</span><strong>{{ t('detail.sampleButtonTitle') }} · {{ t('detail.sampleCardTitle') }} · {{ t('detail.sampleInputTitle') }}</strong></div>
            <div><span>03 / ADAPTER</span><strong>Native CSS · Element Plus</strong></div>
          </div>
          <RouterLink class="primary-link" to="/themes/flat-smoked-glass-v5">{{ t('overview.showcaseCta') }} <span>↗</span></RouterLink>
        </div>
      </div>
    </section>

    <section id="adapters" class="overview-section">
      <div class="overview-split">
        <div class="overview-split-copy">
          <div class="eyebrow">{{ t('overview.adapterIndex') }}</div>
          <h2>{{ t('overview.adapterTitle') }}</h2>
          <p>{{ t('overview.adapterBody') }}</p>
          <ul class="overview-points">
            <li>{{ t('overview.adapterPoint1') }}</li>
            <li>{{ t('overview.adapterPoint2') }}</li>
            <li>{{ t('overview.adapterPoint3') }}</li>
          </ul>
          <RouterLink class="primary-link" to="/guides/component-adapters">{{ t('overview.adapterCta') }} <span>↗</span></RouterLink>
        </div>
        <div class="overview-split-media">
          <CodeBlock :title="t('adapters.importOrder')" :code="adapterCode" />
        </div>
      </div>
    </section>

    <section id="usage" class="overview-section">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('overview.startIndex') }}</div>
          <h2>{{ t('overview.startTitle') }}</h2>
          <p>{{ t('overview.startBody') }}</p>
        </div>
        <RouterLink class="text-link" to="/guides/platforms">{{ t('overview.usageCta') }} ↗</RouterLink>
      </div>

      <div class="overview-usage">
        <ol class="overview-steps">
          <li>
            <span>01</span>
            <div><strong>{{ t('overview.step1Title') }}</strong><p>{{ t('overview.step1Body') }}</p><code>pnpm add @ui-design-system/theme-flat-smoked-glass</code></div>
          </li>
          <li>
            <span>02</span>
            <div><strong>{{ t('overview.step2Title') }}</strong><p>{{ t('overview.step2Body') }}</p><code>import '@ui-design-system/theme-flat-smoked-glass/css'</code></div>
          </li>
          <li>
            <span>03</span>
            <div><strong>{{ t('overview.step3Title') }}</strong><p>{{ t('overview.step3Body') }}</p><code>&lt;button class="dsg-glass dsg-glass--pill"&gt;…&lt;/button&gt;</code></div>
          </li>
        </ol>
        <CodeBlock :title="t('overview.codeTitle')" :code="usageCode" />
      </div>

      <div class="notice-card">
        <span class="notice-icon">i</span>
        <div><strong>{{ t('overview.startNoticeTitle') }}</strong><p>{{ t('overview.startNote') }}</p></div>
      </div>
    </section>

    <section class="overview-section overview-next">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('overview.nextIndex') }}</div>
          <h2>{{ t('overview.nextTitle') }}</h2>
        </div>
      </div>
      <div class="overview-next-grid">
        <RouterLink to="/themes"><span>01 / THEMES</span><strong>{{ t('overview.nextThemes') }}</strong><i>↗</i></RouterLink>
        <RouterLink to="/guides/platforms"><span>02 / PLATFORMS</span><strong>{{ t('overview.nextPlatforms') }}</strong><i>↗</i></RouterLink>
        <RouterLink to="/guides/component-adapters"><span>03 / ADAPTERS</span><strong>{{ t('overview.nextAdapters') }}</strong><i>↗</i></RouterLink>
        <RouterLink to="/roadmap"><span>04 / ROADMAP</span><strong>{{ t('overview.nextRoadmap') }}</strong><i>↗</i></RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'

const { t } = useI18n()
const demoName = ref('')

const adapterCode = `// 1. Component library defaults first
import 'element-plus/dist/index.css'

// 2. Theme foundation and material
import '@ui-design-system/theme-flat-smoked-glass/css'

// 3. Optional Element Plus adapter
import '@ui-design-system/theme-flat-smoked-glass/element-plus'`

const usageCode = `pnpm add @ui-design-system/theme-flat-smoked-glass

// main.ts
import { createApp } from 'vue'
import '@ui-design-system/theme-flat-smoked-glass/css'
import App from './App.vue'

createApp(App).mount('#app')`
</script>
