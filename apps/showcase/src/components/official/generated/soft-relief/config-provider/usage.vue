<template>
  <div>
    <v-button mb-2 @click="toggle">Switch Language</v-button>
    <br />

    <v-config-provider :locale="locale">
      <v-table mb-1 :data="[]" />
      <v-pagination :total="100" />
    </v-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VConfigProvider, VPagination, VTable } from '@veyra-ui/theme-soft-relief'
import { computed, ref } from 'vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

const language = ref('zh-cn')
const locale = computed(() => (language.value === 'zh-cn' ? zhCn : en))

const toggle = () => {
  language.value = language.value === 'zh-cn' ? 'en' : 'zh-cn'
}
</script>

<style scoped>
.mb-2 { margin-block-end: 8px; }
</style>
