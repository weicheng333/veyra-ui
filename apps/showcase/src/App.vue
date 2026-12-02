<template>
  <a class="skip-link" href="#main-content">{{ t('a11y.skip') }}</a>
  <RouterView v-if="isLanding" />
  <SiteShell v-else-if="routerReady" />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRoute, useRouter, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'

const SiteShell = defineAsyncComponent(() => import('./components/SiteShell.vue'))

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const routerReady = ref(false)
void router.isReady().then(() => {
  routerReady.value = true
})
const isLanding = computed(() => route.meta.layout === 'landing')
</script>
