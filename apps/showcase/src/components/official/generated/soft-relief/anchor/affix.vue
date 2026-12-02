<template>
  <v-affix :offset="60">
    <v-anchor :offset="70" style="width: 300px">
      <v-anchor-link :href="`#${locale['basic-usage']}`">
        {{ locale['Basic Usage'] }}
      </v-anchor-link>
      <v-anchor-link :href="`#${locale['horizontal-mode']}`">
        {{ locale['Horizontal Mode'] }}
      </v-anchor-link>
      <v-anchor-link :href="`#${locale['scroll-container']}`">
        {{ locale['Scroll Container'] }}
      </v-anchor-link>
      <v-anchor-link :href="`#${locale['anchor-api']}`">
        {{ locale['Anchor API'] }}
        <template #sub-link>
          <v-anchor-link :href="`#${locale['anchor-attributes']}`">
            {{ locale['Anchor Attributes'] }}
          </v-anchor-link>
          <v-anchor-link :href="`#${locale['anchor-events']}`">
            {{ locale['Anchor Events'] }}
          </v-anchor-link>
        </template>
      </v-anchor-link>
    </v-anchor>
  </v-affix>
</template>

<script lang="ts" setup>
import { VAffix, VAnchor, VAnchorLink } from '@veyra-ui/theme-soft-relief'
import { computed } from 'vue'
const anchorLocale: Record<string, Record<string, string>> = {
  'en-US': {
  "basic-usage": "basic-usage",
  "horizontal-mode": "horizontal-mode",
  "scroll-container": "scroll-container",
  "anchor-api": "anchor-api",
  "anchor-attributes": "anchor-attributes",
  "anchor-events": "anchor-events",
  "Basic Usage": "Basic Usage",
  "Horizontal Mode": "Horizontal Mode",
  "Scroll Container": "Scroll Container",
  "Anchor API": "Anchor API",
  "Anchor Attributes": "Anchor Attributes",
  "Anchor Events": "Anchor Events"
},
}
const useLang = () => ({ value: 'en-US' })

const lang = useLang()
const locale = computed(() => anchorLocale[lang.value])
</script>
