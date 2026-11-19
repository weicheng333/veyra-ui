<template>
  <AdminConsole />
</template>

<script setup lang="ts">
import AdminConsole from '../scenes/admin-console/AdminConsole.vue'
import { useThemeCanvas } from '../composables/useThemeCanvas'

// A scene owns the whole page while it is open: backdrop and code slabs come
// from the theme, and the palette resets to the default on the way out.
useThemeCanvas()
</script>
