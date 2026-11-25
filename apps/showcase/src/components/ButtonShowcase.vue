<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <div class="button-examples">
    <div class="button-actions">
      <button class="fg-button fg-button--primary" type="button">{{ t('detail.saveChanges') }}</button>
      <button class="fg-button fg-button--flat" type="button">{{ t('samples.buttonPreview') }}</button>
      <button class="fg-button fg-button--quiet fg-control--compact" type="button">{{ t('detail.cancel') }}</button>
    </div>
    <button class="fg-button" type="button">{{ t('samples.buttonGlass') }}</button>
  </div>
</template>

<style scoped>
.button-examples { display: grid; justify-items: start; gap: var(--fg-space-4); }
.button-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fg-space-2); }
</style>
