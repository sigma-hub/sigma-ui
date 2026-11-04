<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
} from '@ui/registry/css/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    disabled
    class="example-sigma-ui-file-upload-disabled"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>Uploads are turned off</p>
    </FileUploadDropzone>
  </FileUpload>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-file-upload-disabled {
    max-width: 28rem;
  }
}
</style>
