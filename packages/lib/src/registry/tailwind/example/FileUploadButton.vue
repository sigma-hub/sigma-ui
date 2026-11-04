<script setup lang="ts">
import { ref } from 'vue';
import {
  FileUpload,
  FileUploadItem,
  FileUploadList,
  FileUploadTrigger,
} from '@ui/registry/tailwind/ui/file-upload';

const files = ref<File[]>([]);
</script>

<template>
  <FileUpload
    v-model="files"
    accept=".pdf"
    class="max-w-md"
  >
    <div>
      <FileUploadTrigger>
        Choose a PDF
      </FileUploadTrigger>
    </div>
    <FileUploadList>
      <FileUploadItem
        v-for="file in files"
        :key="`${file.name}-${file.lastModified}`"
        :file="file"
      />
    </FileUploadList>
  </FileUpload>
</template>
