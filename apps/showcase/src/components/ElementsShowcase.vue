<template>
  <div class="elements-showcase">
    <div class="elements-group">
      <span class="elements-label">{{ t('samples.elementDots') }}</span>
      <div class="elements-dots">
        <span class="fg-dot fg-dot--danger"></span>
        <span class="fg-dot fg-dot--success"></span>
        <span class="fg-dot fg-dot--warning"></span>
      </div>
    </div>
    <div class="elements-group">
      <span class="elements-label">{{ t('samples.elementMuted') }}</span>
      <span class="fg-text-muted">{{ t('detail.primaryDevice') }}</span>
    </div>
    <div class="elements-group">
      <span class="elements-label">{{ t('samples.elementIcon') }}</span>
      <span class="fg-device-icon">⌂</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
