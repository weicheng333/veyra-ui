<template>
  <div>
    <v-segmented v-model="tagType" :options="type" class="mr-5" />
    <v-segmented v-model="tagEffect" :options="effect" />
  </div>
  <br />
  <v-input-tag
    v-model="input"
    :tag-type="tagType"
    :tag-effect="tagEffect"
    placeholder="Please input"
  >
    <template #tag="{ value }">
      <div class="flex items-center">
        <v-icon class="mr-1">
          <ElementPlus />
        </v-icon>
        <span>{{ value }}</span>
      </div>
    </template>
  </v-input-tag>
</template>

<script lang="ts" setup>
import { VIcon, VInputTag, VSegmented } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { ElementPlus } from '@element-plus/icons-vue'

import type { TagProps } from 'element-plus'

const type: Array<TagProps['type']> = [
  'primary',
  'success',
  'info',
  'warning',
  'danger',
]
const effect: Array<TagProps['effect']> = ['light', 'dark', 'plain']

const tagType = ref<TagProps['type']>('primary')
const tagEffect = ref<TagProps['effect']>('plain')
const input = ref<string[]>(['tag1', 'tag2', 'tag3'])
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.mr-1 { margin-inline-end: 4px; }
.mr-5 { margin-inline-end: 20px; }
</style>
