<template>
  <div class="scan-showcase">
    <!-- Vertical scan: a horizontal line sweeps down the card (landing-page style). -->
    <div class="scan-status-card fg-card fg-scan">
      <span class="fg-device-icon" aria-hidden="true"><ElIcon><House /></ElIcon></span>
      <div class="scan-status-copy">
        <strong>{{ t('detail.homeHub') }}</strong>
        <small class="fg-text-muted">{{ t('detail.primaryDevice') }}</small>
      </div>
      <span>{{ t('catalog.connected') }}</span>
    </div>

  </div>
</template>

<script setup lang="ts">
import { House } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
