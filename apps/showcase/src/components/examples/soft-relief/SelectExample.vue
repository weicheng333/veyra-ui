<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { VButton, VOption, VSelect } from '@veyra-ui/theme-soft-relief'

const role = defineModel<string>({ required: true })
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
</script>

<template>
  <div class="mg-row">
    <VSelect v-model="role" style="width: 240px" :placeholder="copy('选择角色权限', 'Select role')">
      <VOption :label="copy('系统管理员 (Admin)', 'Administrator')" value="admin" />
      <VOption :label="copy('设计系统维护者 (Editor)', 'Design Maintainer')" value="editor" />
      <VOption :label="copy('只读访客 (Viewer)', 'Read-only Viewer')" value="viewer" />
    </VSelect>
    <VButton type="primary">{{ copy('Element Plus 主按钮', 'EP Primary') }}</VButton>
    <VButton>{{ copy('Element Plus 常规按钮', 'EP Default') }}</VButton>
  </div>
</template>
