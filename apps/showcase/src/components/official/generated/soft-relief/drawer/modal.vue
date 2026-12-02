<template>
  <v-button plain @click="drawerVisible = true">
    Open the modal Drawer
  </v-button>

  <v-drawer v-model="drawerVisible" :modal="false" modal-penetrable>
    <span>It's a modal Drawer</span>
    <template #footer>
      <div class="drawer-footer">
        <v-button @click="drawerVisible = false">Cancel</v-button>
        <v-button type="primary" @click="drawerVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const drawerVisible = ref(false)
</script>
