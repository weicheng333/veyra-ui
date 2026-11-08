<template>
  <div class="button-showcase">
    <div class="button-showcase-row">
      <div v-for="state in states" :key="state.labelKey" class="button-specimen">
        <button :class="['fg-button', state.cls]" type="button">{{ t('samples.name.button') }}</button>
        <span class="button-specimen-label">{{ t(state.labelKey) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const states = [
  { cls: '', labelKey: 'samples.stateDefault' },
  { cls: 'is-hover', labelKey: 'samples.stateHover' },
  { cls: 'is-pressed', labelKey: 'samples.statePressed' },
  { cls: 'is-focus-visible', labelKey: 'samples.stateFocus' },
  { cls: 'is-disabled', labelKey: 'samples.stateDisabled' },
]
</script>
