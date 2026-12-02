<template>
  <v-badge value="new" class="item">
    <v-button>comments</v-button>
  </v-badge>
  <v-badge value="hot" class="item">
    <v-button>replies</v-button>
  </v-badge>
  <v-badge value="99" class="item">
    <v-button>share</v-button>
    <template #content="{ value }">
      <div class="custom-content">
        <v-icon>
          <Message />
        </v-icon>
        <span>{{ value }}</span>
      </div>
    </template>
  </v-badge>
</template>

<script setup lang="ts">
import { VBadge, VButton, VIcon } from '@veyra-ui/theme-soft-relief'
import { Message } from '@element-plus/icons-vue'
</script>

<style scoped>
.item {
  margin-top: 10px;
  margin-right: 40px;
}

.custom-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
</style>
