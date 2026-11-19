<template>
  <div class="fg-container scene-page">
    <header class="scene-head">
      <p class="fg-eyebrow">{{ t('scene.eyebrow') }}</p>
      <h1 class="scene-title">{{ t('scene.pageTitle') }}</h1>
      <p class="scene-lead">{{ t('scene.pageLead') }}</p>
    </header>

    <AdminConsole />

    <p class="scene-note">{{ t('scene.note') }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useThemeCanvas } from '../composables/useThemeCanvas'
import AdminConsole from '../scenes/admin-console/AdminConsole.vue'

const { t } = useI18n()

// A scene owns the whole page while it is open: backdrop and code slabs come
// from the theme, and the palette resets to the default on the way out.
useThemeCanvas()
</script>

<style scoped>
.scene-page {
  padding-block: var(--fg-space-6, 32px) var(--fg-space-9, 96px);
}
.scene-head {
  margin-bottom: var(--fg-space-4, 16px);
}
.scene-title {
  margin: var(--fg-space-2, 8px) 0 0;
  font-size: var(--fg-display-size, clamp(28px, 3.4vw, 40px));
  font-weight: 500;
  letter-spacing: var(--fg-display-tracking, -0.01em);
  line-height: 1.1;
  color: var(--fg-text-primary);
}
.scene-lead {
  max-width: 62ch;
  margin: var(--fg-space-2, 8px) 0 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--fg-text-secondary);
}
.scene-note {
  margin: var(--fg-space-3, 12px) 0 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--fg-text-muted);
}
</style>
