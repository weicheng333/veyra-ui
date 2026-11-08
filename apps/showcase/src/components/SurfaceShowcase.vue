<template>
  <div class="surface-showcase">
    <div class="fg-surface fg-surface--spec">
      <span class="surface-kicker">{{ t('samples.surfaceKicker') }}</span>
      <strong>{{ t('samples.surfaceSpecTitle') }}</strong>
      <p>{{ t('samples.surfaceSpecBody') }}</p>
    </div>
    <div class="fg-surface fg-surface--note">
      <strong>{{ t('samples.surfaceNoteTitle') }}</strong>
      <p>{{ t('samples.surfaceNoteBody') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
