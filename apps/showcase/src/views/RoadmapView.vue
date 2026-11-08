<template>
  <div class="page-wrap docs-page">
    <div class="breadcrumb">{{ t('roadmap.breadcrumbProject') }} <span>/</span> {{ t('roadmap.breadcrumbRoadmap') }}</div>
    <div class="docs-hero"><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('roadmap.eyebrow') }}</div><h1>{{ t('roadmap.titleA') }} <em>{{ t('roadmap.titleB') }}</em></h1><p class="lead">{{ t('roadmap.lead') }}</p></div>
    <div class="roadmap-summary"><div><strong>V1</strong><span>{{ t('roadmap.sumFoundation') }}</span></div><div><strong>01</strong><span>{{ t('roadmap.sumThemePackage') }}</span></div><div><strong>01</strong><span>{{ t('roadmap.sumAdapter') }}</span></div><div><strong>0</strong><span>{{ t('roadmap.sumOtherThemes') }}</span></div></div>
    <section class="roadmap-phase"><div class="phase-marker done">01</div><div class="phase-content"><div class="phase-meta"><span>{{ t('roadmap.phaseLabel') }} 01</span><span class="status-label implemented">{{ t('roadmap.inV1') }}</span></div><h2>{{ t('roadmap.phase1Title') }}</h2><p>{{ t('roadmap.phase1Body') }}</p><ul><li class="checked">{{ t('roadmap.p1i1') }}</li><li class="checked">{{ t('roadmap.p1i2') }}</li><li class="checked">{{ t('roadmap.p1i3') }}</li><li class="checked">{{ t('roadmap.p1i4') }}</li><li class="checked">{{ t('roadmap.p1i5') }}</li></ul></div></section>
    <section class="roadmap-phase"><div class="phase-marker done">02</div><div class="phase-content"><div class="phase-meta"><span>{{ t('roadmap.phaseLabel') }} 02</span><span class="status-label implemented">{{ t('roadmap.phase2Complete') }}</span></div><h2>{{ t('roadmap.phase2Title') }}</h2><p>{{ t('roadmap.phase2Body') }}</p><ul><li class="checked">{{ t('roadmap.p2i1') }}</li><li class="checked">{{ t('roadmap.p2i2') }}</li><li class="checked">{{ t('roadmap.p2i3') }}</li><li class="checked">{{ t('roadmap.p2i4') }}</li></ul></div></section>
    <section class="roadmap-phase"><div class="phase-marker">03</div><div class="phase-content"><div class="phase-meta"><span>{{ t('roadmap.phaseLabel') }} 03</span><span class="status-label planned">{{ t('roadmap.planned') }}</span></div><h2>{{ t('roadmap.phase3Title') }}</h2><p>{{ t('roadmap.phase3Body') }}</p><ul><li>{{ t('roadmap.p3i1') }}</li><li>{{ t('roadmap.p3i2') }}</li><li>{{ t('roadmap.p3i3') }}</li><li>{{ t('roadmap.p3i4') }}</li></ul></div></section>
    <section class="roadmap-phase"><div class="phase-marker">04</div><div class="phase-content"><div class="phase-meta"><span>{{ t('roadmap.phaseLabel') }} 04</span><span class="status-label planned">{{ t('roadmap.planned') }}</span></div><h2>{{ t('roadmap.phase4Title') }}</h2><p>{{ t('roadmap.phase4Body') }}</p><ul><li>{{ t('roadmap.p4i1') }}</li><li>{{ t('roadmap.p4i2') }}</li><li>{{ t('roadmap.p4i3') }}</li><li>{{ t('roadmap.p4i4') }}</li></ul></div></section>
    <section class="roadmap-phase"><div class="phase-marker">05</div><div class="phase-content"><div class="phase-meta"><span>{{ t('roadmap.phaseLabel') }} 05</span><span class="status-label planned">{{ t('roadmap.optional') }}</span></div><h2>{{ t('roadmap.phase5Title') }}</h2><p>{{ t('roadmap.phase5Body') }}</p><ul><li>{{ t('roadmap.p5i1') }}</li><li>{{ t('roadmap.p5i2') }}</li><li>{{ t('roadmap.p5i3') }}</li><li>{{ t('roadmap.p5i4') }}</li></ul></div></section>
    <div class="scope-note"><strong>{{ t('roadmap.scopeTitle') }}</strong><p>{{ t('roadmap.scopeBody') }}</p></div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>
