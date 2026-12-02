<template>
  <div class="input-group">
    <v-input
      v-model="input"
      style="width: 240px"
      type="password"
      placeholder="Please input password"
      show-password
    />
    <v-input
      v-model="input"
      style="width: 240px"
      type="password"
      placeholder="Please input password"
      show-password
    >
      <template #password-icon="{ visible }">
        <v-icon :size="16">
          <Unlock v-if="visible" />
          <Lock v-else />
        </v-icon>
      </template>
    </v-input>
  </div>
</template>

<script lang="ts" setup>
import { VIcon, VInput } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { Lock, Unlock } from '@element-plus/icons-vue'

const input = ref('')
</script>

<style scoped>
.input-group {
  display: flex;
  align-items: center;
  gap: 1em;
}
</style>
