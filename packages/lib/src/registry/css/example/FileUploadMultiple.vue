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
    multiple
    accept="image/*"
    class="example-sigma-ui-file-upload-multiple"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="example-sigma-ui-file-upload-multiple__strong">Click to upload</span> or drag images here
      </p>
      <p class="example-sigma-ui-file-upload-multiple__hint">
        PNG, JPG, or GIF
      </p>
    </FileUploadDropzone>
    <FileUploadList>
      <FileUploadItem
        v-for="file in files"
        :key="`${file.name}-${file.lastModified}`"
        :file="file"
        preview
      />
    </FileUploadList>
  </FileUpload>
</template>

<style>
@layer base, components;

@layer components {
  .example-sigma-ui-file-upload-multiple {
    max-width: 28rem;
  }

  .example-sigma-ui-file-upload-multiple__strong {
    color: var(--foreground);
    font-weight: 500;
  }

  .example-sigma-ui-file-upload-multiple__hint {
    font-size: 0.75rem;
    line-height: 1rem;
  }
}
</style>
