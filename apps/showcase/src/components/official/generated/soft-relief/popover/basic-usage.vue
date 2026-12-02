<template>
  <v-popover
    placement="top-start"
    title="Title"
    :width="200"
    trigger="hover"
    content="this is content, this is content, this is content"
  >
    <template #reference>
      <v-button class="m-2">Hover to activate</v-button>
    </template>
  </v-popover>

  <v-popover
    placement="bottom"
    title="Title"
    :width="200"
    trigger="click"
    content="this is content, this is content, this is content"
  >
    <template #reference>
      <v-button class="m-2">Click to activate</v-button>
    </template>
  </v-popover>

  <v-popover
    ref="popover"
    placement="right"
    title="Title"
    :width="200"
    trigger="focus"
    content="this is content, this is content, this is content"
  >
    <template #reference>
      <v-button class="m-2">Focus to activate</v-button>
    </template>
  </v-popover>

  <v-popover
    ref="popover"
    title="Title"
    :width="200"
    trigger="contextmenu"
    content="this is content, this is content, this is content"
  >
    <template #reference>
      <v-button class="m-2">contextmenu to activate</v-button>
    </template>
  </v-popover>

  <v-popover
    :visible="visible"
    placement="bottom"
    title="Title"
    :width="200"
    content="this is content, this is content, this is content"
  >
    <template #reference>
      <v-button class="m-2" @click="visible = !visible">
        Manual to activate
      </v-button>
    </template>
  </v-popover>
</template>

<script lang="ts" setup>
import { VButton, VPopover } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const visible = ref(false)
</script>

<style scoped>
.el-button + .el-button {
  margin-left: 8px;
}

.m-2 { margin: 8px; }
</style>
