<template>
  <div class="demo-type">
    <div>
      <v-avatar :icon="UserFilled" />
    </div>
    <div>
      <v-avatar
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
    </div>
    <div>
      <v-avatar> user </v-avatar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VAvatar } from '@veyra-ui/theme-soft-relief'
import { UserFilled } from '@element-plus/icons-vue'
</script>

<style scoped>
.demo-type {
  display: flex;
}
.demo-type > div {
  flex: 1;
  text-align: center;
}

.demo-type > div:not(:last-child) {
  border-right: 1px solid var(--el-border-color);
}
</style>
