<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="open">Common VNode</v-button>
    <v-button class="!ml-0" plain @click="open1">Dynamic props</v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VNotification, VSwitch } from '@veyra-ui/theme-soft-relief'
import { h, ref } from 'vue'


const open = () => {
  VNotification({
    title: 'Use Vnode',
    message: h('p', null, [
      h('span', null, 'Message can be '),
      h('i', { style: 'color: teal' }, 'VNode'),
    ]),
  })
}

const open1 = () => {
  const checked = ref<boolean | string | number>(false)
  VNotification({
    title: 'Use Vnode',
    // Should pass a function if VNode contains dynamic props
    message: () =>
      h(VSwitch, {
        modelValue: checked.value,
        'onUpdate:modelValue': (val: boolean | string | number) => {
          checked.value = val
        },
      }),
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
