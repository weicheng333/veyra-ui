<template>
  <div class="flex flex-wrap items-center gap-4">
    <v-dropdown placement="top-start">
      <v-button> topStart </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown placement="top">
      <v-button> top </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown placement="top-end">
      <v-button> topEnd </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown placement="bottom-start">
      <v-button> bottomStart </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown placement="bottom">
      <v-button> bottom </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown placement="bottom-end">
      <v-button> bottomEnd </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>The Action 1st</v-dropdown-item>
          <v-dropdown-item>The Action 2nd</v-dropdown-item>
          <v-dropdown-item>The Action 3rd</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
  </div>
</template>

<script setup lang="ts">
import { VButton, VDropdown, VDropdownItem, VDropdownMenu } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
.gap-4 { gap: 16px; }
</style>
