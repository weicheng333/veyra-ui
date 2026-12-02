<template>
  <v-upload
    class="upload-demo"
    drag
    action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
    multiple
  >
    <v-icon class="el-icon--upload"><upload-filled /></v-icon>
    <div class="el-upload__text">
      Drop file here or <em>click to upload</em>
    </div>
    <template #tip>
      <div class="el-upload__tip">
        jpg/png files with a size less than 500kb
      </div>
    </template>
  </v-upload>
</template>

<script setup lang="ts">
import { VIcon, VUpload } from '@veyra-ui/theme-soft-relief'
import { UploadFilled } from '@element-plus/icons-vue'
</script>
