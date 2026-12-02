<template>
  <v-upload
    class="upload-demo"
    drag
    action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
    directory
    multiple
    :on-change="handleChange"
  >
    <v-icon class="el-icon--upload"><upload-filled /></v-icon>
    <div class="el-upload__text">
      Drop directory here or <em>click to upload</em>
    </div>
  </v-upload>
</template>

<script setup lang="ts">
import { VIcon, VUpload } from '@veyra-ui/theme-soft-relief'
import { UploadFilled } from '@element-plus/icons-vue'

import type { UploadFile, UploadFiles } from 'element-plus'

const handleChange = (uploadFile: UploadFile, uploadFiles: UploadFiles) => {
  console.log(uploadFile, uploadFiles)
}
</script>
