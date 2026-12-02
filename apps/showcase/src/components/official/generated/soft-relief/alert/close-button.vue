<template>
  <div style="max-width: 600px">
    <v-alert title="Unclosable alert" type="success" :closable="false" />
    <v-alert title="Customized close text" type="info" close-text="Gotcha" />
    <v-alert title="Alert with callback" type="warning" @close="hello" />
  </div>
</template>

<script lang="ts" setup>
import { VAlert } from '@veyra-ui/theme-soft-relief'
const hello = () => {
  // eslint-disable-next-line no-alert
  alert('Hello World!')
}
</script>

<style scoped>
.el-alert {
  margin: 20px 0 0;
}
.el-alert:first-child {
  margin: 0;
}
</style>
