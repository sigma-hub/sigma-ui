<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/css/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    class="example-sigma-ui-file-upload"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="example-sigma-ui-file-upload__strong">Click to upload</span> or drag a file here
      </p>
    </FileUploadDropzone>
    <FileUploadList>
      <FileUploadItem
        v-for="file in files"
        :key="`${file.name}-${file.lastModified}`"
        :file="file"
      />
    </FileUploadList>
  </FileUpload>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-file-upload {
    max-width: 28rem;
  }

  .example-sigma-ui-file-upload__strong {
    color: var(--foreground);
    font-weight: 500;
  }
}
</style>
