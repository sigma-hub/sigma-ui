<script setup lang="ts">
import { ref } from 'vue';
import { UploadIcon } from '@lucide/vue';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
} from '@ui/registry/tailwind/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    class="max-w-md"
  >
    <FileUploadDropzone>
      <UploadIcon />
      <p>
        <span class="font-medium text-foreground">Click to upload</span> or drag a file here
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
