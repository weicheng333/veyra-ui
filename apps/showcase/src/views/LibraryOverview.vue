<template>
  <div class="page-wrap overview-page">
    <div class="breadcrumb">
      {{ t('overview.breadcrumbInternal') }} <span>/</span> {{ t('overview.breadcrumbOverview') }}
    </div>

    <section class="overview-hero">
      <div class="overview-hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('overview.eyebrow') }}</div>
        <h1>{{ t('overview.titleA') }} <em>{{ t('overview.titleB') }}</em></h1>
        <p class="lead">{{ t('overview.lead') }}</p>
        <div class="detail-actions">
          <RouterLink class="primary-link" to="/themes">{{ t('overview.actionThemes') }} <span>↗</span></RouterLink>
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
        <div class="overview-status-foot"><span>VEYRA</span><span>V0.3.0 · 2026</span></div>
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
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
