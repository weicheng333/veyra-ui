<template>
  <div>
    <div>
      <v-checkbox v-model="config.autoInsertSpace">
        autoInsertSpace
      </v-checkbox>
      <v-checkbox v-model="config.plain"> plain </v-checkbox>
      <v-checkbox v-model="config.round"> round </v-checkbox>
      <v-checkbox v-model="config.dashed"> dashed </v-checkbox>
      <v-checkbox v-model="config.text"> text </v-checkbox>
      <v-select v-model="config.type" class="ml-5" style="max-width: 150px">
        <v-option
          v-for="type in buttonTypes.filter(Boolean)"
          :key="type"
          :value="type"
        />
      </v-select>
    </div>
    <v-divider />
    <v-config-provider :button="config">
      <v-button>中文</v-button>
    </v-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VCheckbox, VConfigProvider, VDivider, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'
import { buttonTypes } from 'element-plus'

import type { ButtonConfigContext } from 'element-plus'

const config = reactive<ButtonConfigContext>({
  autoInsertSpace: true,
  type: 'default',
  plain: true,
  round: true,
  text: false,
  dashed: false,
})
</script>

<style scoped>
.ml-5 { margin-inline-start: 20px; }
</style>
