<script lang="ts" setup>
import { VButton } from '@veyra-ui/theme-soft-relief'
import { onBeforeUnmount as _veyraUnmounted, onMounted as _veyraMounted, ref as _veyraRef } from 'vue'
const _readVeyraDark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme !== 'light'
const isDark = _veyraRef(_readVeyraDark())
let _veyraThemeObserver: MutationObserver | null = null
_veyraMounted(() => {
  isDark.value = _readVeyraDark()
  _veyraThemeObserver = new MutationObserver(() => { isDark.value = _readVeyraDark() })
  _veyraThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
_veyraUnmounted(() => _veyraThemeObserver?.disconnect())
</script>

<template>
  <div>
    <v-button color="#626aef" :dark="isDark">Default</v-button>
    <v-button color="#626aef" :dark="isDark" plain>Plain</v-button>
    <v-button color="#626aef" :dark="isDark" link>Link</v-button>
    <v-button color="#626aef" :dark="isDark" text>Text</v-button>
    <v-button color="#626aef" :dark="isDark" text bg>Text BG</v-button>

    <v-button color="#626aef" :dark="isDark" disabled>Disabled</v-button>
    <v-button color="#626aef" :dark="isDark" disabled plain>
      Disabled Plain
    </v-button>
    <v-button color="#626aef" :dark="isDark" disabled link>
      Disabled Link
    </v-button>
    <v-button color="#626aef" :dark="isDark" disabled text>
      Disabled Text
    </v-button>
    <v-button color="#626aef" :dark="isDark" disabled text bg>
      Disabled Text BG
    </v-button>
  </div>
</template>
