<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadErrors,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/tailwind/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    multiple
    accept=".pdf,.png,.jpg"
    :max-files="3"
    :max-size="2 * 1024 * 1024"
    class="max-w-md"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="font-medium text-foreground">Click to upload</span> or drag files here
      </p>
      <p class="text-xs">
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
