<template>
  <VeyraConfigProvider>
    <div class="admin-template-route">
      <div class="admin-template-bar">
        <div class="fg-segmented" role="group" :aria-label="locale === 'zh-CN' ? '切换配色' : 'Switch palette'">
          <button
            v-for="option in THEME_PALETTES"
            :key="option"
            type="button"
            class="fg-segmented-item"
            :class="{ 'is-active': palette === option }"
            :aria-pressed="palette === option"
            @click="setPalette(option)"
          >
            {{ option }}
          </button>
        </div>
      </div>
      <AdminConsole />
      <TemplateReturnControl
        :to="{ name: 'theme-components', query: { section: 'page-templates', palette } }"
        variant="flat-glass"
        :label="locale === 'zh-CN' ? '返回页面模板' : 'Back to Page Templates'"
      />
    </div>
  </VeyraConfigProvider>
</template>

<script setup lang="ts">
import 'element-plus/theme-chalk/el-icon.css'
import '../styles/flat-glass-theme'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import TemplateReturnControl from '../components/TemplateReturnControl.vue'
import VeyraConfigProvider from '../components/VeyraConfigProvider.vue'
import { useI18n } from 'vue-i18n'
import AdminConsole from '../scenes/admin-console/AdminConsole.vue'
import {
  applyThemePalette,
  isThemePalette,
  THEME_PALETTES,
  useThemeCanvas,
  type ThemePalette,
} from '../composables/useThemeCanvas'

const { locale } = useI18n()
useThemeCanvas()

const requestedPalette = useRoute().query.palette
const palette = ref<ThemePalette>(typeof requestedPalette === 'string' && isThemePalette(requestedPalette) ? requestedPalette : 'smoked')
function setPalette(next: ThemePalette) {
  palette.value = next
}
watch(palette, value => applyThemePalette(value), { immediate: true })
</script>

<style scoped>
.admin-template-route {
  min-height: 100vh;
}
.admin-template-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--fg-divider);
  background: var(--fg-canvas);
  font-size: 13px;
}
</style>
