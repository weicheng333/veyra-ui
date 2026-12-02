<template>
  <div class="demo-type">
    <v-avatar :size="60" src="https://empty" @error="errorHandler">
      <img
        src="https://cube.elemecdn.com/e/fd/0fc7d20532fdaf769a25683617711png.png"
      />
    </v-avatar>
  </div>
</template>

<script lang="ts" setup>
import { VAvatar } from '@veyra-ui/theme-soft-relief'
const errorHandler = () => true
</script>
