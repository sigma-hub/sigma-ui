<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
} from '@ui/registry/tailwind/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    disabled
    class="max-w-md"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>Uploads are turned off</p>
    </FileUploadDropzone>
  </FileUpload>
</template>
