<template>
  <div aria-label="A complete example of page header">
    <v-page-header @back="onBack">
      <template #breadcrumb>
        <v-breadcrumb separator="/">
          <v-breadcrumb-item :to="{ path: './page-header.html' }">
            homepage
          </v-breadcrumb-item>
          <v-breadcrumb-item>
            <a href="./page-header.html">route 1</a>
          </v-breadcrumb-item>
          <v-breadcrumb-item>route 2</v-breadcrumb-item>
        </v-breadcrumb>
      </template>
      <template #content>
        <div class="flex items-center">
          <v-avatar
            class="mr-3"
            :size="32"
            src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
          />
          <span class="text-large font-600 mr-3"> Title </span>
          <span
            class="text-sm mr-2"
            style="color: var(--el-text-color-regular)"
          >
            Sub title
          </span>
          <v-tag>Default</v-tag>
        </div>
      </template>
      <template #extra>
        <div class="flex items-center">
          <v-button>Print</v-button>
          <v-button type="primary" class="ml-2">Edit</v-button>
        </div>
      </template>

      <v-descriptions :column="3" size="small" class="mt-4">
        <v-descriptions-item label="Username">
          kooriookami
        </v-descriptions-item>
        <v-descriptions-item label="Telephone">
          18100000000
        </v-descriptions-item>
        <v-descriptions-item label="Place">Suzhou</v-descriptions-item>
        <v-descriptions-item label="Remarks">
          <v-tag size="small">School</v-tag>
        </v-descriptions-item>
        <v-descriptions-item label="Address">
          No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
        </v-descriptions-item>
      </v-descriptions>
      <p class="mt-4 text-sm">
        Element Plus team uses <b>weekly</b> release strategy under normal
        circumstance, but critical bug fixes would require hotfix so the actual
        release number <b>could be</b> more than 1 per week.
      </p>
    </v-page-header>
  </div>
</template>

<script setup lang="ts">
import { VAvatar, VBreadcrumb, VBreadcrumbItem, VButton, VDescriptions, VDescriptionsItem, VNotification as notify, VPageHeader, VTag } from '@veyra-ui/theme-soft-relief'
const onBack = () => {
  notify('Back')
}
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.ml-2 { margin-inline-start: 8px; }
.mr-2 { margin-inline-end: 8px; }
.mr-3 { margin-inline-end: 12px; }
.mt-4 { margin-block-start: 16px; }
.font-600 { font-weight: 600; }
.text-sm { font-size: 14px; line-height: 20px; }
.text-large { font-size: 16px; }
</style>
