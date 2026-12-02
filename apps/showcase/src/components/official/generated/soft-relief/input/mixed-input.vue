<template>
  <div>
    <v-input
      v-model="input1"
      style="max-width: 600px"
      placeholder="Please input"
    >
      <template #prepend>Http://</template>
    </v-input>
  </div>
  <div class="mt-4">
    <v-input
      v-model="input2"
      style="max-width: 600px"
      placeholder="Please input"
    >
      <template #append>.com</template>
    </v-input>
  </div>
  <div class="mt-4">
    <v-input
      v-model="input3"
      style="max-width: 600px"
      placeholder="Please input"
      class="input-with-select"
    >
      <template #prepend>
        <v-select v-model="select" placeholder="Select" style="width: 115px">
          <v-option label="Restaurant" value="1" />
          <v-option label="Order No." value="2" />
          <v-option label="Tel" value="3" />
        </v-select>
      </template>
      <template #append>
        <v-button :icon="Search" />
      </template>
    </v-input>
  </div>
  <div class="mt-4">
    <v-input
      v-model="input3"
      style="max-width: 600px"
      placeholder="Please input"
      class="input-with-select"
    >
      <template #prepend>
        <v-button :icon="Search" />
      </template>
      <template #append>
        <v-select v-model="select" placeholder="Select" style="width: 115px">
          <v-option label="Restaurant" value="1" />
          <v-option label="Order No." value="2" />
          <v-option label="Tel" value="3" />
        </v-select>
      </template>
    </v-input>
  </div>
</template>

<script setup lang="ts">
import { VButton, VInput, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const input1 = ref('')
const input2 = ref('')
const input3 = ref('')
const select = ref('')
</script>

<style scoped>

:deep(.input-with-select .el-input-group__prepend) {
  background-color: var(--el-fill-color-blank);
}

.mt-4 { margin-block-start: 16px; }
</style>
