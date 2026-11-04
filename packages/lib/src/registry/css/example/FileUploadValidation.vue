<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadErrors,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/css/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    multiple
    accept=".pdf,.png,.jpg"
    :max-files="3"
    :max-size="2 * 1024 * 1024"
    class="example-sigma-ui-file-upload-validation"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="example-sigma-ui-file-upload-validation__strong">Click to upload</span> or drag files here
      </p>
      <p class="example-sigma-ui-file-upload-validation__hint">
        PDF, PNG, or JPG. Up to 3 files, 2 MB each.
      </p>
    </FileUploadDropzone>
    <FileUploadErrors />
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
  .example-sigma-ui-file-upload-validation {
    max-width: 28rem;
  }

  .example-sigma-ui-file-upload-validation__strong {
    color: var(--foreground);
    font-weight: 500;
  }

  .example-sigma-ui-file-upload-validation__hint {
    font-size: 0.75rem;
    line-height: 1rem;
  }
}
</style>
