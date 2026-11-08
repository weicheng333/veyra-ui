<template>
  <div class="scan-showcase">
    <!-- Vertical scan: a horizontal line sweeps down the card (landing-page style). -->
    <div class="scan-status-card fg-card fg-scan">
      <span class="fg-device-icon">⌂</span>
      <div class="scan-status-copy">
        <strong>{{ t('detail.homeHub') }}</strong>
        <small class="fg-text-muted">{{ t('detail.primaryDevice') }}</small>
      </div>
      <span class="fg-dot fg-dot--success"></span>
    </div>

    <!-- Horizontal scan: a vertical line sweeps left -> right (Visa card). -->
    <VisaCardShowcase />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import VisaCardShowcase from './VisaCardShowcase.vue'

const { t } = useI18n()
</script>
