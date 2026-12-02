<script setup lang="ts">
import { VCard, VColorPicker, VForm, VFormItem, VInput, VInputNumber, VSlider, VSpace, VWatermark } from '@veyra-ui/theme-soft-relief'
import { reactive, watch } from 'vue'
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

const config = reactive({
  content: 'Element Plus',
  font: {
    fontSize: 16,
    color: 'rgba(0, 0, 0, 0.15)',
  },
  zIndex: -1,
  rotate: -22,
  gap: [100, 100] as [number, number],
  offset: [] as unknown as [number, number],
})

watch(
  isDark,
  (value) => {
    config.font.color = value
      ? 'rgba(255, 255, 255, .15)'
      : 'rgba(0, 0, 0, .15)'
  },
  { immediate: true }
)
</script>

<template>
  <div class="wrapper">
    <v-watermark
      class="watermark"
      :content="config.content"
      :font="config.font"
      :z-index="config.zIndex"
      :rotate="config.rotate"
      :gap="config.gap"
      :offset="config.offset"
    >
      <div class="watermark-container">
        <h1>Element Plus</h1>
        <h2>A Vue 3 based component library for designers and developers</h2>
        <v-card shadow="never" style="max-width: 240px">VEYRUI Design Surface</v-card>
      </div>
    </v-watermark>
    <v-form
      class="form"
      :model="config"
      label-position="top"
      label-width="50px"
    >
      <v-form-item label="Content">
        <v-input v-model="config.content" />
      </v-form-item>
      <v-form-item label="Color">
        <v-color-picker v-model="config.font.color" show-alpha />
      </v-form-item>
      <v-form-item label="FontSize">
        <v-slider v-model="config.font.fontSize" />
      </v-form-item>
      <v-form-item label="zIndex">
        <v-slider v-model="config.zIndex" />
      </v-form-item>
      <v-form-item label="Rotate">
        <v-slider v-model="config.rotate" :min="-180" :max="180" />
      </v-form-item>
      <v-form-item label="Gap">
        <v-space>
          <v-input-number v-model="config.gap[0]" controls-position="right" />
          <v-input-number v-model="config.gap[1]" controls-position="right" />
        </v-space>
      </v-form-item>
      <v-form-item label="Offset">
        <v-space>
          <v-input-number
            v-model="config.offset[0]"
            placeholder="offsetLeft"
            controls-position="right"
          />
          <v-input-number
            v-model="config.offset[1]"
            placeholder="offsetTop"
            controls-position="right"
          />
        </v-space>
      </v-form-item>
    </v-form>
  </div>
</template>

<style scoped>
.wrapper {
  display: flex;
}
.watermark {
  display: flex;
  flex: auto;
}
.watermark-container {
  flex: auto;
}
.form {
  width: 330px;
  margin-left: 20px;
  border-left: 1px solid #eee;
  padding-left: 20px;
}

img {
  z-index: 10;
  width: 100%;
  max-width: 300px;
  position: relative;
}
</style>
