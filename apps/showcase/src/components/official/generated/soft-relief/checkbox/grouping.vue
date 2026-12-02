<template>
  <v-checkbox-group v-model="checkList">
    <v-checkbox label="Option A" value="Value A" />
    <v-checkbox label="Option B" value="Value B" />
    <v-checkbox label="Option C" value="Value C" />
    <v-checkbox label="disabled" value="Value disabled" disabled />
    <v-checkbox
      label="selected and disabled"
      value="Value selected and disabled"
      disabled
    />
  </v-checkbox-group>
</template>

<script lang="ts" setup>
import { VCheckbox, VCheckboxGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checkList = ref(['Value selected and disabled', 'Value A'])
</script>
