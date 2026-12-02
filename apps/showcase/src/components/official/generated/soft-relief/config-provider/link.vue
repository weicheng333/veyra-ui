<template>
  <div>
    <div class="flex gap-4">
      <div class="flex flex-col basis-150px gap-1">
        <span>Type:</span>
        <v-select v-model="config.type">
          <v-option v-for="type in linkTypes" :key="type" :value="type" />
        </v-select>
      </div>
      <div class="flex flex-col basis-150px gap-1">
        <span>Underline:</span>
        <v-select v-model="config.underline">
          <v-option
            v-for="type in underlineOptions"
            :key="type"
            :value="type"
          />
        </v-select>
      </div>
    </div>
    <v-divider />
    <v-config-provider :link="config">
      <v-link>Link desu!</v-link>
    </v-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { VConfigProvider, VDivider, VLink, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

import type { LinkConfigContext } from 'element-plus'

const linkTypes = ['primary', 'success', 'warning', 'info', 'danger', 'default']
const underlineOptions = ['always', 'never', 'hover']

const config = reactive<LinkConfigContext>({
  type: 'success',
  underline: 'always',
})
</script>

<style scoped>
.basis-150px { flex-basis: 150px; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.gap-1 { gap: 4px; }
.gap-4 { gap: 16px; }
</style>
