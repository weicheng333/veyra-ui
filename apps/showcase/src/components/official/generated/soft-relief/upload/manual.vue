<template>
  <v-upload
    ref="uploadRef"
    class="upload-demo"
    action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
    :auto-upload="false"
  >
    <template #trigger>
      <v-button type="primary">select file</v-button>
    </template>

    <v-button class="ml-3" type="success" @click="submitUpload">
      upload to server
    </v-button>

    <template #tip>
      <div class="el-upload__tip">
        jpg/png files with a size less than 500kb
      </div>
    </template>
  </v-upload>
</template>

<script lang="ts" setup>
import { VButton, VUpload } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { UploadInstance } from 'element-plus'

const uploadRef = ref<UploadInstance>()

const submitUpload = () => {
  uploadRef.value!.submit()
}
</script>
